// Play the computer with a live coach, then review the game.
import { Chess } from './chess.js';
import { Board, pieceImg, applyBoardTheme } from './board.js';
import { MASTERS, masterById, levelFor, strengthChoices, masterMove, taunt, medallion, COLORWAYS, autoElo, bumpAuto } from './masters.js';
import { SPAR, sparById, sparMaster } from './spar.js';
import { explainOpponentMove } from './positional.js';
import { lookSheet } from './look.js';
import { noteOpening } from './trainer.js';
import * as net from './online.js';
import { sendCorr } from './friend.js';

import { boardFrame } from './board.js';
import { h, modal, toast, sound, knightVideo, icon } from './ui.js';
import { S, save } from './store.js';
import { LEVELS, botMove, winPct } from './engine.js';
import { describeTactic, explainThreat, explainGood, hangingPieces, nullMoveFen, classify, LABEL, praise, uciToMove, material, NAME } from './coach.js';
import { OPENING_NAMES, OPENINGS, parseLine, coachFor } from './openings.js';
import { teach, threatInfo, teachHtml } from './teach.js';
import { coachBox, oppDelay, openingSheet, hintSheet } from './lessonui.js';

const COACH_DEPTH = 11;

// ── opening name lookup (longest prefix) ──
let nameTable;
export function openingName(sans) {
  if (!nameTable) {
    nameTable = OPENING_NAMES.map(([m, n]) => [m.split(' '), n]);
  }
  let best = null, bl = 0;
  for (const [mv, n] of nameTable) if (mv.length <= sans.length && mv.length > bl && mv.every((m, i) => m === sans[i])) { best = n; bl = mv.length; }
  return best;
}

export function crestImg(m) { const light = document.documentElement.dataset.theme === 'light'; return pieceImg('cburnett', (light ? 'b' : 'w') + (m ? m.crest : 'P')); }
export function medalHtml(m, size = 52) { return medallion(m || PRACTICE, size, crestImg(m || PRACTICE)); }
const PRACTICE = { id: 'practice', name: 'Practice bot', board: 'charcoal-ink', crest: 'P' };

export function playSetup(root, ctx) {
  const st = S();
  let lvl = LEVELS.findIndex(l => l.elo >= Math.min(st.rating + 100, 2400)); if (lvl < 0) lvl = 2;
  const opt = Object.assign({}, st.settings);
  const tog = (k, label, sub) => h('label', { class: 'toggle' }, h('input', { type: 'checkbox', checked: opt[k] !== false, onchange: e => { opt[k] = e.target.checked; st.settings[k] = e.target.checked; save(); } }), h('span', { class: 'tg' }), h('div', {}, h('b', {}, label), h('div', { class: 'muted small' }, sub)));
  const colorSeg = (get, put) => { const seg = h('div', { class: 'seg' }, [['w', '♔ White'], ['r', '🎲 Random'], ['b', '♚ Black']].map(([v, l]) => h('button', { class: 'seg-btn' + (v === get() ? ' on' : ''), onclick: e => { put(v); [...seg.children].forEach(b => b.classList.remove('on')); e.currentTarget.classList.add('on'); } }, l))); return seg; };
  const pickColor = c => c === 'r' ? (Math.random() < .5 ? 'w' : 'b') : c;

  // Tapping a master opens their challenge card.
  async function challenge(m) {
    st.settings.lastMaster = m.id; save();
    let color = st.settings.lastColor || 'w'; const auto = autoElo(m, st); const choices = strengthChoices(m, auto); let elo = choices[0];
    const strRow = h('div', { class: 'str-row' }, choices.map((e, i) => h('button', { class: 'chip-btn' + (e === elo ? ' on' : ''), onclick: ev => { elo = e; [...strRow.children].forEach(b => b.classList.remove('on')); ev.currentTarget.classList.add('on'); } }, i === 0 ? `Auto ≈${e}` : e === m.elo ? `Full ${e}` : `≈${e}`)));
    // Compact card: everything fits on one phone screen; details sit behind three small tabs
    const panes = { expect: h('ul', { class: 'tight sm' }, m.expect.map(x => h('li', {}, x))), beat: h('p', { class: 'sm' }, m.beat), open: h('p', { class: 'sm' }, signature(m)) };
    const pane = h('div', { class: 'cpane' }, panes.expect);
    const tabs = h('div', { class: 'ctabs' }, [['expect', 'Expect'], ['beat', 'How to beat'], ['open', 'Openings'], ['about', 'About']].map(([k, l], i) => h('button', { class: i ? '' : 'on', onclick: e => { [...tabs.children].forEach(x => x.classList.remove('on')); e.currentTarget.classList.add('on'); pane.innerHTML = ''; pane.append(k === 'about' ? h('p', { class: 'sm' }, m.bio) : panes[k]); } }, l)));
    const body = h('div', { class: 'm-detail compact' },
      h('div', { class: 'chdr' }, h('span', { html: medalHtml(m, 58) }), h('div', {}, h('div', { class: 'm-title' }, m.title), h('div', { class: 'small' }, `${m.playStyle} · Full ${m.elo}`))),
      h('p', { class: 'm-quote sm' }, '“' + m.taunts.opening[0] + '”'),
      tabs, pane,
      h('div', { class: 'lbl' }, 'Strength'), strRow,
      h('div', { class: 'lbl' }, 'You play'), colorSeg(() => color, v => { color = v; st.settings.lastColor = v; save(); }),
      h('p', { class: 'muted tiny' }, `Auto starts ~100 above your rating, +75 when you win, −50 when you lose. Full strength is the real ${m.elo}.`));
    const v0 = await modal({ title: m.name, body, cls: 'sheet challenge', buttons: [{ label: 'Begin the match', value: 'go', cls: 'primary' }, { label: '🎨 Board', value: 'look' }, { label: 'Not now', value: null }] });
    if (v0 === 'look') { await lookSheet(ctx, { master: m.id }); return challenge(m); }
    if (v0 === 'go') ctx.go('play-game', { color: pickColor(color), master: m.id, elo, auto: elo === choices[0] });
    return;
    const v = await modal({ title: m.name, body, cls: 'sheet', buttons: [{ label: 'Begin the match', value: 'go', cls: 'primary' }, { label: 'Not now', value: null }] });
    if (v === 'go') ctx.go('play-game', { color: pickColor(color), master: m.id, elo, auto: elo === choices[0] });
  }
  async function practice() {
    let color = st.settings.lastColor || 'w';
    const lvlList = h('div', { class: 'levels' }, LEVELS.map((L, i) => h('button', { class: 'level' + (i === lvl ? ' on' : ''), onclick: e => { lvl = i; [...lvlList.children].forEach(b => b.classList.remove('on')); e.currentTarget.classList.add('on'); } }, h('b', {}, `≈${L.elo}`), h('span', {}, L.name))));
    const body = h('div', {}, h('p', { class: 'muted small' }, `A plain computer opponent. Your estimated rating: ${st.rating}. Try a level a bit above you.`), lvlList, h('div', { class: 'lbl' }, 'You play'), colorSeg(() => color, v => { color = v; st.settings.lastColor = v; save(); }));
    const v = await modal({ title: 'Practice bots', body, cls: 'sheet', buttons: [{ label: 'Start game', value: 'go', cls: 'primary' }, { label: 'Not now', value: null }] });
    if (v === 'go') ctx.go('play-game', { color: pickColor(color), level: lvl });
  }
  // Opening sparring: the computer plays the opening you pick (by = the computer's color)
  async function sparSheet(by) {
    let sel = null; let elo = Math.max(400, Math.round((st.rating + 100) / 50) * 50);
    const list = h('div', { class: 'spar-list' }); const groups = [...new Set(SPAR.filter(x => x.by === by).map(x => x.group))];
    const draw = () => { list.innerHTML = ''; for (const gname of groups) { list.append(h('h4', {}, gname)); for (const x of SPAR.filter(y => y.by === by && y.group === gname)) list.append(h('button', { class: 'item spar-item' + (sel === x.id ? ' on' : ''), onclick: () => { sel = x.id; draw(); } }, h('div', {}, h('b', {}, x.name), sel === x.id ? h('div', { class: 'small' }, x.rec) : null))); } };
    draw();
    const strs = [elo, 800, 1000, 1200, 1500].filter((e, i, a) => a.indexOf(e) === i && (i === 0 || e > elo));
    const strRow = h('div', { class: 'str-row' }, strs.map((e, i) => h('button', { class: 'chip-btn' + (e === elo ? ' on' : ''), onclick: ev => { elo = e; [...strRow.children].forEach(b => b.classList.remove('on')); ev.currentTarget.classList.add('on'); } }, i === 0 ? `Your level ≈${e}` : `≈${e}`)));
    const body = h('div', {}, h('p', { class: 'muted small' }, by === 'w' ? 'The computer plays White and follows the opening you pick. You play Black.' : 'The computer plays Black and answers with the defense you pick (play the right first move to meet it). You play White.'),
      h('button', { class: 'btn', style: { width: '100%' }, onclick: () => { const pool = SPAR.filter(x => x.by === by); sel = pool[Math.floor(Math.random() * pool.length)].id; draw(); } }, '🎲 Surprise me'), list,
      h('div', { class: 'lbl' }, 'Strength after the opening'), strRow);
    const v = await modal({ title: by === 'w' ? 'Computer plays White' : 'Computer plays Black', body, cls: 'sheet', buttons: [{ label: 'Start', value: 'go', cls: 'primary' }, { label: 'Not now', value: null }] });
    if (v === 'go') { if (!sel) { const pool = SPAR.filter(x => x.by === by); sel = pool[Math.floor(Math.random() * pool.length)].id; } ctx.go('play-game', { color: by === 'w' ? 'b' : 'w', spar: sel, elo }); }
  }
  const roster = h('div', { class: 'roster' },
    MASTERS.map(m => h('button', { class: 'master' + (st.settings.lastMaster === m.id ? ' on' : ''), onclick: () => challenge(m) },
      h('span', { html: medalHtml(m, 56) }),
      h('div', { class: 'm-body' }, h('div', { class: 'm-name' }, h('span', {}, m.name), h('span', { class: 'm-elo' }, 'Full ' + m.elo)), h('div', { class: 'm-title' }, m.title), h('div', { class: 'm-style' }, m.playStyle), h('div', { class: 'muted small' }, `Plays you at ≈${autoElo(m, st)} (Auto)`)))),
    h('button', { class: 'master', onclick: practice }, h('span', { html: medalHtml(null, 56) }),
      h('div', { class: 'm-body' }, h('div', { class: 'm-name' }, h('span', {}, 'Practice bots'), h('span', { class: 'm-elo' }, '≈400–2400')), h('div', { class: 'm-title' }, 'No personality, just a strength level'), h('div', { class: 'm-style' }, 'Plain computer opponent'))));
  root.append(
    h('h1', {}, 'The Royal Court'),
    st.current ? h('div', { class: 'card accent' }, h('b', {}, 'You have a match in progress.'), h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: () => ctx.go('play-game', { resume: true }) }, 'Resume'), h('button', { class: 'btn', onclick: () => { st.current = null; save(); ctx.go('play'); } }, 'Discard'))) : null,
    h('p', { class: 'muted center-t' }, 'Choose your opponent. Every Court Master plays in their own way — and can play at your level.'),
    roster,
    h('h2', { class: 'sec' }, 'Play a person'),
    h('div', { class: 'row people-row' }, h('button', { class: 'btn plaque', onclick: () => ctx.go('local'), html: icon('swords', 'pi') + '<span class="pt">Pass &amp; Play<small>Two people, one phone</small></span>' }),
      h('button', { class: 'btn plaque', onclick: () => ctx.go('friend'), html: icon('phone', 'pi') + '<span class="pt">Play a Friend<small>Two phones, live or by text</small></span>' })),
    h('h2', { class: 'sec' }, 'Opening sparring'),
    h('div', { class: 'card' }, h('p', { class: 'small', style: { marginTop: 0 } }, `Pick an opening and the computer plays it against you, so you learn to recognize it and answer it. ${SPAR.filter(x => x.by === 'w').length} White openings and ${SPAR.filter(x => x.by === 'b').length} Black defenses.`),
      h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: () => sparSheet('w') }, 'I play Black'), h('button', { class: 'btn', onclick: () => sparSheet('b') }, 'I play White'))),
    h('div', { class: 'card' }, h('h3', {}, 'Coach'),
      tog('safetyNet', 'Safety Net', 'Stops you before a blunder and explains why, so you can take it back.'),
      tog('pointChances', 'Point out chances', 'Tells you when your opponent leaves something you can win.'),
      tog('openingCoach', 'Opening coach', 'Shows how to beat the opening your opponent plays.'),
      tog('masterBoard', 'Use their board', 'Each Court Master brings their own board colorway.')),
  );
}
function signature(m) { return ({
  'lady-eleanor': "King's Gambit · Vienna Gambit · Italian: Fried Liver Attack",
  'sir-arthur': "Queen's Gambit Declined · Caro-Kann · Ruy Lopez (Closed)",
  'baron-blackwood': "Sicilian Dragon · King's Indian · Nimzo-Indian",
  'grandmaster-vane': 'Ruy Lopez: Marshall · Catalan · French: Winawer',
  'duchess-isolde': "Englund Gambit · Stafford Gambit · Bird's Opening",
  'archbishop-aldric': "Scotch Game · Queen's Gambit Accepted · Four Knights Scotch" })[m.id] || ''; }

