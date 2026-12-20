// Puzzle sources: Lichess's free public puzzle service (online, endless, rated, by theme),
// puzzles saved for offline use, your own mistakes, and verified built-in puzzles.
import { Chess } from './chess.js';
import { S, save } from './store.js';
import { PUZZLE_DATA } from './puzzledata.js';
import { PUZZLE_SEEDS } from './middlegame.js';

export const CATEGORIES = [
  { group: 'By stage of the game', items: [
    { id: 'opening', name: 'Opening', icon: '🚀', angles: ['opening'], desc: 'Tactics in the first moves of the game.' },
    { id: 'middlegame', name: 'Middlegame', icon: '⚔️', angles: ['middlegame'], desc: 'Where most games are won and lost.' },
    { id: 'endgame', name: 'Endgame', icon: '🏁', angles: ['endgame'], desc: 'Few pieces left: technique and precision.' },
  ] },
  { group: 'Tactics', items: [
    { id: 'fork', name: 'Forks', icon: '🍴', angles: ['fork'], desc: 'One piece attacks two.' },
    { id: 'pin', name: 'Pins', icon: '📌', angles: ['pin'], desc: 'Freeze a piece in front of a bigger one.' },
    { id: 'skewer', name: 'Skewers', icon: '🍢', angles: ['skewer'], desc: 'Attack the big piece, win the one behind.' },
    { id: 'discoveredAttack', name: 'Discovered attacks', icon: '💥', angles: ['discoveredAttack', 'discoveredCheck'], desc: 'Move one piece, unleash another.' },
    { id: 'backRankMate', name: 'Back-rank mates', icon: '🏰', angles: ['backRankMate'], desc: 'Checkmate on the first or last rank.' },
    { id: 'intermezzo', name: 'In-between moves', icon: '⏸️', angles: ['intermezzo'], desc: 'Zwischenzug: a surprise move before the expected one.' },
    { id: 'capturingDefender', name: 'Remove the defender', icon: '🎯', angles: ['capturingDefender'], desc: 'Take the piece that guards everything.' },
    { id: 'deflection', name: 'Deflection', icon: '↪️', angles: ['deflection'], desc: 'Lure a defender away from its job.' },
    { id: 'combo', name: 'Mixed tactics', icon: '🔀', angles: ['backRankMate', 'intermezzo', 'capturingDefender', 'deflection', 'fork', 'pin', 'skewer', 'discoveredAttack'], desc: 'All the patterns shuffled together, like a real game.' },
  ] },
  { group: 'Checkmates', items: [
    { id: 'mateIn1', name: 'Mate in 1', icon: '1️⃣', angles: ['mateIn1'], desc: 'Spot the finishing blow.' },
    { id: 'mateIn2', name: 'Mate in 2', icon: '2️⃣', angles: ['mateIn2'], desc: 'Two-move checkmates.' },
    { id: 'mateIn3', name: 'Mate in 3+', icon: '3️⃣', angles: ['mateIn3', 'mateIn4'], desc: 'Longer forcing sequences.' },
  ] },
  { group: 'Blunder avoidance', items: [
    { id: 'defensiveMove', name: 'Find the defense', icon: '🛡️', angles: ['defensiveMove'], desc: 'You’re under attack. Find the only move that holds.' },
    { id: 'hangingPiece', name: 'Hanging pieces', icon: '🎁', angles: ['hangingPiece'], desc: 'Spot free material — and learn what it looks like so you never leave your own.' },
    { id: 'trappedPiece', name: 'Trapped pieces', icon: '🪤', angles: ['trappedPiece'], desc: 'Pieces with no safe squares.' },
    { id: 'mine', name: 'My mistakes', icon: '🔁', angles: [], local: true, desc: 'Positions from your own games where you went wrong.' },
  ] },
  { group: 'Everything', items: [
    { id: 'mix', name: 'Mix', icon: '🎲', angles: ['mix'], desc: 'Random puzzles at your level.' },
  ] },
];
export const ALL_CATS = CATEGORIES.flatMap(g => g.items);
export const THEME_NAMES = {
  fork: 'Fork', pin: 'Pin', skewer: 'Skewer', discoveredAttack: 'Discovered attack', discoveredCheck: 'Discovered check', backRankMate: 'Back-rank mate',
  intermezzo: 'In-between move', capturingDefender: 'Remove the defender', deflection: 'Deflection', attraction: 'Attraction', hangingPiece: 'Hanging piece',
  trappedPiece: 'Trapped piece', defensiveMove: 'Defensive move', mateIn1: 'Mate in 1', mateIn2: 'Mate in 2', mateIn3: 'Mate in 3', mateIn4: 'Mate in 4', mate: 'Checkmate',
  sacrifice: 'Sacrifice', doubleCheck: 'Double check', xRayAttack: 'X-ray', clearance: 'Clearance', interference: 'Interference', quietMove: 'Quiet move',
  opening: 'Opening', middlegame: 'Middlegame', endgame: 'Endgame', promotion: 'Promotion', advancedPawn: 'Advanced pawn', kingsideAttack: 'Kingside attack',
  smotheredMate: 'Smothered mate', exposedKing: 'Exposed king', attackingF2F7: 'Attack on f2/f7', zugzwang: 'Zugzwang', rookEndgame: 'Rook endgame', pawnEndgame: 'Pawn endgame',
};
export const THEME_TIPS = {
  fork: 'Look for a square where one piece attacks two targets — especially with check.',
  pin: 'Is a piece stuck in front of its king or queen? Attack it again.',
  skewer: 'Check the king (or attack the queen) along a line with something behind it.',
  discoveredAttack: 'Move the front piece with a threat; the piece behind it attacks too.',
  discoveredCheck: 'The moving piece can grab anything — they must answer the check first.',
  backRankMate: 'Is their king stuck behind its own pawns? Look for a check on the back rank.',
  intermezzo: 'Before recapturing, is there a stronger check or threat first?',
  capturingDefender: 'Which piece is doing the defending? Take it.',
  deflection: 'Force a defender to leave its post.',
  hangingPiece: 'Something is undefended. Count attackers and defenders.',
  defensiveMove: 'What is their threat? Find the move that stops it without losing anything.',
  mateIn1: 'Look at every check.', mateIn2: 'Start with the most forcing checks and captures.',
  trappedPiece: 'Find a piece with no safe squares, then attack it.',
};

