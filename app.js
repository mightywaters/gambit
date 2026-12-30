// Gambit — chess coach app shell: routing, home, progress, settings, install, share.
import { h, modal, toast, lineChart } from './ui.js';
import { S, save, load, resetAll } from './store.js';
import { Engine } from './engine.js';
import { Board, BOARD_THEMES, BOARD_GROUPS, applyBoardTheme, applyPieceSet, pieceImg, themeOf, texStyle } from './board.js';
import { CHAR_SETS, WHITE_COLORS, BLACK_COLORS } from './chars.js';
import { TEXTURE_NAMES } from './textures.js';
import { canVibrate, knightVideo, icon } from './ui.js';
import { MASTERS, masterById } from './masters.js';
import { trainerView, spotView, dueCards } from './trainer.js';
import { localSetup, friendHome, friendWait, joinView, corrIncoming } from './friend.js';
import { PIECE_SETS } from './pieces.js';
import { playSetup, playView, reviewView, medalHtml } from './play.js';
import { openingsHome, openingView, openingLine, middleHome, lessonView, endHome, endgameView, drillView, puzzlesHome, puzzleView, dailyCard } from './train.js';
import { THEME_NAMES } from './puzzles.js';
import { SPEEDS } from './lessonui.js';

load();
const st = S();
window.__gambitSettings = () => st.settings;
// One-time move to the Royal Gambit look (you can pick any board again in Settings).
if (!st.settings.royal) { st.settings.royal = 1; st.settings.boardTheme = 'charcoal-ink'; if (st.settings.printTexture == null) st.settings.printTexture = true; if (st.settings.masterBoard == null) st.settings.masterBoard = true; save(); }
const engine = new Engine();
engine.ready.catch(() => toast('The chess engine could not start on this browser.', 5000));

function applySettings() {
  const s = st.settings;
  applyBoardTheme(s.boardTheme, s.customBoard, s.boardStrength ?? 1, s.printTexture !== false);
  applyPieceSet(s.pieceSet, { colors: { w: s.pieceColorW, b: s.pieceColorB }, react: s.reactFaces !== false });
  document.documentElement.style.setProperty('--pc-size', { small: '78%', normal: '88%', large: '97%' }[s.pieceSize || 'normal']);
  document.documentElement.dataset.theme = s.appTheme;
  // Phone status bar / browser bar match the page: parchment in the light look, ink in the dark look.
  const tc = document.querySelector('meta[name=theme-color]'); if (tc) tc.content = s.appTheme === 'light' ? '#F3EFE6' : '#121212';
  document.documentElement.classList.toggle('big-text', !!s.bigText);
  applyUpright();
}
// Keep the app upright when the phone turns sideways.
function applyUpright() {
  const on = st.settings.upright !== false; const root = document.documentElement;
  if (on && screen.orientation && screen.orientation.lock) screen.orientation.lock('portrait').catch(() => { });
  const land = window.matchMedia('(orientation: landscape)').matches && Math.min(innerWidth, innerHeight) < 600;
  const ang = (screen.orientation && typeof screen.orientation.angle === 'number') ? screen.orientation.angle : (window.orientation || 0);
  root.classList.toggle('rot-l', on && land && !(ang === 270 || ang === -90));
  root.classList.toggle('rot-r', on && land && (ang === 270 || ang === -90));
}
window.addEventListener('resize', () => applyUpright());
if (screen.orientation) screen.orientation.addEventListener('change', () => applyUpright());
applySettings();

