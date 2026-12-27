// What a move ACHIEVES (beyond tactics), and the strengths and weaknesses of a position.
// Rule-based so it runs instantly on a phone; the engine decides which move is best,
// this file explains why in plain words.
import { Chess } from './chess.js';
import { uciToMove, attacksFrom, hangingPieces, NAME, VAL, setReasonFn } from './coach.js';

const F = 'abcdefgh';
const fi = s => s.charCodeAt(0) - 97, ri = s => +s[1] - 1;
const sq = (f, r) => F[f] + (r + 1);
const opp = c => c === 'w' ? 'b' : 'w';
const CENTER = ['d4', 'e4', 'd5', 'e5'];
const BIG_CENTER = ['c3', 'd3', 'e3', 'f3', 'c4', 'f4', 'c5', 'f5', 'c6', 'd6', 'e6', 'f6'];
const list = a => a.length <= 1 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;

function pieces(c, color, type) { const o = []; for (const row of c.board()) for (const p of row) if (p && (!color || p.color === color) && (!type || p.type === type)) o.push(p); return o; }
function kingSq(c, color) { const k = pieces(c, color, 'k')[0]; return k && k.square; }
function attackedBy(c, s, color) { try { return c.isAttacked(s, color); } catch (e) { return false; } }
function attackers(c, s, color) { try { return c.attackers(s, color); } catch (e) { return []; } }
function mobility(c, s) { return attacksFrom(c, s).length; }
function pawnFiles(c, color) { const f = Array(8).fill(0); for (const p of pieces(c, color, 'p')) f[fi(p.square)]++; return f; }
function isPassed(c, s, color) {
  const f = fi(s), r = ri(s), dir = color === 'w' ? 1 : -1;
  for (let ff = f - 1; ff <= f + 1; ff++) { if (ff < 0 || ff > 7) continue; for (let rr = r + dir; rr >= 0 && rr <= 7; rr += dir) { const p = c.get(sq(ff, rr)); if (p && p.type === 'p' && p.color !== color) return false; } }
  return true;
}
// Can an enemy pawn ever attack square s? (for outposts)
function pawnCanHit(c, s, byColor) {
  const f = fi(s), r = ri(s), dir = byColor === 'w' ? 1 : -1;
  for (const ff of [f - 1, f + 1]) { if (ff < 0 || ff > 7) continue; for (let rr = r - dir; rr >= 0 && rr <= 7; rr -= dir) { const p = c.get(sq(ff, rr)); if (p && p.type === 'p' && p.color === byColor) return true; } }
  return false;
}
const startSq = { w: { n: ['b1', 'g1'], b: ['c1', 'f1'] }, b: { n: ['b8', 'g8'], b: ['c8', 'f8'] } };
function undeveloped(c, color) { let n = 0; for (const t of ['n', 'b']) for (const s of startSq[color][t]) { const p = c.get(s); if (p && p.type === t && p.color === color) n++; } return n; }
function castled(c, color) { const k = kingSq(c, color); return color === 'w' ? ['g1', 'h1', 'c1', 'b1'].includes(k) : ['g8', 'h8', 'c8', 'b8'].includes(k); }
function material(c, color) { return pieces(c, color).reduce((a, p) => a + (p.type === 'k' ? 0 : VAL[p.type]), 0); }
function centerControl(c, color) { let n = 0; for (const s of CENTER) { const p = c.get(s); if (p && p.color === color) n += 1; if (attackedBy(c, s, color)) n += 1; } return n; }
function nullMove(c) { const f = c.fen().split(' '); f[1] = opp(f[1]); f[3] = '-'; try { const x = new Chess(f.join(' ')); return x.inCheck() ? null : x; } catch (e) { return null; } }