export function playView(root, ctx, params = {}) {
  const st = S(); const set = st.settings;
  let g; // game state
  if (params.online && st.online) { g = st.online.g; }
  else if (params.corr && st.corr && st.corr[params.corr]) { g = st.corr[params.corr]; }
  else if (params.local) { g = { mode: 'local', names: params.names, sit: params.sit, coachOn: params.coach !== false, net: !!params.net, color: 'w', level: 2, startFen: params.fen || new Chess().fen(), moves: [], info: [] }; }
  else if (params.resume && st.current) { g = st.current; }
  else g = { color: params.color || 'w', level: params.level ?? 2, master: params.master || null, spar: params.spar || null, auto: !!params.auto, elo: params.elo || null, startFen: params.fen || new Chess().fen(), moves: [], info: [], title: params.title || null };
  const chess = new Chess(g.startFen); for (const u of g.moves) uciToMove(chess, u);
  const master = g.master ? masterById(g.master) : null;
  const spar = g.spar ? sparById(g.spar) : null; const bookBot = master || (spar ? sparMaster(spar) : null);
  const level = master ? levelFor(g.elo || master.elo) : spar ? levelFor(g.elo || 700) : LEVELS[g.level];
  const MODE = g.mode || 'bot'; const human = MODE !== 'bot', local = MODE === 'local', remote = MODE === 'online' || MODE === 'corr';
  if (human) g.noNet = !(local && g.net);
  let me = local ? chess.turn() : g.color, bot = me === 'w' ? 'b' : 'w';
  const nameOf = c => (g.names && g.names[c]) || (c === 'w' ? 'White' : 'Black');
  let botName = human ? nameOf(bot) : master ? master.name : spar ? 'The computer' : `${level.name} bot`; const botPoss = master ? master.poss : 'their';
  if (human) root.classList.add('people', 'mode-' + MODE); if (local && g.sit === 'face') root.classList.add('face');
  const fromStart = g.startFen === new Chess().fen();
  let pre = null; let busy = false; let pendingOpeningNote = null; let lastUserMoveAt = 0; let over = false; let token = 0; let hintStage = 0;

  const { el: coach, set: setCoach, append: appendCoach } = coachBox('♞', 'Your move.');
  const opBtn = h('button', { class: 'op-btn hidden', onclick: () => { const c = coachFor(curOpening); if (c) openingSheet(c, me, ctx); } }, '');
  let lastSay = '';   // the rival's latest remark (shown in the coach and their card)
  function say(kind, chance = 1) { if (!master || Math.random() > chance) return; const t = taunt(master, kind); if (!t) return; lastSay = t; rivalBtn.classList.add('speaks'); return t; }
  if (master) lastSay = g.moves.length ? master.taunts.opening[0] : taunt(master, 'opening');
  const capTop = h('div', { class: 'caps' }), capBot = h('div', { class: 'caps' });
  if (master && set.masterBoard !== false) { applyBoardTheme(master.board, null, 1, set.printTexture !== false); ctx.onLeave(() => ctx.applySettings && ctx.applySettings()); }
  const top = h('div', { class: 'game-top' }, opBtn);
  let curOpening = null;
  const evalFill = h('div', { class: 'eval-fill' }); const evalBar = h('div', { class: 'eval-bar' + (set.evalBar ? '' : ' hidden') }, evalFill);
  const BF = boardFrame(); const boardEl = BF.inner; const boardRow = h('div', { class: 'board-row' }, evalBar, BF.el);
  const viewBar = h('div', { class: 'viewing hidden' });
  const movesEl = h('div', { class: 'movelist' });
  const btn = (ic, label, fn, cls = '') => h('button', { class: 'btn tool ' + cls, onclick: fn, html: icon(ic, 'ti') + '<span>' + label + '</span>' });
  const rivalBtn = human ? h('button', { class: 'btn tool', onclick: () => offerDraw(), html: icon('swords', 'ti') + '<span>Draw?</span>' }) : h('button', { class: 'btn tool rival', onclick: () => rivalCard(), html: `<span>${medalHtml(master, 26)}</span><span>${master ? master.name.split(' ').pop() : spar ? 'Opening' : 'Bot'}</span>` });
  const turnBar = h('div', { class: 'turnbar people-bar' });
  const tools = h('div', { class: 'tools tools5' },
    btn('bulb', 'Hint', () => hint()), btn('eye', 'Threats', () => threat(), 'quiet'), btn('back', 'Take back', () => takeBack()), rivalBtn, btn('menu', 'Menu', () => menu()));
  const rv = (ic, fn, label) => h('button', { class: 'btn rv', 'aria-label': label, onclick: fn, html: icon(ic, 'ti') });
  const posEl = h('span', { class: 'pos' });
  const review = h('div', { class: 'review' }, rv('first', () => view(0), 'First move'), rv('prev', () => view((viewPly ?? g.moves.length) - 1), 'Previous move'), posEl, rv('next', () => view((viewPly ?? g.moves.length) + 1), 'Next move'), rv('last', () => view(null), 'Back to the game'));
  root.append(...(human ? [turnBar] : []), capTop, boardRow, capBot, viewBar, top, coach, tools, review, movesEl);

  const board = BF.attach(new Board(boardEl, {
    orientation: me, coords: BF.inSquares, animate: set.animate, frame: false,
    movable: () => (!busy && !over && viewPly == null && chess.turn() === me && !(remote && !g.started && MODE === 'online')) ? me : null,
    onMove: (f, t, p) => userMove(f + t + (p || '')),
    choosePromotion: (c) => choosePromo(c),
  }));
  ctx.onLeave(() => { token++; board.destroy(); });

  function persist() { if (MODE === 'online' || MODE === 'corr') { g.t = Date.now(); if (over && !g.over) g.over = 'done'; } else st.current = over ? null : g; save(); }
  function sanList() { const c = new Chess(g.startFen); const out = []; for (const u of g.moves) { const mv = uciToMove(c, u); out.push(mv ? mv.san : u); } return out; }
  const GLY = { w: { q: '♕', r: '♖', b: '♗', n: '♘', p: '♙' }, b: { q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' } }, PV = { q: 9, r: 5, b: 3, n: 3, p: 1 }, FULL = { q: 1, r: 2, b: 2, n: 2, p: 8 };
  // Pieces each side has won, in a tidy row: pawns, knights, bishops, rooks, queen
  function drawCaptured(pos = chess) {
    const cnt = { w: { q: 0, r: 0, b: 0, n: 0, p: 0 }, b: { q: 0, r: 0, b: 0, n: 0, p: 0 } };
    for (const row of pos.board()) for (const pc of row) if (pc && pc.type !== 'k') cnt[pc.color][pc.type]++;
    const mat = c => Object.entries(cnt[c]).reduce((a, [t, n]) => a + PV[t] * n, 0); const d = mat(me) - mat(bot);
    const row = (who, color) => { const took = ['p', 'n', 'b', 'r', 'q'].map(t => [t, Math.max(0, FULL[t] - cnt[color][t])]).filter(([, n]) => n);
      const colors = { w: set.pieceColorW, b: set.pieceColorB };
      return `<span class="who">${who}</span>` + (took.length ? `<span class="capstrip">${took.map(([t, n]) => `<span class="grp">${`<img src="${pieceImg(set.pieceSet || 'cburnett', color + t.toUpperCase(), colors)}" alt="">`.repeat(n)}</span>`).join('')}</span>` : '<span class="muted small">—</span>'); };
    const topWho = human ? nameOf(bot) + ' took' : master ? master.name.split(' ').pop() + ' took' : 'They took', botWho = human ? nameOf(me) + ' took' : 'You took';
    capTop.innerHTML = row(topWho, me) + `<span class="adv">${d < 0 ? '+' + (-d) : ''}</span>`;
    capBot.innerHTML = row(botWho, bot) + `<span class="adv">${d > 0 ? '+' + d : d === 0 ? 'Even' : ''}</span>`;
    if (human) drawTurn();
  }
  function lastMoveObj() { const hst = chess.history({ verbose: true }); const l = hst[hst.length - 1]; return l ? { from: l.from, to: l.to } : null; }
  function refresh(anim = false) {
    if (viewPly != null) { viewPly = null; liveCoach = null; viewBar.classList.add('hidden'); top.classList.remove('hidden'); }
    board.setPosition(chess.fen(), lastMoveObj(), anim); board.setArrows([]);
    if (set.showHanging && chess.turn() === me) { const m = {}; for (const s of hangingPieces(chess, me)) m[s] = 'hang'; board.setMarks(m); } else board.setMarks({});
    const sans = new Chess(g.startFen); const list = []; for (const u of g.moves) { const mv = uciToMove(sans, u); list.push(mv ? mv.san : u); }
    const name = g.title || openingName(list); curOpening = name;
    const oc = set.openingCoach !== false ? coachFor(name) : null;
    if (name) { opBtn.classList.remove('hidden'); opBtn.innerHTML = ''; opBtn.append(h('span', { class: 'op-name', html: icon('book', 'ti') + ' ' + name })); if (oc) opBtn.append(h('span', { class: 'op-go' }, oc.by === me ? 'Tips ›' : 'How to beat it ›')); opBtn.disabled = !oc; }
    else opBtn.classList.add('hidden');
    if (oc && oc.by !== me && g.coachedOpening !== oc.key) { g.coachedOpening = oc.key; pendingOpeningNote = `They’re playing <b>${oc.title}</b>. Tap <b>How to beat it</b> above to see the setup and your plan.`; }
    drawCaptured();
    movesEl.innerHTML = ''; const startBlack = g.startFen.split(' ')[1] === 'b';
    list.forEach((s, i) => { const ply = i + (startBlack ? 1 : 0); if (ply % 2 === 0) movesEl.append(h('span', { class: 'mn' }, (Math.floor(ply / 2) + 1) + '.')); const inf = g.info[i]; movesEl.append(h('span', { class: 'mv ' + (inf && inf.cls && inf.cls !== 'ok' && inf.by === 'me' ? 'c-' + inf.cls : '') + (viewPly === i + 1 ? ' at' : ''), onclick: () => view(i + 1) }, s)); });
    movesEl.scrollLeft = 1e6;
    posEl.textContent = g.moves.length ? `Move ${Math.ceil((viewPly ?? g.moves.length) / 2) || 0} of ${Math.ceil(g.moves.length / 2)}` : 'No moves yet';
  }
  function drawTurn() {
    const mine = chess.turn() === me; const st2 = MODE === 'online' ? net.liveStatus() : null;
    turnBar.className = 'turnbar people-bar' + ((local || mine) && !over ? ' me' : '');
    turnBar.innerHTML = local ? `<span>${nameOf(chess.turn())} · ${chess.turn() === 'w' ? 'White' : 'Black'} — your move</span><span class="muted">${nameOf(chess.turn() === 'w' ? 'b' : 'w')} next</span>`
      : `<span>${MODE === 'online' ? `<span class="dot ${st2 === 'connected' ? '' : 'off'}"></span>` : ''}${over ? 'Game over' : mine ? 'Your move' : `Waiting for ${nameOf(bot)}…`}</span><span class="muted">${MODE === 'online' ? (st2 === 'connected' ? 'Live' : st2 === 'error' ? 'Offline' : 'Reconnecting…') : 'By text'}</span>`;
    root.classList.toggle('turn-b', local && chess.turn() === 'b');
  }
  // Local games: after each move the other player becomes "me"
  function swapSides() {
    me = chess.turn(); bot = me === 'w' ? 'b' : 'w'; botName = nameOf(bot);
    if (g.sit !== 'face') board.setOrientation(me); refresh(); drawTurn();
  }
  async function offerDraw() {
    if (over) return;
    if (MODE === 'online') { net.send({ t: 'draw?' }); toast(`Draw offered to ${nameOf(bot)}`); return; }
    const v = await modal({ title: 'Agree a draw?', body: local ? 'Both players agree to call the game a draw.' : `Only if you and ${nameOf(bot)} agreed to a draw.`, buttons: [{ label: 'Yes, it’s a draw', value: 'y', cls: 'primary' }, { label: 'Keep playing', value: null }] });
    if (v === 'y') { g.drawn = true; if (MODE === 'corr') g.over = 'draw'; checkOver(); if (MODE === 'corr') sendCorr(g, `We agreed a draw in our Royal Gambit game ♞`); }
  }
  // A move made by the other person (live or by text)
  function applyRemote(uci, quiet = false) {
    const fenB = chess.fen(); const mv = uciToMove(chess, uci); if (!mv) return false;
    let ex = null; try { const tac = describeTactic(fenB, uci); ex = explainOpponentMove(fenB, uci, botName, botPoss, tac.text); const no = Math.floor((g.moves.length + (g.startFen.split(' ')[1] === 'b' ? 1 : 0)) / 2) + 1; ex.label = `${no}${bot === 'w' ? '.' : '…'}${mv.san}`; } catch (e) { }
    g.moves.push(mv.from + mv.to + (mv.promotion || '')); g.info.push({ by: 'bot', ex }); persist();
    if (!quiet) { sound(mv.captured ? 'capture' : chess.inCheck() ? 'check' : 'move'); refresh(true); setCoach(exHtml(ex, mv.san) + (chess.inCheck() ? ' <b>Check!</b>' : ''), 'info'); startTurn(); }
    return true;
  }
  function exHtml(ex, san) {
    if (!ex) return `${botName} played <b>${san}</b>.`;
    if (human) return `<b class="k">${botName} played ${ex.label || ex.san}</b> — <span class="tag y">Why</span>${ex.why}.` + (ex.weakness ? ` <span class="tag w">Weak spot</span>${ex.weakness}${ex.plan ? ` → <b>plan:</b> ${ex.plan}` : ''}.` : '');
    return `<b class="k">${botName} played ${ex.label || ex.san}</b> — <span class="tag y">Why</span>${ex.why}.` +
      (ex.strength ? ` <span class="tag s">${master ? (botPoss === 'her' ? 'Her' : 'His') : 'Its'} strength</span>${ex.strength}.` : '') +
      (ex.weakness ? ` <span class="tag w">${master ? (botPoss === 'her' ? 'Her' : 'His') : 'Its'} weakness</span>${ex.weakness}${ex.plan ? ` → <b>your plan:</b> ${ex.plan}` : ''}.` : '');
  }
  // ◀ ▶: look back through the game without undoing anything
  let viewPly = null; let liveCoach = null;
  function fenAtPly(n) { const c = new Chess(g.startFen); for (let i = 0; i < n; i++) uciToMove(c, g.moves[i]); return c; }
  function view(n) {
    if (n != null && (n < 0 || n >= g.moves.length)) n = n < 0 ? 0 : null;
    if (n === viewPly) return;
    if (viewPly == null && n != null) liveCoach = { html: coach.querySelector('.coach-text').innerHTML, cls: coach.className.replace('coach', '').trim() };
    viewPly = n;
    if (n == null) { viewBar.classList.add('hidden'); top.classList.remove('hidden'); refresh(); if (liveCoach) setCoach(liveCoach.html, liveCoach.cls); liveCoach = null; return; }
    const c = fenAtPly(n); const hst = c.history({ verbose: true });
    const lm = n ? (() => { const t = fenAtPly(n - 1); const m = uciToMove(t, g.moves[n - 1]); return m && { from: m.from, to: m.to, san: m.san }; })() : null;
    board.setPosition(c.fen(), lm); board.setArrows([]); board.setMarks({}); drawCaptured(c); refresh.list && 0;
    const startBlack = g.startFen.split(' ')[1] === 'b'; const ply = n - 1 + (startBlack ? 1 : 0);
    const label = n ? `${Math.floor(ply / 2) + 1}${ply % 2 ? '…' : '.'}${lm.san}` : 'the start';
    viewBar.innerHTML = ''; viewBar.append(h('span', { html: `Looking back at <b>${label}</b>` }), h('button', { class: 'linkbtn', onclick: () => view(null), html: 'Back to game ' + icon('last', 'ti') }));
    viewBar.classList.remove('hidden'); top.classList.add('hidden');
    const inf = n ? g.info[n - 1] : null;
    if (!inf) setCoach('The starting position.');
    else if (inf.by === 'bot') setCoach(exHtml(inf.ex, lm.san), 'info');
    else setCoach(`<b>You played ${label}</b>${inf.cls ? ` — ${LABEL[inf.cls] || ''}.` : '.'} ${inf.cls && inf.cls !== 'best' && inf.cls !== 'ok' ? (inf.why || '') + (inf.better ? '<br>Better was ' + inf.better : '') : ''}`, inf.cls === 'blunder' ? 'bad' : inf.cls === 'mistake' ? 'warn' : 'good');
    [...movesEl.querySelectorAll('.mv')].forEach((el, i) => el.classList.toggle('at', i + 1 === n));
    posEl.textContent = `Move ${Math.ceil(n / 2)} of ${Math.ceil(g.moves.length / 2)}`;
  }
  async function rivalCard() {
    rivalBtn.classList.remove('speaks');
    const body = h('div', { class: 'm-detail' }, h('div', { class: 'center-t', html: medalHtml(master, 80) }),
      master ? h('div', { class: 'm-title center-t' }, master.title) : null,
      lastSay ? h('p', { class: 'm-quote' }, `“${lastSay}”`) : null,
      h('p', {}, master ? master.playStyle + '. ' + master.bio : spar ? `${spar.name}. ${spar.rec}` : 'A plain computer opponent with no personality.'),
      spar ? h('p', {}, h('b', {}, 'Your answer: '), spar.ans) : null,
      master ? h('p', {}, h('b', {}, 'How to beat them: '), master.beat) : null,
      h('p', { class: 'muted small' }, `Playing at about ${level.elo}${master ? ` (full strength ${master.elo})` : ''}.`));
    const v = await modal({ title: master ? master.name : spar ? spar.name : 'Practice bot', body, cls: 'sheet', buttons: [{ label: 'Board & pieces', value: 'look' }, { label: 'Close', value: null, cls: 'primary' }] });
    if (v === 'look') lookSheet(ctx, { master: g.master });
  }
  function setEval(cpWhite) { const p = winPct(me === 'w' ? cpWhite : -cpWhite); evalFill.style.height = p + '%'; }

  async function startTurn() {
    if (checkOver()) return;
    if (chess.turn() === bot) { if (remote) { busy = false; drawTurn(); return; } return botTurn(); }
    if (human) drawTurn();
    hintStage = 0; const my = ++token; busy = false;
    const f0 = chess.fen(); pre = await ctx.engine.analyse(f0, { depth: COACH_DEPTH, multipv: 2 }); pre.fen = f0;
    if (my !== token) return;
    const top1 = pre.lines[0]; if (top1) setEval(me === 'w' ? top1.cp : -top1.cp);
    // Opportunity alert: last bot move left something?
    if (set.pointChances && top1 && g.moves.length > 0) {
      const t = new Chess(chess.fen()); const before = material(t, me); for (const u of top1.pv.slice(0, 5)) if (!uciToMove(t, u)) break;
      const gain = material(t, me) - before;
      if (top1.type === 'mate' && top1.score > 0 && top1.score <= 3) { setCoach(`<b>Chance!</b> There’s a checkmate here in ${top1.score}. Look at every check.`, 'chance'); return; }
      if (gain >= 2 && pre.lines[1] && pre.lines[0].cp - pre.lines[1].cp > 120) { setCoach(`<b>Chance!</b> ${human ? nameOf(bot) : 'The computer'} just made a mistake. You can win material — look for checks, captures and threats.`, 'chance'); return; }
    }
  }

  async function userMove(uci) {
    if (busy || over) return; busy = true; const my = ++token;
    const fenBefore = chess.fen(); const mv = uciToMove(chess, uci); if (!mv) { busy = false; return; } lastUserMoveAt = Date.now();
    sound(mv.captured ? 'capture' : chess.inCheck() ? 'check' : 'move');
    g.moves.push(mv.from + mv.to + (mv.promotion || '')); refresh();
    if (chess.isGameOver()) { g.info.push({ by: 'me', cls: chess.isCheckmate() ? 'best' : 'ok', drop: 0, fen: fenBefore, uci }); persist(); sendMine(uci); checkOver(); return; }
    if (local && !g.coachOn) { g.info.push({ by: 'me', fen: fenBefore, uci }); persist(); busy = false; swapSides(); setCoach(`${nameOf(chess.turn() === 'w' ? 'b' : 'w')} played <b>${mv.san}</b>.`); startTurn(); return; }
    setCoach('<span class="thinking">Coach is checking your move…</span>');
    if (!pre || pre.fen !== fenBefore) { pre = await ctx.engine.analyse(fenBefore, { depth: COACH_DEPTH, multipv: 2 }); pre.fen = fenBefore; }
    const post = await ctx.engine.analyse(chess.fen(), { depth: COACH_DEPTH });
    if (my !== token) return;
    const bestLine = pre.lines[0]; const beforeCp = bestLine ? bestLine.cp : 0; const afterCp = post.lines[0] ? -post.lines[0].cp : (chess.isCheckmate() ? 100000 : 0);
    const drop = Math.max(0, winPct(beforeCp) - winPct(afterCp));
    const isBest = bestLine && bestLine.move.slice(0, 4) === uci.slice(0, 4);
    let cls = isBest ? 'best' : classify(drop);
    setEval(me === 'w' ? afterCp : -afterCp);
    const info = { by: 'me', fen: fenBefore, afterFen: chess.fen(), reply: post.lines[0] && post.lines[0].move, uci, cls, drop, best: bestLine && bestLine.move, bestPv: bestLine && bestLine.pv, replyPv: post.lines[0] && post.lines[0].pv, cpBefore: beforeCp, cpAfter: afterCp };
    const threatTxt = post.lines[0] ? explainThreat(chess.fen(), post.lines[0].pv, me, post.lines[0].type === 'mate' && post.lines[0].score > 0 ? post.lines[0].score : 0) : '';
    const betterTxt = bestLine && !isBest ? explainGood(fenBefore, bestLine.move, bestLine.pv) : '';
    info.why = threatTxt; info.better = betterTxt;

    if (cls === 'blunder' && set.safetyNet && !g.noNet) {
      sound('bad');
      board.setArrows(post.lines[0] ? [{ from: post.lines[0].move.slice(0, 2), to: post.lines[0].move.slice(2, 4), color: 'bad' }] : []);
      const choice = await modal({
        title: '✋ Hold on — that’s a blunder',
        body: h('div', {}, h('p', {}, threatTxt || 'This move loses a lot.'), h('p', { class: 'muted' }, 'Take it back and look again: checks, captures, threats.')),
        buttons: [{ label: '↩️ Take it back', value: 'back', cls: 'primary' }, { label: 'Play it anyway', value: 'play' }], dismissable: false,
      });
      if (my !== token) return;
      if (choice === 'back') {
        chess.undo(); g.moves.pop(); refresh(); busy = false; setCoach('Good call. What does their next move threaten? Find a safer move. (Tap 💡 if you’re stuck.)', 'warn');
        info.takenBack = true; g.netSaves = (g.netSaves || 0) + 1; persist(); return;
      }
    }
    g.info.push(info); persist();
    if (cls === 'blunder') say('blunder', .8);
    // coach message
    const d = describeTactic(fenBefore, uci);
    if (cls === 'best') setCoach(`<b>Best move!</b> ${d.text ? cap(d.text) + '.' : praise(d.tags)}`, 'good');
    else if (cls === 'ok') setCoach(d.tags.length ? `${praise(d.tags)} ${cap(d.text)}.` : praise([]), 'good');
    else if (cls === 'inaccuracy') setCoach(`<b>Inaccuracy.</b> Not terrible, but there was better. ${betterTxt ? 'Stronger was ' + betterTxt : ''}`, 'info');
    else setCoach(`<b>${LABEL[cls]}.</b> ${threatTxt} ${betterTxt ? '<br>Better was ' + betterTxt : ''}`, cls === 'blunder' ? 'bad' : 'warn');
    if (cls === 'mistake' || cls === 'blunder') { saveMistake(info); board.setArrows([bestLine && { from: bestLine.move.slice(0, 2), to: bestLine.move.slice(2, 4), color: 'good' }, post.lines[0] && { from: post.lines[0].move.slice(0, 2), to: post.lines[0].move.slice(2, 4), color: 'bad' }].filter(Boolean)); }
    if (human) { sendMine(uci); if (checkOver()) return; if (local) { busy = false; swapSides(); appendCoach(`<div class="small" style="margin-top:4px"><b>${nameOf(me)}</b>, it’s your move.</div>`); startTurn(); } else { busy = false; drawTurn(); } return; }
    if (checkOver()) return;
    if (my !== token) return;
    botTurn(cls === 'best' || cls === 'ok' || cls === 'inaccuracy' ? 0 : 1500);
  }

  async function botTurn(extra = 0) {
    busy = true; const my = ++token;
    const u = bookBot ? await masterMove(ctx.engine, chess, level, bookBot, fromStart ? sanList() : ['?'], bot) : await botMove(ctx.engine, chess, level);
    if (my !== token || !u) return;
    const pace = master ? Math.max(0.6, Math.min(1.35, master.ai.thinkingTimeMs / 1500)) : 1;
    const wait = oppDelay() * pace + extra - (Date.now() - (lastUserMoveAt || Date.now()));
    if (wait > 0) { await sleep(wait); if (my !== token) return; }
    const fenB = chess.fen(); const mv = uciToMove(chess, u); if (!mv) return;
    // Why did the computer play this? (what it achieves + strength and weakness of its position)
    let ex = null; try { const tac = describeTactic(fenB, u); ex = explainOpponentMove(fenB, u, botName, botPoss, tac.text); } catch (e) { }
    const no = Math.floor((g.moves.length + (g.startFen.split(' ')[1] === 'b' ? 1 : 0)) / 2) + 1;
    if (ex) ex.label = `${no}${bot === 'w' ? '.' : '…'}${mv.san}`;
    g.moves.push(mv.from + mv.to + (mv.promotion || '')); g.info.push({ by: 'bot', ex }); persist();
    sound(mv.captured ? 'capture' : chess.inCheck() ? 'check' : 'move');
    refresh(true);
    const remark = chess.inCheck() ? say('check', .7) : mv.captured ? say('capture', .45) : null;
    const keepCoach = coach.classList.contains('bad') || coach.classList.contains('warn') || coach.classList.contains('info');
    const theyTxt = (remark ? `<i class="m-say">“${remark}”</i><br>` : '') + exHtml(ex, mv.san) + (chess.inCheck() ? ' <b>Check!</b> Deal with the check first.' : '');
    if (pendingOpeningNote) { setCoach(`${theyTxt}<br>${pendingOpeningNote}`, 'chance'); pendingOpeningNote = null; }
    else if (keepCoach) appendCoach(`<div class="muted small" style="margin-top:4px">${theyTxt}</div>`);
    else setCoach((coach.classList.contains('good') ? coach.querySelector('.coach-text').innerHTML + '<br>' : '') + theyTxt, coach.classList.contains('good') ? 'good' : '');
    busy = false; startTurn();
  }

  function saveMistake(info) {
    if (!info.best || !info.bestPv) return;
    const sol = info.bestPv.slice(0, info.bestPv.length >= 3 ? 3 : 1);
    const tags = describeTactic(info.fen, info.best).tags;
    st.myPuzzles.unshift({ id: 'm_' + Date.now(), fen: info.fen, solution: sol, rating: Math.max(400, st.rating), themes: tags.length ? tags.map(t => t.replace(/ /g, '')) : ['blunderFix'], source: 'mine', note: info.why });
    if (st.myPuzzles.length > 200) st.myPuzzles.pop();
    save();
  }

  function sendMine(uci) {
    if (MODE === 'online') net.send({ t: 'move', uci, n: g.moves.length });
    if (MODE === 'corr') { const c2 = new Chess(chess.fen()); const done = c2.isGameOver(); sendCorr(g, done ? `Our Royal Gambit game is over — tap to see the final position ♞` : `My move in our Royal Gambit game ♞ Your turn — tap to reply:`); }
  }
  function checkOver() {
    if (!chess.isGameOver() && !g.resigned && !g.drawn) return false;
    over = true; busy = true; persist();
    let result, msg;
    if (human) {
      if (g.resigned) { result = g.resigned === 'them' ? 'win' : 'loss'; msg = g.resigned === 'them' ? `${nameOf(bot)} resigned — you win! 🎉` : local ? `${nameOf(me)} resigned. ${nameOf(bot)} wins!` : 'You resigned.'; }
      else if (g.drawn) { result = 'draw'; msg = 'Draw agreed.'; }
      else if (chess.isCheckmate()) { const winner = chess.turn() === 'w' ? 'b' : 'w'; result = winner === me ? 'win' : 'loss'; msg = local ? `Checkmate — ${nameOf(winner)} wins! 🎉` : result === 'win' ? 'Checkmate — you won! 🎉' : `Checkmate. ${nameOf(bot)} won this one.`; if (local) result = 'win'; }
      else { result = 'draw'; msg = chess.isStalemate() ? 'Stalemate — it’s a draw.' : 'Draw.'; }
      sound(result === 'win' ? 'good' : 'end'); finishPeople(result, msg); return true;
    }
    if (g.resigned) { result = 'loss'; msg = 'You resigned.'; }
    else if (chess.isCheckmate()) { result = chess.turn() === me ? 'loss' : 'win'; msg = result === 'win' ? 'Checkmate — you won! 🎉' : `Checkmate. ${master ? master.name : 'The computer'} won this one.`; }
    else { result = 'draw'; msg = chess.isStalemate() ? 'Stalemate — it’s a draw.' : chess.isThreefoldRepetition() ? 'Draw by repetition.' : chess.isInsufficientMaterial() ? 'Draw — not enough material to checkmate.' : 'Draw.'; }
    sound(result === 'win' ? 'good' : 'end');
    finishGame(result, msg);
    return true;
  }

  // Games between people: no rating change, but the game goes into your history for review
  function finishPeople(result, msg) {
    const mine = g.info.filter(i => i.by === 'me' && i.drop != null);
    const acc = mine.length ? Math.round(mine.reduce((a, i) => a + Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * i.drop) - 3.1669)), 0) / mine.length) : 0;
    if (!g.recorded) { g.recorded = 1; st.games.push({ t: Date.now(), result, color: me, level: null, mode: MODE, opp: local ? `${nameOf('w')} vs ${nameOf('b')}` : nameOf(bot), accuracy: acc, blunders: mine.filter(i => i.cls === 'blunder').length, mistakes: mine.filter(i => i.cls === 'mistake').length, moves: g.moves.length, moveList: g.moves, startFen: g.startFen, info: g.info.map(i => ({ by: i.by, cls: i.cls, fen: i.fen, uci: i.uci, best: i.best, bestPv: i.bestPv, why: i.why, better: i.better, drop: i.drop, ex: i.ex })) }); if (st.games.length > 100) st.games.shift(); }
    if (MODE === 'local') st.current = null; save(); drawTurn();
    const stage = h('div', { class: 'knight-stage' }); const knight = result === 'win' ? knightVideo(stage, 'loop') : null;
    modal({ title: msg, body: h('div', {}, knight ? stage : null, h('p', { class: 'muted small' }, `${Math.ceil(g.moves.length / 2)} moves. Games with friends don’t change your rating.`)),
      buttons: [{ label: '🔍 Review game', value: 'review', cls: 'primary' }, { label: 'Look back at the moves', value: 'look' }, local ? { label: '⇅ Rematch (swap colors)', value: 'again' } : { label: 'Play a Friend', value: 'friend' }, { label: 'Home', value: 'home' }] })
      .then(v => { if (knight) knight.stop(); if (v === 'review') ctx.go('review', { index: st.games.length - 1 }); else if (v === 'look') view(Math.max(0, g.moves.length - 1)); else if (v === 'again') ctx.go('play-game', { local: 1, names: { w: g.names.b, b: g.names.w }, sit: g.sit, coach: g.coachOn, net: g.net }); else if (v === 'friend') ctx.go('friend'); else if (v === 'home') ctx.go('home'); });
  }
  function finishGame(result, msg) {
    const mine = g.info.filter(i => i.by === 'me' && i.drop != null);
    const acc = mine.length ? Math.round(mine.reduce((a, i) => a + Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * i.drop) - 3.1669)), 0) / mine.length) : 0;
    const blunders = mine.filter(i => i.cls === 'blunder').length, mistakes = mine.filter(i => i.cls === 'mistake').length;
    const score = result === 'win' ? 1 : result === 'draw' ? .5 : 0;
    const parting = master && result !== 'draw' ? taunt(master, result === 'loss' ? 'victory' : 'defeat') : null; if (parting) lastSay = parting;
    const exp = 1 / (1 + 10 ** ((level.elo - st.rating) / 400)); const K = st.games.length < 10 ? 40 : 24;
    const prevAuto = master && st.masterElo ? st.masterElo[master.id] : undefined; if (master && g.auto) bumpAuto(master, st, result);
    const old = st.rating; if (!g.title) { st.rating = Math.max(100, Math.round(st.rating + K * (score - exp))); st.ratingHistory.push({ t: Date.now(), r: st.rating }); }
    const rec = { t: Date.now(), result, color: me, level: level.elo, master: g.master || null, accuracy: acc, blunders, mistakes, moves: g.moves.length, netSaves: g.netSaves || 0, moveList: g.moves, startFen: g.startFen, info: g.info.map(i => ({ by: i.by, cls: i.cls, fen: i.fen, afterFen: i.afterFen, reply: i.reply, ex: i.ex, uci: i.uci, best: i.best, bestPv: i.bestPv, why: i.why, better: i.better, drop: i.drop })) };
    try { noteOpening(curOpening, me); } catch (e) { }
    st.games.push(rec); if (st.games.length > 100) st.games.shift(); st.current = null;
    g.finished = { old, prevAuto, histLen: st.ratingHistory.length, reached: !!st.reached1000 }; save();
    setCoach(`<b>${msg}</b>`, result === 'win' ? 'good' : '');
    const diff = st.rating - old;
    // Reaching 1000 for the first time is a one-time celebration.
    const milestone = !g.title && old < 1000 && st.rating >= 1000 && !st.reached1000;
    if (milestone) { st.reached1000 = Date.now(); save(); }
    // After a WIN (or reaching 1000): the crowned knight breathes smoke on a dark background.
    const stage = (result === 'win' || milestone) ? h('div', { class: 'knight-stage' }) : null;
    let knight = null; if (stage) { try { knight = knightVideo(stage, 'loop'); } catch (e) { } }
    modal({
      title: milestone ? '🏆 You reached 1000!' : msg, cls: stage ? 'win' : '',
      body: h('div', {}, stage, parting ? h('p', { class: 'm-quote' }, `“${parting}” — ${master.name}`) : null, h('div', { class: 'stat-row' }, stat('Accuracy', acc + '%'), stat('Blunders', blunders), stat('Mistakes', mistakes)),
        milestone ? h('p', { class: 'goal-msg' }, `${msg} Your rating is now ${st.rating}. You hit your goal — next stop: 1200.`) : null,
        !g.title && !milestone ? h('p', {}, `Your estimated rating: ${st.rating} (${diff >= 0 ? '+' : ''}${diff}).`) : null,
        g.netSaves ? h('p', { class: 'muted small' }, `The Safety Net saved you ${g.netSaves} time${g.netSaves > 1 ? 's' : ''}. Your goal: catch those yourself before the net does.`) : null),
      buttons: [{ label: '🔍 Review game', value: 'review', cls: 'primary' }, { label: '↩️ Take back & keep playing', value: 'back' }, { label: 'Look back at the moves', value: 'look' }, { label: 'New game', value: 'new' }, { label: 'Home', value: 'home' }],
    }).then(v => { if (knight) knight.stop(); if (v === 'back') takeBack(); else if (v === 'look') view(Math.max(0, g.moves.length - 1)); else if (v === 'review') ctx.go('review', { index: st.games.length - 1 }); else if (v === 'new') ctx.go('play'); else if (v === 'home') ctx.go('home'); });
  }

  async function hint() {
    if (over || chess.turn() !== me || busy) return;
    if (!pre || pre.fen !== chess.fen()) { const f0 = chess.fen(); pre = await ctx.engine.analyse(f0, { depth: COACH_DEPTH, multipv: 2 }); pre.fen = f0; }
    const b = pre.lines[0]; if (!b) return; hintStage++;
    if (hintStage === 1) { board.setMarks({ ...board.marks, [b.move.slice(0, 2)]: 'hint' }); setCoach(`Hint: think about your <b>${NAME[chess.get(b.move.slice(0, 2)).type]}</b> on ${b.move.slice(0, 2)}. Tap 💡 again for the move and the idea behind it.`, 'info'); }
    else {
      board.setArrows([{ from: b.move.slice(0, 2), to: b.move.slice(2, 4), color: 'good' }]);
      const fen = chess.fen(); let thr = null; const nf = nullMoveFen(fen);
      if (nf) { const r = await ctx.engine.analyse(nf, { depth: 8 }); thr = threatInfo(nf, r.lines[0]); }
      const L = teach(fen, b.move, b.pv, thr);
      setCoach(`💡 <b>Best move: ${L.san}</b> (green arrow). ${L.why}`, 'info');
      hintSheet(L, fen, b.move, me);
    }
  }
  async function threat() {
    if (over || chess.turn() !== me) return;
    const nf = nullMoveFen(chess.fen()); if (!nf) { setCoach('You’re in check — the threat is to your king! Move it, block, or capture the checking piece.', 'warn'); return; }
    setCoach('<span class="thinking">Looking for their threat…</span>');
    const r = await ctx.engine.analyse(nf, { depth: 9 }); const l = r.lines[0];
    if (!l) return;
    const d = describeTactic(nf, l.move); const mv = uciToMove(new Chess(nf), l.move);
    const t = new Chess(nf); const b0 = material(t, me); for (const u of l.pv.slice(0, 4)) if (!uciToMove(t, u)) break; const loss = b0 - material(t, me);
    if (l.type === 'mate' && l.score > 0) setCoach(`<b>Danger!</b> They threaten checkmate starting with ${mv.san}. Defend your king!`, 'bad');
    else if (loss >= 2 || (d.tags.length && d.tags[0] !== 'castle')) setCoach(`If it were their turn, they’d play <b>${mv.san}</b>${d.text ? ': ' + d.text : ''}. ${loss >= 1 ? `That would cost you about ${loss} point${loss > 1 ? 's' : ''}.` : ''}`, 'warn');
    else setCoach('No big threat right now. Use the time to improve your worst piece or castle.', 'good');
    board.setArrows([{ from: l.move.slice(0, 2), to: l.move.slice(2, 4), color: 'bad' }]);
  }
  function takeBack() {
    if (over) {
      // Taking back after the game ended: undo the result so it can be played on (and recorded again later)
      const f = g.finished; if (!f) return;
      if (st.games.length && st.games[st.games.length - 1].moveList === g.moves) st.games.pop();
      st.rating = f.old; st.ratingHistory.length = Math.min(st.ratingHistory.length, f.histLen - (g.title ? 0 : 1));
      if (master) { st.masterElo = st.masterElo || {}; if (f.prevAuto === undefined) delete st.masterElo[master.id]; else st.masterElo[master.id] = f.prevAuto; }
      if (!f.reached) st.reached1000 = 0;
      over = false; g.resigned = false; g.finished = null;
      if (chess.isGameOver() && chess.turn() !== me) { chess.undo(); g.moves.pop(); g.info.pop(); } // undo my finishing move
      else { const n = chess.turn() === me ? 2 : 1; for (let i = 0; i < n && g.moves.length; i++) { chess.undo(); g.moves.pop(); g.info.pop(); } }
      token++; busy = false; persist(); refresh(); setCoach('Game reopened — the result was undone. Your move.'); pre = null;
      if (chess.turn() === bot) botTurn(); else startTurn();
      return;
    }
    if (viewPly != null) view(null);
    if (remote) { toast('Take back isn’t available in games with a friend on another phone.'); return; }
    if (local) { if (!g.moves.length || over) return; token++; chess.undo(); g.moves.pop(); g.info.pop(); busy = false; persist(); swapSides(); setCoach(`Move taken back. ${nameOf(me)}, it’s your move.`); startTurn(); return; }
    token++;
    let n = chess.turn() === me ? 2 : 1; if (g.moves.length < n) n = g.moves.length;
    for (let i = 0; i < n; i++) { chess.undo(); g.moves.pop(); g.info.pop(); }
    busy = false; persist(); refresh(); setCoach('Move taken back. Your move.'); pre = null;
    if (chess.turn() === bot) botTurn(); else startTurn();
  }
  async function menu() {
    const cm = set.coordsMode || 'edge';
    const v = await modal({ title: 'Game menu', body: '', buttons: [{ label: '🎨 Board & pieces', value: 'look' }, { label: `🔤 Coordinates: ${cm === 'edge' ? 'around the board' : cm === 'in' ? 'on the squares' : 'off'}`, value: 'coords' }, { label: '🔄 Flip board', value: 'flip' }, { label: set.sound ? '🔊 Sound: On' : '🔈 Sound: Off', value: 'sound' }, { label: set.vibrate ? '📳 Vibration: On' : '📴 Vibration: Off', value: 'vib' }, { label: set.evalBar ? 'Hide eval bar' : 'Show eval bar', value: 'eval' }, ...(MODE === 'corr' ? [{ label: '📨 Send the game link again', value: 'resend' }] : []), ...(remote ? [] : [{ label: '↩️ Take back', value: 'takeback' }]), { label: '🏳️ Resign', value: 'resign' }, { label: 'Close', value: null }] });
    if (v === 'sound') { set.sound = !set.sound; save(); toast(set.sound ? 'Sounds on' : 'Sounds off'); }
    if (v === 'vib') { set.vibrate = !set.vibrate; save(); toast(set.vibrate ? (navigator.vibrate ? 'Vibration on' : 'Vibration on (works on Android only)') : 'Vibration off'); }
    if (v === 'flip') board.flip();
    if (v === 'look') lookSheet(ctx, { master: g.master });
    if (v === 'coords') { set.coordsMode = cm === 'edge' ? 'in' : cm === 'in' ? 'off' : 'edge'; save(); toast('Coordinates: ' + (set.coordsMode === 'edge' ? 'around the board' : set.coordsMode === 'in' ? 'on the squares' : 'off')); persist(); ctx.go('play-game', { resume: true }); }
    if (v === 'takeback') takeBack();
    if (v === 'resend') sendCorr(g, chess.turn() === me ? `Our Royal Gambit game ♞ (it’s my move):` : `My move in our Royal Gambit game ♞ Your turn — tap to reply:`);
    if (v === 'eval') { set.evalBar = !set.evalBar; save(); evalBar.classList.toggle('hidden', !set.evalBar); }
    if (v === 'resign' && !over) { g.resigned = local ? 'me' : 'me'; token++; if (MODE === 'online') net.send({ t: 'resign' }); if (MODE === 'corr') g.over = 'resign'; checkOver(); if (MODE === 'corr') sendCorr(g, `I resigned our Royal Gambit game — well played! ♞`); }
  }
  function choosePromo(c) {
    return modal({ title: 'Promote to…', body: '', buttons: [['q', 'Queen'], ['r', 'Rook'], ['b', 'Bishop'], ['n', 'Knight']].map(([v, l]) => ({ label: l, value: v })) });
  }

  refresh();
  if (spar && !g.moves.length) pendingOpeningNote = `<b>Opening sparring: ${spar.name}.</b> ${spar.rec} <span class="muted">Tap the Opening button for your answer.</span>`;
  if (pendingOpeningNote && chess.turn() === me) { setCoach(pendingOpeningNote, 'chance'); pendingOpeningNote = null; }
  else if (human && !g.moves.length) setCoach(local ? `${nameOf('w')} has White and moves first. Pass the phone after each move.` : chess.turn() === me ? `You have White against ${nameOf(bot)}. Make your first move!` : `You have Black. ${nameOf(bot)} moves first.`);
  else if (human && g.info.length && g.info[g.info.length - 1].by !== 'me' && chess.turn() === me) {
    // Explain the friend's latest move (by text links arrive without explanations)
    const n = g.moves.length; const c0 = fenAtPly(n - 1); const u = g.moves[n - 1]; let ex = g.info[n - 1] && g.info[n - 1].ex;
    if (!ex) { try { const tac = describeTactic(c0.fen(), u); ex = explainOpponentMove(c0.fen(), u, botName, botPoss, tac.text); const ply = n - 1 + (g.startFen.split(' ')[1] === 'b' ? 1 : 0); ex.label = `${Math.floor(ply / 2) + 1}${ply % 2 ? '…' : '.'}${ex.san}`; g.info[n - 1] = { by: 'bot', ex }; persist(); } catch (e) { } }
    if (ex) setCoach(exHtml(ex, ex.san), 'info');
  }
  else if (!g.moves.length && me === 'b') setCoach('You have Black. The computer moves first.');
  else if (!g.moves.length && g.startFen === new Chess().fen()) setCoach('You have White. Make your first move! (Tip: e4 or d4 take the center.)');
  else if (!g.moves.length) setCoach(`Your move${g.title ? ` — continue the ${g.title}` : ''}.`);
  if (g.info) g.info.forEach((x, i) => { if (x && x.by === '?') x.by = ((i + (g.startFen.split(' ')[1] === 'b' ? 1 : 0)) % 2 === 0 ? 'w' : 'b') === g.color ? 'me' : 'bot'; });
  if (human) drawTurn();
  if (MODE === 'corr' && g.over && !g.recorded) { if (g.over === 'draw') g.drawn = true; else if (g.over === 'resign' && !g.resigned) g.resigned = 'them'; }
  if (MODE === 'corr' && g.recorded) { over = true; busy = true; }
  if (MODE === 'online') {
    // Live: messages from the other phone
    net.on('status', () => drawTurn());
    net.on('open', () => { net.send({ t: 'sync', n: g.moves.length }); drawTurn(); });
    net.on('data', d => {
      if (!d || !d.t) return;
      if (d.t === 'move') { if (d.n === g.moves.length + 1 && chess.turn() === bot) applyRemote(d.uci); else if (d.n > g.moves.length + 1) net.send({ t: 'sync', n: g.moves.length }); }
      else if (d.t === 'sync') { if (g.moves.length > d.n) net.send({ t: 'state', g: { moves: g.moves } }); }
      else if (d.t === 'state' && d.g && d.g.moves && d.g.moves.length > g.moves.length && d.g.moves.slice(0, g.moves.length).join() === g.moves.join()) { const add = d.g.moves.slice(g.moves.length); add.forEach((u, i) => applyRemote(u, i < add.length - 1)); }
      else if (d.t === 'hello' && st.online.role === 'host') { g.names[bot] = d.name || g.names[bot]; net.send({ t: 'state', g: { names: g.names, startFen: g.startFen, moves: g.moves, color: bot } }); drawTurn(); }
      else if (d.t === 'resign' && !over) { g.resigned = 'them'; checkOver(); }
      else if (d.t === 'draw?' && !over) modal({ title: `${nameOf(bot)} offers a draw`, body: 'Accept the draw?', buttons: [{ label: 'Accept', value: 'y', cls: 'primary' }, { label: 'Keep playing', value: null }] }).then(v => { if (v === 'y') { net.send({ t: 'draw-yes' }); g.drawn = true; checkOver(); } else net.send({ t: 'draw-no' }); });
      else if (d.t === 'draw-yes' && !over) { g.drawn = true; checkOver(); }
      else if (d.t === 'draw-no') toast(`${nameOf(bot)} wants to play on.`);
    });
    ctx.onLeave(() => net.off());
    if (net.liveStatus() !== 'connected') (st.online.role === 'host' ? net.host(st.online.code) : net.join(st.online.code)).catch(() => drawTurn());
    else net.send({ t: 'sync', n: g.moves.length });
  }
  startTurn();
}

