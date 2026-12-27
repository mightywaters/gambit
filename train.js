// Openings, middlegame lessons, endgame lessons + drills, and the puzzle trainer.
import { Chess } from './chess.js';
import { Board, boardFrame } from './board.js';
import { h, modal, toast, sound, icon } from './ui.js';
import { S, save } from './store.js';
import { OPENINGS, OPENING_GROUPS, parseLine } from './openings.js';
import { MIDDLEGAME, PUZZLE_SEEDS } from './middlegame.js';
import { ENDGAMES, PAWN_DRILLS, randomDrill } from './endgame.js';
import { CATEGORIES, ALL_CATS, THEME_NAMES, THEME_TIPS, nextPuzzle, updatePuzzleRating, recordResult, builtIn, saveForOffline, dailyPuzzle, markSeen, weakProfile, WEAK_LABEL } from './puzzles.js';
import { PUZZLE_DATA } from './puzzledata.js';
import { uciToMove, describeTactic, explainGood } from './coach.js';
import { LEVELS } from './engine.js';
import { coachBox, oppDelay } from './lessonui.js';
import { teach, teachHtml, threatInfo } from './teach.js';
import { cardResult, dueCards } from './trainer.js';
import { nullMoveFen } from './coach.js';

const sleep = ms => new Promise(r => setTimeout(r, ms));
const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
function miniBoard(fen, orientation = 'w', arrows = []) {
  const el = h('div', { class: 'mini' }); const b = new Board(el, { orientation, coords: false, movable: () => null }); b.setPosition(fen); b.setArrows(arrows); b.destroy(); return el;
}

// ───────────── OPENINGS ─────────────
export function openingsHome(root, ctx) {
  const st = S();
  root.append(h('h1', {}, 'Openings'), h('p', { class: 'muted' }, 'Pick one opening as White and one answer each to 1.e4 and 1.d4 as Black. Learn the ideas, not just the moves.'));
  for (const g of OPENING_GROUPS) {
    root.append(h('h2', { class: 'sec' }, g.title), h('p', { class: 'muted small' }, g.blurb));
    const list = h('div', { class: 'list' });
    for (const o of OPENINGS.filter(o => o.group === g.id)) {
      const s = st.openingStats[o.id];
      list.append(h('button', { class: 'item', onclick: () => ctx.go('opening', { id: o.id }) }, h('span', { class: 'item-ic' }, o.side === 'w' ? '♔' : '♚'), h('div', {}, h('b', {}, o.name), h('div', { class: 'muted small' }, o.summary.slice(0, 90) + '…')), s ? h('span', { class: 'badge' }, s.perfect ? '★' : '✓') : null));
    }
    root.append(list);
  }
}

export function openingView(root, ctx, { id }) {
  const o = OPENINGS.find(x => x.id === id); if (!o) return;
  root.append(h('h1', {}, o.name), h('p', {}, o.summary), h('div', { class: 'card' }, h('h3', {}, 'Key ideas'), h('ul', {}, o.ideas.map(i => h('li', {}, i)))));
  root.append(h('h2', { class: 'sec' }, 'Lines'));
  o.lines.forEach((l, i) => root.append(h('div', { class: 'card line' }, h('b', {}, l.name), h('div', { class: 'muted small mono' }, sanLine(parseLine(l.moves))),
    h('div', { class: 'row' }, h('button', { class: 'btn', onclick: () => ctx.go('opening-line', { id, line: i, mode: 'watch' }) }, '▶ Watch'), h('button', { class: 'btn primary', onclick: () => ctx.go('opening-line', { id, line: i, mode: 'practice' }) }, '🎯 Practice')))));
  root.append(h('button', { class: 'btn big', onclick: () => ctx.go('opening-line', { id, line: Math.floor(Math.random() * o.lines.length), mode: 'practice', random: true }) }, '🎲 Practice a random line'));
}
function sanLine(mv) { return mv.map((m, i) => (i % 2 === 0 ? (i / 2 + 1) + '. ' : '') + m.san).join(' '); }

