// Turns engine output into plain-English coaching.
import { Chess } from './chess.js';

export const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
export const NAME = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

export function uciToMove(chess, uci) {
  try { return chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || 'q' }); } catch (e) { return null; }
}
export function material(chess, color) {
  let s = 0; for (const row of chess.board()) for (const p of row) if (p && p.type !== 'k') s += (p.color === color ? 1 : -1) * VAL[p.type]; return s;
}
function sqIndex(sq) { return [sq.charCodeAt(0) - 97, +sq[1] - 1]; }
function sqName(f, r) { return String.fromCharCode(97 + f) + (r + 1); }
// Squares a piece on `sq` attacks (ignores pins) on the given board.
export function attacksFrom(chess, sq) {
  const p = chess.get(sq); if (!p) return [];
  const [f, r] = sqIndex(sq); const out = [];
  const add = (ff, rr) => { if (ff >= 0 && ff < 8 && rr >= 0 && rr < 8) { out.push(sqName(ff, rr)); return true; } return false; };
  const ray = (df, dr) => { let ff = f + df, rr = r + dr; while (ff >= 0 && ff < 8 && rr >= 0 && rr < 8) { const s = sqName(ff, rr); out.push(s); if (chess.get(s)) break; ff += df; rr += dr; } };
  if (p.type === 'p') { const d = p.color === 'w' ? 1 : -1; add(f - 1, r + d); add(f + 1, r + d); }
  if (p.type === 'n') for (const [a, b] of [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]) add(f + a, r + b);
  if (p.type === 'k') for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) add(f + a, r + b);
  if (p.type === 'b' || p.type === 'q') { ray(1, 1); ray(1, -1); ray(-1, 1); ray(-1, -1); }
  if (p.type === 'r' || p.type === 'q') { ray(1, 0); ray(-1, 0); ray(0, 1); ray(0, -1); }
  return out;
}
function attackersOf(chess, sq, color) { try { return chess.attackers(sq, color); } catch (e) { return []; } }

// Pieces of `color` that are en prise: attacked and undefended, or attacked by something cheaper.
export function hangingPieces(chess, color) {
  const opp = color === 'w' ? 'b' : 'w'; const out = [];
  for (const row of chess.board()) for (const p of row) {
    if (!p || p.color !== color || p.type === 'k') continue;
    const atk = attackersOf(chess, p.square, opp); if (!atk.length) continue;
    const def = attackersOf(chess, p.square, color);
    const cheapest = Math.min(...atk.map(s => VAL[chess.get(s).type]));
    if (!def.length || cheapest < VAL[p.type]) out.push(p.square);
  }
  return out;
}

const pieceAt = (chess, sq) => { const p = chess.get(sq); return p ? `${NAME[p.type]} on ${sq}` : sq; };
const yours = (chess, sq, me) => { const p = chess.get(sq); return p ? `${p.color === me ? 'your' : 'their'} ${NAME[p.type]} on ${sq}` : sq; };