// ───────── What did this move do? ─────────
// who: words for the mover's things, e.g. { my: 'your', their: 'their' } or { my: 'her', their: 'your' }
export function moveReasons(fen, uci, who = { my: 'your', their: 'their' }) {
  const B = new Chess(fen); const me = B.turn(), them = opp(me);
  const A = new Chess(fen); const m = uciToMove(A, uci); if (!m) return [];
  const R = []; const add = (key, w, text, extra = {}) => R.push({ key, w, text, ...extra });
  const pn = NAME[m.piece]; const ply = B.history().length + (B.moveNumber() - 1) * 2;
  const opening = B.moveNumber() <= 12;
  const enemy = s => { const p = A.get(s); return p && p.color === them ? p : null; };

  if (m.flags.includes('k') || m.flags.includes('q')) add('castle', 9, `castles: the king moves behind a wall of pawns and the rook comes toward the center`);

  // Creates a threat: newly attacks something worth more, or something loose
  {
    const before = new Set(m.piece === 'p' ? [] : attacksFrom(B, m.from));
    const hits = attacksFrom(A, m.to).filter(s => { const p = enemy(s); return p && p.type !== 'k' && !before.has(s) && (VAL[p.type] > VAL[m.piece] || attackers(A, s, them).length === 0); });
    const also = attacksFrom(A, m.to).filter(s => { const p = enemy(s); return p && p.type !== 'k' && !before.has(s) && VAL[p.type] >= VAL[m.piece] && !hits.includes(s); });
    if (hits.length && !m.captured) {
      hits.sort((a, b) => VAL[A.get(b).type] - VAL[A.get(a).type]); const t = hits[0]; const t2 = hits[1] || also[0];
      add('threat', 8, `attacks ${who.their} ${NAME[A.get(t).type]} on ${t}${t2 ? ` and ${who.their} ${NAME[A.get(t2).type]} on ${t2} at the same time` : attackers(A, t, them).length === 0 ? ', which has no defender' : ''}`, { target: t });
    }
  }

  // Develops a piece, and what it now aims at
  if (opening && 'nb'.includes(m.piece) && startSq[me][m.piece].includes(m.from)) {
    const aims = attacksFrom(A, m.to).filter(s => CENTER.includes(s) || enemy(s) || ((me === 'w' ? 'f7' : 'f2') === s));
    const aimTxt = aims.filter(s => enemy(s) && !R.some(r => r.target === s)).map(s => `the ${NAME[A.get(s).type]} on ${s}`);
    const cen = aims.filter(s => CENTER.includes(s));
    add('develop', 6, `develops the ${pn} off the back rank${aimTxt.length ? `, where it hits ${list(aimTxt.slice(0, 2))}` : cen.length ? `, where it controls ${list(cen)} in the center` : ''}`);
  }

  // Battery: lines up with another long-range piece toward an enemy target
  if ('qbr'.includes(m.piece)) {
    const dirs = []; if (m.piece !== 'r') dirs.push([1, 1], [1, -1], [-1, 1], [-1, -1]); if (m.piece !== 'b') dirs.push([1, 0], [-1, 0], [0, 1], [0, -1]);
    for (const [df, dr] of dirs) {
      let f = fi(m.to) + df, r = ri(m.to) + dr, friend = null, targets = [];
      while (f >= 0 && f < 8 && r >= 0 && r < 8) {
        const here = sq(f, r); const p0 = A.get(here); const p = p0 ? { ...p0, square: here } : null;
        if (p) {
          if (!friend) { const diag = df && dr; if (p.color === me && (p.type === 'q' || (diag ? p.type === 'b' : p.type === 'r'))) friend = p; else break; }
          else if (p.color === them) { targets.push(p); if (targets.length === 2 || p.type !== 'p' && targets.length === 1 && p.type === 'k') break; }
          else break;
        }
        f += df; r += dr;
      }
      if (friend && targets.length) {
        const t = targets.map(p => p.type === 'k' ? 'the king' : `${who.their} ${NAME[p.type]} on ${p.square}`);
        add('battery', 8, `lines up with the ${NAME[friend.type]} on ${friend.square}, so two pieces aim at ${t[0]}${t[1] ? `, with the ${t[1].replace(who.their + ' ', '')} behind it` : ''}`);
        break;
      }
    }
  }

  // Defends a loose piece
  { const hb = hangingPieces(B, me); const saved = hb.filter(s => s !== m.from && A.get(s) && !hangingPieces(A, me).includes(s)); if (saved.length) add('defend', 8, `protects ${who.my} ${NAME[A.get(saved[0]).type]} on ${saved[0]}, which was under attack`); }
  if (hangingPieces(B, me).includes(m.from) && !hangingPieces(A, me).includes(m.to)) add('escape', 7, `moves the ${pn} out of danger`);

  // Takes squares away from enemy pieces (prophylaxis)
  if (m.piece === 'p') {
    const nb = nullMove(B); const newly = attacksFrom(A, m.to).filter(s => !attackedBy(B, s, me));
    if (nb) {
      const stops = nb.moves({ verbose: true }).filter(x => 'nb'.includes(x.piece) && newly.includes(x.to));
      if (stops.length) add('prevent', 6, `takes ${stops[0].to} away from ${who.their} ${NAME[stops[0].piece]} — it can no longer jump in there${stops[0].piece === 'b' ? ' to pin a piece' : ' to attack'}`);
    }
  }

  // Center
  const cb = centerControl(B, me), ca = centerControl(A, me);
  if (ca >= cb + 2 || (m.piece === 'p' && CENTER.includes(m.to))) add('center', opening ? 6 : 3, m.piece === 'p' && CENTER.includes(m.to) ? `puts a pawn in the center on ${m.to}, taking space and squares away from ${who.their} pieces` : `adds control of the center squares (${CENTER.filter(s => attackedBy(A, s, me) && !attackedBy(B, s, me)).join(', ') || 'd4/e4/d5/e5'})`);

  // Pawn break: challenges an enemy pawn
  if (m.piece === 'p' && !m.captured) { const hit = attacksFrom(A, m.to).filter(s => { const p = enemy(s); return p && p.type === 'p'; }); if (hit.length) add('break', 6, `challenges ${who.their} pawn on ${hit[0]} — a pawn break that opens lines`); }

  // Opens lines for other pieces
  {
    let best = null;
    for (const p of pieces(B, me)) { if (!'bqr'.includes(p.type) || p.square === m.from) continue; const d = mobility(A, p.square) - mobility(B, p.square); if (d >= 3 && (!best || d > best.d)) best = { p, d }; }
    if (best) add('open', 5, `opens the way for the ${NAME[best.p.type]} on ${best.p.square} (${best.d} more squares)`);
  }

  // Rook on an open / half-open file
  if (m.piece === 'r') { const fm = pawnFiles(A, me)[fi(m.to)], fo = pawnFiles(A, them)[fi(m.to)]; if (!fm) add('file', 6, !fo ? `puts the rook on the open ${m.to[0]}-file, where nothing blocks it` : `puts the rook on the half-open ${m.to[0]}-file, aiming at the pawn there`); }

  // Outpost knight
  if (m.piece === 'n' && (me === 'w' ? ri(m.to) >= 3 : ri(m.to) <= 4) && attackers(A, m.to, me).some(s => A.get(s).type === 'p') && !pawnCanHit(A, m.to, them)) add('outpost', 7, `plants the knight on ${m.to}, a strong square no enemy pawn can ever chase it from`);

  // More active piece
  if (!'pk'.includes(m.piece)) { const mb = mobility(B, m.from), ma = mobility(A, m.to); if (ma >= mb + 3) add('activate', 4, `makes the ${pn} more active: it now reaches ${ma} squares instead of ${mb}`); }

  // Closer to the enemy king
  { const k = kingSq(A, them); if (k && !'pk'.includes(m.piece)) { const d0 = Math.max(Math.abs(fi(m.from) - fi(k)), Math.abs(ri(m.from) - ri(k))), d1 = Math.max(Math.abs(fi(m.to) - fi(k)), Math.abs(ri(m.to) - ri(k))); if (d1 <= 2 && d1 < d0) add('kingside', 5, `brings the ${pn} close to the enemy king to build an attack`); } }

  // Pawns: passed, space
  if (m.piece === 'p') {
    if (isPassed(A, m.to, me)) add('passed', 7, `pushes a passed pawn — nothing can block it with a pawn, so it keeps marching toward promotion`);
    else if (me === 'w' ? ri(m.to) === 4 : ri(m.to) === 3) add('space', 4, `gains space on the ${m.to[0]}-file, cramping ${who.their} pieces`);
    else if ('abgh'.includes(m.to[0]) && Math.abs(ri(m.to) - ri(m.from)) >= 1 && !R.some(r => ['prevent', 'break'].includes(r.key)) && !['h3', 'a3', 'h6', 'a6'].includes(m.to)) {
      const k = kingSq(A, them); const near = k && Math.abs(fi(k) - fi(m.to)) <= 2;
      add('flank', 4, near ? `starts a pawn storm toward ${who.their} king — the pawn can keep marching to open lines there` : `gains space on the ${'ab'.includes(m.to[0]) ? 'queenside' : 'kingside'} and gets ready to push again (to chase a piece or open a file)`);
    }
    if (['h3', 'a3', 'h6', 'a6'].includes(m.to) && !R.some(r => r.key === 'prevent')) add('luft', 3, `makes a little room (“luft”) so the king can never be trapped on the back rank`);
  }

  // Captures that win material back
  if (m.captured && VAL[m.captured] !== VAL[m.piece]) {
    const lead = material(B, me) - material(B, them);
    if (lead < 0 && lead + VAL[m.captured] >= 0) add('regain', 6, `wins back the ${NAME[m.captured]}, so the material is level again`);
  }
  // Trades
  if (m.captured && VAL[m.captured] === VAL[m.piece]) {
    const lead = material(B, me) - material(B, them);
    add('trade', lead >= 2 ? 7 : 3, lead >= 2 ? `trades pieces while ahead — each trade makes the extra material count for more` : `trades ${m.captured === m.piece ? NAME[m.piece] + 's' : 'pieces'}${m.captured === 'q' ? ', taking the most dangerous pieces off the board' : ''}`);
  }
  return R.sort((a, b) => b.w - a.w);
}