export function openingLine(root, ctx, { id, line, mode, drill }) {
  const st = S(); const o = OPENINGS.find(x => x.id === id); const L = o.lines[line]; const mv = parseLine(L.moves);
  let practiceMove = () => { }; let ply = 0; const chess = new Chess(); let mistakes = 0; let busy = false;
  root.append(h('h1', { class: 'small-h' }, `${o.name}`), h('div', { class: 'muted small' }, L.name));
  const { el: note, set: setNote, append: appendNote } = coachBox('📖');
  const BF = boardFrame(); const boardEl = BF.inner; const ctrls = h('div', { class: 'tools' });
  root.append(note, BF.el, ctrls);
  const board = BF.attach(new Board(boardEl, { frame: false, orientation: o.side, coords: BF.inSquares, animate: st.settings.animate, movable: () => mode === 'practice' && !busy && chess.turn() === o.side && ply < mv.length ? o.side : null, onMove: (f, t, p) => practiceMove(f, t, p) }));
  ctx.onLeave(() => board.destroy());
  const last = () => { const hs = chess.history({ verbose: true }); const l = hs[hs.length - 1]; return l ? { from: l.from, to: l.to } : null; };
  const goTo = (n, anim) => { chess.reset(); for (let i = 0; i < n; i++) chess.move(mv[i].san); ply = n; board.setPosition(chess.fen(), last(), anim); board.setArrows([]); };

  if (mode === 'watch') {
    const show = (anim) => { setNote(ply === 0 ? `Tap <b>Next</b> to step through. You play ${o.side === 'w' ? 'White' : 'Black'}.` : `<b>${moveLabel(ply - 1)}</b> ${mv[ply - 1].comment || ''}`); };
    const moveLabel = i => `${Math.floor(i / 2) + 1}${i % 2 ? '…' : '.'} ${mv[i].san}`;
    let auto = null;
    ctrls.append(h('button', { class: 'btn tool', onclick: () => { goTo(0); show(); } }, '⏮'), h('button', { class: 'btn tool', onclick: () => { if (ply > 0) { goTo(ply - 1); show(); } } }, '◀ Back'),
      h('button', { class: 'btn tool primary', onclick: () => { if (ply < mv.length) { goTo(ply + 1, true); show(); } } }, 'Next ▶'),
      h('button', { class: 'btn tool', onclick: e => { if (auto) { clearInterval(auto); auto = null; e.target.textContent = '⏯ Auto'; return; } e.target.textContent = '⏸ Stop'; auto = setInterval(() => { if (ply >= mv.length) { clearInterval(auto); auto = null; return; } goTo(ply + 1, true); show(); }, 2600); } }, '⏯ Auto'));
    ctx.onLeave(() => auto && clearInterval(auto));
    root.append(h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: () => ctx.go('opening-line', { id, line, mode: 'practice' }) }, '🎯 Now practice it')));
    goTo(0); show();
  } else {
    ctrls.append(h('button', { class: 'btn tool', onclick: () => { mistakes = 0; goTo(0); step(); } }, '🔄 Restart'), h('button', { class: 'btn tool', onclick: () => showAnswer() }, '💡 Show move'),
      h('button', { class: 'btn tool', onclick: () => ctx.go('play-game', { color: o.side, level: Math.max(1, LEVELS.findIndex(l => l.elo >= st.rating)), fen: chess.fen(), title: o.name }) }, '🤖 Play on'));
    const showAnswer = () => { if (ply >= mv.length) return; const c = new Chess(chess.fen()); const m = c.move(mv[ply].san); board.setArrows([{ from: m.from, to: m.to, color: 'good' }]); mistakes++; };
    const step = async () => {
      if (ply >= mv.length) return finish();
      if (chess.turn() !== o.side) { busy = true; await sleep(Math.max(700, oppDelay() * 0.6)); const m = chess.move(mv[ply].san); ply++; board.setPosition(chess.fen(), { from: m.from, to: m.to }, true); sound('move'); setNote(`They play <b>${m.san}</b>. ${mv[ply - 1].comment || ''}<br><span class="muted">Your move.</span>`); busy = false; if (ply >= mv.length) finish(); }
      else if (ply === 0) setNote(`Play the first move of the ${o.name}.`);
    };
    window._olStep = step;
    practiceMove = async function (f, t, p) {
      const expected = new Chess(chess.fen()).move(mv[ply].san);
      if (expected.from === f && expected.to === t) {
        chess.move(mv[ply].san); ply++; board.setPosition(chess.fen(), last()); board.setArrows([]); sound('move');
        setNote(`✅ <b>${expected.san}</b> — ${mv[ply - 1].comment || 'correct.'}`, 'good');
        await sleep(900); step();
      } else {
        mistakes++; sound('bad');
        const tryM = new Chess(chess.fen()).move({ from: f, to: t, promotion: p || 'q' });
        board.setPosition(chess.fen(), last());
        setNote(`Not this line. ${tryM ? `<b>${tryM.san}</b> isn’t the move we’re learning here.` : ''} Try again — or tap 💡.`, 'warn');
      }
    };
    const finish = () => {
      const s = st.openingStats[id] || (st.openingStats[id] = { practiced: 0, perfect: false }); s.practiced++; if (!mistakes) s.perfect = true; save();
      setNote(mistakes ? `Line complete with ${mistakes} slip${mistakes > 1 ? 's' : ''}. Practice it again until it’s automatic!` : '🎉 Perfect! You know this line. Tap 🤖 Play on to continue the game from here against the computer.', 'good');
      sound('good');
      if (drill) {
        const c = cardResult(id, line, mistakes); const days = Math.round((c.due - Date.now()) / 864e5);
        const nx = dueCards();
        appendNote(`<div class="small" style="margin-top:4px">Next review: ${days <= 0 ? 'later today' : days === 1 ? 'tomorrow' : 'in ' + days + ' days'}.</div>`);
        root.append(h('div', { class: 'row' }, nx.length ? h('button', { class: 'btn primary', onclick: () => ctx.go('opening-line', { id: nx[0].id, line: nx[0].line, mode: 'practice', drill: 1 }) }, `Next line (${nx.length} left)`) : h('button', { class: 'btn primary', onclick: () => ctx.go('trainer') }, 'All done for today ✓'), h('button', { class: 'btn', onclick: () => ctx.go('trainer') }, 'Trainer')));
      }
    };
    goTo(0); step();
  }
}

