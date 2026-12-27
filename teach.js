// Teaching hints: why a move matters, the strategy behind it, and how to spot it next time.
import { Chess } from './chess.js';
import { describeTactic, uciToMove, material, hangingPieces, attacksFrom, NAME, VAL } from './coach.js';
import { moveReasons, REASON_LESSON } from './positional.js';

const pts = n => `${n} point${n === 1 ? '' : 's'}`;
const worth = n => n >= 9 ? 'about a queen' : n >= 5 ? 'about a rook' : n >= 3 ? 'about a piece' : `${pts(n)}`;

// Work out the main idea behind a move.
export function analyzeMove(fen, uci, pv = [uci], threat = null) {
  const c = new Chess(fen); const me = c.turn(); const opp = me === 'w' ? 'b' : 'w';
  const d = describeTactic(fen, uci); const m = d.move; if (!m) return null;
  const after = new Chess(fen); uciToMove(after, uci);
  const t = new Chess(fen); for (const u of (pv && pv.length ? pv : [uci]).slice(0, 6)) if (!uciToMove(t, u)) break;
  const gain = material(t, me) - material(c, me);
  const lead = material(c, me);
  const info = { san: m.san, piece: NAME[m.piece], from: m.from, to: m.to, gain, captured: m.captured ? NAME[m.captured] : null, text: d.text, check: after.inCheck() };
  const tags = d.tags;
  if (tags.includes('mate')) return { motif: 'mate', ...info };
  if (pv && pv.length > 1 && t.isCheckmate()) return { motif: 'mateSoon', ...info, plies: Math.ceil(Math.min(pv.length, 6) / 2) };
  if (tags.includes('fork')) return { motif: 'fork', ...info };
  if (tags.includes('discovered check')) return { motif: 'discoveredCheck', ...info };
  if (tags.includes('discovered attack')) return { motif: 'discovered', ...info };
  if (tags.includes('skewer')) return { motif: 'skewer', ...info };
  if (tags.includes('pin')) return { motif: 'pin', ...info };
  if (tags.includes('free')) return { motif: 'free', ...info };
  if (tags.includes('winning capture')) return { motif: 'winningCapture', ...info };
  if (m.promotion) return { motif: 'promote', ...info };
  if (threat && threat.loss >= 2 && gain >= -1) return { motif: 'defend', ...info, threatSan: threat.san, threatLoss: threat.loss };
  if (hangingPieces(c, me).includes(m.from)) return { motif: 'escape', ...info };
  const hangBefore = hangingPieces(c, me); const saved = hangBefore.filter(s => after.get(s) && !hangingPieces(after, me).includes(s));
  if (saved.length) return { motif: 'protect', ...info, saved: NAME[c.get(saved[0]).type], savedSq: saved[0] };
  if (info.check && gain >= 2) return { motif: 'checkGain', ...info };
  if (gain >= 2) return { motif: 'winsLater', ...info };
  if (m.captured && lead >= 2 && VAL[m.captured] >= VAL[m.piece] - 0) return { motif: 'tradeAhead', ...info, lead };
  if (tags.includes('castle')) return { motif: 'castle', ...info };
  const moveNo = c.moveNumber();
  if (moveNo <= 12 && 'nb'.includes(m.piece) && (m.from[1] === '1' || m.from[1] === '8')) return { motif: 'develop', ...info };
  if (moveNo <= 10 && m.piece === 'p' && ['d4', 'e4', 'd5', 'e5', 'c4', 'c5', 'f4', 'f5'].includes(m.to)) return { motif: 'center', ...info };
  if (m.piece === 'r' && !fileHasPawn(after, m.to[0], me)) return { motif: 'openFile', ...info };
  const mobBefore = attacksFrom(c, m.from).length, mobAfter = attacksFrom(after, m.to).length;
  if (m.piece !== 'p' && m.piece !== 'k' && mobAfter >= mobBefore + 3) return { motif: 'activate', ...info, mobBefore, mobAfter };
  if (m.piece === 'k' && countPieces(c) <= 12) return { motif: 'kingActive', ...info };
  if (m.piece === 'p' && isPassed(after, m.to, me)) return { motif: 'passedPawn', ...info };
  return { motif: 'quiet', ...info };
}
function fileHasPawn(c, file, color) { for (let r = 1; r <= 8; r++) { const p = c.get(file + r); if (p && p.type === 'p' && p.color === color) return true; } return false; }
function countPieces(c) { let n = 0; for (const row of c.board()) for (const p of row) if (p) n++; return n; }
function isPassed(c, sq, color) {
  const f = sq.charCodeAt(0) - 97, r = +sq[1]; const dir = color === 'w' ? 1 : -1;
  for (let ff = f - 1; ff <= f + 1; ff++) { if (ff < 0 || ff > 7) continue; for (let rr = r + dir; rr >= 1 && rr <= 8; rr += dir) { const p = c.get(String.fromCharCode(97 + ff) + rr); if (p && p.type === 'p' && p.color !== color) return false; } }
  return true;
}