// Lessons that go with each reason (used in hints)
export const REASON_LESSON = {
  castle: { strategy: 'King safety first. Castling hides the king and connects your rooks.', spot: 'If your king is still in the middle and pawns are starting to trade in the center, castle now.' },
  develop: { strategy: 'Opening principles: bring out knights and bishops toward the center, one move each, before moving any piece twice.', spot: 'In the first 10 moves, if you still have knights or bishops on the back rank, developing one is usually right.' },
  threat: { strategy: 'Move with a threat (“tempo”). When your move attacks something, the opponent has to answer you instead of making their own plans.', spot: 'Look for a move that improves your piece AND attacks a bigger or unprotected enemy piece at the same time.' },
  battery: { strategy: 'A battery: two long-range pieces on the same line (queen + bishop on a diagonal, queen + rook on a file) hit one target twice.', spot: 'When one of your bishops or rooks already aims at a weak spot, ask if your queen can line up behind or in front of it.' },
  defend: { strategy: 'Keep every piece protected. Loose pieces are what forks and double attacks feed on.', spot: 'After every enemy move, check which of your pieces it attacks and whether each one is defended.' },
  escape: { strategy: 'A piece that can be taken for free must move, be defended, or be traded.', spot: 'Count attackers and defenders on your pieces before every move.' },
  prevent: { strategy: 'Prophylaxis: stop the opponent’s idea before it happens. Taking one good square away from an enemy piece can kill their whole plan.', spot: 'Ask “What does my opponent want to do next?” If an enemy knight or bishop has one great square, consider covering it with a pawn.' },
  center: { strategy: 'Control the center. Pieces in the middle reach more squares and can switch quickly to either side.', spot: 'Early in the game, a safe pawn on d4/e4 (or d5/e5) is almost always useful.' },
  break: { strategy: 'Pawn breaks: when the position is locked, push a pawn into the enemy pawns to open lines for your pieces.', spot: 'Look for a pawn of yours that can step next to an enemy pawn chain and attack its base or front.' },
  open: { strategy: 'Open lines for your long-range pieces. A bishop or rook behind its own pawns is only half a piece.', spot: 'If a bishop or rook is blocked by your own pawn, a pawn move that frees it is often a strong quiet move.' },
  file: { strategy: 'Rooks belong on open files (no pawns) or half-open files (only enemy pawns). From there they invade.', spot: 'When pawns trade off a file, put a rook on it before your opponent does.' },
  outpost: { strategy: 'An outpost is a protected square in enemy territory that no enemy pawn can attack. A knight there is often as strong as a rook.', spot: 'Look for squares on the 5th or 6th rank that your pawn defends and their pawns can no longer reach.' },
  activate: { strategy: 'Improve your worst piece. When there is no tactic, give your least active piece a better square.', spot: 'Ask: “Which of my pieces is doing the least?” — then find it a square where it controls more.' },
  kingside: { strategy: 'Attack the king with more pieces than it has defenders. Bring pieces closer before opening lines.', spot: 'Count your pieces near their king and their defenders. When you have more, it’s time to attack.' },
  passed: { strategy: 'Passed pawns must be pushed. Support them with your king and keep rooks behind them.', spot: 'A pawn with no enemy pawns in front of it or on the side files grows stronger as pieces come off.' },
  space: { strategy: 'Space: pawns further up the board give your pieces more room and cramp the opponent’s.', spot: 'If an enemy pawn can’t challenge it, advancing a center or flank pawn to the 5th rank often gains space.' },
  flank: { strategy: 'A flank pawn push gains space on one side of the board, or starts an attack against a king castled there.', spot: 'If the center is closed or stable and the enemy king is on that side, advancing the g- or h-pawn can open lines toward it.' },
  regain: { strategy: 'Keep the material balance: when you are a pawn or piece down, winning it back comes first.', spot: 'Count material after every capture. If you are behind, look for the move that wins it back safely.' },
  luft: { strategy: 'Luft (“air”): a small pawn move gives the king an escape square, so a back-rank checkmate is never possible.', spot: 'If your king is castled with all three pawns unmoved and the rooks are leaving the back rank, make luft.' },
  trade: { strategy: 'Trade when ahead; avoid trades when behind or when you are attacking.', spot: 'Ahead in material? Offer equal trades. Behind? Keep pieces on for chances.' },
};