// ───────────── MIDDLEGAME ─────────────
export function middleHome(root, ctx) {
  const st = S();
  root.append(h('h1', {}, 'Middlegame'), h('p', { class: 'muted' }, 'Short lessons on the tactics and plans that win games below 1000 — each with puzzles to practice.'));
  const list = h('div', { class: 'list' });
  for (const l of MIDDLEGAME) list.append(h('button', { class: 'item', onclick: () => ctx.go('lesson', { id: l.id }) }, h('span', { class: 'item-ic' }, l.icon), h('div', {}, h('b', {}, l.title), h('div', { class: 'muted small' }, l.puzzles.length ? `${l.puzzles.length} practice puzzle${l.puzzles.length > 1 ? 's' : ''} + endless practice` : 'Reading')), st.lessonsDone[l.id] ? h('span', { class: 'badge' }, '✓') : null));
  root.append(list);
}
const LESSON_CAT = { safety: 'defensiveMove', forks: 'fork', pins: 'pin', skewers: 'skewer', discovered: 'discoveredAttack', backrank: 'backRankMate', defender: 'capturingDefender', plans: 'middlegame' };
export function lessonView(root, ctx, { id }) {
  const st = S(); const l = MIDDLEGAME.find(x => x.id === id);
  root.append(h('h1', {}, `${l.icon} ${l.title}`), h('div', { class: 'card prose' }, l.text.map(t => h('p', { html: t }))));
  if (l.puzzles.length) {
    root.append(h('h2', { class: 'sec' }, 'Practice'));
    const list = h('div', { class: 'list' });
    l.puzzles.forEach((pid, i) => { const seed = PUZZLE_SEEDS[pid]; const solved = st.solvedIds.includes('b_' + pid); list.append(h('button', { class: 'item', onclick: () => ctx.go('puzzle', { fixed: 'b_' + pid, lesson: id }) }, h('span', { class: 'item-ic' }, solved ? '✅' : (i + 1)), h('div', {}, h('b', {}, seed.title), h('div', { class: 'muted small' }, seed.theme)))); });
    root.append(list);
  }
  root.append(h('button', { class: 'btn primary big', onclick: () => { st.lessonsDone[id] = true; save(); ctx.go('puzzle', { cat: LESSON_CAT[id] }); } }, `♾️ Endless ${l.title.toLowerCase()} puzzles`));
}

