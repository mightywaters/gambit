// Endgame lessons and drill generators.
import { Chess } from './chess.js';

export const ENDGAMES = [
  {
    id: 'what-mates', title: 'What can checkmate?', icon: '❓',
    text: [
      'Before learning the methods, know which material can force mate against a lone king:',
      '✅ <b>King + Queen</b>: easy, under 10 moves.',
      '✅ <b>King + Rook</b>: easy once you know the "box" method.',
      '✅ <b>Two Rooks</b> (or Queen + Rook): the "ladder" mate, very fast.',
      '✅ <b>Rook + any piece</b> (rook + knight, rook + bishop): use the rook method; the extra piece just helps.',
      '✅ <b>Two Bishops</b> (on opposite colors): push the king into a corner.',
      '⚠️ <b>Bishop + Knight</b>: possible but hard. Mate only in a corner of the bishop’s color.',
      '❌ <b>Two Knights</b>: can’t force mate. It only happens if the defender blunders.',
      '❌ <b>One Bishop</b> or <b>One Knight</b>: draw. Not enough material.',
      '♟️ <b>King + Pawn</b>: promote the pawn first, then mate with the queen. Whether that works depends on the kings — see the pawn lessons.',
      '<b>Biggest danger in all of these: stalemate.</b> If their king has no legal moves and is NOT in check, it’s a draw. Before every move, check that their king can still move.',
    ],
  },
  {
    id: 'kq', title: 'King + Queen', icon: '♕', drill: 'KQ',
    text: [
      '<b>Step 1: Make a box.</b> Put your queen a knight’s move away from their king. This cuts it into a smaller and smaller box.',
      '<b>Step 2: Shrink the box.</b> Each time their king moves, move your queen to stay a knight’s move away, following it toward the edge.',
      '<b>Step 3: Stop when the king is on the edge</b> with only two squares to shuffle between. Now STOP moving the queen, or it’s stalemate!',
      '<b>Step 4: Bring your king.</b> Walk your king up until it stands two squares in front of theirs (or protects the mating square).',
      '<b>Step 5: Mate.</b> Queen to the edge next to their king, protected by your king. Or queen on the rank in front of their king when your king takes away the escape squares.',
    ],
    examples: [
      { fen: '3k4/8/3K4/8/8/8/8/7Q w - - 0 1', text: 'Kings face each other. Qh8 (or Qa8) is checkmate: the queen covers the back rank and your king covers c7, d7 and e7.' },
      { fen: 'k7/8/1Q6/8/8/8/8/6K1 b - - 0 1', text: 'Stalemate! Black to move has no legal moves and isn’t in check. Don’t trap the king like this before your own king arrives.' },
    ],
  },
  {
    id: 'kr', title: 'King + Rook (the box)', icon: '♖', drill: 'KR',
    text: [
      '<b>Idea:</b> The rook cuts off a "box" of rows or columns. The king and rook work together to shrink it until the enemy king is on the edge.',
      '<b>Step 1:</b> Put your rook on a line that cuts their king off: a rank or file next to it.',
      '<b>Step 2: Bring your king.</b> Walk it toward theirs. The rook only moves when needed.',
      '<b>Step 3: Opposition.</b> When the kings face each other with one square between them (in line), a rook check along the edge pushes their king back one row.',
      '<b>Step 4: Waiting moves.</b> If the kings aren’t facing each other, move the rook along its line (stay far from their king) to "pass" and force their king to step into opposition.',
      '<b>Step 5: Mate on the edge.</b> Kings in opposition with their king on the edge: rook check along the edge is mate.',
      '<b>Safety:</b> keep your rook far from their king, or keep it protected.',
    ],
    examples: [
      { fen: '4k3/8/4K3/8/8/8/8/R7 w - - 0 1', text: 'Kings in opposition, black king on the edge. Ra8 is checkmate.' },
      { fen: '3k4/8/4K3/8/8/8/8/R7 w - - 0 1', text: 'Not in opposition yet. A waiting move like Rb1 or Rc1 (keeping the rook away) forces Black to step into opposition or toward the corner.' },
    ],
  },
  {
    id: 'krr', title: 'Two Rooks (the ladder)', icon: '🪜', drill: 'KRR',
    text: [
      'The fastest mate. Your king isn’t even needed.',
      '<b>Idea:</b> One rook cuts off a row while the other gives check on the next row, like climbing a ladder.',
      '<b>Step 1:</b> Rook A cuts the king off on one rank. Rook B checks on the next rank, so the king must step back.',
      '<b>Step 2:</b> Rook A jumps over to check on the next rank. Repeat until the king reaches the edge.',
      '<b>Watch out:</b> if their king gets close to a rook, move that rook far away along its rank (to the other side of the board), then continue.',
      'The same method works with <b>Queen + Rook</b>.',
    ],
    examples: [{ fen: '6k1/R7/1R6/8/8/8/8/6K1 w - - 0 1', text: 'Rb8 is mate: one rook guards the 7th rank, the other checks on the 8th.' }],
  },
  {
    id: 'krn', title: 'Rook + Knight / Rook + Bishop', icon: '♘', drill: 'KRN',
    text: [
      'A rook alone can mate, so <b>use the box method</b> from the King + Rook lesson.',
      'The extra piece makes it faster: it can cover escape squares or give checks.',
      'Main rule: <b>don’t let them take your extra piece</b>. Keep it near your king or protected.',
      'Mating patterns get easier: a knight or bishop can cover the squares your king would normally need to cover.',
    ],
    examples: [{ fen: '6k1/8/5K2/6N1/8/8/8/R7 w - - 0 1', text: 'Ra8 is mate. Your king covers f7 and g7, and the knight on g5 covers h7, a square your king can’t reach.' }],
  },
  {
    id: 'kbb', title: 'Two Bishops', icon: '♗', drill: 'KBB',
    text: [
      '<b>Idea:</b> Two bishops side by side make a diagonal wall the enemy king can’t cross.',
      '<b>Step 1:</b> Centralize your king and put the bishops next to each other in the middle.',
      '<b>Step 2:</b> Use king and bishops together to push the enemy king to an edge, then into a corner. Mate only happens in a corner (or next to one).',
      '<b>Step 3:</b> With their king near the corner, your king stands a knight’s move away from the corner square (for example, g6 vs h8). The bishops take turns giving the final checks.',
      '<b>Stalemate warning:</b> in the corner, the king often has just one or two squares. Count them before each move.',
    ],
    examples: [{ fen: '7k/8/6KB/8/8/8/8/1B6 w - - 0 1', text: 'Mate in 2: Bg7+ Kg8, then Ba2#. Your king covers f7 and h7, and the bishops do the rest.' }],
  },
  {
    id: 'kbn', title: 'Bishop + Knight', icon: '🧩', drill: 'KBN',
    text: [
      'The hardest basic mate. Up to 33 moves with perfect play, so you have time under the 50-move rule, but not much.',
      '<b>Rule 1: The right corner.</b> You can only mate in a corner the same color as your bishop. With a light-squared bishop, mate is on a8 or h1.',
      '<b>Step 1:</b> Push the king to the edge using all three pieces (king in front, bishop and knight covering squares).',
      '<b>Step 2:</b> If the king runs to the wrong corner, drive it along the edge to the right one. The knight does a "W" walk (for example Nf7–e5–d7–c5…) while the bishop and king keep the escape squares covered.',
      '<b>Step 3:</b> In the right corner, the bishop gives the final check while the knight and king cover the last squares.',
      'Practice this one a lot. It’s the best possible training for making your pieces work together.',
    ],
  },
  {
    id: 'knn', title: 'Two Knights: why it’s a draw', icon: '🐴',
    text: [
      'Two knights and a king <b>cannot force checkmate</b> against a lone king.',
      'They can drive the king to the corner, but the last move that would trap it always stalemates instead, unless the defender walks into mate.',
      'Lesson: if you’re ahead with only two knights left, keep your pawns! Trading every pawn turns a win into a draw.',
      'And if you are the one defending: a lone king against two knights is a draw. Just don’t walk into the corner mate.',
    ],
    examples: [{ fen: '7k/8/5NKN/8/8/8/8/8 b - - 0 1', text: 'Black to move has no legal moves and isn’t in check: stalemate. The knights keep running into this.' }],
  },
  {
    id: 'kp', title: 'King + Pawn: the opposition', icon: '♙', drill: 'KP',
    text: [
      'With king and pawn vs king, it all depends on where the kings stand.',
      '<b>Opposition:</b> kings facing each other with one square between them. The side NOT to move "has the opposition" and wins the battle of the kings.',
      '<b>Golden rule:</b> put your king IN FRONT of your pawn, not behind it.',
      '<b>Key squares:</b> if your king reaches the square two in front of your pawn (or any square next to that), you win no matter what.',
      '<b>King on the 6th rank in front of the pawn</b> (not a rook pawn) is always a win.',
      '<b>Defending:</b> stay in front of the pawn and take the opposition when the enemy king steps up.',
      '<b>Rook pawns (a- or h-file)</b> are often a draw: the defender just hides in the corner.',
    ],
    examples: [
      { fen: '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1', text: 'King on the 6th in front of the pawn: a win whoever moves. White to move plays Kd6 or Kf6 and the pawn marches in.' },
      { fen: '8/8/8/4k3/8/4K3/4P3/8 b - - 0 1', text: 'Opposition in action. With Black to move, Black must give way and White wins (for example …Kd5 Kf4, and White’s king marches forward). With WHITE to move in the same position, it’s a draw — the side to move loses the opposition.' },
    ],
  },
  {
    id: 'square', title: 'Rule of the square', icon: '⬛',
    text: [
      'Can a king catch a runaway pawn? Draw an imaginary square from the pawn to the promotion rank (as wide as it is tall).',
      'If the defending king can step inside that square (on its move), it catches the pawn. If not, the pawn promotes.',
      'Remember: a pawn on its starting square can move two squares, so count the square from one square ahead.',
      'This also tells you when to <b>race</b>: if your passed pawn is outside their king’s square, just push it.',
    ],
    examples: [{ fen: '8/8/8/1P6/8/8/6k1/4K3 w - - 0 1', text: 'The pawn on b5 needs 3 moves. The black king on g2 is far outside the square b5–e5–e8–b8, so b6 wins.' }],
  },
];