const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const stat = (l, v) => h('div', { class: 'stat' }, h('b', {}, v), h('span', {}, l));

// ── Game review ──
export function reviewView(root, ctx, params) {
  const st = S(); const game = st.games[params.index ?? st.games.length - 1];
  if (!game) { root.append(h('p', {}, 'No game to review.')); return; }
  const key = game.info.map((inf, i) => ({ ...inf, ply: i })).filter(i => i.by === 'me' && ['blunder', 'mistake', 'inaccuracy'].includes(i.cls));
  key.sort((a, b) => b.drop - a.drop);
  const top = key.slice(0, 6).sort((a, b) => a.ply - b.ply);
  root.append(h('h1', {}, 'Game review'), h('div', { class: 'stat-row' }, stat('Result', game.result === 'win' ? 'Win' : game.result === 'loss' ? 'Loss' : 'Draw'), stat('Accuracy', game.accuracy + '%'), stat('Blunders', game.blunders), stat('Mistakes', game.mistakes)));
  if (!top.length) { root.append(h('div', { class: 'card good' }, h('b', {}, 'No big mistakes this game. Excellent!'), h('p', {}, 'Keep it up. Try a stronger level next time.'))); }
  else {
    root.append(h('p', { class: 'muted' }, `Your ${top.length} most important moments. Each is saved to Puzzles → My mistakes so you can practice it.`));
    let idx = 0;
    const boardEl = h('div'); const text = h('div', { class: 'card review-text' }); const nav = h('div', { class: 'row' });
    root.append(boardEl, text, nav);
    const board = new Board(boardEl, { orientation: game.color, coords: st.settings.coords, movable: () => null });
    ctx.onLeave(() => board.destroy());
    const show = () => {
      const k = top[idx]; board.setPosition(k.fen); const ar = [];
      if (k.uci) ar.push({ from: k.uci.slice(0, 2), to: k.uci.slice(2, 4), color: 'bad' });
      if (k.best) ar.push({ from: k.best.slice(0, 2), to: k.best.slice(2, 4), color: 'good' });
      board.setArrows(ar);
      const c = new Chess(k.fen); const played = uciToMove(c, k.uci);
      text.innerHTML = ''; text.append(h('div', { class: 'tag c-' + k.cls }, LABEL[k.cls] + ` · move ${Math.floor(k.ply / 2) + 1}`), h('p', {}, h('b', {}, `You played ${played ? played.san : k.uci} (red arrow).`), ' ', k.why || ''), k.better ? h('p', {}, h('b', {}, 'Better (green arrow): '), k.better) : null);
      nav.innerHTML = ''; nav.append(h('button', { class: 'btn', disabled: idx === 0, onclick: () => { idx--; show(); } }, '← Prev'), h('span', { class: 'muted' }, `${idx + 1} / ${top.length}`), h('button', { class: 'btn', disabled: idx === top.length - 1, onclick: () => { idx++; show(); } }, 'Next →'));
    };
    show();
  }
  root.append(h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: () => ctx.go('puzzle', { cat: 'mine' }) }, '🔁 Practice my mistakes'), h('button', { class: 'btn', onclick: () => ctx.go('play') }, 'New game')));
}