// ── Rating (simple Elo with a shrinking K) ──
export function updatePuzzleRating(puzzleRating, solved) {
  const st = S(); const r = st.puzzleRating; const exp = 1 / (1 + 10 ** ((puzzleRating - r) / 400));
  const K = Math.max(16, Math.min(60, st.puzzleRD / 4)); const nr = Math.round(r + K * ((solved ? 1 : 0) - exp));
  st.puzzleRating = Math.max(100, nr); st.puzzleRD = Math.max(60, st.puzzleRD - 6);
  st.puzzleHistory.push({ t: Date.now(), r: st.puzzleRating }); if (st.puzzleHistory.length > 400) st.puzzleHistory.shift();
  save(); return st.puzzleRating - r;
}
function difficultyFor(target) { // Lichess difficulty is relative to 1500 for anonymous users
  const off = target - 1500; const opts = [[-600, 'easiest'], [-300, 'easier'], [0, 'normal'], [300, 'harder'], [600, 'hardest']];
  return opts.reduce((a, b) => Math.abs(b[0] - off) < Math.abs(a[0] - off) ? b : a)[1];
}

// ── Lichess puzzle → our format: {id, fen, solution:[uci], rating, themes, source} ──
export function fromLichess(p) {
  // In the API (unlike the CSV), the PGN already ends with the opponent's last move and solution[0] is YOUR first move.
  const moves = (p.game.pgn || '').split(/\s+/).filter(Boolean);
  const u = p.puzzle.solution[0];
  const build = (n) => {
    const c = new Chess(); let prevFen = null, last = null;
    moves.slice(0, n).forEach((m, i) => { if (i === n - 1) prevFen = c.fen(); const mv = c.move(m); if (i === n - 1) last = mv.from + mv.to; });
    const ok = c.moves({ verbose: true }).some(m => m.from + m.to === u.slice(0, 4));
    return ok ? { fen: c.fen(), prevFen, last } : null;
  };
  let pos = null;
  try { pos = build(moves.length); } catch (e) { }
  if (!pos) try { pos = build(p.puzzle.initialPly + 1); } catch (e) { }
  if (!pos) return null;
  return { id: 'li_' + p.puzzle.id, fen: pos.fen, prevFen: pos.prevFen, last: pos.last, solution: p.puzzle.solution, rating: p.puzzle.rating, themes: p.puzzle.themes || [], source: 'lichess', url: 'https://lichess.org/training/' + p.puzzle.id };
}