// ── Router ──
const main = document.getElementById('main');
const title = document.getElementById('title');
const backBtn = document.getElementById('back');
let leaveFns = [];
const ctx = {
  engine, applySettings: () => applySettings(),
  go(route, params = {}) { const nh = '#' + route + (Object.keys(params).length ? '?' + encodeURIComponent(JSON.stringify(params)) : ''); if (location.hash === nh) route_(); else location.hash = nh; },
  onLeave(fn) { leaveFns.push(fn); },
};
const ROUTES = {
  home: [homeView, 'Royal Gambit'], play: [playSetup, 'Play'], learn: [learnView, 'Study'], trainer: [trainerView, 'Opening Trainer'], local: [localSetup, 'Two players'], friend: [friendHome, 'Play a friend'], 'friend-wait': [friendWait, 'Play a friend'], join: [joinView, 'Join a game'], move: [corrIncoming, 'Play by text'], spot: [spotView, 'Spot the Opening'], 'play-game': [playView, 'Game'], review: [reviewView, 'Review'],
  puzzles: [puzzlesHome, 'Puzzles'], puzzle: [puzzleView, 'Puzzle'], openings: [openingsHome, 'Openings'], opening: [openingView, 'Opening'], 'opening-line': [openingLine, 'Opening'],
  middlegame: [middleHome, 'Middlegame'], lesson: [lessonView, 'Lesson'], endgames: [endHome, 'Endgame'], endgame: [endgameView, 'Endgame'], drill: [drillView, 'Drill'],
  progress: [progressView, 'Chronicles'], settings: [settingsView, 'Settings'], install: [installView, 'Add to Home Screen'], credits: [creditsView, 'Credits'],
};
function route() {
  document.querySelectorAll('.modal-back').forEach(x => x.remove()); // never carry a sheet over to another screen
  leaveFns.forEach(f => { try { f(); } catch (e) { } }); leaveFns = []; engine.stop();
  const raw = location.hash.slice(1) || 'home'; const [name, q] = raw.split('?');
  let params = {}; try { params = q ? JSON.parse(decodeURIComponent(q)) : {}; } catch (e) { }
  const [view, t] = ROUTES[name] || ROUTES.home;
  main.innerHTML = ''; main.scrollTop = 0; window.scrollTo(0, 0);
  title.textContent = t; backBtn.style.visibility = name === 'home' ? 'hidden' : 'visible';
  drawTabs(name);
  const page = h('div', { class: 'page page-' + name }); main.append(page);
  const ap = page.append.bind(page); page.append = (...k) => ap(...k.flat().filter(x => x != null && x !== false));
  try { view(page, ctx, params, q); } catch (e) { console.error(e); page.append(h('p', {}, 'Something went wrong: ' + e.message)); }
}
// Bottom tab bar (hidden while playing, so the board has room)
const TABS = [['home', 'Home', 'home'], ['play', 'Play', 'play'], ['puzzles', 'Puzzles', 'puzzle'], ['learn', 'Study', 'learn'], ['progress', 'Profile', 'profile']];
const TAB_OF = { home: 'home', play: 'play', review: 'progress', puzzles: 'puzzles', openings: 'learn', opening: 'learn', trainer: 'learn', spot: 'learn', local: 'play', friend: 'play', 'friend-wait': 'play', join: 'play', move: 'play', 'opening-line': 'learn', middlegame: 'learn', lesson: 'learn', endgames: 'learn', endgame: 'learn', progress: 'progress', settings: 'progress', install: 'progress', credits: 'progress', learn: 'learn' };
const FULL = new Set(['play-game', 'puzzle', 'drill']);
const tabbar = h('nav', { class: 'tabbar', 'aria-label': 'Sections' }); (document.getElementById('app') || document.body).append(tabbar);
function drawTabs(name) {
  const full = FULL.has(name); tabbar.classList.toggle('hidden', full); document.body.classList.toggle('has-tabs', !full);
  tabbar.innerHTML = ''; const cur = TAB_OF[name] || 'home';
  for (const [r, l, ic] of TABS) tabbar.append(h('button', { class: 'tab' + (cur === r ? ' on' : ''), onclick: () => ctx.go(r), html: icon(ic) + `<span>${l}</span>` }));
}
window.addEventListener('hashchange', route);
function route_() { route(); }
backBtn.addEventListener('click', () => { if (history.length > 1) history.back(); else ctx.go('home'); });
document.getElementById('share').addEventListener('click', share);

async function share() {
  const url = location.href.split('#')[0];
  const data = { title: 'Royal Gambit — Chess Coach', text: 'A free chess coach app: play the computer with a coach, endless puzzles, openings and endgames.', url };
  try { if (navigator.share) { await navigator.share(data); return; } } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(url); toast('Link copied — paste it anywhere to share.'); } catch (e) { modal({ title: 'Share Royal Gambit', body: `<p>Copy this link:</p><p class="mono">${url}</p>` }); }
}

