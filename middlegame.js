// Middlegame lessons: short reading, then puzzles. Puzzle solutions are filled in
// and checked by Stockfish at build time (see puzzledata.js).
export const MIDDLEGAME = [
  {
    id: 'safety', title: 'The 3-second safety check', icon: '🛡️',
    text: [
      'Below 1000, most games are lost by leaving a piece where it can be taken for free. A quick routine before every move fixes most of that.',
      '<b>1. What did they just do?</b> What does their last move attack? Does it threaten a capture, a check or a mate?',
      '<b>2. Checks, captures, threats.</b> Look at every check and capture you have, then every check and capture they would have after your move.',
      '<b>3. Is it safe?</b> Count attackers and defenders on the square you’re moving to. If they attack it more times than you defend it, or they can take with a cheaper piece, it isn’t safe.',
      'In <b>Play</b>, the Safety Net does this check with you and stops you before a blunder until it becomes a habit.',
    ],
    puzzles: ['defend1'],
  },
  {
    id: 'forks', title: 'Forks', icon: '🍴',
    text: [
      'A <b>fork</b> is one piece attacking two things at once. They can only save one.',
      'Knights are the best forkers because their jumps are hard to see. Look for squares where your knight would hit the king AND something valuable (a "royal fork").',
      'Pawns fork too: pushing a pawn between two enemy pieces attacks both.',
      'Queens fork with checks: a check plus an attack on a loose piece.',
      '<b>Tip:</b> loose pieces (undefended ones) are fork targets. Keep your pieces protected.',
    ],
    puzzles: ['fork1', 'fork2', 'fork3', 'fork4'],
  },
  {
    id: 'pins', title: 'Pins', icon: '📌',
    text: [
      'A <b>pin</b> is when a piece can’t move because a more valuable piece is behind it.',
      '<b>Absolute pin:</b> the piece behind is the king, so moving is illegal.',
      '<b>Relative pin:</b> the piece behind is the queen or a rook. Moving is legal but costs material.',
      'Pinned pieces are frozen. Attack them again, often with a pawn, and they fall.',
      'Bishops, rooks and queens are the only pieces that pin.',
    ],
    puzzles: ['pin2', 'pin3'],
  },
  {
    id: 'skewers', title: 'Skewers', icon: '🍢',
    text: [
      'A <b>skewer</b> is a pin in reverse. You attack a valuable piece, it moves away, and you take the piece behind it.',
      'The most common skewer is a check: the king must move, and the rook or queen behind it falls.',
      'Watch for your king and queen (or king and rook) standing on the same line, diagonal or file.',
    ],
    puzzles: ['skewer1', 'skewer2'],
  },
  {
    id: 'discovered', title: 'Discovered attacks', icon: '💥',
    text: [
      'A <b>discovered attack</b> happens when you move one piece out of the way and reveal an attack by the piece behind it.',
      'It is a double threat: the piece that moves can make its own threat too.',
      'If the revealed attack is a check, it’s a <b>discovered check</b>, one of the strongest tactics. The moving piece can grab almost anything, because they must deal with the check first.',
    ],
    puzzles: ['disc1'],
  },
  {
    id: 'backrank', title: 'Back-rank mates', icon: '🏰',
    text: [
      'A castled king behind three unmoved pawns has no escape squares. A rook or queen landing on the back rank can be checkmate.',
      '<b>Attack it:</b> look for a check on their back rank. If a defender guards it, trade it off or lure it away first.',
      '<b>Defend it:</b> make "luft" (an escape square) with a quiet h3 (or …h6) when you have a free moment.',
    ],
    puzzles: ['back1', 'back2'],
  },
  {
    id: 'defender', title: 'Remove the defender', icon: '🎯',
    text: [
      'Sometimes one enemy piece is doing an important job, like guarding a mating square or a valuable piece.',
      'Capture it, or chase it away, and whatever it was guarding falls.',
      'Ask: "What is that piece protecting?" If the answer is "everything", it’s the piece to target.',
    ],
    puzzles: ['remove1', 'mate1'],
  },
  {
    id: 'plans', title: 'Middlegame plans', icon: '🧭',
    text: [
      'When there’s no tactic, improve your position. Some simple plans:',
      '<b>Find your worst piece and improve it.</b> A bishop stuck behind its own pawns or a knight on the rim ("a knight on the rim is dim") wants a better square.',
      '<b>Rooks love open files.</b> Put them on files with no pawns, then aim for the 7th rank.',
      '<b>Knights love outposts.</b> An outpost is a square in enemy territory that no enemy pawn can attack.',
      '<b>Attack where you have more space.</b> Your pawns point toward the side where you should play.',
      '<b>When you’re ahead, trade pieces (not pawns).</b> Every trade makes your extra material count for more.',
      '<b>When you’re behind, keep pieces on</b> and look for tricks.',
      '<b>King safety first.</b> Don’t push the pawns in front of your castled king without a reason.',
    ],
    puzzles: [],
  },
];