async function fetchLichess(angle, difficulty, nb = 15) {
  const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 9000);
  try {
    let r = await fetch(`https://lichess.org/api/puzzle/batch/${encodeURIComponent(angle)}?nb=${nb}&difficulty=${difficulty}`, { signal: ctl.signal, headers: { Accept: 'application/json' } });
    if (r.ok) { const j = await r.json(); return (j.puzzles || []).map(fromLichess).filter(Boolean); }
    // fall back to single-puzzle endpoint
    const out = [];
    for (let i = 0; i < 4; i++) {
      r = await fetch(`https://lichess.org/api/puzzle/next?angle=${encodeURIComponent(angle)}&difficulty=${difficulty}`, { signal: ctl.signal, headers: { Accept: 'application/json' } });
      if (!r.ok) break; const p = fromLichess(await r.json()); if (p) out.push(p);
    }
    return out;
  } finally { clearTimeout(to); }
}

// ── Built-in offline pack: ~30,000 Lichess puzzles rated 500–1600, split into rating bands ──
const BANDS = [500, 700, 900, 1100, 1300];
const packCache = {};
async function loadBand(lo) {
  if (packCache[lo]) return packCache[lo];
  const txt = await (await fetch(`offline-${lo}.txt`)).text();
  packCache[lo] = txt.split('\n').filter(Boolean).map(l => { const [id, fen, moves, rating, themes] = l.split('|'); return { id, fen, moves, rating: +rating, themes: themes ? themes.split(' ') : [] }; });
  return packCache[lo];
}
function fromPack(row) {
  const mv = row.moves.split(' '); const c = new Chess(row.fen);
  const m = c.move({ from: mv[0].slice(0, 2), to: mv[0].slice(2, 4), promotion: mv[0][4] || undefined });
  return { id: 'li_' + row.id, prevFen: row.fen, last: m.from + m.to, fen: c.fen(), solution: mv.slice(1), rating: row.rating, themes: row.themes, source: 'pack', url: 'https://lichess.org/training/' + row.id };
}
export async function packPuzzle(cat, target) {
  const st = S(); const solved = new Set(st.solvedIds);
  const order = BANDS.slice().sort((a, b) => Math.abs(a + 100 - target) - Math.abs(b + 100 - target));
  const match = r => cat.angles.includes('mix') || r.themes.some(t => cat.angles.includes(t));
  for (const lo of order) {
    let rows; try { rows = await loadBand(lo); } catch (e) { continue; }
    const pool = rows.filter(r => match(r) && !solved.has('li_' + r.id));
    if (!pool.length) continue;
    const near = pool.filter(r => Math.abs(r.rating - target) <= 120);
    const pick = (near.length ? near : pool)[Math.floor(Math.random() * (near.length || pool.length))];
    try { return fromPack(pick); } catch (e) { continue; }
  }
  return null;
}

// Puzzle of the Day: the same puzzle all day, chosen near your puzzle rating.
export async function dailyPuzzle(d = new Date()) {
  const st = S(); const key = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  let hsh = 2166136261; for (const ch of key) { hsh ^= ch.charCodeAt(0); hsh = Math.imul(hsh, 16777619) >>> 0; }
  const lo = BANDS.slice().sort((a, b) => Math.abs(a + 100 - st.puzzleRating) - Math.abs(b + 100 - st.puzzleRating))[0];
  let rows; try { rows = await loadBand(lo); } catch (e) { return null; }
  const pool = rows.filter(r => r.themes.some(t => /^mateIn[23]$/.test(t))); const list = pool.length ? pool : rows;
  try { const p = fromPack(list[hsh % list.length]); p.daily = key; return p; } catch (e) { return null; }
}