// ───────────── ENDGAME ─────────────
export function endHome(root, ctx) {
  const st = S();
  root.append(h('h1', {}, 'Endgame'), h('p', { class: 'muted' }, 'Learn to finish the job. Read the method, then practice against the computer’s best defense. Every drill position is new, so the practice never runs out.'));
  const list = h('div', { class: 'list' });
  for (const e of ENDGAMES) { const ds = e.drill && st.drillStats[e.drill]; list.append(h('button', { class: 'item', onclick: () => ctx.go('endgame', { id: e.id }) }, h('span', { class: 'item-ic' }, e.icon), h('div', {}, h('b', {}, e.title), h('div', { class: 'muted small' }, e.drill ? (ds ? `Drill: ${ds.mates} win${ds.mates === 1 ? '' : 's'} in ${ds.tries} tries` : 'Lesson + endless drill') : 'Lesson')))); }
  root.append(list, h('button', { class: 'btn big', onclick: () => ctx.go('puzzle', { cat: 'endgame' }) }, '♾️ Endless endgame puzzles'));
}
export function endgameView(root, ctx, { id }) {
  const e = ENDGAMES.find(x => x.id === id);
  root.append(h('h1', {}, `${e.icon} ${e.title}`), h('div', { class: 'card prose' }, e.text.map(t => h('p', { html: t }))));
  for (const ex of e.examples || []) root.append(h('div', { class: 'card ex' }, miniBoard(ex.fen), h('p', {}, ex.text)));
  if (e.drill) root.append(h('button', { class: 'btn primary big', onclick: () => ctx.go('drill', { kind: e.drill }) }, '🎯 Practice: ' + (e.drill === 'KP' ? 'promote and win' : 'checkmate the king')));
}
const DRILL_NAME = { KQ: 'King + Queen', KR: 'King + Rook', KRR: 'Two Rooks', KRN: 'Rook + minor piece', KBB: 'Two Bishops', KBN: 'Bishop + Knight', KP: 'King + Pawn' };
export function drillView(root, ctx, { kind, fen }) {
  const st = S(); const startFen = fen || (kind === 'KP' ? PAWN_DRILLS[Math.floor(Math.random() * PAWN_DRILLS.length)] : randomDrill(kind));
  const chess = new Chess(startFen); let busy = true, over = false, token = 0, startMate = null, userMoves = 0, showMate = true;
  root.append(h('h1', { class: 'small-h' }, `Drill: ${DRILL_NAME[kind]}`));
  const { el: note, set: setNote } = coachBox('♚', 'Loading…');
  const BF = boardFrame(); const boardEl = BF.inner;
  root.append(note, BF.el, h('div', { class: 'tools' },
    h('button', { class: 'btn tool', onclick: () => hint() }, '💡 Hint'),
    h('button', { class: 'btn tool', onclick: () => takeBack() }, '↩️ Back'),
    h('button', { class: 'btn tool', onclick: () => ctx.go('drill', { kind, fen: startFen, _r: Math.random() }) }, '🔄 Retry'),
    h('button', { class: 'btn tool primary', onclick: () => ctx.go('drill', { kind, _r: Math.random() }) }, '🆕 New')));
  const board = BF.attach(new Board(boardEl, { frame: false, orientation: 'w', coords: BF.inSquares, animate: st.settings.animate, movable: () => (!busy && !over && chess.turn() === 'w') ? 'w' : null, onMove: (f, t, p) => move(f + t + (p || '')), choosePromotion: () => Promise.resolve('q') }));
  ctx.onLeave(() => { token++; board.destroy(); });
  const last = () => { const hs = chess.history({ verbose: true }); const l = hs[hs.length - 1]; return l ? { from: l.from, to: l.to } : null; };
  const ds = st.drillStats[kind] || (st.drillStats[kind] = { tries: 0, mates: 0, best: null });
  ds.tries++; save();
  const status = async () => {
    const r = await ctx.engine.analyse(chess.fen(), { depth: kind === 'KBN' ? 16 : 13 }); const l = r.lines[0];
    if (!l) return null; return l;
  };
  async function begin() {
    const l = await status(); startMate = l && l.type === 'mate' ? l.score : null; busy = false;
    setNote(kind === 'KP' ? 'Promote your pawn — the computer defends perfectly. Remember: king in front of the pawn!' : `Checkmate the black king${startMate ? ` (perfect play: mate in ${startMate})` : ''}. Watch out for stalemate! You have 50 moves.`);
  }
  async function move(uci) {
    if (busy || over) return; busy = true; const my = ++token;
    const before = chess.fen(); const m = uciToMove(chess, uci); if (!m) { busy = false; return; } userMoves++;
    board.setPosition(chess.fen(), last()); board.setArrows([]); sound(m.captured ? 'capture' : 'move');
    if (chess.isCheckmate()) return win();
    if (chess.isStalemate()) return lose('Stalemate! Black has no legal moves but isn’t in check, so it’s a draw. Before each move, make sure their king still has a square to go to.');
    if (kind === 'KP' && m.promotion) { const l = await status(); if (my !== token) return; if (l && l.cp < -300) { return win('You promoted and kept the win! 🎉 (Next step: mate with the queen — try the King + Queen drill.)'); } }
    if (userMoves >= 50) return lose('50 moves without checkmate: the game would be drawn by the 50-move rule. Try a new position and use the method from the lesson.');
    // Black replies with best defense
    const t0 = Date.now(); const r = await ctx.engine.analyse(chess.fen(), { depth: kind === 'KBN' ? 14 : 12 }); if (my !== token) return;
    const reply = r.best; if (!reply) return;
    const wait = oppDelay() - (Date.now() - t0); if (wait > 0) { await sleep(wait); if (my !== token) return; }
    const bm = uciToMove(chess, reply); board.setPosition(chess.fen(), last(), true); sound(bm && bm.captured ? 'bad' : 'move');
    if (bm && bm.captured) return lose(`Black captured your ${({ q: 'queen', r: 'rook', b: 'bishop', n: 'knight', p: 'pawn' })[bm.captured]}! Keep your pieces protected or far from the enemy king.`);
    if (chess.isInsufficientMaterial()) return lose('Not enough material left to win.');
    const l = await status(); if (my !== token) return;
    busy = false;
    if (kind === 'KP') { if (l && l.cp < 150) return lose('That let Black hold the draw. Remember the opposition and keep your king in front of the pawn. Tap ↩️ Back to try a different move.'); setNote(`Still winning. ${l && l.type === 'mate' ? '' : 'Keep going!'}`, ''); return; }
    if (l && l.type === 'mate') setNote(`Mate in <b>${l.score}</b> with best play. Move ${userMoves}/50.`, '');
    else setNote(`Careful — the win is slipping. Move ${userMoves}/50. Tap 💡 for help.`, 'warn');
  }
  function win(msg) { over = true; ds.mates++; if (!ds.best || userMoves < ds.best) ds.best = userMoves; save(); sound('good'); setNote(msg || `🎉 Checkmate in ${userMoves} move${userMoves === 1 ? '' : 's'}!${startMate ? ` Perfect play needed ${startMate}.` : ''} Tap 🆕 for another position.`, 'good'); }
  function lose(msg) { over = true; sound('bad'); setNote(msg + ' Tap ↩️ Back or 🔄 Retry.', 'bad'); busy = false; }
  async function hint() { if (over || busy) return; const r = await ctx.engine.analyse(chess.fen(), { depth: kind === 'KBN' ? 16 : 13 }); const b = r.lines[0]; if (!b) return; board.setArrows([{ from: b.move.slice(0, 2), to: b.move.slice(2, 4), color: 'good' }]); const L = teach(chess.fen(), b.move, b.pv); setNote(`💡 <b>Try ${L.san}</b> (green arrow). ${L.why}`, 'info'); const { hintSheet } = await import('./lessonui.js'); hintSheet(L, chess.fen(), b.move, 'w'); }
  function takeBack() { token++; if (chess.history().length >= 2) { chess.undo(); chess.undo(); userMoves = Math.max(0, userMoves - 1); } over = false; busy = false; board.setPosition(chess.fen(), last()); board.setArrows([]); setNote('Took back your last move. Your turn.'); }
  board.setPosition(chess.fen()); begin();
}