// Describe a single move's tactical content from the mover's viewpoint. Returns sentence fragments.
export function describeTactic(fenBefore, uci) {
  const c = new Chess(fenBefore); const mover = c.turn(); const opp = mover === 'w' ? 'b' : 'w';
  const m = uciToMove(c, uci); if (!m) return { text: '', tags: [] };
  const tags = []; const bits = [];
  const pn = NAME[m.piece];
  if (c.isCheckmate()) return { text: `${m.san} is checkmate.`, tags: ['mate'], move: m };
  // Fork: moved piece attacks 2+ valuable targets (king counts)
  const targets = attacksFrom(c, m.to).map(s => { const p = c.get(s); return p ? { ...p, square: s } : null; }).filter(p => p && p.color === opp && (p.type === 'k' || VAL[p.type] > VAL[m.piece] || !attackersOf(c, p.square, opp).length) && p.type !== 'p');
  if (targets.length >= 2) { tags.push('fork'); bits.push(`the ${pn} forks ${targets.map(t => `the ${NAME[t.type]}${t.type === 'k' ? '' : ' on ' + t.square}`).join(' and ')}`); }
  // Discovered attack / check: a friendly slider now sees through `from`
  const disc = [];
  for (const row of c.board()) for (const p of row) {
    if (!p || p.color !== mover || p.square === m.to || !'bqr'.includes(p.type)) continue;
    const now = attacksFrom(c, p.square);
    const t = now.map(s => { const p = c.get(s); return p ? { ...p, square: s } : null; }).filter(x => x && x.color === opp && (x.type === 'k' || VAL[x.type] >= 3));
    if (!t.length) continue;
    const c0 = new Chess(fenBefore); const before = attacksFrom(c0, p.square);
    for (const x of t) if (!before.includes(x.square)) disc.push({ by: p, t: x });
  }
  if (disc.length) { const d = disc[0]; tags.push(d.t.type === 'k' ? 'discovered check' : 'discovered attack'); bits.push(d.t.type === 'k' ? `moving the ${pn} uncovers check from the ${NAME[d.by.type]}` : `moving the ${pn} uncovers an attack by the ${NAME[d.by.type]} on the ${NAME[d.t.type]}`); }
  // Pin / skewer by the moved slider
  if ('bqr'.includes(m.piece)) {
    const [f, r] = sqIndex(m.to);
    const dirs = []; if (m.piece !== 'r') dirs.push([1, 1], [1, -1], [-1, 1], [-1, -1]); if (m.piece !== 'b') dirs.push([1, 0], [-1, 0], [0, 1], [0, -1]);
    for (const [df, dr] of dirs) {
      let ff = f + df, rr = r + dr; const seen = [];
      while (ff >= 0 && ff < 8 && rr >= 0 && rr < 8 && seen.length < 2) { const p = c.get(sqName(ff, rr)); if (p) seen.push(p); ff += df; rr += dr; }
      if (seen.length === 2 && seen[0].color === opp && seen[1].color === opp) {
        const [a, b] = seen;
        if (VAL[b.type] > VAL[a.type] && a.type !== 'k') { tags.push('pin'); bits.push(`the ${pn} pins the ${NAME[a.type]} to the ${NAME[b.type]}`); break; }
        if (VAL[a.type] > VAL[b.type] && (a.type === 'k' || a.type === 'q')) { tags.push('skewer'); bits.push(`the ${pn} skewers the ${NAME[a.type]}; when it moves, the ${NAME[b.type]} behind it falls`); break; }
      }
    }
  }
  if (m.captured) {
    const defended = attackersOf(c, m.to, opp).length > 0;
    if (!defended) { tags.push('free'); bits.unshift(`it takes the ${NAME[m.captured]} for free`); }
    else if (VAL[m.captured] > VAL[m.piece]) { tags.push('winning capture'); bits.unshift(`it wins the ${NAME[m.captured]} with a cheaper ${pn}`); }
    else bits.unshift(`it captures the ${NAME[m.captured]}`);
  }
  if (c.inCheck() && !tags.includes('discovered check')) bits.push('it gives check');
  if (m.flags.includes('k') || m.flags.includes('q')) { tags.push('castle'); bits.push('it castles your king to safety'); }
  if (m.promotion) bits.push(`the pawn promotes to a ${NAME[m.promotion]}`);
  return { text: bits.join(', and '), tags, move: m };
}

// Explain what the opponent's best reply does to us.
export function explainThreat(fen, pv, me, mateIn = 0) {
  const c = new Chess(fen); const first = pv[0]; if (!first) return '';
  const m = uciToMove(new Chess(fen), first); if (!m) return '';
  const d = describeTactic(fen, first);
  if (d.tags.includes('mate')) return `They would have checkmate with ${m.san}.`;
  if (mateIn > 0) return `This lets them force checkmate in ${mateIn}, starting with ${m.san}.`;
  const startMat = material(c, me);
  // play out up to 6 plies of the PV to see the material result
  const t = new Chess(fen); let n = 0; for (const u of pv.slice(0, 6)) { if (!uciToMove(t, u)) break; n++; }
  const lost = startMat - material(t, me);
  let s = `They answer ${m.san}`;
  if (m.captured) {
    const wasDefended = attackersOf(new Chess(fen), m.to, me).length > 0;
    s += wasDefended ? `, taking ${yours(new Chess(fen), m.to, me)}` : `, and ${yours(new Chess(fen), m.to, me)} was undefended`;
  }
  if (d.text && !m.captured) s += ` — ${d.text}`;
  else if (d.tags.some(x => ['fork', 'pin', 'skewer', 'discovered check', 'discovered attack'].includes(x))) s += ` — ${d.text.replace(/^it (takes|wins|captures)[^,]*, and /, '')}`;
  s += '.';
  if (lost >= 1) s += ` You end up losing about ${lost} point${lost > 1 ? 's' : ''} of material${lost >= 3 ? ` (${lost >= 9 ? 'a queen' : lost >= 5 ? 'a rook' : 'a piece'})` : ''}.`;
  return s;
}

