// Gambit — chess coach app shell: routing, home, progress, settings, install, share.
import { h, modal, toast, lineChart } from './ui.js';
import { S, save, load, resetAll } from './store.js';
import { Engine } from './engine.js';
import { Board, BOARD_THEMES, BOARD_GROUPS, applyBoardTheme, applyPieceSet, pieceImg, themeOf, texStyle } from './board.js';
import { CHAR_SETS, WHITE_COLORS, BLACK_COLORS } from './chars.js';
import { TEXTURE_NAMES } from './textures.js';
import { canVibrate } from './ui.js';
import { PIECE_SETS } from './pieces.js';
import { playSetup, playView, reviewView } from './play.js';
import { openingsHome, openingView, openingLine, middleHome, lessonView, endHome, endgameView, drillView, puzzlesHome, puzzleView } from './train.js';
import { THEME_NAMES } from './puzzles.js';
import { SPEEDS } from './lessonui.js';

load();
const st = S();
const engine = new Engine();
engine.ready.catch(() => toast('The chess engine could not start on this browser.', 5000));

function applySettings() {
  const s = st.settings;
  applyBoardTheme(s.boardTheme, s.customBoard, s.boardStrength ?? 1);
  applyPieceSet(s.pieceSet, { colors: { w: s.pieceColorW, b: s.pieceColorB }, react: s.reactFaces !== false });
  document.documentElement.style.setProperty('--pc-size', { small: '78%', normal: '88%', large: '97%' }[s.pieceSize || 'normal']);
  document.documentElement.dataset.theme = s.appTheme;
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
  engine,
  go(route, params = {}) { location.hash = '#' + route + (Object.keys(params).length ? '?' + encodeURIComponent(JSON.stringify(params)) : ''); },
  onLeave(fn) { leaveFns.push(fn); },
};
const ROUTES = {
  home: [homeView, 'Gambit'], play: [playSetup, 'Play'], 'play-game': [playView, 'Game'], review: [reviewView, 'Review'],
  puzzles: [puzzlesHome, 'Puzzles'], puzzle: [puzzleView, 'Puzzle'], openings: [openingsHome, 'Openings'], opening: [openingView, 'Opening'], 'opening-line': [openingLine, 'Opening'],
  middlegame: [middleHome, 'Middlegame'], lesson: [lessonView, 'Lesson'], endgames: [endHome, 'Endgame'], endgame: [endgameView, 'Endgame'], drill: [drillView, 'Drill'],
  progress: [progressView, 'My progress'], settings: [settingsView, 'Settings'], install: [installView, 'Add to Home Screen'], credits: [creditsView, 'Credits'],
};
function route() {
  leaveFns.forEach(f => { try { f(); } catch (e) { } }); leaveFns = []; engine.stop();
  const raw = location.hash.slice(1) || 'home'; const [name, q] = raw.split('?');
  let params = {}; try { params = q ? JSON.parse(decodeURIComponent(q)) : {}; } catch (e) { }
  const [view, t] = ROUTES[name] || ROUTES.home;
  main.innerHTML = ''; main.scrollTop = 0; window.scrollTo(0, 0);
  title.textContent = t; backBtn.style.visibility = name === 'home' ? 'hidden' : 'visible';
  const page = h('div', { class: 'page page-' + name }); main.append(page);
  const ap = page.append.bind(page); page.append = (...k) => ap(...k.flat().filter(x => x != null && x !== false));
  try { view(page, ctx, params); } catch (e) { console.error(e); page.append(h('p', {}, 'Something went wrong: ' + e.message)); }
}
window.addEventListener('hashchange', route);
backBtn.addEventListener('click', () => { if (history.length > 1) history.back(); else ctx.go('home'); });
document.getElementById('share').addEventListener('click', share);

async function share() {
  const url = location.href.split('#')[0];
  const data = { title: 'Gambit — Chess Coach', text: 'A free chess coach app: play the computer with a coach, endless puzzles, openings and endgames.', url };
  try { if (navigator.share) { await navigator.share(data); return; } } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(url); toast('Link copied — paste it anywhere to share.'); } catch (e) { modal({ title: 'Share Gambit', body: `<p>Copy this link:</p><p class="mono">${url}</p>` }); }
}