// ───────────── PUZZLES ─────────────
// "Puzzle of the Day" card with a small board; used on Home and Puzzles.
export function dailyCard(ctx) {
  const st = S(); const bEl = h('div', { class: 'mini' }); const txt = h('div', { class: 'daily-txt' }, h('div', { class: 'lbl2' }, 'Puzzle of the Day'), h('div', { class: 'muted small' }, 'Loading…'));
  const card = h('div', { class: 'card daily' }, bEl, txt);
  dailyPuzzle().then(p => {
    if (!p) { card.remove(); return; }
    const c = new Chess(p.fen); const b = new Board(bEl, { coords: false, animate: false, orientation: c.turn(), movable: () => null }); ctx.onLeave(() => b.destroy()); b.setPosition(p.fen, { from: p.last.slice(0, 2), to: p.last.slice(2, 4) });
    const mate = (p.themes || []).find(t => /^mateIn\d/.test(t)); const done = st.solvedIds.includes(p.id);
    txt.innerHTML = '';
    txt.append(h('div', { class: 'lbl2' }, 'Puzzle of the Day'), h('div', { class: 'muted small' }, mate ? THEME_NAMES[mate] || 'Checkmate' : 'Best move'),
      h('p', { class: 'small' }, `${c.turn() === 'w' ? 'White' : 'Black'} to move${mate ? ' · ' + (THEME_NAMES[mate] || '') : ''}. Rated ${p.rating}.`),
      h('button', { class: 'btn' + (done ? '' : ' primary'), onclick: () => ctx.go('puzzle', { daily: 1, cat: 'mix' }) }, done ? 'Solved ✓ Again' : 'Solve'));
  });
  return card;
}