// ───────── Strengths and weaknesses of one side ─────────
export function positionReport(fen, color, who = { my: 'your' }) {
  const c = new Chess(fen); const them = opp(color); const S = [], W = [];
  const mat = material(c, color) - material(c, them);
  if (mat >= 2) S.push({ w: 10, t: `${mat >= 9 ? 'a queen' : mat >= 5 ? 'a rook' : mat >= 3 ? 'a piece' : mat + ' pawns'} ahead in material`, plan: 'trade pieces and keep it simple' });
  if (mat <= -2) W.push({ w: 10, t: `behind in material (${-mat} point${-mat > 1 ? 's' : ''})`, plan: 'trade pieces to make your extra material count' });
  const move = c.moveNumber();
  if (move <= 16) {
    const ud = undeveloped(c, color), uo = undeveloped(c, them);
    if (ud + 2 <= uo) S.push({ w: 7, t: 'ahead in development — more pieces are in play', plan: 'finish developing and castle quickly' });
    if (uo + 2 <= ud) W.push({ w: 7, t: `${ud} pieces still at home on the back rank`, plan: 'open the center while their pieces are still asleep' });
  }
  const k = kingSq(c, color);
  if (!castled(c, color) && move >= 9 && k && (k[0] === 'e' || k[0] === 'd')) {
    const rights = c.fen().split(' ')[2]; const can = color === 'w' ? /[KQ]/.test(rights) : /[kq]/.test(rights);
    W.push({ w: can ? 6 : 9, t: can ? 'king still in the center' : 'king stuck in the center and can no longer castle', plan: 'open lines toward the king with pawn breaks and checks' });
  }
  if (castled(c, color)) {
    const kf = fi(k), dir = color === 'w' ? 1 : -1; let shield = 0;
    for (const ff of [kf - 1, kf, kf + 1]) { if (ff < 0 || ff > 7) continue; for (const d of [1, 2]) { const p = c.get(sq(ff, ri(k) + dir * d)); if (p && p.type === 'p' && p.color === color) { shield++; break; } } }
    if (shield >= 3) S.push({ w: 4, t: 'a safe, castled king' });
    else if (shield <= 1) W.push({ w: 7, t: 'thin pawn cover in front of the castled king', plan: 'bring your queen and pieces toward that king' });
  }
  const pf = pawnFiles(c, color);
  for (const p of pieces(c, color, 'p')) {
    const f = fi(p.square);
    if (!(pf[f - 1] || pf[f + 1])) { W.push({ w: CENTER.includes(p.square) || 'de'.includes(p.square[0]) ? 7 : 4, t: `an isolated pawn on ${p.square} — no pawn can ever defend it`, plan: `put a piece on the square in front of it and attack it` }); }
    if (isPassed(c, p.square, color) && (color === 'w' ? ri(p.square) >= 3 : ri(p.square) <= 4)) S.push({ w: color === 'w' ? ri(p.square) + 2 : 9 - ri(p.square), t: `a passed pawn on ${p.square}`, plan: 'block it with a piece (a knight is ideal) right in front of it' });
  }
  for (let f = 0; f < 8; f++) if (pf[f] >= 2) W.push({ w: 3, t: `doubled pawns on the ${F[f]}-file`, plan: 'aim at the front pawn — they defend each other badly' });
  if (pieces(c, color, 'b').length === 2 && pieces(c, them, 'b').length < 2) S.push({ w: 5, t: 'the bishop pair', plan: 'keep the position closed, where bishops are weaker' });
  const cc = centerControl(c, color), co = centerControl(c, them);
  const cpawns = CENTER.filter(s => { const p = c.get(s); return p && p.type === 'p' && p.color === color; });
  if (cpawns.length >= 2) S.push({ w: 6, t: `a strong pawn center (${cpawns.join(', ')})`, plan: 'attack the center pawns with your own pawns (…c5, …f6 or c4, f3 ideas)' });
  else if (cc >= co + 3) S.push({ w: 4, t: 'more control of the center' });
  const hang = hangingPieces(c, color).filter(s => c.get(s).type !== 'p');
  if (hang.length) W.push({ w: 9, t: `a loose ${NAME[c.get(hang[0]).type]} on ${hang[0]}`, plan: `attack it — it is not properly defended` });
  for (const r of pieces(c, color, 'r')) { if (!pf[fi(r.square)] && !pawnFiles(c, them)[fi(r.square)]) { S.push({ w: 4, t: `a rook on the open ${r.square[0]}-file`, plan: 'contest the file with your own rook' }); break; } }
  // Active pieces
  const act = pieces(c, color).filter(p => 'nbrq'.includes(p.type)).reduce((a, p) => a + mobility(c, p.square), 0), acto = pieces(c, them).filter(p => 'nbrq'.includes(p.type)).reduce((a, p) => a + mobility(c, p.square), 0);
  if (act >= acto + 8) S.push({ w: 5, t: 'more active pieces', plan: 'trade off the most active piece, or blunt it with pawns' });
  return { strengths: S.sort((a, b) => b.w - a.w), weaknesses: W.sort((a, b) => b.w - a.w) };
}

