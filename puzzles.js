// Puzzle sources: Lichess's free public puzzle service (online, endless, rated, by theme),
// puzzles saved for offline use, your own mistakes, and verified built-in puzzles.
import { Chess } from './chess.js';
import { S, save } from './store.js';
import { PUZZLE_DATA } from './puzzledata.js';
import { PUZZLE_SEEDS } from './middlegame.js';
import { describeTactic } from './coach.js';

export const CATEGORIES = [
  { group: 'Made for you', items: [
    { id: 'foryou', name: 'Made for you', icon: 'target', angles: ['mix'], desc: 'Puzzles weighted toward the mistakes that show up in your own games.' },
  ] },
  { group: 'By stage of the game', items: [
    { id: 'opening', name: 'Opening', icon: 'book', angles: ['opening'], desc: 'Tactics in the first moves of the game.' },
    { id: 'middlegame', name: 'Middlegame', icon: 'swords', angles: ['middlegame'], desc: 'Where most games are won and lost.' },
    { id: 'endgame', name: 'Endgame', icon: 'flag', angles: ['endgame'], desc: 'Few pieces left: technique and precision.' },
  ] },
  { group: 'Tactics', items: [
    { id: 'fork', name: 'Forks', icon: 'fork', angles: ['fork'], desc: 'One piece attacks two.' },
    { id: 'pin', name: 'Pins', icon: 'pin', angles: ['pin'], desc: 'Freeze a piece in front of a bigger one.' },
    { id: 'skewer', name: 'Skewers', icon: 'skewer', angles: ['skewer'], desc: 'Attack the big piece, win the one behind.' },
    { id: 'discoveredAttack', name: 'Discovered attacks', icon: 'bolt', angles: ['discoveredAttack', 'discoveredCheck'], desc: 'Move one piece, unleash another.' },
    { id: 'backRankMate', name: 'Back-rank mates', icon: 'tower', angles: ['backRankMate'], desc: 'Checkmate on the first or last rank.' },
    { id: 'intermezzo', name: 'In-between moves', icon: 'hourglass', angles: ['intermezzo'], desc: 'Zwischenzug: a surprise move before the expected one.' },
    { id: 'capturingDefender', name: 'Remove the defender', icon: 'target', angles: ['capturingDefender'], desc: 'Take the piece that guards everything.' },
    { id: 'deflection', name: 'Deflection', icon: 'deflect', angles: ['deflection'], desc: 'Lure a defender away from its job.' },
    { id: 'combo', name: 'Mixed tactics', icon: 'shuffle', angles: ['backRankMate', 'intermezzo', 'capturingDefender', 'deflection', 'fork', 'pin', 'skewer', 'discoveredAttack'], desc: 'All the patterns shuffled together, like a real game.' },
  ] },
  { group: 'Checkmates', items: [
    { id: 'mateIn1', name: 'Mate in 1', icon: 'one', angles: ['mateIn1'], desc: 'Spot the finishing blow.' },
    { id: 'mateIn2', name: 'Mate in 2', icon: 'two', angles: ['mateIn2'], desc: 'Two-move checkmates.' },
    { id: 'mateIn3', name: 'Mate in 3+', icon: 'three', angles: ['mateIn3', 'mateIn4'], desc: 'Longer forcing sequences.' },
  ] },
  { group: 'Blunder avoidance', items: [
    { id: 'defensiveMove', name: 'Find the defense', icon: 'shield', angles: ['defensiveMove'], desc: 'You’re under attack. Find the only move that holds.' },
    { id: 'hangingPiece', name: 'Hanging pieces', icon: 'eye', angles: ['hangingPiece'], desc: 'Spot free material — and learn what it looks like so you never leave your own.' },
    { id: 'trappedPiece', name: 'Trapped pieces', icon: 'lock', angles: ['trappedPiece'], desc: 'Pieces with no safe squares.' },
    { id: 'mine', name: 'My mistakes', icon: 'back', angles: [], local: true, desc: 'Positions from your own games where you went wrong.' },
    { id: 'missed', name: 'Missed puzzles', icon: 'redo', angles: [], local: 'missed', desc: 'Puzzles you got wrong or skipped. Try them again until they stick.' },
  ] },
  { group: 'Everything', items: [
    { id: 'mix', name: 'Mix', icon: 'dice', angles: ['mix'], desc: 'Random puzzles at your level.' },
  ] },
];
export const ALL_CATS = CATEGORIES.flatMap(g => g.items);
// A puzzle is shown only once. Ones you miss go to “Missed puzzles”.
// ── Your weak spots, from your games and your puzzle results ──
const TAG2THEME = { fork: 'fork', pin: 'pin', skewer: 'skewer', 'discovered attack': 'discoveredAttack', 'discovered check': 'discoveredAttack', mate: 'mateIn1', free: 'hangingPiece', 'winning capture': 'hangingPiece' };
export const WEAK_LABEL = { fork: 'forks', pin: 'pins', skewer: 'skewers', discoveredAttack: 'discovered attacks', mateIn1: 'checkmates in 1', mateIn2: 'checkmates in 2', hangingPiece: 'loose (hanging) pieces', defensiveMove: 'defending against threats', backRankMate: 'back-rank mates', trappedPiece: 'trapped pieces', intermezzo: 'in-between moves', capturingDefender: 'removing the defender', deflection: 'deflections', mateIn3: 'longer checkmates' };
export function weakProfile() {
  const st = S(); const w = {}; const add = (t, n) => { if (WEAK_LABEL[t]) w[t] = (w[t] || 0) + n; };
  const games = (st.games || []).slice(-25);
  games.forEach((g, gi) => {
    const rec = 0.5 + gi / games.length; // recent games count more
    for (const i of g.info || []) {
      if (i.by !== 'me' || !['mistake', 'blunder'].includes(i.cls)) continue;
      const big = i.cls === 'blunder' ? 2 : 1;
      try { if (i.best) for (const t of describeTactic(i.fen, i.best).tags) add(TAG2THEME[t], 1.2 * big * rec); } catch (e) { }   // what you missed
      try { if (i.reply && i.afterFen) { const tg = describeTactic(i.afterFen, i.reply).tags; for (const t of tg) add(TAG2THEME[t], big * rec); if (!tg.length) add('defensiveMove', big * rec); } else add('defensiveMove', 0.5 * big * rec); } catch (e) { } // what you allowed
      if (/undefended|hanging|for free/i.test(i.why || '')) add('hangingPiece', big * rec);
      if (/checkmate/i.test(i.why || '')) add('mateIn2', 1.5 * big * rec);
    }
  });
  for (const [t, v] of Object.entries(st.puzzleStats || {})) if (v.tried >= 4) { const miss = 1 - v.solved / v.tried; if (miss > 0.35) add(t, miss * 4); }
  return Object.entries(w).sort((a, b) => b[1] - a[1]);
}
function pickWeighted(prof) { const tot = prof.reduce((a, [, v]) => a + v, 0); let r = Math.random() * tot; for (const [t, v] of prof) { r -= v; if (r <= 0) return t; } return prof[0][0]; }

