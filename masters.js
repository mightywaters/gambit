// The Royal Court: named computer opponents, each with a distinct way of playing.
// Strength (how often they slip) and style (WHICH good move they like) are separate:
// any master can play at your level and still feel like themselves.
import { Chess } from './chess.js';
import { LEVELS } from './engine.js';

export const COLORWAYS = {
  'charcoal-ink': { name: 'Charcoal Ink', dark: '#2B2B2B' },
  'rose-vellum': { name: 'Rose Vellum', dark: '#D95B87' },
  'royal-cobalt': { name: 'Royal Cobalt', dark: '#2C5AA0' },
  'emerald-felt': { name: 'Emerald Felt', dark: '#2E6F56' },
  'cinnabar-wash': { name: 'Cinnabar Wash', dark: '#B84A39' },
  'imperial-ochre': { name: 'Imperial Ochre', dark: '#C4943A' },
};

// Books are lines of SAN moves. The master follows a line while you stay in it.
export const MASTERS = [
  {
    id: 'lady-eleanor', poss: 'her', name: 'Lady Eleanor', title: 'The Velvet Tactician', elo: 1940, board: 'rose-vellum', crest: 'Q',
    playStyle: 'Aggressive gambits & tactical sacrifices',
    bio: 'Renowned across the royal court for bold central pawn storms and fearless piece sacrifices that punish passive defenders.',
    expect: ['Gambits a pawn on move 2 or 3 to open lines', 'Checks and captures whenever they are close to the best move', 'Throws pawns and pieces at your king — sometimes unsoundly'],
    beat: 'Accept her gambits calmly, give the pawn back to finish developing, and castle early. Trade pieces: she is weaker in quiet endgames.',
    ai: { aggression: 0.9, positionalWeight: 0.45, sacrificeThreshold: 0.85, thinkingTimeMs: 1200 },
    w: { aggr: 1.0, check: 1.1, capture: 0.6, kingHunt: 1.0, storm: 0.8, centerPawn: 0.6, trade: -0.6, sac: 1.0 },
    tempMul: 1.15, depthAdd: 0,
    book: {
      w: ['e4 e5 f4 exf4 Nf3 g5 Bc4 g4 O-O', 'e4 e5 f4 exf4 Nf3 d6 d4 g5 h4', 'e4 e5 f4 d5 exd5 exf4 Nf3 Nf6 Bc4', 'e4 e5 f4 Bc5 Nf3 d6 c3 Nf6 d4',
        'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7 Kxf7 Qf3+ Ke6 Nc3', 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 e5', 'e4 e5 Nc3 Nf6 f4 d5 fxe5 Nxe4 Nf3',
        'e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 d6 Bc4', 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3', 'e4 c6 d4 d5 e5 Bf5 h4', 'e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3'],
      b: ['e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Bc5', 'e4 e5 Nf3 Nc6 Bb5 f5', 'e4 e5 f4 d5 exd5 e4', 'e4 e5 Nc3 Nf6 f4 d5', 'd4 d5 c4 e5 dxe5 d4 Nf3 Nc6', 'd4 Nf6 c4 c5 d5 b5', 'Nf3 d5 g3 Bg4', 'c4 e5 Nc3 Nf6 Nf3 e4'],
    },
    taunts: {
      opening: ['Let us see if your defenses hold when the board catches fire.', 'Take my pawn. I insist.'],
      capture: ['A modest price for opening the f-file.', 'Lines open. Pieces fly.'],
      check: ['Your sovereign looks terribly exposed.', 'Run, little king.'],
      victory: ['Fortune favors the bold—and the well-calculated.'],
      defeat: ['You weathered the storm. I am impressed.'],
      blunder: ['Oh, that was generous of you.'],
    },
  },
  {
    id: 'sir-arthur', poss: 'his', name: 'Sir Arthur', title: 'Iron Bastion of the Realm', elo: 2105, board: 'emerald-felt', crest: 'R',
    playStyle: 'Solid positional play & endgame grinding',
    bio: 'An unyielding master of pawn structure and prophylaxis who slowly squeezes space until the endgame becomes inevitable.',
    expect: ['Closed, solid openings: Queen’s Gambit, Caro-Kann', 'Happily trades pieces, especially queens', 'Keeps a tidy pawn shield and rarely sacrifices'],
    beat: 'Keep pieces on the board and create imbalances. Don’t play passively hoping he errs — make a plan (a pawn break) and carry it out.',
    ai: { aggression: 0.3, positionalWeight: 0.95, sacrificeThreshold: 0.15, thinkingTimeMs: 1800 },
    w: { aggr: -0.3, check: -0.2, capture: 0.1, trade: 1.1, queenTrade: 1.4, shield: 0.9, quiet: 0.7, develop: 0.5, castle: 1.0, sac: -1.0 },
    tempMul: 0.85, depthAdd: 1,
    book: {
      w: ['d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3', 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3', 'd4 d5 c4 c6 Nf3 Nf6 e3 Bf5 Nc3 e6', 'd4 d5 c4 dxc4 Nf3 Nf6 e3 e6 Bxc4 c5 O-O', 'd4 Nf6 c4 e6 Nf3 d5 Nc3 Be7 Bf4 O-O e3',
        'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O', 'd4 e5 dxe5 Nc6 Nf3 Qe7 Qd5', 'd4 f5 g3 Nf6 Bg2 e6 Nf3'],
      b: ['e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6', 'e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2', 'e4 c6 d4 d5 exd5 cxd5 Bd3 Nc6 c3 Nf6', 'e4 c6 Nf3 d5 Nc3 Bg4',
        'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O', 'd4 d5 c4 e6 Nf3 Nf6 g3 Be7', 'd4 d5 Nf3 Nf6 c4 e6', 'd4 d5 Bf4 Nf6 e3 e6 Nf3 Bd6', 'c4 e6 Nc3 d5 d4 Nf6', 'Nf3 d5 d4 Nf6 c4 e6'],
    },
    taunts: {
      opening: ['Patience wins wars long before the final blow is struck.', 'A sound position needs no hurry.'],
      capture: ['Every exchange brings us closer to a simpler truth.', 'Fewer pieces, clearer plans.'],
      check: ['Nowhere left to retreat.'],
      victory: ['Structure endures where recklessness crumbles.'],
      defeat: ['Well held. You did not give me a single weakness.'],
      blunder: ['A loose piece is a lost piece.'],
    },
  },
  {
    id: 'baron-blackwood', poss: 'his', name: 'Baron Blackwood', title: 'Lord of the Shadows', elo: 1850, board: 'charcoal-ink', crest: 'N',
    playStyle: 'Hypermodern flank play & counterattacking traps',
    bio: 'Surrenders the center early only to unleash fianchettoed bishops and venomous counterstrikes from the flanks.',
    expect: ['Fianchettoed bishops (g6 + Bg7, b6 + Bb7)', 'Lets you take the center, then attacks it with c5, e5 or f5', 'Long-diagonal tricks and counterattacks when you overreach'],
    beat: 'Hold the center with pieces, not just pawns. Don’t push too far too fast — keep your pawns protected and blunt his long diagonal.',
    ai: { aggression: 0.75, positionalWeight: 0.7, sacrificeThreshold: 0.65, thinkingTimeMs: 1400 },
    w: { aggr: 0.4, fianchetto: 1.4, flankPawn: 0.8, centerPawn: -0.6, diag: 0.8, counter: 0.9, trap: 0.6, castle: 0.6 },
    tempMul: 1, depthAdd: 0,
    book: {
      w: ['Nf3 d5 g3 Nf6 Bg2 c6 O-O Bg4 d3', 'Nf3 Nf6 g3 g6 Bg2 Bg7 O-O O-O d3 d6', 'Nf3 c5 g3 Nc6 Bg2 g6 O-O Bg7', 'Nf3 e6 g3 d5 Bg2 Nf6 O-O', 'Nf3 d6 g3 e5 d3'],
      b: ['e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O', 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6 Nc3 Bg7', 'e4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7', 'e4 c5 c3 Nf6 e5 Nd5', 'e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6',
        'e4 c5 Bc4 e6', 'e4 c5 d4 cxd4 c3 Nf6', 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5', 'd4 Nf6 c4 e6 Nc3 Bb4 e3 O-O', 'd4 Nf6 Nf3 g6 g3 Bg7 Bg2 O-O', 'd4 Nf6 Bf4 g6 e3 Bg7', 'd4 Nf6 Bg5 e6', 'c4 g6 Nc3 Bg7', 'Nf3 Nf6 c4 g6'],
    },
    taunts: {
      opening: ['Take the center if you wish—it makes a finer target.', 'Build your tower. I will lean on it.'],
      capture: ['You walked straight into the long diagonal.', 'From the shadows, as promised.'],
      check: ['Shadows strike from afar.'],
      victory: ['Overextension is a fatal vanity.'],
      defeat: ['You kept your center whole. Clever.'],
      blunder: ['Too far, too fast.'],
    },
  },
  {
    id: 'grandmaster-vane', poss: 'his', name: 'Grandmaster Vane', title: 'The Clockwork Oracle', elo: 2140, board: 'royal-cobalt', crest: 'K',
    playStyle: 'Universal classical precision',
    bio: 'Calculates deep variations with cold, surgical accuracy, adapting seamlessly between quiet maneuvering and sharp tactics.',
    expect: ['The most accurate player at any strength setting', 'Main-line openings: Ruy Lopez, Catalan, French Winawer', 'Few random slips — he wins by punishing yours'],
    beat: 'Play solid, sensible moves and check every capture and check before you move. Against Vane, avoiding blunders is the whole game.',
    ai: { aggression: 0.65, positionalWeight: 0.92, sacrificeThreshold: 0.5, thinkingTimeMs: 2000 },
    w: { develop: 0.3, castle: 0.3 },
    tempMul: 0.6, randMul: 0.4, depthAdd: 2,
    book: {
      w: ['e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3', 'e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4', 'e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3',
        'e4 e6 d4 d5 Nc3 Bb4 e5 c5 a3 Bxc3+ bxc3', 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4', 'd4 Nf6 c4 e6 g3 d5 Bg2 Be7 Nf3 O-O O-O'],
      b: ['e4 e6 d4 d5 Nc3 Bb4 e5 c5 a3 Bxc3+ bxc3 Ne7 Qg4', 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6', 'e4 e6 d4 d5 exd5 exd5 Nf3 Nf6', 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O c3 d5 exd5 Nxd5 Nxe5 Nxe5 Rxe5 c6',
        'e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Be7', 'd4 Nf6 c4 e6 Nc3 Bb4 e3 O-O Bd3 d5', 'd4 Nf6 c4 e6 Nf3 d5 g3 Be7', 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7', 'c4 e5 Nc3 Nf6', 'Nf3 d5 g3 Nf6'],
    },
    taunts: {
      opening: ['Every move leaves a ripple twenty plies deep.', 'Shall we begin the calculation?'],
      capture: ['Precisely as foreseen.', 'An inevitable exchange.'],
      check: ['The geometry of the board is absolute.'],
      victory: ['A clean game, decided by a single tempo.'],
      defeat: ['Remarkable. My calculation was incomplete.'],
      blunder: ['An error. They are rarely forgiven.'],
    },
  },
  {
    id: 'duchess-isolde', poss: 'her', name: 'Duchess Isolde', title: 'Mistress of the Unorthodox', elo: 1720, board: 'cinnabar-wash', crest: 'P',
    playStyle: 'Trickster & offbeat gambits',
    bio: 'Delights in chaotic, unexplored positions and early queen sorties designed to take book players out of their comfort zone.',
    expect: ['Offbeat openings: Englund, Stafford, Bird, an early queen', 'Traps that look like free material — check for forks first', 'Moves that attack two things at once'],
    beat: 'When she offers something free, look for the trick before grabbing. Develop, attack her early queen with tempo, and she runs out of ideas.',
    ai: { aggression: 0.88, positionalWeight: 0.35, sacrificeThreshold: 0.9, thinkingTimeMs: 900 },
    w: { aggr: 0.6, earlyQueen: 1.3, knight: 0.6, double: 1.2, trap: 1.3, check: 0.5, sac: 0.7, quiet: -0.4 },
    tempMul: 1.35, randMul: 1.2, depthAdd: 0,
    book: {
      w: ['e4 e5 Qh5 Nc6 Bc4 g6 Qf3 Nf6 Ne2', 'e4 e5 Qh5 Nf6 Qxe5+ Be7', 'f4 d5 Nf3 Nf6 e3 g6 b3 Bg7 Bb2', 'f4 e5 fxe5 d6 exd6 Bxd6 Nf3', 'f4 Nf6 Nf3 g6 b3', 'f4 c5 Nf3 Nc6 e4'],
      b: ['d4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2', 'd4 e5 dxe5 Nc6 Nf3 Qe7 Qd5 f6', 'd4 e5 e4 Nf6', 'd4 e5 Nf3 e4 Ne5 d6', 'e4 e5 Nf3 Nf6 Nxe5 Nc6 Nxc6 dxc6 d3 Bc5', 'e4 e5 Nf3 Nf6 Nc3 Bb4',
        'e4 e5 Nf3 Nf6 d4 exd4 e5 Ne4', 'e4 e5 Nc3 Bc5', 'e4 e5 Bc4 Nf6 d3 c6', 'e4 e5 d4 exd4 Qxd4 Nc6', 'c4 e5 Nc3 f5', 'Nf3 d5 g3 h5'],
    },
    taunts: {
      opening: ['Throw away your dusty opening manuals!', 'Something new for you today.'],
      capture: ['Did you not see the knight fork hiding there?', 'Free things are rarely free.'],
      check: ['Chaos suits me wonderfully.'],
      victory: ['Never trust a quiet-looking pawn.'],
      defeat: ['You saw through every trick. How rude.'],
      blunder: ['Delicious.'],
    },
  },
  {
    id: 'archbishop-aldric', poss: 'his', name: 'Archbishop Aldric', title: 'Keeper of the Twin Bishops', elo: 1995, board: 'imperial-ochre', crest: 'B',
    playStyle: 'Open diagonals & bishop-pair mastery',
    bio: 'Pries open files and diagonals with surgical pawn breaks so his bishops rake across the entire board unopposed.',
    expect: ['Open games: Scotch, Four Knights, Queen’s Gambit Accepted', 'Pawn breaks that open diagonals', 'Keeps both bishops — rarely trades a bishop for a knight'],
    beat: 'Keep the position closed with locked pawns, and trade off one of his bishops with a knight. Knights love closed positions.',
    ai: { aggression: 0.6, positionalWeight: 0.85, sacrificeThreshold: 0.45, thinkingTimeMs: 1500 },
    w: { bishop: 1.3, diag: 1.0, bishopPair: 1.6, openLines: 0.6, develop: 0.4, aggr: 0.2, knight: -0.4 },
    tempMul: 1, depthAdd: 1,
    book: {
      w: ['e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nxc6 bxc6 e5 Qe7 Qe2 Nd5 c4', 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Be3 Qf6 c3 Nge7', 'e4 e5 Nf3 Nc6 Nc3 Nf6 d4 exd4 Nxd4 Bb4 Nxc6 bxc6 Bd3',
        'e4 e5 Nf3 d6 d4 exd4 Nxd4 Nf6 Nc3', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3', 'e4 e6 d4 d5 exd5 exd5 Bd3', 'e4 c6 d4 d5 exd5 cxd5 c4'],
      b: ['d4 d5 c4 dxc4 Nf3 Nf6 e3 e6 Bxc4 c5 O-O a6', 'd4 d5 c4 dxc4 e4 e5 Nf3 exd4', 'd4 d5 Nf3 Nf6 c4 dxc4', 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5', 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6',
        'e4 e5 Nf3 Nc6 Bb5 Bc5', 'e4 e5 Nf3 Nc6 Nc3 Nf6 d4 exd4 Nxd4 Bb4', 'e4 e5 Nc3 Nf6', 'c4 e5 Nc3 Bb4', 'Nf3 d5 d4 Nf6'],
    },
    taunts: {
      opening: ['Clear the diagonals, and the board speaks for itself.', 'Two bishops, one sermon.'],
      capture: ['One fewer defender on the light squares.', 'The diagonal opens.'],
      check: ['Caught in the crossfire.'],
      victory: ['The twin bishops leave nowhere to hide.'],
      defeat: ['You closed the gates on my bishops. Well judged.'],
      blunder: ['A gift laid upon the altar.'],
    },
  },
];
export const masterById = id => MASTERS.find(m => m.id === id);

// Strength for any rating, interpolated between the classic levels.
export function levelFor(elo) {
  const L = LEVELS; if (elo <= L[0].elo) return { ...L[0], elo };
  for (let i = 1; i < L.length; i++) {
    if (elo <= L[i].elo) {
      const a = L[i - 1], b = L[i], t = (elo - a.elo) / (b.elo - a.elo), mix = k => a[k] + (b[k] - a[k]) * t;
      return { elo, name: b.name, depth: Math.round(mix('depth')), mpv: Math.round(mix('mpv')), temp: mix('temp'), rand: mix('rand') };
    }
  }
  return { ...L[L.length - 1], elo };
}
// Strength choices offered for a master: your level, a few steps up, and full strength.
// start = the "Auto" strength: begins about 100 above your rating and moves with your results vs this rival.
export function autoElo(m, st) { const v = (st.masterElo || {})[m.id]; return Math.min(m.elo, Math.max(400, v != null ? v : Math.round((st.rating + 100) / 25) * 25)); }
export function bumpAuto(m, st, result) { st.masterElo = st.masterElo || {}; const cur = autoElo(m, st); st.masterElo[m.id] = Math.min(m.elo, Math.max(400, cur + (result === 'win' ? 75 : result === 'loss' ? -50 : 15))); return st.masterElo[m.id]; }
export function strengthChoices(m, start) {
  const you = Math.max(400, start);
  const set = new Set([you, 800, 1000, 1200, 1500].filter(e => e >= you + 50 && e < m.elo)); set.add(you); set.add(m.elo);
  return [...set].sort((a, b) => a - b).slice(0, 6);
}

// ── Opening book ──
const bookCache = new Map();
function parsedBook(m, side) {
  const k = m.id + side; if (bookCache.has(k)) return bookCache.get(k);
  const out = m.book[side].map(l => l.split(' ')); bookCache.set(k, out); return out;
}
// history: SAN list from the start. Returns a SAN for the master or null.
export function bookMove(m, side, history) {
  const opts = new Set();
  for (const line of parsedBook(m, side)) {
    if (line.length <= history.length) continue;
    if (history.every((s, i) => s === line[i])) opts.add(line[history.length]);
  }
  const a = [...opts]; return a.length ? a[Math.floor(Math.random() * a.length)] : null;
}

// ── Style ──
const VAL = { p: 1, n: 3, b: 3.2, r: 5, q: 9, k: 0 };
const fileIdx = s => s.charCodeAt(0) - 97, rankIdx = s => +s[1] - 1;
const dist = (a, b) => Math.max(Math.abs(fileIdx(a) - fileIdx(b)), Math.abs(rankIdx(a) - rankIdx(b)));
function kingSq(chess, color) { for (const row of chess.board()) for (const p of row) if (p && p.type === 'k' && p.color === color) return p.square; return null; }
function countBishops(chess, color) { let n = 0; for (const row of chess.board()) for (const p of row) if (p && p.type === 'b' && p.color === color) n++; return n; }
function bishopMobility(chess, color) {
  // Squares the side's bishops can reach (pretend it is their move).
  const f = chess.fen().split(' '); f[1] = color; f[3] = '-';
  try { const c = new Chess(f.join(' ')); return c.moves({ verbose: true }).filter(x => x.piece === 'b').length; } catch (e) { return 0; }
}

// Features of one candidate move, each roughly 0..1.
const featMemo = new Map();
export function moveFeatures(chess, uci, ply) {
  const key = chess.fen() + uci + (ply < 16 ? 'a' : ply < 20 ? 'b' : ply < 30 ? 'c' : 'd');
  if (featMemo.has(key)) return featMemo.get(key);
  const r = featuresOf(chess, uci, ply);
  if (featMemo.size > 800) featMemo.clear(); featMemo.set(key, r); return r;
}
function featuresOf(chess, uci, ply) {
  const me = chess.turn(), opp = me === 'w' ? 'b' : 'w';
  const mv = chess.moves({ verbose: true }).find(x => x.from + x.to + (x.promotion || '') === uci || x.from + x.to === uci);
  if (!mv) return null;
  const f = {}; const oppK = kingSq(chess, opp); const myK = kingSq(chess, me);
  const after = new Chess(chess.fen()); after.move(mv);
  const opening = ply < 20;
  f.check = after.inCheck() ? 1 : 0;
  f.capture = mv.captured ? 1 : 0;
  const capV = mv.captured ? VAL[mv.captured] : 0, myV = VAL[mv.piece];
  f.trade = mv.captured && Math.abs(capV - myV) < 0.5 && mv.piece !== 'p' ? 1 : 0;
  f.queenTrade = mv.captured === 'q' && mv.piece === 'q' ? 1 : 0;
  // Pieces that can now be captured by the opponent and aren't defended enough = a sacrifice / bait.
  const attacked = after.isAttacked(mv.to, opp), defended = after.isAttacked(mv.to, me);
  const lowAtt = attacked && after.attackers(mv.to, opp).some(s => VAL[after.get(s).type] < myV);
  f.sac = mv.piece !== 'k' && attacked && (!defended || lowAtt) && myV > capV + 0.5 ? Math.min(1, (myV - capV) / 3) : 0;
  f.kingHunt = oppK && mv.piece !== 'k' ? Math.max(0, (dist(mv.from, oppK) - dist(mv.to, oppK)) / 3) + (dist(mv.to, oppK) <= 2 ? 0.5 : 0) : 0;
  f.aggr = Math.min(1, f.check * 0.6 + f.capture * 0.3 + f.kingHunt * 0.4 + (me === 'w' ? rankIdx(mv.to) >= 4 : rankIdx(mv.to) <= 3) * 0.3);
  const fwd = me === 'w' ? rankIdx(mv.to) - rankIdx(mv.from) : rankIdx(mv.from) - rankIdx(mv.to);
  f.storm = mv.piece === 'p' && oppK && Math.abs(fileIdx(mv.to) - fileIdx(oppK)) <= 1 && fwd > 0 && ply > 8 ? 1 : 0;
  f.centerPawn = mv.piece === 'p' && opening && 'de'.includes(mv.to[0]) && !mv.captured ? 1 : 0;
  f.flankPawn = mv.piece === 'p' && opening && 'bcfg'.includes(mv.to[0]) ? 1 : 0;
  f.fianchetto = (mv.piece === 'p' && ((mv.from[0] === 'g' || mv.from[0] === 'b') && Math.abs(rankIdx(mv.to) - rankIdx(mv.from)) === 1 && (rankIdx(mv.from) === 1 || rankIdx(mv.from) === 6)))
    || (mv.piece === 'b' && ['g2', 'b2', 'g7', 'b7'].includes(mv.to)) ? 1 : 0;
  f.develop = opening && ['n', 'b'].includes(mv.piece) && (rankIdx(mv.from) === 0 || rankIdx(mv.from) === 7) ? 1 : 0;
  f.castle = mv.flags.includes('k') || mv.flags.includes('q') ? 1 : 0;
  f.earlyQueen = mv.piece === 'q' && ply < 16 ? 1 : 0;
  f.knight = mv.piece === 'n' ? 1 : 0; f.bishop = mv.piece === 'b' ? 1 : 0;
  f.quiet = !mv.captured && !f.check ? 1 : 0;
  // Pawn shield: moving a pawn in front of our own castled king is a weakness.
  f.shield = mv.piece === 'p' && myK && Math.abs(fileIdx(mv.from) - fileIdx(myK)) <= 1 && dist(mv.from, myK) <= 2 ? -1 : 0;
  // Double attack: the moved piece attacks two or more valuable enemy pieces.
  let hits = 0;
  { const f2 = after.fen().split(' '); f2[1] = me; f2[3] = '-'; try { const c = new Chess(f2.join(' ')); hits = c.moves({ verbose: true, square: mv.to }).filter(x => x.captured && (VAL[x.captured] >= 3 || x.captured === 'k')).length; } catch (e) { } }
  f.double = hits >= 2 ? 1 : 0;
  // Trap / bait: leaves something hanging-looking that the opponent may grab.
  f.trap = f.sac > 0 && !f.capture ? 1 : 0;
  f.counter = mv.captured && ply < 30 && mv.piece === 'p' ? 1 : f.flankPawn && ['c', 'f'].includes(mv.to[0]) && fwd === 2 ? 0.6 : 0;
  // Bishops: opening diagonals and keeping the pair.
  if (mv.piece === 'b' || mv.piece === 'p') {
    const b0 = bishopMobility(chess, me), b1 = bishopMobility(after, me);
    f.diag = mv.piece === 'b' ? Math.min(1, 0.4 + Math.max(0, b1 - b0) / 6 + (['a1', 'h1', 'a8', 'h8', 'b2', 'g2', 'b7', 'g7'].includes(mv.to) ? 0.3 : 0)) : Math.min(0.6, Math.max(0, b1 - b0) / 6);
  } else f.diag = 0;
  f.bishopPair = (mv.piece === 'b' && mv.captured === 'n') || (mv.piece === 'b' && f.sac) ? -1 : (countBishops(chess, opp) === 2 && mv.captured === 'b') ? 0.6 : 0;
  f.openLines = mv.piece === 'p' && mv.captured ? 1 : 0;
  f.san = mv.san;
  return f;
}
export function styleBias(m, f) { let b = 0; for (const [k, w] of Object.entries(m.w)) b += (f[k] || 0) * w; return b; }

// Pick a move given engine lines (multipv) for this master at this strength.
// lines: [{move, cp, type, score}] from the side to move's view.
export function chooseStyled(chess, lines, level, m, ply, rnd = Math.random) {
  if (!lines.length) return null;
  const top = lines[0];
  if (top.type === 'mate' && top.score > 0 && top.score <= (level.elo >= 800 ? 2 : 1)) return top.move;
  const scale = 40 + Math.min(level.temp, 220) * 0.55;              // centipawns per unit of style
  const tol = Math.max(30, level.temp * 1.6) + 30;                  // how far below best a styled move may be
  const temp = Math.max(6, level.temp * (m.tempMul || 1));
  const cands = [];
  for (const l of lines) {
    if (l.type === 'mate' && l.score < 0 && !(top.type === 'mate' && top.score < 0)) continue; // never walk into mate
    const f = moveFeatures(chess, l.move, ply); if (!f) continue;
    const loss = top.cp - l.cp; const bias = styleBias(m, f) * scale;
    // Sacrifices may go further below best for daring players.
    const allow = tol + (f.sac || f.check ? m.ai.sacrificeThreshold * scale * 1.2 : 0);
    if (loss > allow && l !== top) continue;
    cands.push({ l, f, v: l.cp + bias });
  }
  if (!cands.length) return top.move;
  if (level.temp === 0) { cands.sort((a, b) => b.v - a.v); return cands[0].l.move; }
  const best = Math.max(...cands.map(c => c.v));
  const ws = cands.map(c => Math.exp((c.v - best) / temp));
  let t = rnd() * ws.reduce((a, b) => a + b, 0);
  for (let i = 0; i < cands.length; i++) { t -= ws[i]; if (t <= 0) return cands[i].l.move; }
  return cands[0].l.move;
}
// A "slip" (random move) still looks like the master: weighted by their taste.
export function styledRandom(chess, m, ply, rnd = Math.random) {
  const moves = chess.moves({ verbose: true }); if (!moves.length) return null;
  const ws = moves.map(mv => { const u = mv.from + mv.to + (mv.promotion || ''); const f = moveFeatures(chess, u, ply); return Math.exp(Math.max(-2, Math.min(3, styleBias(m, f || {})))); });
  let t = rnd() * ws.reduce((a, b) => a + b, 0);
  for (let i = 0; i < moves.length; i++) { t -= ws[i]; if (t <= 0) { const mv = moves[i]; return mv.from + mv.to + (mv.promotion || ''); } }
  const mv = moves[0]; return mv.from + mv.to + (mv.promotion || '');
}

// Full move choice with an engine: book → slip → styled search.
export async function masterMove(engine, chess, level, m, history, side) {
  const moves = chess.moves({ verbose: true }); if (!moves.length) return null;
  const ply = history.length;
  const b = bookMove(m, side, history);
  if (b) { const mv = moves.find(x => x.san === b); if (mv) return mv.from + mv.to + (mv.promotion || ''); }
  const rand = (level.rand || 0) * (m.randMul || 1);
  if (rand && Math.random() < rand) return styledRandom(chess, m, ply);
  const r = await engine.analyse(chess.fen(), { depth: level.depth + (m.depthAdd || 0), multipv: Math.min(Math.max(level.mpv, 6), moves.length) });
  if (!r.lines.length) return r.best;
  return chooseStyled(chess, r.lines, level, m, ply);
}

export function taunt(m, kind) { const a = (m.taunts || {})[kind]; return a && a.length ? a[Math.floor(Math.random() * a.length)] : null; }

// Engraved medallion portrait: colorway ring, hatched field, the master's crest piece.
export function medallion(m, size = 52, pieceSvg) {
  const c = COLORWAYS[m.board].dark; const id = 'md' + m.id.replace(/\W/g, '') + size;
  return `<svg class="medal" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true"><defs><pattern id="${id}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="5" height="5" fill="var(--medal-field)"/><rect width="1.4" height="5" fill="${c}" opacity=".35"/></pattern><clipPath id="${id}c"><circle cx="50" cy="50" r="38"/></clipPath></defs>
<circle cx="50" cy="50" r="48" fill="var(--medal-ring)" stroke="var(--ink)" stroke-width="2.5"/><circle cx="50" cy="50" r="43" fill="none" stroke="${c}" stroke-width="5"/><circle cx="50" cy="50" r="38" fill="url(#${id})" stroke="var(--ink)" stroke-width="1.5"/>
<image clip-path="url(#${id}c)" href="${pieceSvg}" x="18" y="16" width="64" height="64"/></svg>`;
}