// Winning K+P practice positions (White to move). Verified with Stockfish.
export const PAWN_DRILLS = [
  '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1',
  '8/4k3/8/8/4K3/8/4P3/8 w - - 0 1',
  '8/8/1k6/8/8/1K6/1P6/8 w - - 0 1',
  '8/8/8/k7/8/2K5/1P6/8 w - - 0 1',
  '8/8/2k5/8/2K5/8/3P4/8 w - - 0 1',
  '5k2/8/8/4K3/5P2/8/8/8 w - - 0 1',
];

const FILES = 'abcdefgh';
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const sq = (f, r) => FILES[f] + (r + 1);
const dark = (f, r) => (f + r) % 2 === 0;

// Random drill position. Strong side = White, to move. Black king starts near the center.
export function randomDrill(kind) {
  for (let tries = 0; tries < 500; tries++) {
    const c = new Chess(); c.clear();
    const used = new Set();
    const place = (type, color, f, r) => { const s = sq(f, r); if (used.has(s)) return false; used.add(s); c.put({ type, color }, s); return true; };
    const bk = [rnd(2, 5), rnd(2, 5)]; place('k', 'b', ...bk);
    let wk; do { wk = [rnd(0, 7), rnd(0, 7)]; } while (Math.abs(wk[0] - bk[0]) < 2 && Math.abs(wk[1] - bk[1]) < 2);
    place('k', 'w', ...wk);
    const pieces = { KQ: ['q'], KR: ['r'], KRR: ['r', 'r'], KRN: ['r', Math.random() < .5 ? 'n' : 'b'], KBB: ['b', 'b'], KBN: ['b', 'n'] }[kind] || ['q'];
    let ok = true; let firstBishopDark = null;
    for (const p of pieces) {
      let f, r, guard = 0;
      do {
        f = rnd(0, 7); r = rnd(0, 7); guard++;
        if (p === 'b' && firstBishopDark !== null && dark(f, r) === firstBishopDark) continue; // opposite colors for two bishops
        if (used.has(sq(f, r))) continue;
        break;
      } while (guard < 100);
      if (p === 'b') firstBishopDark = dark(f, r);
      ok = place(p, 'w', f, r) && ok;
    }
    if (!ok) continue;
    c.load(c.fen().replace(/ [wb] .*/, ' w - - 0 1'), { skipValidation: true });
    try {
      const t = new Chess(c.fen()); // validates
      // Black must not be in check (White is to move); no white piece may be capturable next move unprotected
      const tb = new Chess(c.fen().replace(' w ', ' b '));
      if (tb.inCheck()) continue;
      if (t.isGameOver()) continue;
      // keep pieces away from the black king (not adjacent) to start
      let near = false; for (const row of t.board()) for (const p of row) if (p && p.color === 'w' && p.type !== 'k') { const f = p.square.charCodeAt(0) - 97, r = +p.square[1] - 1; if (Math.abs(f - bk[0]) <= 1 && Math.abs(r - bk[1]) <= 1) near = true; }
      if (near) continue;
      return t.fen();
    } catch (e) { continue; }
  }
  return '8/8/8/3k4/8/8/8/Q3K3 w - - 0 1';
}