export function puzzlesHome(root, ctx) {
  const st = S(); let shift = st.settings.puzzleShift || 0;
  const prof = weakProfile().slice(0, 3);
  const fy = h('div', { class: 'card foryou' }, h('div', { class: 'row', style: { alignItems: 'center', gap: '12px', flexWrap: 'nowrap' } }, h('span', { class: 'ci', html: icon('target', 'ci') }),
      h('div', { style: { flex: 1 } }, h('b', { class: 'lbl2' }, 'Made for you'), h('div', { class: 'small' }, prof.length ? `Your games show the most trouble with ${prof.map(([t]) => WEAK_LABEL[t]).join(', ').replace(/, ([^,]*)$/, ' and $1')}. These puzzles come up more often.` : 'Play a few games: puzzles here will lean toward the mistakes that show up in your play.'))),
    h('button', { class: 'btn primary', style: { width: '100%', marginTop: '8px' }, onclick: () => ctx.go('puzzle', { cat: 'foryou' }) }, 'Start'));
  root.append(h('h1', {}, 'Puzzles'), fy, dailyCard(ctx),
    h('div', { class: 'card rating-card' }, h('div', {}, h('div', { class: 'muted small' }, 'Puzzle rating'), h('div', { class: 'big-num' }, st.puzzleRating)),
      h('div', { class: 'muted small' }, navigator.onLine === false ? '📴 Offline: using the built-in pack of 30,000 puzzles.' : '♾️ Endless puzzles from the Lichess library (millions of real-game positions), matched to your level. 30,000 more are built in for offline use.')));
  const seg = h('div', { class: 'seg' }, [[-250, 'Easier'], [0, 'My level'], [250, 'Harder']].map(([v, l]) => h('button', { class: 'seg-btn' + (shift === v ? ' on' : ''), onclick: e => { shift = v; st.settings.puzzleShift = v; save(); [...seg.children].forEach(b => b.classList.remove('on')); e.currentTarget.classList.add('on'); } }, l)));
  root.append(h('div', { class: 'card' }, h('h3', {}, 'Difficulty'), seg));
  for (const g of CATEGORIES.filter(g => g.group !== 'Made for you')) {
    root.append(h('h2', { class: 'sec' }, g.group));
    const grid = h('div', { class: 'grid' });
    for (const c of g.items) {
      const stt = c.angles.map(a => st.puzzleStats[a]).filter(Boolean); const tried = stt.reduce((a, s) => a + s.tried, 0), solved = stt.reduce((a, s) => a + s.solved, 0);
      const extra = c.local ? `${st.myPuzzles.filter(p => !p.mastered).length} to fix` : tried ? `${Math.round(100 * solved / tried)}% of ${tried}` : '';
      grid.append(h('button', { class: 'tile', onclick: () => ctx.go('puzzle', { cat: c.id }) }, h('span', { class: 'tile-ic engr', html: icon(c.icon) }), h('b', {}, c.name), h('span', { class: 'muted small' }, extra || c.desc)));
    }
    root.append(grid);
  }
  root.append(h('div', { class: 'card' }, h('h3', {}, '📥 Extra offline puzzles'), h('p', { class: 'muted small' }, '30,000 puzzles (rated 500–1600) already work offline. This saves a fresh stack from Lichess at your current level too.'),
    h('button', { class: 'btn', onclick: async e => { const b = e.currentTarget; b.disabled = true; let n = 0; for (const c of ALL_CATS.filter(c => !c.local)) { b.textContent = `Saving ${c.name}…`; try { n += await saveForOffline(c.id, 15); } catch (err) { } } b.textContent = `Saved ${n} puzzles ✓`; } }, 'Save all categories')));
}