// ── Home ──
function homeView(root) {
  const games = st.games.slice(-10); const recentBl = games.length ? (games.reduce((a, g) => a + g.blunders, 0) / games.length).toFixed(1) : '–';
  const tile = (icon, name, sub, r, cls = '') => h('button', { class: 'tile ' + cls, onclick: () => ctx.go(r) }, h('span', { class: 'tile-ic' }, icon), h('b', {}, name), h('span', { class: 'muted small' }, sub));
  const toGoal = Math.max(0, 1000 - st.rating);
  root.append(
    h('div', { class: 'hero' },
      h('div', { class: 'hero-stats' },
        h('div', {}, h('div', { class: 'muted small' }, 'Rating'), h('div', { class: 'big-num' }, st.rating)),
        h('div', {}, h('div', { class: 'muted small' }, 'Puzzles'), h('div', { class: 'big-num' }, st.puzzleRating)),
        h('div', {}, h('div', { class: 'muted small' }, 'Blunders/game'), h('div', { class: 'big-num' }, recentBl))),
      h('div', { class: 'goal' }, h('div', { class: 'goal-bar' }, h('div', { style: { width: Math.min(100, Math.max(4, (st.rating - 400) / 6)) + '%' } })), h('div', { class: 'muted small' }, toGoal ? `${toGoal} points to your goal of 1000` : '🏆 You reached 1000! Next goal: 1200.'))),
    st.current ? h('button', { class: 'btn primary big', onclick: () => ctx.go('play-game', { resume: true }) }, '▶ Resume your game') : null,
    h('div', { class: 'grid' },
      tile('🤖', 'Play the computer', 'With a live coach', 'play', 'hi'),
      tile('🧩', 'Puzzles', 'Endless, by theme', 'puzzles', 'hi'),
      tile('📖', 'Openings', 'White & Black + traps', 'openings'),
      tile('⚔️', 'Middlegame', 'Tactics & plans', 'middlegame'),
      tile('🏁', 'Endgame', 'Checkmates & pawns', 'endgames'),
      tile('📈', 'My progress', 'Ratings & weak spots', 'progress')),
    h('div', { class: 'card tipcard' }, h('b', {}, '🎯 Today’s plan'), h('ol', {}, h('li', {}, '10 puzzles (try Mixed tactics or My mistakes)'), h('li', {}, 'One game against the computer, then review it'), h('li', {}, 'One opening line or endgame drill'))),
    h('div', { class: 'row center' }, h('button', { class: 'btn ghost', onclick: () => ctx.go('settings') }, '⚙️ Settings'), h('button', { class: 'btn ghost', onclick: () => ctx.go('install') }, '📲 Add to Home Screen'), h('button', { class: 'btn ghost', onclick: share }, '↗ Share')),
  );
}