// Why is a move good? (for "better was …" and hints)
export function explainGood(fen, uci, pv) {
  const c = new Chess(fen); const me = c.turn();
  const d = describeTactic(fen, uci); const m = d.move; if (!m) return '';
  if (d.tags.includes('mate')) return `${m.san} — checkmate!`;
  const t = new Chess(fen); for (const u of (pv || [uci]).slice(0, 6)) if (!uciToMove(t, u)) break;
  const gain = material(t, me) - material(c, me);
  let why = d.text;
  if (!why) {
    // was the moved piece in danger?
    if (hangingPieces(c, me).includes(m.from)) why = `it moves your ${NAME[m.piece]} out of danger`;
    else {
      const hang = hangingPieces(c, me); const after = new Chess(fen); uciToMove(after, uci);
      const saved = hang.filter(s => !hangingPieces(after, me).includes(s) && after.get(s));
      if (saved.length) why = `it protects your ${NAME[c.get(saved[0]).type]} on ${saved[0]}`;
    }
  }
  if (!why) {
    const ply = c.moveNumber();
    if (ply <= 12 && 'nb'.includes(m.piece) && (m.from[1] === '1' || m.from[1] === '8')) why = `it develops your ${NAME[m.piece]} toward the center`;
    else if (ply <= 10 && m.piece === 'p' && ['d4', 'e4', 'd5', 'e5', 'c4', 'c5'].includes(m.to)) why = 'it fights for the center';
    else if (m.piece === 'r' && !hasPawnOnFile(after(fen, uci), m.to[0])) why = 'it puts your rook on an open file';
  }
  if (!why && _reasons) { const rs = _reasons(fen, uci); if (rs.length) why = rs.slice(0, 2).map(r => r.text).join(', and it '); }
  let s = `${m.san}${why ? ': it ' + why.replace(/^it /, '') : ''}.`;
  if (gain >= 1) s += ` It wins about ${gain} point${gain > 1 ? 's' : ''} of material.`;
  return s;
}
function after(fen, uci) { const c = new Chess(fen); uciToMove(c, uci); return c; }
function hasPawnOnFile(c, file) { for (let r = 1; r <= 8; r++) { const p = c.get(file + r); if (p && p.type === 'p') return true; } return false; }

// Filled in by positional.js (avoids a circular import)
let _reasons = null; export function setReasonFn(f) { _reasons = f; }

// Null-move: what would the opponent do if it were their turn?
export function nullMoveFen(fen) {
  const parts = fen.split(' '); parts[1] = parts[1] === 'w' ? 'b' : 'w'; parts[3] = '-';
  const f = parts.join(' '); try { const c = new Chess(f); if (c.inCheck()) return null; return f; } catch (e) { return null; }
}

export function classify(drop) { // drop in win% for the mover
  if (drop >= 30) return 'blunder'; if (drop >= 18) return 'mistake'; if (drop >= 9) return 'inaccuracy'; return 'ok';
}
export const LABEL = { blunder: 'Blunder', mistake: 'Mistake', inaccuracy: 'Inaccuracy', ok: 'Good', best: 'Best move', great: 'Great find' };

const PRAISE = ['Nice move.', 'Good move.', 'Solid.', 'Well played.', 'That works.'];
export function praise(tags) {
  if (tags.includes('castle')) return 'Good — your king is safe now.';
  if (tags.includes('fork')) return 'A fork! Nicely spotted.';
  if (tags.includes('pin')) return 'Good pin.';
  return PRAISE[Math.floor(Math.random() * PRAISE.length)];
}