// The animated knight logo on a dark plate (the video's own background color).
function knightPlate() { const el = h('div', { class: 'knight-plate' }); const kv = knightVideo(el, 'loop'); ctx.onLeave(() => kv.stop()); return el; }

// ── Home: the title page ──
function homeView(root) {
  const wins = st.games.filter(x => x.result === 'win').length; const toGoal = Math.max(0, 1000 - st.rating);
  const plaque = (ic, name, sub, r, cls = '', params) => h('button', { class: 'btn plaque ' + cls, onclick: () => ctx.go(r, params || {}) }, h('span', { class: 'pi', html: icon(ic, 'pi') }), h('span', { class: 'pt' }, name, sub ? h('small', {}, sub) : null));
  root.append(
    h('div', { class: 'frame titlepage' },
      knightPlate(),
      h('div', { class: 'rg-title' }, 'Royal Gambit'), h('div', { class: 'rg-rule' }), h('div', { class: 'rg-sub' }, 'The Royal Game of Chess')),
    h('div', { class: 'plaques' },
      st.current ? plaque('swords', 'Resume your match', st.current.master ? 'vs. ' + (masterById(st.current.master) || {}).name : 'Game in progress', 'play-game', 'primary', { resume: true }) : null,
      plaque('crown', 'Play vs. Court Masters', 'Six rivals, six styles — with your coach', 'play', st.current ? '' : 'primary'),
      plaque('scroll', 'Daily Puzzles', 'Endless themed puzzles at your level', 'puzzles'),
      plaque('book', 'Opening Trainer', (n => n ? `${n} line${n > 1 ? 's' : ''} due today · your repertoire` : 'Your repertoire, Spot the opening')(dueCards().length), 'trainer'),
      plaque('swords', 'Middlegame', 'Tactics, plans and pawn structure', 'middlegame'),
      plaque('tower', 'Endgame', 'Checkmates with few pieces, pawn endings', 'endgames')),
    h('div', { class: 'statline', html: `Rating <b>${st.rating}</b> · Puzzles <b>${st.puzzleRating}</b> · <b>${wins}</b> win${wins === 1 ? '' : 's'}` }),
    h('div', { class: 'goal' }, h('div', { class: 'goal-bar' }, h('div', { style: { width: Math.min(100, Math.max(4, (st.rating - 400) / 6)) + '%' } })), h('div', { class: 'muted small center-t' }, toGoal ? `${toGoal} points to your goal of 1000` : '🏆 You reached 1000! Next goal: 1200.')),
    dailyCard(ctx),
    h('div', { class: 'card tipcard' }, h('h3', {}, 'Today’s plan'), h('ol', {}, h('li', {}, '10 puzzles (try Mixed tactics or My mistakes)'), h('li', {}, 'One match against a Court Master, then review it'), h('li', {}, 'One opening line or endgame drill'))),
  );
}

// ── Study ──
function learnView(root) {
  const plaque = (ic, name, sub, r) => h('button', { class: 'btn plaque', onclick: () => ctx.go(r) }, h('span', { class: 'pi', html: icon(ic, 'pi') }), h('span', { class: 'pt' }, name, h('small', {}, sub)));
  root.append(h('h1', {}, 'Study'), h('div', { class: 'plaques' },
    plaque('book', 'Opening Trainer', 'Your repertoire, daily review, Spot the opening', 'trainer'),
    plaque('scroll', 'Opening lessons', 'Every line explained, White & Black, plus traps', 'openings'),
    plaque('crown', 'Opening sparring', 'The computer plays an opening you choose', 'play'),
    plaque('swords', 'Middlegame', 'Tactics, plans and pawn structure', 'middlegame'),
    plaque('tower', 'Endgame', 'Checkmates with few pieces, pawn endings', 'endgames'),
    plaque('scroll', 'Puzzles', 'Endless, by theme', 'puzzles')));
}