export function builtIn() {
  return Object.entries(PUZZLE_DATA).map(([id, d]) => ({ id: 'b_' + id, fen: d.fen, solution: d.line, alts: d.alts, rating: 700, themes: [(PUZZLE_SEEDS[id] || {}).theme || 'Tactic'], title: (PUZZLE_SEEDS[id] || {}).title, hint: (PUZZLE_SEEDS[id] || {}).hint, source: 'built-in' }));
}

// Get the next puzzle for a category. Uses a cached queue per category, refilled from Lichess when online.
export async function nextPuzzle(catId, shift = 0) {
  const st = S(); const cat = ALL_CATS.find(c => c.id === catId) || ALL_CATS.at(-1);
  if (cat.local) {
    const mine = st.myPuzzles.filter(p => !p.mastered);
    if (!mine.length) return { empty: true, msg: 'No saved mistakes yet. Play some games against the computer — every blunder you make becomes a puzzle here.' };
    return mine[Math.floor(Math.random() * mine.length)];
  }
  st.cache[catId] = (st.cache[catId] || []).filter(p => !st.solvedIds.includes(p.id));
  const q = st.cache[catId];
  const target = st.puzzleRating + shift;
  const refill = async () => {
    const angle = cat.angles[Math.floor(Math.random() * cat.angles.length)];
    const got = await fetchLichess(angle, difficultyFor(target), 15);
    const have = new Set(q.map(p => p.id));
    for (const p of got) if (!have.has(p.id) && !st.solvedIds.includes(p.id)) q.push(p);
    if (q.length > 60) q.splice(0, q.length - 60);
    save();
  };
  if (q.length < 3 && navigator.onLine !== false) { try { if (q.length) refill(); else await refill(); } catch (e) { } }
  if (q.length) {
    // pick the one closest to the target rating
    q.sort((a, b) => Math.abs(a.rating - target) - Math.abs(b.rating - target));
    const p = q.shift(); save(); return p;
  }
  // Offline (or Lichess unreachable): the built-in pack of ~30,000 puzzles
  const pk = await packPuzzle(cat, target); if (pk) return { ...pk, offline: navigator.onLine === false };
  // Last resort: hand-made puzzles
  const bi = builtIn().filter(p => !st.solvedIds.includes(p.id));
  const themed = bi.filter(p => cat.angles.some(a => (THEME_NAMES[a] || a).toLowerCase().includes(p.themes[0].toLowerCase().split(' ')[0])));
  const pool = themed.length ? themed : bi;
  if (pool.length) return { ...pool[Math.floor(Math.random() * pool.length)], offline: true };
  return { empty: true, msg: 'You’re offline and have no saved puzzles for this category. Connect to the internet once and tap “Save for offline” to keep a stack on your phone.' };
}

export async function saveForOffline(catId, count = 45) {
  const st = S(); const cat = ALL_CATS.find(c => c.id === catId); if (!cat || cat.local) return 0;
  st.cache[catId] = st.cache[catId] || []; let added = 0;
  for (let i = 0; i < Math.ceil(count / 15); i++) {
    const angle = cat.angles[i % cat.angles.length];
    const got = await fetchLichess(angle, difficultyFor(st.puzzleRating + (i - 1) * 150), 15);
    const have = new Set(st.cache[catId].map(p => p.id));
    for (const p of got) if (!have.has(p.id)) { st.cache[catId].push(p); added++; }
  }
  if (st.cache[catId].length > 90) st.cache[catId].splice(0, st.cache[catId].length - 90);
  save(); return added;
}

export function recordResult(p, solved) {
  const st = S();
  for (const t of p.themes || []) { const k = t; const s = st.puzzleStats[k] || (st.puzzleStats[k] = { tried: 0, solved: 0 }); s.tried++; if (solved) s.solved++; }
  if (solved && !st.solvedIds.includes(p.id)) { st.solvedIds.push(p.id); if (st.solvedIds.length > 3000) st.solvedIds.shift(); }
  if (p.source === 'mine') { const m = st.myPuzzles.find(x => x.id === p.id); if (m) { m.streak = solved ? (m.streak || 0) + 1 : 0; if (m.streak >= 2) m.mastered = true; } }
  save();
}