export function seenSet() { const st = S(); return new Set([...(st.solvedIds || []), ...(st.seenIds || [])]); }
export function markSeen(p) {
  if (!p || !p.id || p.source === 'mine' || p.daily) return; const st = S(); st.seenIds = st.seenIds || [];
  if (!st.seenIds.includes(p.id)) { st.seenIds.push(p.id); if (st.seenIds.length > 8000) st.seenIds.splice(0, st.seenIds.length - 8000); save(); }
}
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
  const st = S(); const solved = seenSet();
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
  const st = S(); let cat = ALL_CATS.find(c => c.id === catId) || ALL_CATS.at(-1);
  if (catId === 'foryou') { const prof = weakProfile().slice(0, 5); const t = prof.length ? (Math.random() < 0.8 ? pickWeighted(prof) : 'mix') : 'mix'; cat = { ...cat, angles: [t] }; catId = 'foryou-' + t; }
  if (cat.local === 'missed') {
    const ms = st.missed || [];
    if (!ms.length) return { empty: true, msg: 'No missed puzzles — every puzzle you got wrong or skipped will wait for you here.' };
    return { ...ms[0], again: true };
  }
  if (cat.local) {
    const mine = st.myPuzzles.filter(p => !p.mastered);
    if (!mine.length) return { empty: true, msg: 'No saved mistakes yet. Play some games against the computer — every blunder you make becomes a puzzle here.' };
    return mine[Math.floor(Math.random() * mine.length)];
  }
  const seen = seenSet(); st.cache[catId] = (st.cache[catId] || []).filter(p => !seen.has(p.id));
  const q = st.cache[catId];
  const target = st.puzzleRating + shift;
  const refill = async () => {
    const angle = cat.angles[Math.floor(Math.random() * cat.angles.length)];
    const got = await fetchLichess(angle, difficultyFor(target), 15);
    const have = new Set(q.map(p => p.id));
    for (const p of got) if (!have.has(p.id) && !seen.has(p.id)) q.push(p);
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
  const bi = builtIn().filter(p => !seenSet().has(p.id));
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
  // Missed puzzles: keep the ones you got wrong; remove them once solved
  st.missed = st.missed || [];
  const mi = st.missed.findIndex(x => x.id === p.id);
  if (!solved && p.source !== 'mine' && mi < 0) { const { again, ...keep } = p; st.missed.push(keep); if (st.missed.length > 300) st.missed.shift(); }
  if (solved && mi >= 0) st.missed.splice(mi, 1);
  else if (!solved && mi >= 0) st.missed.push(st.missed.splice(mi, 1)[0]); // to the back of the queue
  if (p.source === 'mine') { const m = st.myPuzzles.find(x => x.id === p.id); if (m) { m.streak = solved ? (m.streak || 0) + 1 : 0; if (m.streak >= 2) m.mastered = true; } }
  save();
}