// ── Progress ──
function progressView(root) {
  const g = st.games; const w = g.filter(x => x.result === 'win').length, d = g.filter(x => x.result === 'draw').length, l = g.filter(x => x.result === 'loss').length;
  root.append(h('h1', {}, 'Chronicles'),
    h('div', { class: 'plaques' }, h('div', { class: 'row center' },
      h('button', { class: 'btn', onclick: () => ctx.go('settings'), html: icon('gear', 'ti') + ' Settings' }),
      h('button', { class: 'btn', onclick: () => ctx.go('install'), html: icon('phone', 'ti') + ' Add to Home Screen' }),
      h('button', { class: 'btn', onclick: share, html: icon('share', 'ti') + ' Share' }))),
    h('div', { class: 'card' }, h('h3', {}, `Game rating: ${st.rating}`), lineChart([{ r: 600 }, ...st.ratingHistory].slice(-60), { goal: 1000 }), h('p', { class: 'muted small' }, `${g.length} games · ${w} wins · ${d} draws · ${l} losses`)),
    h('div', { class: 'card' }, h('h3', {}, `Puzzle rating: ${st.puzzleRating}`), lineChart([{ r: 800 }, ...st.puzzleHistory].slice(-100), { color: 'var(--info)' })));
  if (g.length) {
    const last = g.slice(-15);
    root.append(h('div', { class: 'card' }, h('h3', {}, 'Blunders per game (last 15)'), lineChart(last.map(x => ({ r: x.blunders })), { color: 'var(--bad)' }), h('p', { class: 'muted small' }, 'The single best number to push down. Under 1 blunder per game is 1000-level chess.')));
    const list = h('div', { class: 'list' });
    g.slice().reverse().slice(0, 12).forEach((x, i) => { const m = x.master && masterById(x.master); list.append(h('button', { class: 'item match', onclick: () => ctx.go('review', { index: g.length - 1 - i }) }, h('span', { html: medalHtml(m, 46) }),
      h('div', {}, h('b', {}, m ? m.name : x.opp ? (x.mode === 'local' ? x.opp : 'vs ' + x.opp) : `Practice bot`), h('div', { class: 'small' }, `${x.mode === 'local' ? 'PASS & PLAY' : x.result === 'win' ? 'VICTORY' : x.result === 'draw' ? 'DRAW' : 'DEFEAT'} · ${Math.ceil(x.moves / 2)} moves${x.level ? ` · plays ≈${x.level}` : x.opp ? ' · with a friend' : ''}`), h('div', { class: 'muted small' }, `Accuracy ${x.accuracy}% · ${x.blunders} blunder${x.blunders === 1 ? '' : 's'}`)),
      h('span', { class: 'm-when' }, whenStr(x.t)))); });
    root.append(h('h2', { class: 'sec' }, 'Recent matches'), list);
  }
  const themes = Object.entries(st.puzzleStats).filter(([k, s]) => THEME_NAMES[k] && s.tried >= 3 && !['opening', 'middlegame', 'endgame', 'short', 'long', 'crushing', 'advantage', 'mate'].includes(k)).map(([k, s]) => ({ k, pct: s.solved / s.tried, n: s.tried })).sort((a, b) => a.pct - b.pct);
  if (themes.length) {
    root.append(h('h2', { class: 'sec' }, 'Puzzle themes'), h('p', { class: 'muted small' }, 'Weakest first. Tap one to practice it.'));
    const list = h('div', { class: 'list' });
    for (const t of themes.slice(0, 10)) list.append(h('button', { class: 'item', onclick: () => ctx.go('puzzle', { cat: catFor(t.k) }) }, h('div', { class: 'bar-wrap' }, h('b', {}, THEME_NAMES[t.k]), h('div', { class: 'bar' }, h('div', { style: { width: Math.round(t.pct * 100) + '%' } })), h('span', { class: 'muted small' }, `${Math.round(t.pct * 100)}% of ${t.n}`))));
    root.append(list);
  }
}
function whenStr(t) { const d = new Date(t), n = new Date(); const day = 864e5; const diff = Math.floor((new Date(n.toDateString()) - new Date(d.toDateString())) / day); return diff === 0 ? 'Today ' + d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : diff === 1 ? 'Yesterday' : d.toLocaleDateString([], { month: 'short', day: 'numeric' }); }
const catFor = k => ({ discoveredCheck: 'discoveredAttack', mateIn4: 'mateIn3' })[k] || k;