// Puzzle seeds. `fen` or `start` (moves from the start position). `hint` is shown on request.
export const PUZZLE_SEEDS = {
  defend1: { title: 'Stop the mate!', fen: '6k1/5ppp/3b4/8/7q/8/5PPP/3Q1RK1 w - - 0 1', hint: 'Black threatens Qxh2 checkmate. The best defense removes the attacker.', theme: 'Defense' },
  fork1: { title: 'Royal fork', fen: 'r3k2r/ppp2ppp/8/3N4/8/8/PPP2PPP/2KR3R w kq - 0 1', hint: 'Find a knight check that attacks something else too.', theme: 'Fork' },
  fork2: { title: 'Pawn fork', fen: 'r1bqk2r/ppp2ppp/2n1n3/8/3P4/2N5/PPP2PPP/R1BQKB1R w KQkq - 0 1', hint: 'A pawn can attack two squares at once.', theme: 'Fork' },
  fork3: { title: 'Knight vs queen', fen: '2q2rk1/5ppp/8/3N4/8/8/5PPP/R5K1 w - - 0 1', hint: 'Which knight jump hits both the king and the queen?', theme: 'Fork' },
  fork4: { title: 'Fork as Black', fen: 'r3k2r/ppp2ppp/8/8/3n4/8/PPP2PPP/R1B1K2R b KQkq - 0 1', hint: 'Your knight can capture with check.', theme: 'Fork' },
  pin2: { title: 'Pin the queen', fen: '6k1/pp4pp/4q3/8/8/1P6/P4PPP/5BK1 w - - 0 1', hint: 'Line up the queen and king on one diagonal.', theme: 'Pin' },
  pin3: { title: 'Double attack', start: 'e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6', hint: 'Find a queen move that attacks two things at once: f7 and b7.', theme: 'Double attack' },
  skewer1: { title: 'Bishop skewer', fen: 'q7/8/8/3k4/8/8/6K1/3B4 w - - 0 1', hint: 'Check the king along the long diagonal.', theme: 'Skewer' },
  skewer2: { title: 'Rook skewer', fen: '8/8/4k2r/8/8/8/5PPP/R5K1 w - - 0 1', hint: 'Check along the 6th rank.', theme: 'Skewer' },
  disc1: { title: 'Discovered check', fen: '4k2r/ppp2ppp/3q4/4B3/8/8/PPP2PPP/4R1K1 w k - 0 1', hint: 'Move the bishop and the rook gives check. Which bishop move grabs the most?', theme: 'Discovered check' },
  back1: { title: 'Back-rank mate', fen: '6k1/r4ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1', hint: 'The king has no escape squares.', theme: 'Back rank' },
  back2: { title: 'Break the guard', fen: '4r1k1/3q1ppp/8/8/8/8/4QPPP/4R1K1 w - - 0 1', hint: 'You have two pieces on the e-file; they have two defenders of e8.', theme: 'Back rank' },
  remove1: { title: 'Remove the defender', fen: 'r2q1rk1/ppp2ppp/3p1n2/6BQ/8/3B4/PPP2PPP/R4RK1 w - - 0 1', hint: 'Which black piece guards h7?', theme: 'Remove the defender' },
  mate1: { title: 'Punish the mistake', start: 'e4 e5 Bc4 Nc6 Qh5 Nf6', hint: 'f7 is only defended by the king.', theme: 'Mate in 1' },
};