// ── Progress ──
function progressView(root) {
  const g = st.games; const w = g.filter(x => x.result === 'win').length, d = g.filter(x => x.result === 'draw').length, l = g.filter(x => x.result === 'loss').length;
  root.append(h('h1', {}, 'My progress'),
    h('div', { class: 'card' }, h('h3', {}, `Game rating: ${st.rating}`), lineChart([{ r: 600 }, ...st.ratingHistory].slice(-60), { goal: 1000 }), h('p', { class: 'muted small' }, `${g.length} games · ${w} wins · ${d} draws · ${l} losses`)),
    h('div', { class: 'card' }, h('h3', {}, `Puzzle rating: ${st.puzzleRating}`), lineChart([{ r: 800 }, ...st.puzzleHistory].slice(-100), { color: 'var(--info)' })));
  if (g.length) {
    const last = g.slice(-15);
    root.append(h('div', { class: 'card' }, h('h3', {}, 'Blunders per game (last 15)'), lineChart(last.map(x => ({ r: x.blunders })), { color: 'var(--bad)' }), h('p', { class: 'muted small' }, 'The single best number to push down. Under 1 blunder per game is 1000-level chess.')));
    const list = h('div', { class: 'list' });
    g.slice().reverse().slice(0, 12).forEach((x, i) => list.append(h('button', { class: 'item', onclick: () => ctx.go('review', { index: g.length - 1 - i }) }, h('span', { class: 'item-ic' }, x.result === 'win' ? '🏆' : x.result === 'draw' ? '🤝' : '•'), h('div', {}, h('b', {}, `${x.result === 'win' ? 'Won' : x.result === 'draw' ? 'Drew' : 'Lost'} vs ≈${x.level}`), h('div', { class: 'muted small' }, `${new Date(x.t).toLocaleDateString()} · accuracy ${x.accuracy}% · ${x.blunders} blunders`)))));
    root.append(h('h2', { class: 'sec' }, 'Recent games'), list);
  }
  const themes = Object.entries(st.puzzleStats).filter(([k, s]) => THEME_NAMES[k] && s.tried >= 3 && !['opening', 'middlegame', 'endgame', 'short', 'long', 'crushing', 'advantage', 'mate'].includes(k)).map(([k, s]) => ({ k, pct: s.solved / s.tried, n: s.tried })).sort((a, b) => a.pct - b.pct);
  if (themes.length) {
    root.append(h('h2', { class: 'sec' }, 'Puzzle themes'), h('p', { class: 'muted small' }, 'Weakest first. Tap one to practice it.'));
    const list = h('div', { class: 'list' });
    for (const t of themes.slice(0, 10)) list.append(h('button', { class: 'item', onclick: () => ctx.go('puzzle', { cat: catFor(t.k) }) }, h('div', { class: 'bar-wrap' }, h('b', {}, THEME_NAMES[t.k]), h('div', { class: 'bar' }, h('div', { style: { width: Math.round(t.pct * 100) + '%' } })), h('span', { class: 'muted small' }, `${Math.round(t.pct * 100)}% of ${t.n}`))));
    root.append(list);
  }
}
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
  const swatch = (t, on, click) => { const x = texStyle(t, s.boardStrength ?? 1); return h('button', { class: 'swatch' + (on ? ' on' : ''), onclick: click, title: t.name },
    h('div', { class: 'sw-board', style: { background: `conic-gradient(${t.dark} 0 25%, ${t.light} 0 50%, ${t.dark} 0 75%, ${t.light} 0)`, backgroundSize: '50% 50%' } }, h('div', { class: 'tx', style: { backgroundImage: x.bg, backgroundSize: x.size === '100% 100%' ? '100% 100%' : 'auto', opacity: x.op } })),
    h('span', {}, t.name), t.note ? h('small', { class: 'muted' }, t.note) : null); };
  const boardsEl = h('div', { class: 'board-groups' });
  const drawBoards = () => {
    boardsEl.innerHTML = '';
    for (const g of BOARD_GROUPS) {
      const grid = h('div', { class: 'swatches' });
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
    h('div', { class: 'card' }, h('h3', {}, 'Board'), boardsEl, h('div', { class: 'muted small', style: { marginTop: '12px' } }, 'Texture strength'), strength),
    builder,
    h('div', { class: 'card' }, h('h3', {}, 'Pieces'), h('p', { class: 'muted small' }, '😀 sets have personality, and you can choose their colors.'), ps, pieceOpts,
      h('div', { class: 'muted small', style: { marginTop: '10px' } }, 'Piece size'), seg('pieceSize', [['small', 'Small'], ['normal', 'Normal'], ['large', 'Large']], 'normal')),
    h('div', { class: 'card' }, h('h3', {}, 'Sound & vibration'), tog('sound', 'Sounds', 'A soft click on moves and a chime when you solve a puzzle.'),
      tog('vibrate', 'Vibration', canVibrate() ? 'A short buzz on captures, checks and blunder warnings.' : 'A short buzz on captures, checks and blunder warnings. (Android only — iPhones don’t let web apps vibrate.)')),
    h('div', { class: 'card' }, h('h3', {}, 'Computer move speed'), h('p', { class: 'muted small' }, 'How long the computer waits after your move. Also used in puzzles, openings and drills.'),
      seg('speed', Object.entries(SPEEDS).map(([k, v]) => [k, v.label, (v.ms / 1000) + ' sec']), 'relaxed')),
    h('div', { class: 'card' }, h('h3', {}, 'App'), seg('appTheme', [['dark', '🌙 Dark'], ['light', '☀️ Light']], 'dark'),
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
  root.append(h('h1', {}, '📲 Add Gambit to your Home Screen'),
    standalone ? h('div', { class: 'card good' }, '✅ You’re already using Gambit from your Home Screen.') : h('p', { class: 'muted' }, 'Gambit works like a regular app once it’s on your Home Screen: full screen, one tap to open, and it works offline (puzzles need internet unless you save them).'),
    h('div', { class: 'card' + (isIOS ? ' accent' : '') }, h('h3', {}, ' Safari (iPhone & iPad)'), h('ol', {}, h('li', { html: 'Open Gambit in <b>Safari</b>.' }), h('li', { html: 'Tap the <b>Share</b> button (the square with an arrow pointing up). On iPhone it’s at the bottom; on iPad, top right.' }), h('li', { html: 'Scroll down and tap <b>Add to Home Screen</b>.' }), h('li', { html: 'Tap <b>Add</b> in the top-right corner.' }))),
    h('div', { class: 'card' }, h('h3', {}, '🌐 Chrome on iPhone & iPad'), h('ol', {}, h('li', { html: 'Open Gambit in <b>Chrome</b>.' }), h('li', { html: 'Tap the <b>Share</b> button in the address bar (top right).' }), h('li', { html: 'Tap <b>Add to Home Screen</b> (scroll down if you don’t see it).' }), h('li', { html: 'Tap <b>Add</b>.' }))),
    h('div', { class: 'card' + (!isIOS ? ' accent' : '') }, h('h3', {}, '🤖 Chrome on Android'), h('ol', {}, h('li', { html: 'Open Gambit in <b>Chrome</b>.' }), h('li', { html: 'Tap the <b>⋮ menu</b> (three dots, top right).' }), h('li', { html: 'Tap <b>Add to Home screen</b> or <b>Install app</b>.' }), h('li', { html: 'Tap <b>Install</b> or <b>Add</b>.' }))),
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
      h('p', { html: '<b>App icon and the Old King knight</b> (with smoke) were supplied by the app’s owner.' }),
      h('p', { class: 'muted small', html: 'Gambit is free software released under the GPLv3 (see COPYING.txt). Lessons and coaching text © you, the owner of this app.' })));
}

// “GAMBIT” stitched in the same fuzzy cream thread as the knight: vertical thread streaks and frayed edges.
const THREAD_TITLE = `<svg viewBox="0 0 640 130" role="img" aria-label="Gambit" xmlns="http://www.w3.org/2000/svg">
 <defs><filter id="thread" x="-5%" y="-20%" width="110%" height="140%">
  <feMorphology in="SourceGraphic" operator="dilate" radius="2.2" result="bold"/>
  <feTurbulence type="fractalNoise" baseFrequency="0.9 0.9" numOctaves="2" seed="7" result="fray"/>
  <feDisplacementMap in="bold" in2="fray" scale="6" xChannelSelector="R" yChannelSelector="G" result="frayed"/>
  <feTurbulence type="fractalNoise" baseFrequency="1.6 0.045" numOctaves="2" seed="3" result="streak"/>
  <feColorMatrix in="streak" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 3.2 -0.55" result="streakA"/>
  <feComposite in="frayed" in2="streakA" operator="in" result="thread"/>
  <feTurbulence type="fractalNoise" baseFrequency="2.4 0.12" numOctaves="1" seed="11" result="hair"/>
  <feColorMatrix in="hair" type="matrix" values="0 0 0 0 0.94  0 0 0 0 0.92  0 0 0 0 0.86  0 0 0 3 -1.9" result="hairA"/>
  <feComposite in="hairA" in2="frayed" operator="in" result="fuzz"/>
  <feMerge><feMergeNode in="thread"/><feMergeNode in="fuzz"/></feMerge>
 </filter></defs>
 <text x="320" y="100" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="108" letter-spacing="12" fill="#efe9dc" filter="url(#thread)">GAMBIT</text>
</svg>`;

// Opening screen: the Old King knight breathes once on black when the app opens. Tap to skip.
function splash() {
  if (st.settings.splash === false || !window.KnightSmoke) return;
  try { if (sessionStorage.getItem('gambit.splash')) return; sessionStorage.setItem('gambit.splash', '1'); } catch (e) { }
  const stage = h('div', { class: 'splash-knight' });
  const el = h('div', { class: 'splash', role: 'button', 'aria-label': 'Gambit. Tap to continue' }, stage, h('div', { class: 'splash-title', html: THREAD_TITLE }), h('div', { class: 'splash-sub' }, 'Tap to continue'));
  (document.getElementById('app') || document.body).append(el);
  let k = null; try { k = window.KnightSmoke.mount(stage, { loop: false, delay: 300 }); } catch (e) { }
  let gone = false; const close = () => { if (gone) return; gone = true; el.classList.add('out'); setTimeout(() => { if (k) k.stop(); el.remove(); }, 450); };
  el.addEventListener('click', close);
  const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  setTimeout(close, still ? 1800 : 4200);
}
splash();

// Service worker for offline use
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => { });
route();