// Short, readable explanation of an opponent's move: why + strength + weakness.
export function explainOpponentMove(fenBefore, uci, name, poss, tacticText = '') {
  const c = new Chess(fenBefore); const m = uciToMove(new Chess(fenBefore), uci); if (!m) return '';
  const after = new Chess(fenBefore); uciToMove(after, uci);
  const rs = moveReasons(fenBefore, uci, { my: poss, their: 'your' });
  let why = tacticText ? tacticText.replace(/\byour\b/g, '__').replace(/\btheir\b/g, 'your').replace(/__/g, poss) : '';
  const more = rs.filter(r => !why || !['trade'].includes(r.key)).slice(0, why ? 1 : 2).map(r => r.text);
  if (why && more.length) why = why + '; it also ' + more[0];
  else if (!why) why = more.join('; it also ') || 'a useful waiting move that keeps the position solid';
  const color = c.turn();
  const rep = positionReport(after.fen(), color);
  const s = rep.strengths[0], w = rep.weaknesses[0];
  const no = Math.ceil((c.history().length || 0) / 2);
  return { why: cap(why.replace(/^it /, '')), strength: s ? s.t : null, weakness: w ? w.t : null, plan: w && w.plan ? w.plan : null, san: m.san };
}
export { cap as capFirst };

setReasonFn((fen, uci) => moveReasons(fen, uci));