// ── Settings ──
function settingsView(root) {
  const s = st.settings;
  const set = (k, v) => { s[k] = v; save(); applySettings(); };
  const tog = (k, label, sub, onchange) => h('label', { class: 'toggle' }, h('input', { type: 'checkbox', checked: !!s[k], onchange: e => { set(k, e.target.checked); onchange && onchange(); } }), h('span', { class: 'tg' }), h('div', {}, h('b', {}, label), sub ? h('div', { class: 'muted small' }, sub) : null));
  const seg = (k, opts, dflt) => h('div', { class: 'seg' }, opts.map(([v, l, small]) => h('button', { class: 'seg-btn' + ((s[k] ?? dflt) === v ? ' on' : ''), onclick: e => { set(k, v); [...e.currentTarget.parentNode.children].forEach(b => b.classList.remove('on')); e.currentTarget.classList.add('on'); } }, l, small ? h('small', {}, small) : null)));

  // live preview board
  const prevEl = h('div', { class: 'prev-board' }); let pb;
  const preview = () => { if (!pb) { pb = new Board(prevEl, { coords: s.coords, movable: () => 'w', onMove: () => { } }); ctx.onLeave(() => pb.destroy()); } pb.setPosition('r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4'); };
  const refresh = () => { applySettings(); preview(); drawBoards(); drawPieces(); };

  // board swatch
  const swatch = (t, on, click) => { const x = texStyle(t, s.boardStrength ?? 1); const hatch = t.print && s.printTexture !== false ? 'repeating-linear-gradient(-45deg, rgba(26,26,26,.2) 0 1.5px, transparent 1.5px 4px), ' : '';
    return h('button', { class: 'swatch' + (on ? ' on' : ''), onclick: click, title: t.name },
    h('div', { class: 'sw-board', style: { background: `${hatch}conic-gradient(${t.dark} 0 25%, ${t.light} 0 50%, ${t.dark} 0 75%, ${t.light} 0)`, backgroundSize: hatch ? 'auto, 50% 50%' : '50% 50%' } }, h('div', { class: 'tx', style: { backgroundImage: x.bg, backgroundSize: x.size === '100% 100%' ? '100% 100%' : 'auto', opacity: x.op } })),
    h('span', {}, t.name), t.note ? h('small', { class: 'muted' }, t.note) : null); };
  const boardsEl = h('div', { class: 'board-groups' });
  const drawBoards = () => {
    boardsEl.innerHTML = '';
    for (const g of BOARD_GROUPS) {
      const grid = h('div', { class: g === 'Royal Gambit' ? 'swatches cw-grid' : 'swatches' });
      for (const [id, t] of Object.entries(BOARD_THEMES).filter(([, t]) => t.group === g)) grid.append(swatch(t, s.boardTheme === id, () => { set('boardTheme', id); refresh(); }));
      boardsEl.append(h('h4', {}, g), grid);
    }
    boardsEl.append(h('h4', {}, 'Make your own'), h('div', { class: 'swatches' }, swatch(themeOf('custom', s.customBoard), s.boardTheme === 'custom', () => { set('boardTheme', 'custom'); refresh(); })));
  };
  // make-your-own builder
  const cb = s.customBoard || (s.customBoard = { light: '#ffd6e7', dark: '#f27aac', tex: 'bubbly' });
  const colorRow = (key, list) => { const row = h('div', { class: 'colorrow' });
    const draw = () => { row.innerHTML = ''; for (const c of list) row.append(h('button', { class: cb[key] === c ? 'on' : '', style: { background: c }, 'aria-label': c, onclick: () => { cb[key] = c; s.boardTheme = 'custom'; save(); draw(); refresh(); } }));
      row.append(h('input', { type: 'color', value: cb[key], 'aria-label': 'Pick any color', oninput: e => { cb[key] = e.target.value; s.boardTheme = 'custom'; save(); refresh(); } })); };
    draw(); return row; };
  const texChips = h('div', { class: 'chips' });
  const drawTex = () => { texChips.innerHTML = ''; for (const [k, n] of Object.entries(TEXTURE_NAMES)) texChips.append(h('button', { class: 'chip-btn' + (cb.tex === k ? ' on' : ''), onclick: () => { cb.tex = k; s.boardTheme = 'custom'; save(); drawTex(); refresh(); } }, n)); };
  drawTex();
  const builder = h('div', { class: 'card' }, h('h3', {}, '🎨 Make your own board'),
    h('div', { class: 'muted small' }, 'Light squares (the last box opens a color picker)'), colorRow('light', ['#ffffff', '#fff0f7', '#ffd6e7', '#eeeed2', '#f0d9b5', '#d6efff', '#e8fbf2', '#efe7fa']),
    h('div', { class: 'muted small' }, 'Dark squares'), colorRow('dark', ['#f27aac', '#e2557b', '#a98bd6', '#769656', '#b58863', '#5aa9e6', '#6fcfa4', '#2e2a3a']),
    h('div', { class: 'muted small', style: { marginTop: '8px' } }, 'Texture'), texChips);
  const strength = h('input', { type: 'range', min: 0, max: 1.6, step: .05, value: s.boardStrength ?? 1, oninput: e => { s.boardStrength = +e.target.value; save(); applySettings(); }, onchange: () => drawBoards() });

  // pieces
  const ps = h('div', { class: 'piecesets' });
  const colors = { w: s.pieceColorW, b: s.pieceColorB };
  const drawPieces = () => {
    ps.innerHTML = '';
    for (const [id, c] of Object.entries(CHAR_SETS)) ps.append(h('button', { class: 'pset char' + (s.pieceSet === id ? ' on' : ''), onclick: () => { set('pieceSet', id); refresh(); pieceOpts.classList.remove('hidden'); } }, h('div', { class: 'pset-imgs' }, ['wK', 'wQ', 'bN', 'bP'].map(k => h('img', { src: pieceImg(id, k, { w: s.pieceColorW, b: s.pieceColorB }), alt: '' }))), h('span', {}, '😀 ' + c.name)));
    for (const [id, p] of Object.entries(PIECE_SETS)) ps.append(h('button', { class: 'pset' + (s.pieceSet === id ? ' on' : ''), onclick: () => { set('pieceSet', id); refresh(); pieceOpts.classList.add('hidden'); } }, h('div', { class: 'pset-imgs' }, ['wK', 'wN', 'bQ', 'bP'].map(k => h('img', { src: pieceImg(id, k), alt: '' }))), h('span', {}, p.name)));
  };
  const pcColorRow = (key, list) => { const row = h('div', { class: 'colorrow' }); const draw = () => { row.innerHTML = '';
    for (const c of list) row.append(h('button', { class: s[key] === c ? 'on' : '', style: { background: c }, 'aria-label': c, onclick: () => { s[key] = c; save(); draw(); refresh(); } }));
    row.append(h('input', { type: 'color', value: s[key] || list[0], 'aria-label': 'Pick any color', oninput: e => { s[key] = e.target.value; save(); refresh(); } })); }; draw(); return row; };
  const pieceOpts = h('div', { class: CHAR_SETS[s.pieceSet] ? '' : 'hidden' },
    h('div', { class: 'muted small', style: { marginTop: '10px' } }, 'White pieces color'), pcColorRow('pieceColorW', WHITE_COLORS),
    h('div', { class: 'muted small' }, 'Black pieces color'), pcColorRow('pieceColorB', BLACK_COLORS),
    tog('reactFaces', 'Faces react during games', 'Worried when attacked or in check, cheering after a capture.', refresh));

  root.append(h('h1', {}, 'Settings'), prevEl,
    h('div', { class: 'card' }, h('h3', {}, 'Board'), boardsEl,
      tog('printTexture', 'Engraved print texture', 'Cross-hatched dark squares on the Royal Gambit colorways, and a thin outline on pieces.', refresh),
      tog('masterBoard', 'Court Masters bring their own board', 'Each opponent plays on their favorite colorway.'),
      h('div', { class: 'muted small', style: { marginTop: '12px' } }, 'Texture strength'), strength),
    builder,
    h('div', { class: 'card' }, h('h3', {}, 'Pieces'), h('p', { class: 'muted small' }, '😀 sets have personality, and you can choose their colors.'), ps, pieceOpts,
      h('div', { class: 'muted small', style: { marginTop: '10px' } }, 'Piece size'), seg('pieceSize', [['small', 'Small'], ['normal', 'Normal'], ['large', 'Large']], 'normal')),
    h('div', { class: 'card' }, h('h3', {}, 'Sound & vibration'), tog('sound', 'Sounds', 'A soft click on moves and a chime when you solve a puzzle.'),
      tog('vibrate', 'Vibration', canVibrate() ? 'A short buzz on captures, checks and blunder warnings.' : 'A short buzz on captures, checks and blunder warnings. (Android only — iPhones don’t let web apps vibrate.)')),
    h('div', { class: 'card' }, h('h3', {}, 'Computer move speed'), h('p', { class: 'muted small' }, 'How long the computer waits after your move. Also used in puzzles, openings and drills.'),
      seg('speed', Object.entries(SPEEDS).map(([k, v]) => [k, v.label, (v.ms / 1000) + ' sec']), 'relaxed')),
    h('div', { class: 'card' }, h('h3', {}, 'App'), seg('appTheme', [['dark', 'Ink', 'Dark'], ['light', 'Parchment', 'Light']], 'dark'),
      h('div', { class: 'lbl' }, 'Board coordinates (a–h and 1–8)'), seg('coordsMode', [['edge', 'Around the board'], ['in', 'On the squares'], ['off', 'Off']], 'edge'),
      tog('bigText', 'Larger text', 'Bigger words and buttons everywhere.'), tog('splash', 'Knight on the opening screen', 'The crowned knight breathes smoke when the app opens.'), tog('upright', 'Keep upright when sideways', 'The app stays vertical when you turn your phone on its side.'), tog('coords', 'Board coordinates', 'Letters and numbers on the board edges.'), tog('animate', 'Animate moves')),
    h('div', { class: 'card' }, h('h3', {}, 'Coach'), tog('safetyNet', 'Safety Net', 'Stop me before a blunder.'), tog('openingCoach', 'Opening coach', 'Show “How to beat it” when an opening is recognized.'), tog('pointChances', 'Point out chances'), tog('showHanging', 'Show hanging pieces'), tog('evalBar', 'Evaluation bar')),
    h('div', { class: 'card' }, h('h3', {}, 'Your rating'), h('p', { class: 'muted small' }, 'If you know your rating on chess.com or Lichess, set it here so the app starts at the right level.'),
      h('div', { class: 'row' }, h('input', { type: 'number', min: 100, max: 2800, value: st.rating, class: 'num', id: 'ratingIn' }), h('button', { class: 'btn', onclick: () => { const v = +document.getElementById('ratingIn').value; if (v >= 100 && v <= 2800) { st.rating = v; st.ratingHistory.push({ t: Date.now(), r: v }); save(); toast('Rating set to ' + v); } } }, 'Save'))),
    h('div', { class: 'row' }, h('button', { class: 'btn ghost', onclick: () => ctx.go('install') }, '📲 Add to Home Screen'), h('button', { class: 'btn ghost', onclick: () => ctx.go('credits') }, 'Credits & licenses')),
    h('button', { class: 'btn danger', onclick: async () => { if (await modal({ title: 'Reset everything?', body: 'This erases your ratings, games, puzzles and settings on this device.', buttons: [{ label: 'Erase', value: true, cls: 'danger' }, { label: 'Cancel', value: false }] })) { resetAll(); location.hash = '#home'; location.reload(); } } }, 'Reset all progress'));
  drawBoards(); drawPieces(); preview();
}