// The three-part lesson for each idea.
const LESSONS = {
  mate: a => ({ why: `${a.san} is checkmate — the game is over.`, strategy: 'Checkmate beats everything else, even winning the queen. Strong players look for checks first, every move.', spot: 'Before every move, look at every check you have. When their king has few escape squares (stuck behind pawns, or on the edge), a check may be mate.' }),
  mateSoon: a => ({ why: `${a.san} starts a forced checkmate — every reply loses.`, strategy: 'A forcing sequence: checks and threats that leave the opponent no time to defend. Keep making forcing moves until the king is trapped.', spot: 'When their king is exposed or short of escape squares, calculate forcing moves first: checks, then captures, then threats.' }),
  fork: a => ({ why: `${cap(a.text)}. They can only save one, so you win ${worth(Math.max(a.gain, 3))}.`, strategy: 'A fork: one piece attacks two targets at once. A fork with check is the strongest kind, because the check must be answered first.', spot: a.piece === 'knight' ? 'When the enemy king, queen or an unprotected rook are a knight’s jump from the same square, look for that square. Ask: “Is there a check that also attacks something?”' : 'Look for loose (unprotected) enemy pieces. Then look for one square where your piece attacks two of them, or attacks one while giving check.' }),
  discoveredCheck: a => ({ why: `${cap(a.text)}. They must deal with the check, so your ${a.piece} gets a free move${a.captured ? ` — it already grabbed the ${a.captured}` : ''}.`, strategy: 'A discovered check: move one piece out of the way and the piece behind it gives check. The moving piece can go anywhere and do anything.', spot: 'Look for your own piece standing between your bishop, rook or queen and their king. That piece is a loaded spring.' }),
  discovered: a => ({ why: `${cap(a.text)}. That makes two threats at once.`, strategy: 'A discovered attack: move a piece out of the way to unleash the piece behind it. The moving piece makes its own threat, so they can’t answer both.', spot: 'Check whether any of your pieces blocks your own bishop, rook or queen from an enemy target. Moving it with a threat creates a double attack.' }),
  skewer: a => ({ why: `${cap(a.text)}.`, strategy: 'A skewer is a pin in reverse: attack the valuable piece first. When it moves out of the way, you take the piece behind it.', spot: 'Look for the enemy king and queen, or king and rook, standing on the same line or diagonal with nothing between them.' }),
  pin: a => ({ why: `${cap(a.text)}. The pinned piece is frozen; attack it again and it may fall.`, strategy: 'A pin freezes a piece in front of a more valuable one. Next, pile up on the pinned piece, often with a pawn.', spot: 'Look for an enemy piece standing in front of its king or queen on a line or diagonal your bishop, rook or queen can reach.' }),
  free: a => ({ why: `It takes the ${a.captured} for free — nothing can take back.`, strategy: 'Free material: every point you win without losing anything makes the rest of the game easier.', spot: 'After every opponent move, ask: “Did they leave anything unprotected?” Count attackers and defenders on each enemy piece you can hit.' }),
  winningCapture: a => ({ why: `Your ${a.piece} takes their ${a.captured}. Even if they recapture, you come out ahead (${worth(Math.max(a.gain, 1))}).`, strategy: 'Trade up: give a cheaper piece for a more valuable one. Pawn = 1, knight/bishop = 3, rook = 5, queen = 9.', spot: 'When a cheaper piece of yours can capture a more valuable enemy piece, it usually wins material, even if their piece is defended.' }),
  promote: a => ({ why: 'The pawn becomes a new queen (or another piece), adding huge material.', strategy: 'Passed pawns win endgames. Escort them with your king and rook, and push when it’s safe.', spot: 'Count: can your pawn reach the last rank before their king or pieces stop it? If so, push.' }),
  defend: a => ({ why: `They were threatening ${a.threatSan}, which would cost you ${worth(a.threatLoss)}. ${a.san} stops it.`, strategy: 'Defense first: before making your own plans, check what their last move threatens. Stopping a threat is often the best move.', spot: 'Use the “Threats” button idea in your head: pretend it’s their turn. What would they do? If it hurts you, deal with it now.' }),
  escape: a => ({ why: `Your ${a.piece} on ${a.from} was under attack. ${a.san} moves it to safety.`, strategy: 'Don’t leave pieces hanging. A piece that can be taken for free must move, be defended, or be traded.', spot: 'After every opponent move, look at what it attacks. If one of your pieces is attacked more times than it’s defended, act now.' }),
  protect: a => ({ why: `It protects your ${a.saved} on ${a.savedSq}, which was hanging.`, strategy: 'Keep your pieces protected. Loose pieces are targets for forks, skewers and simple captures.', spot: 'Count defenders on your pieces, especially after a piece moves away and leaves a friend unguarded.' }),
  checkGain: a => ({ why: `It’s a check that also wins material (${worth(a.gain)}).`, strategy: 'Checks are forcing: the opponent must answer them, which can leave something else undefended.', spot: 'Look at each check you have and ask what it attacks besides the king.' }),
  winsLater: a => ({ why: `It sets up a sequence that wins ${worth(a.gain)} in the next few moves.`, strategy: 'Combination: a short series of forcing moves that ends with you ahead. Think two or three moves deep on forcing lines.', spot: 'When the opponent’s pieces are loose or their king is exposed, calculate forcing sequences: checks, captures, then threats.' }),
  tradeAhead: a => ({ why: `You’re ahead in material, and this trade simplifies the position.`, strategy: 'When you’re ahead, trade pieces (not pawns). Each trade makes your extra material count for more and reduces their tricks.', spot: 'Ahead by a piece or more? Offer equal trades whenever they’re safe.' }),
  castle: a => ({ why: 'Your king gets to safety behind its pawns, and your rook joins the game.', strategy: 'King safety first. In the opening, castle within the first 10 moves, before the center opens up.', spot: 'If your king is still in the middle and the center is opening (pawns trading on d or e), castle now.' }),
  develop: a => ({ why: `It brings your ${a.piece} into the game, toward the center.`, strategy: 'Opening principles: develop knights and bishops fast, control the center, castle early. Every move should add a piece to the fight.', spot: 'In the first 10 moves, if you have pieces still on the back rank, developing one is usually right.' }),
  center: a => ({ why: 'It claims central squares, giving your pieces more room.', strategy: 'Control the center: pieces in the middle reach more squares and can switch sides quickly.', spot: 'Early in the game, pawn moves to d4/e4 (or d5/e5) are almost always good if the pawn is safe there.' }),
  openFile: a => ({ why: 'Your rook moves to a file with no pawns of yours in the way.', strategy: 'Rooks belong on open files. From there they can invade the 7th rank or attack along the file.', spot: 'When a file opens up after pawn trades, put a rook on it before your opponent does.' }),
  activate: a => ({ why: `Your ${a.piece} goes from ${a.mobBefore} to ${a.mobAfter} squares it can reach — it becomes much more active.`, strategy: 'Improve your worst piece. When there’s no tactic, find your least active piece and give it a better square.', spot: 'Ask: “Which of my pieces is doing the least?” A bishop blocked by its own pawns, or a knight on the edge, usually needs a new home.' }),
  kingActive: a => ({ why: 'In the endgame the king is a strong piece. Bring it toward the center and the pawns.', strategy: 'Endgame rule: activate your king. With the queens off, there’s little danger to it.', spot: 'Once queens are traded and only a few pieces remain, march your king toward the action.' }),
  passedPawn: a => ({ why: 'This pawn has no enemy pawns in front of it or on the side files — a passed pawn.', strategy: 'Passed pawns must be pushed. Support them with your king and rook (rooks belong behind passed pawns).', spot: 'Look for pawns with no enemy pawns blocking their path. They become more valuable as pieces come off.' }),
  quiet: a => ({ why: `${a.san} keeps your position as strong as possible. It’s the engine’s top choice even though it doesn’t win anything right away.`, strategy: 'Not every good move is a tactic. Often the best move quietly improves a piece, covers a weakness, or prepares a plan.', spot: 'When there are no checks, captures or threats for either side, improve your worst piece or make your position safer.' }),
};
const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : '';