export function puzzleView(root, ctx, params) {
  const st = S(); const cat = ALL_CATS.find(c => c.id === params.cat);
  let dailyDone = false; let lastLesson = null; let p = null, chess = null, step = 0, failed = false, solvedFlag = false, busy = true, hintStage = 0, streak = 0;
  root.append(h('h1', { class: 'small-h' }, params.daily ? 'Puzzle of the Day' : cat ? cat.name : 'Puzzle'));
  const info = h('div', { class: 'pz-info' });
  const { el: note, set: setNote } = coachBox('🧩', 'Loading puzzle…');
  const BF = boardFrame(); const boardEl = BF.inner; const tools = h('div', { class: 'tools' });
  root.append(info, note, BF.el, tools);
  const board = BF.attach(new Board(boardEl, { frame: false, coords: BF.inSquares, animate: st.settings.animate, movable: () => (!busy && chess && step < p.solution.length && !solvedFlag) ? me() : null, onMove: (f, t, pr) => tryMove(f, t, pr), choosePromotion: (c) => modal({ title: 'Promote to…', body: '', buttons: [['q', 'Queen'], ['r', 'Rook'], ['b', 'Bishop'], ['n', 'Knight']].map(([v, l]) => ({ label: l, value: v })) }) }));
  ctx.onLeave(() => board.destroy());
  let myColor = 'w'; const me = () => myColor;
  const nextBtn = h('button', { class: 'btn tool primary', onclick: () => load() }, 'Next ▶');
  tools.append(h('button', { class: 'btn tool', onclick: () => hint() }, '💡 Hint'), h('button', { class: 'btn tool', onclick: () => giveUp() }, '👁 Solution'), nextBtn);
  const last = () => { const hs = chess.history({ verbose: true }); const l = hs[hs.length - 1]; return l ? { from: l.from, to: l.to } : null; };

  async function load() {
    // Skipped without trying? It waits in “Missed puzzles”.
    if (p && !solvedFlag && !failed && p.source !== 'mine' && !p.daily && step === 0) { const ms = (st.missed = st.missed || []); if (!ms.some(x => x.id === p.id)) { const { again, ...keep } = p; ms.push(keep); save(); } }
    busy = true; failed = false; solvedFlag = false; step = 0; hintStage = 0; board.setArrows([]); board.setMarks({});
    setNote('<span class="thinking">Finding a puzzle…</span>');
    if (params.fixed) { const b = builtIn().find(x => x.id === params.fixed); p = b; }
    else if (params.daily && !dailyDone) { dailyDone = true; p = await dailyPuzzle(); }
    else p = await nextPuzzle(params.cat, st.settings.puzzleShift || 0);
    if (!p || p.empty) { setNote(p ? p.msg : 'No puzzle found.', 'warn'); return; }
    markSeen(p);
    chess = new Chess(p.fen);
    myColor = chess.turn(); board.setOrientation(myColor);
    info.innerHTML = '';
    info.append(h('span', { class: 'chip' }, p.source === 'mine' ? 'From your game' : (p.source === 'lichess' || p.source === 'pack') ? `Rating ${p.rating}` : (p.title || 'Built-in')), h('span', { class: 'chip' }, myColor === 'w' ? 'You play White' : 'You play Black'), ...(p.offline ? [h('span', { class: 'chip' }, '📴 offline')] : []));
    if (p.prevFen && p.last) { board.setPosition(p.prevFen); await sleep(900); board.setPosition(p.fen, { from: p.last.slice(0, 2), to: p.last.slice(2, 4) }, true); }
    else board.setPosition(chess.fen());
    busy = false;
    const mate = (p.themes || []).find(t => /^mateIn\d/.test(t));
    setNote(`${myColor === 'w' ? 'White' : 'Black'} to move. ${mate ? `<b>Find ${THEME_NAMES[mate] ? 'the ' + THEME_NAMES[mate].toLowerCase() : 'the mate'}.</b>` : (p.source === 'mine' ? 'You went wrong here in a game. Find the best move.' : 'Find the best move.')}`);
  }

  async function tryMove(f, t, pr) {
    const exp = p.solution[step]; const uci = f + t + (pr || '');
    const test = new Chess(chess.fen()); const mv = uciToMove(test, uci);
    const ok = exp.slice(0, 4) === uci.slice(0, 4) && (!exp[4] || exp[4] === (pr || 'q'));
    const altOk = !ok && ((test.isCheckmate()) || (p.alts && p.alts[Math.floor(step / 2)] && p.alts[Math.floor(step / 2)].includes(uci.slice(0, 4))));
    if (ok || altOk) {
      uciToMove(chess, uci); step++; board.setPosition(chess.fen(), last()); board.setArrows([]); board.setMarks({});
      sound(mv && mv.captured ? 'capture' : 'move');
      if (step >= p.solution.length || altOk || chess.isCheckmate()) return done(true);
      setNote('✅ Correct! Keep going…', 'good'); busy = true; await sleep(Math.max(800, oppDelay() * 0.6));
      const r = uciToMove(chess, p.solution[step]); step++; board.setPosition(chess.fen(), r && { from: r.from, to: r.to }, true); busy = false;
      if (step >= p.solution.length) return done(true);
      setNote('✅ Good. Now finish it — what’s the next move?', 'good');
    } else {
      sound('bad');
      board.setPosition(chess.fen(), last());
      if (!failed) { failed = true; const d = updatePuzzleRating(p.rating || 800, false); recordResult(p, false); streak = 0; info.append(h('span', { class: 'chip bad' }, `${d}`)); }
      setNote(`❌ ${mv ? `<b>${mv.san}</b> isn’t it.` : 'Not that.'} ${tipFor()} Try again, or tap 👁 Solution.`, 'bad');
    }
  }
  function tipFor() { const t = (p.themes || []).find(x => THEME_TIPS[x]); return t ? 'Tip: ' + THEME_TIPS[t] : (p.hint ? 'Hint: ' + p.hint : 'Look at checks, captures and threats first.'); }
  function done(solved) {
    solvedFlag = true; busy = true;
    let msg = '';
    if (!failed) { const d = updatePuzzleRating(p.rating || 800, true); recordResult(p, true); streak++; msg = `🎉 Solved! Rating ${st.puzzleRating} (+${d}).${streak > 2 ? ` 🔥 ${streak} in a row!` : ''}`; sound('good'); }
    else { msg = 'Solved on a retry. It still counts as practice. Next one!'; recordResult(p, false); }
    const themes = (p.themes || []).filter(t => THEME_NAMES[t] && !['opening', 'middlegame', 'endgame'].includes(t)).map(t => THEME_NAMES[t]);
    // explain the key move
    let L = null; try { L = teach(p.fen, p.solution[0], p.solution); } catch (e) { }
    lastLesson = L;
    setNote(`${msg}${L ? `<br><b>Why it works:</b> ${L.why}<br><b>Spot it next time:</b> ${L.spot}` : ''}${themes.length ? `<br><span class="muted">Themes: ${themes.join(', ')}</span>` : ''}`, 'good');
    if (params.fixed) { nextBtn.textContent = 'Back to lesson'; nextBtn.onclick = () => history.back(); }
  }
  function hint() {
    if (!p || solvedFlag || step >= p.solution.length) return; const u = p.solution[step]; hintStage++;
    if (hintStage === 1) { board.setMarks({ [u.slice(0, 2)]: 'hint' }); setNote(`${tipFor()}<br>The highlighted piece makes the key move.`, 'info'); }
    else {
      board.setArrows([{ from: u.slice(0, 2), to: u.slice(2, 4), color: 'good' }]); if (!failed) { failed = true; updatePuzzleRating(p.rating || 800, false); recordResult(p, false); }
      let L = null; try { L = teach(chess.fen(), u, p.solution.slice(step)); } catch (e) { }
      setNote(L ? `💡 <b>${L.san}</b> (green arrow). ${L.why} Play it to continue.` : 'Here’s the move. Play it to continue.', 'info');
      if (L) import('./lessonui.js').then(m => m.hintSheet(L, chess.fen(), u, myColor));
    }
  }
  async function giveUp() {
    if (!p || solvedFlag) return;
    if (!failed) { failed = true; updatePuzzleRating(p.rating || 800, false); recordResult(p, false); }
    busy = true;
    while (step < p.solution.length) { const m = uciToMove(chess, p.solution[step]); step++; board.setPosition(chess.fen(), m && { from: m.from, to: m.to }, true); await sleep(700); }
    done(false); setNote('Here’s the full solution. Study it, then try the next one.' , 'info');
  }
  load();
}