// ── Install page ──
function installView(root) {
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent); const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  root.append(h('div', { class: 'install-icon' }, h('img', { src: st.settings.appTheme === 'light' ? 'icon-parchment-192.png' : 'icon-192.png', alt: 'Royal Gambit app icon' })), h('h1', {}, 'Add Royal Gambit to your Home Screen'),
    standalone ? h('div', { class: 'card good' }, '✅ You’re already using Royal Gambit from your Home Screen.') : h('p', { class: 'muted' }, 'Royal Gambit works like a regular app once it’s on your Home Screen: full screen, one tap to open, and it works offline (puzzles need internet unless you save them).'),
    h('div', { class: 'card' + (isIOS ? ' accent' : '') }, h('h3', {}, ' Safari (iPhone & iPad)'), h('ol', {}, h('li', { html: 'Open Royal Gambit in <b>Safari</b>.' }), h('li', { html: 'Tap the <b>Share</b> button (the square with an arrow pointing up). On iPhone it’s at the bottom; on iPad, top right.' }), h('li', { html: 'Scroll down and tap <b>Add to Home Screen</b>.' }), h('li', { html: 'Tap <b>Add</b> in the top-right corner.' }))),
    h('div', { class: 'card' }, h('h3', {}, '🌐 Chrome on iPhone & iPad'), h('ol', {}, h('li', { html: 'Open Royal Gambit in <b>Chrome</b>.' }), h('li', { html: 'Tap the <b>Share</b> button in the address bar (top right).' }), h('li', { html: 'Tap <b>Add to Home Screen</b> (scroll down if you don’t see it).' }), h('li', { html: 'Tap <b>Add</b>.' }))),
    h('div', { class: 'card' + (!isIOS ? ' accent' : '') }, h('h3', {}, '🤖 Chrome on Android'), h('ol', {}, h('li', { html: 'Open Royal Gambit in <b>Chrome</b>.' }), h('li', { html: 'Tap the <b>⋮ menu</b> (three dots, top right).' }), h('li', { html: 'Tap <b>Add to Home screen</b> or <b>Install app</b>.' }), h('li', { html: 'Tap <b>Install</b> or <b>Add</b>.' }))),
    deferredPrompt ? h('button', { class: 'btn primary big', onclick: async () => { deferredPrompt.prompt(); deferredPrompt = null; } }, 'Install now') : null);
}
let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; });