// Moves with no tactic get a concrete "what it achieves" from the position itself.
const QUIET = new Set(['quiet', 'develop', 'center', 'openFile', 'activate', 'castle']);
export function teach(fen, uci, pv, threat) {
  const a = analyzeMove(fen, uci, pv, threat); if (!a) return null;
  let L = (LESSONS[a.motif] || LESSONS.quiet)(a);
  const rs = moveReasons(fen, uci, { my: 'your', their: 'their' });
  if (QUIET.has(a.motif) && rs.length) {
    const top = rs[0], lesson = REASON_LESSON[top.key] || {};
    const why = `${a.san} ${rs.slice(0, 2).map(r => r.text).join(', and it ')}.`;
    L = { why: why + (a.motif === 'quiet' ? ' It doesn’t win material right away — it makes your position better for the moves to come.' : ''), strategy: lesson.strategy || L.strategy, spot: lesson.spot || L.spot };
  } else if (rs.length && !QUIET.has(a.motif)) {
    const extra = rs.find(r => !['threat', 'escape', 'defend'].includes(r.key));
    if (extra) L = { ...L, why: `${L.why} It also ${extra.text}.` };
  }
  return { san: a.san, motif: a.motif, reasons: rs, ...L };
}

// Threat for the side to move (via null move): {san, loss}
export function threatInfo(fen, line) {
  if (!line) return null;
  const c = new Chess(fen); const t = new Chess(fen); const me = c.turn() === 'w' ? 'b' : 'w';
  const m = uciToMove(new Chess(fen), line.move); if (!m) return null;
  const b0 = material(t, me); for (const u of line.pv.slice(0, 4)) if (!uciToMove(t, u)) break;
  return { san: m.san, loss: line.type === 'mate' && line.score > 0 ? 20 : b0 - material(t, me) };
}

export function teachHtml(L) {
  return `<div class="hint-sec"><h4>Why it matters</h4><p>${L.why}</p></div><div class="hint-sec"><h4>The strategy</h4><p>${L.strategy}</p></div><div class="hint-sec"><h4>Spot it next time</h4><p>${L.spot}</p></div>`;
}