function creditsView(root) {
  root.append(h('h1', {}, 'Credits & licenses'),
    h('div', { class: 'card prose' },
      h('p', { html: '<b>Chess engine:</b> Stockfish 18 (stockfish.js by Nathan Rugg / Chess.com), GPLv3.' }),
      h('p', { html: '<b>Rules:</b> chess.js by Jeff Hlywa, BSD-2-Clause.' }),
      h('p', { html: '<b>Online puzzles:</b> the Lichess puzzle library (public domain, CC0), loaded from lichess.org’s free public API, plus about 30,000 built in from the Lichess puzzle database.' }),
      h('p', { html: '<b>Piece sets</b> (from the Lichess project):' }),
      h('ul', {}, Object.values(PIECE_SETS).map(p => h('li', {}, `${p.name} — ${p.credit}`))),
      h('p', { html: '<b>Buddies, Critters and Bots</b> piece sets and the board textures were drawn for Gambit.' }),
      h('p', { html: '<b>Royal Gambit design</b> (colorways and Court Masters) and the animated knight were supplied by the app’s owner. Fonts: Cinzel and Crimson Text, SIL Open Font License 1.1 (see FONTS-OFL.txt).' }),
      h('p', { html: '<b>App icon and the Old King breathing animation</b> were supplied by the app’s owner.' }),
      h('p', { class: 'muted small', html: 'Royal Gambit is free software released under the GPLv3 (see COPYING.txt). Lessons and coaching text © you, the owner of this app.' })));
}

// Opening screen: the Old King knight breathes once on black when the app opens. Tap to skip.
function splash() {
  if (st.settings.splash === false) return;
  try { if (sessionStorage.getItem('gambit.splash')) return; sessionStorage.setItem('gambit.splash', '1'); } catch (e) { }
  const stage = h('div', { class: 'splash-knight' });
  const el = h('div', { class: 'splash', role: 'button', 'aria-label': 'Royal Gambit. Tap to continue' }, stage, h('div', { class: 'splash-name' }, 'Royal Gambit'), h('div', { class: 'rg-rule' }), h('div', { class: 'splash-sub' }, 'The Royal Game of Chess'));
  (document.getElementById('app') || document.body).append(el);
  let k = null; try { k = knightVideo(stage, 'splash'); } catch (e) { }
  let gone = false; const close = () => { if (gone) return; gone = true; el.classList.add('out'); setTimeout(() => { if (k) k.stop(); el.remove(); }, 450); };
  el.addEventListener('click', close);
  const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  setTimeout(close, still ? 1200 : 2000);
}
splash();

// Service worker for offline use
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => { });
route();
