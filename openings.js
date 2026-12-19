// Opening lessons. Moves are written like a PGN: SAN moves with {comments}.
// side = the side YOU play in this lesson ('w' or 'b').
export const OPENING_GROUPS = [
  { id: 'white', title: 'Play as White', blurb: 'Four of the most popular first-move systems for White.' },
  { id: 'white-vs', title: 'White: beat Black’s replies', blurb: 'Simple, reliable answers to the defenses you will meet most.' },
  { id: 'black-e4', title: 'Black vs 1.e4', blurb: 'The most popular answers when White opens with the king’s pawn.' },
  { id: 'black-d4', title: 'Black vs 1.d4', blurb: 'Solid answers when White opens with the queen’s pawn.' },
  { id: 'traps', title: 'Traps: avoid and punish', blurb: 'Quick wins that happen all the time below 1000 — learn both sides.' },
];

export const OPENINGS = [
  // ───────────────────────── WHITE ─────────────────────────
  {
    id: 'italian', group: 'white', side: 'w', name: 'Italian Game',
    summary: 'The best first opening to learn. Fast development, the bishop aims at f7, and the plan is easy: castle, then build a center with c3 and d4 or d3.',
    ideas: [
      'Develop knights before bishops, and castle early.',
      'The bishop on c4 points at f7 — the weakest square near Black’s king, guarded only by the king.',
      'Plan: c3, d3 (or d4), O-O, Re1, then Nbd2–f1–g3 to join the kingside.',
      'Don’t attack too early with Ng5 unless you know the lines.',
    ],
    lines: [
      { name: 'Main line: Giuoco Piano', moves: 'e4 {Take the center and open lines for your queen and bishop.} e5 {Black copies you and claims the center too.} Nf3 {Develop toward the center AND attack the e5 pawn.} Nc6 {Black defends e5 by developing a knight.} Bc4 {The Italian! The bishop aims at f7, Black’s weakest square.} Bc5 {Black mirrors: their bishop eyes your f2.} c3 {Prepares d4 to build a big pawn center, and gives the bishop a retreat on c2/b3 later.} Nf6 {Develops and attacks your e4 pawn.} d3 {Calm and solid: protects e4. This is how most players handle it today.} d6 {Black supports e5 and opens a diagonal for the light bishop.} O-O {King to safety before anything else.} O-O {Black castles too.} Re1 {Rook to the center file, supporting e4.} a6 {Makes room for the bishop to drop back to a7.} Bb3 {Tuck your bishop away from ...d5 or ...b5 attacks. It still aims at f7.} Ba7 {Same idea for Black.} h3 {Stops ...Bg4 pinning your knight. A useful little move.}' },
      { name: 'If Black plays 3...Nf6 (Two Knights)', moves: 'e4 e5 Nf3 Nc6 Bc4 Nf6 {The Two Knights. Black attacks e4 right away.} d3 {Simplest: defend e4 and keep developing. (4.Ng5 is sharp — see the Fried Liver trap lesson.)} Be7 {Black develops quietly.} O-O O-O Re1 {Rook supports e4.} d6 c3 {Again the c3–d3 setup. You have a comfortable game.} Na5 {Black chases your strong bishop.} Bb5 {Keep the bishop: it pins nothing, but it stays active and can drop to a4.} a6 Ba4 b5 Bc2 {The bishop retreats but stays pointed at the kingside.}' },
    ],
  },
  {
    id: 'ruy', group: 'white', side: 'w', name: 'Ruy Lopez (Spanish)',
    summary: 'The classic. Instead of aiming at f7, the bishop pressures the knight that defends e5. Slow pressure, great for learning plans.',
    ideas: [
      'Bb5 attacks the defender of e5. It does NOT win e5 yet — your own e4 is loose until you castle.',
      'Castle quickly, then c3 and d4 to take the center.',
      'If Black plays ...a6, drop the bishop to a4 and later b3 — keep it aimed at f7.',
    ],
    lines: [
      { name: 'Main line (Closed Spanish)', moves: 'e4 e5 Nf3 Nc6 Bb5 {Attack the knight that guards e5.} a6 {"Ask the bishop": where are you going?} Ba4 {Keep the pin-like pressure. (5.Bxc6 is the Exchange variation.)} Nf6 {Develop and hit e4.} O-O {Castle! e4 is “hanging” but taking it lets you play Re1 with tempo.} Be7 {Black plays solidly.} Re1 {Now e4 is defended.} b5 {Black chases the bishop.} Bb3 {The bishop lands on its best diagonal, pointing at f7.} d6 c3 {Prepare d4.} O-O h3 {Stop ...Bg4 before playing d4.}' },
      { name: 'Exchange line: why 5.Nxe5? fails', moves: 'e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 {The Exchange variation: give up the bishop to double Black’s pawns.} dxc6 {Recapture toward the center, opening Black’s bishop.} O-O {Correct! Grabbing with 5.Nxe5 runs into ...Qd4, forking your knight and e4.} f6 {Black protects e5.} d4 {Strike in the center.} exd4 Nxd4 {You have the healthier pawns; Black has the two bishops.}' },
    ],
  },
  {
    id: 'qgambit', group: 'white', side: 'w', name: 'Queen’s Gambit',
    summary: 'With 2.c4 you offer a pawn to pull Black’s d-pawn away from the center. It isn’t a real sacrifice — you almost always win it back.',
    ideas: [
      'If Black takes on c4, don’t panic: play e3 and Bxc4 and you get the center.',
      'Develop Nc3, Bg5 (pinning the f6 knight), e3, Nf3, Bd3.',
      'A common plan is the "minority attack": push your b-pawn up the board later.',
    ],
    lines: [
      { name: 'Declined: 2...e6', moves: 'd4 {Take the center with the queen’s pawn.} d5 c4 {The Gambit: you offer the c-pawn to deflect d5.} e6 {Declined. Black keeps a solid center.} Nc3 {Add pressure to d5.} Nf6 Bg5 {Pin the knight to the queen — the knight can’t move without losing the queen.} Be7 {Black breaks the pin by placing a piece in between.} e3 {Open the light bishop.} O-O Nf3 Nbd7 Rc1 {Rook to the c-file, where the action will be.} c6 Bd3 {Develop. Your pieces all point at the center and kingside.} dxc4 Bxc4 {You got your bishop out and kept a strong center.}' },
      { name: 'Accepted: 2...dxc4 (and the trap if Black holds on)', moves: 'd4 d5 c4 dxc4 {Black grabs the pawn.} e3 {Calm: you threaten Bxc4 to win it straight back.} b5 {Black tries to hold on to the pawn. Bad idea!} a4 {Attack the defender.} c6 axb5 cxb5 Qf3 {Boom: the queen hits the rook on a8 along the long diagonal, and the knight on b8 can’t help in time. White wins material.}' },
    ],
  },
  {
    id: 'london', group: 'white', side: 'w', name: 'London System',
    summary: 'A "system": you play nearly the same setup against anything. Very popular at club level because there’s little theory and a solid position.',
    ideas: [
      'Setup: d4, Bf4, e3, Nf3, c3, Bd3, Nbd2, O-O (in some order).',
      'Get the dark bishop to f4 BEFORE you play e3, or it gets locked in.',
      'Later: Ne5 and a kingside attack with Qf3 or h4.',
      'Watch b2! A queen on b6 often attacks it.',
    ],
    lines: [
      { name: 'Standard setup', moves: 'd4 d5 Bf4 {The key London move — the bishop gets out before e3.} Nf6 e3 c5 {Black’s most active setup.} c3 {Solid support for d4.} Nc6 Nd2 {This knight goes to d2 so the c3 pawn stays and your queen can come out.} e6 Ngf3 Bd6 Bg3 {Keep your good bishop; don’t let Black trade it off.} O-O Bd3 {Every White piece is aimed at the kingside. Castle next.}' },
      { name: 'Against the ...Qb6 attack on b2', moves: 'd4 d5 Bf4 Nf6 e3 c5 c3 Qb6 {Black attacks b2.} Qb3 {Simplest: offer a queen trade. If Black takes, you get an open a-file for your rook.} c4 {Black gains space and attacks your queen.} Qc2 {The queen is safe on c2 and eyes the kingside.}' },
    ],
  },

  // ───────────────────── WHITE vs DEFENSES ─────────────────────
  {
    id: 'vs-sicilian', group: 'white-vs', side: 'w', name: 'vs Sicilian: the Alapin (2.c3)',
    summary: 'The Sicilian (1...c5) is the most popular reply to 1.e4. The Alapin avoids tons of theory: you play c3 and d4 to grab the center.',
    ideas: [
      '2.c3 prepares d4 so that if Black takes, you recapture with a pawn and keep two center pawns.',
      'If Black hits e4 with ...Nf6, push e5 and chase the knight.',
      'If Black plays ...d5, capture and develop quickly — the black queen in the center is a target.',
    ],
    lines: [
      { name: 'Black plays 2...d5', moves: 'e4 c5 c3 {Prepare d4.} d5 {Black strikes back at once.} exd5 Qxd5 {The queen comes out early…} d4 {…and you build the center.} Nf6 Nf3 e6 Be2 {Quiet development. Next O-O and c4 or Na3 can gain time on the queen.} Nc6 O-O' },
      { name: 'Black plays 2...Nf6', moves: 'e4 c5 c3 Nf6 {Attacking e4.} e5 {Push and chase the knight.} Nd5 d4 cxd4 Nf3 {Develop first; you can take back on d4 next.} Nc6 cxd4 {Now you have a big pawn center on d4 and e5.} d6 Bc4 {Hit the knight on d5 again.} Nb6 Bb5 {Pin-like pressure on the c6 knight.}' },
    ],
  },
  {
    id: 'vs-french-caro', group: 'white-vs', side: 'w', name: 'vs French & Caro-Kann: the Advance',
    summary: 'Against 1...e6 or 1...c6 followed by ...d5, simply push e5. You gain space and cramp Black’s pieces.',
    ideas: [
      'After e5, Black can’t put a knight on f6.',
      'Support the e5/d4 chain with c3 and Nf3.',
      'Black will attack d4 with ...c5, ...Nc6 and ...Qb6 — keep it protected.',
    ],
    lines: [
      { name: 'vs French: 1...e6', moves: 'e4 e6 d4 d5 e5 {The Advance: grab space.} c5 {Black attacks the base of your pawn chain.} c3 {Support d4 with a pawn.} Nc6 Nf3 Qb6 {Three attackers on d4!} Be2 {Develop; you defend d4 with pawns and pieces.} cxd4 cxd4 Nh6 Nc3 {Add a defender of e4/d5 squares and develop.} Nf5 Na4 {Kick the queen.} Qa5+ Bd2 {Block with development.}' },
      { name: 'vs Caro-Kann: 1...c6', moves: 'e4 c6 d4 d5 e5 {The Advance again.} Bf5 {Black’s bishop gets out before ...e6.} Nf3 e6 Be2 c5 Be3 {Protect d4.} Nd7 O-O {Castle, then c3 or c4 depending on Black’s setup.}' },
    ],
  },
  {
    id: 'vs-scandi', group: 'white-vs', side: 'w', name: 'vs Scandinavian (1...d5)',
    summary: 'Very common at lower ratings. Black brings the queen out early — punish it by developing with tempo (attacking the queen).',
    ideas: [
      'Nc3 attacks the queen right away.',
      'Develop with threats: Nf3, Bc4, Bd2 all gain time.',
      'Don’t chase the queen with pawns too far — develop.',
    ],
    lines: [
      { name: 'Main line', moves: 'e4 d5 {The Scandinavian.} exd5 Qxd5 Nc3 {Develop and attack the queen at once.} Qa5 {The queen runs to the side.} d4 {Take the center.} Nf6 Nf3 c6 Bc4 Bf5 Bd2 {Quietly threatens Nd5 or Nb5 discovering on the queen. Black must be careful.} e6 Qe2 {Prepare long castling and d5 or Ne5 ideas.}' },
    ],
  },
  {
    id: 'vs-stafford', group: 'white-vs', side: 'w', name: 'vs the Stafford Gambit',
    summary: 'A trappy gambit that is everywhere online: 1.e4 e5 2.Nf3 Nf6 3.Nxe5 Nc6. Know the safe answer and you are simply a pawn up.',
    ideas: [
      'Take the knight on c6 and play d3 — don’t grab more with e5.',
      'Develop Be2 and castle; avoid Bg5 traps against your queen.',
      'Watch f2 and the h-pawn push ...h5–h4.',
    ],
    lines: [
      { name: 'The safe way', moves: 'e4 e5 Nf3 Nf6 {The Petrov… but Black has a trick in mind.} Nxe5 {Take the pawn.} Nc6 {The Stafford Gambit.} Nxc6 dxc6 d3 {Key move: protect e4. (5.e5? and 5.Nc3? lead into traps.)} Bc5 Be2 {Block the dangerous diagonal toward your queen.} h5 c3 {Prepares d4 to kick the bishop off its dangerous diagonal.} Ng4 d4 {Kick the bishop now. Don’t grab with Bxg4 — that opens the h-file for Black’s rook.} Bd6 e5 {Gain space and shut the bishop out.} Be7 Nd2 Be6 h3 {Kick the knight. You are a pawn up with a safe position.}' },
    ],
  },

  // ───────────────────── BLACK vs 1.e4 ─────────────────────
  {
    id: 'black-e5', group: 'black-e4', side: 'b', name: '1...e5 (the classical answer)',
    summary: 'The best way to learn chess as Black. Mirror White in the center, develop knights, and castle. Learn how to handle the Italian and Ruy Lopez.',
    ideas: [
      'Answer 2.Nf3 with 2...Nc6 to defend e5.',
      'Against the Italian (3.Bc4), 3...Bc5 is the safest — it avoids the Fried Liver.',
      'Against the Ruy Lopez (3.Bb5), 3...a6 then ...Nf6, ...Be7, ...b5 and castle.',
    ],
    lines: [
      { name: 'vs Italian: 3...Bc5', moves: 'e4 e5 {Claim the center.} Nf3 Nc6 {Defend e5 while developing.} Bc4 Bc5 {Mirror White: your bishop aims at f2.} c3 Nf6 {Develop and hit e4.} d3 d6 {Solid: support e5.} O-O O-O Re1 a6 {Make room for the bishop to retreat.} Bb3 Ba7 {Your bishop is safe from d4 and b4 attacks.} h3 h6 {Same idea as White: no annoying pins on g4/g5.}' },
      { name: 'vs Ruy Lopez: 3...a6', moves: 'e4 e5 Nf3 Nc6 Bb5 a6 {Ask the bishop where it is going.} Ba4 Nf6 O-O Be7 {Solid development.} Re1 b5 {Push the bishop away.} Bb3 d6 c3 O-O {Castle. You have a healthy position.} h3 Na5 {Hit the strong bishop.} Bc2 c5 {Gain space on the queenside.}' },
    ],
  },
  {
    id: 'black-sicilian', group: 'black-e4', side: 'b', name: 'Sicilian Defense (1...c5)',
    summary: 'The most popular reply to 1.e4 at every level. You fight for d4 from the side and get an unbalanced, fighting game.',
    ideas: [
      'After 2.Nf3 and 3.d4, trade c-pawn for d-pawn: now you have two center pawns vs one.',
      'Your queenside pressure on the half-open c-file is your plan.',
      'Against 2.c3 (the Alapin), hit back with ...d5 or ...Nf6.',
    ],
    lines: [
      { name: 'Open Sicilian: the Najdorf setup', moves: 'e4 c5 {The Sicilian.} Nf3 d6 {Prepares ...Nf6 without allowing e5 tricks.} d4 cxd4 {Trade a wing pawn for a center pawn.} Nxd4 Nf6 {Develop and attack e4.} Nc3 a6 {The famous Najdorf move: controls b5 and prepares ...e5 or ...b5.} Be2 e5 {Kick the knight and grab central space.} Nb3 Be7 O-O O-O {Castle. Next ...Be6 and ...Nbd7.}' },
      { name: 'vs the Alapin (2.c3)', moves: 'e4 c5 c3 d5 {Hit the center right away.} exd5 Qxd5 d4 Nf6 Nf3 Bg4 {Develop with pressure on d4.} Be2 e6 O-O Nc6 {Pile up on d4. A comfortable game for Black.}' },
    ],
  },
  {
    id: 'black-caro', group: 'black-e4', side: 'b', name: 'Caro-Kann (1...c6)',
    summary: 'Rock solid and easy to learn. You prepare ...d5 with a pawn, so your center never collapses, and your light bishop gets out before ...e6.',
    ideas: [
      '1...c6 prepares 2...d5 with support.',
      'Get the light-squared bishop out (…Bf5 or …Bg4) BEFORE playing …e6.',
      'Your plan: ...e6, ...Nd7, ...Ngf6, castle, then ...c5 to hit the center.',
    ],
    lines: [
      { name: 'Classical: 3.Nc3 dxe4', moves: 'e4 c6 {Prepare ...d5.} d4 d5 Nc3 dxe4 Nxe4 Bf5 {Develop the bishop with tempo on the knight.} Ng3 Bg6 h4 h6 {Make an escape square for the bishop.} Nf3 Nd7 {Stop Ne5 ideas.} h5 Bh7 Bd3 Bxd3 Qxd3 e6 {Solid. You will play ...Ngf6, ...Be7 and castle.}' },
      { name: 'vs the Advance (3.e5)', moves: 'e4 c6 d4 d5 e5 Bf5 {Bishop out first!} Nf3 e6 Be2 c5 {Strike the base of White’s chain.} Be3 Nd7 {Aim at e5 and prepare ...Ne7.} O-O Ne7 {Your knight heads to c6 or f5.}' },
      { name: 'vs the Exchange (3.exd5)', moves: 'e4 c6 d4 d5 exd5 cxd5 {Recapture with the c-pawn. The position is symmetrical.} Bd3 Nc6 c3 Nf6 Bf4 Bg4 {Develop actively.} Qb3 Qd7 {Defend b7 and connect your pieces.}' },
    ],
  },
  {
    id: 'black-french', group: 'black-e4', side: 'b', name: 'French Defense (1...e6)',
    summary: 'You build a strong pawn chain (e6–d5) and counterattack White’s center with ...c5. The light bishop is your problem piece — plan for it.',
    ideas: [
      '1...e6 then 2...d5 challenges e4.',
      'Strike White’s pawn chain at its base with ...c5 and pile on d4 with ...Nc6 and ...Qb6.',
      'Try to trade or activate your bishop on c8 (sometimes via ...b6 and ...Ba6).',
    ],
    lines: [
      { name: 'vs the Advance (3.e5)', moves: 'e4 e6 d4 d5 e5 c5 {Hit the base of the chain.} c3 Nc6 Nf3 Qb6 {Three pieces attack d4.} Be2 cxd4 cxd4 Nh6 {The knight heads to f5 to add yet more pressure on d4.} Nc3 Nf5 Na4 Qa5+ Bd2 Bb4 {Trade off pieces and keep pressure.}' },
      { name: 'vs 3.Nc3 (Classical)', moves: 'e4 e6 d4 d5 Nc3 Nf6 {Attack e4.} e5 Nfd7 {The knight retreats but will support ...c5.} f4 c5 Nf3 Nc6 Be3 {Both sides pile up around d4.} cxd4 Nxd4 Bc5 {Develop with pressure on d4.}' },
    ],
  },

  // ───────────────────── BLACK vs 1.d4 ─────────────────────
  {
    id: 'black-qgd', group: 'black-d4', side: 'b', name: 'Queen’s Gambit Declined',
    summary: 'The most trusted answer to the Queen’s Gambit for over a century. You keep a pawn on d5, develop, castle, and free your position later with ...c5 or ...e5.',
    ideas: [
      'Decline with 2...e6: keep a strong center.',
      'Break pins with ...Be7.',
      'Free your game later with ...dxc4 and ...c5 (or ...e5).',
    ],
    lines: [
      { name: 'Main line', moves: 'd4 d5 {Claim the center.} c4 e6 {Declined: protect d5 with a pawn.} Nc3 Nf6 Bg5 Be7 {Break the pin.} e3 O-O Nf3 h6 {Ask the bishop.} Bh4 b6 {Prepare ...Bb7 to solve your light bishop.} cxd5 Nxd5 {Trade pieces to free your position.} Bxe7 Qxe7 Nxd5 exd5 {Equal and solid.}' },
    ],
  },
  {
    id: 'black-vs-london', group: 'black-d4', side: 'b', name: 'Beating the London System',
    summary: 'You will face the London a lot. Fight back with ...c5 and the queen to b6, attacking the b2 pawn.',
    ideas: [
      '...d5 and ...c5 hit White’s center.',
      '...Qb6 attacks b2 — the London’s weak spot because the bishop left c1.',
      'Develop ...Nc6, ...Bf5 or ...Bg4, and ...e6.',
    ],
    lines: [
      { name: '...c5 and ...Qb6', moves: 'd4 d5 Bf4 c5 {Hit d4 immediately.} e3 Nc6 c3 Qb6 {Attack b2: the bishop isn’t there to defend it.} Qb3 c4 {Gain space with tempo.} Qc2 Nf6 Nd2 Bg4 {Develop with pressure.} Ngf3 e6 {Solid. You have more queenside space.}' },
    ],
  },

  // ───────────────────── TRAPS ─────────────────────
  {
    id: 'trap-scholar', group: 'traps', side: 'b', name: 'Stop the Scholar’s Mate',
    summary: 'White brings the queen and bishop at f7 and threatens mate in 4 moves. Block it, then kick the queen and develop with tempo.',
    ideas: [
      'The threat is Qxf7 checkmate. f7 is only defended by your king.',
      'Block with ...g6 (vs Qh5) or ...Nf6 (vs Qf3). Never play ...Nf6 while the queen is on h5 if f7 is undefended!',
      'Then develop with tempo: every move that attacks the queen gains time.',
    ],
    lines: [
      { name: 'vs 2.Qh5', moves: 'e4 e5 Qh5 {The queen comes out early, attacking e5 and eyeing f7.} Nc6 {Defend e5.} Bc4 {Now Qxf7 is checkmate!} g6 {Block the queen. (3...Nf6?? 4.Qxf7#)} Qf3 {Renewed threat on f7.} Nf6 {Block the f-file. Now f7 is safe.} Ne2 Bg7 {Develop. You are ahead in development; White’s queen will be kicked again.} Nbc3 d6 d3 Bg4 {Hit the queen with tempo.} Qg3 Nd4 {Pressure on c2 and e2.}' },
    ],
  },
  {
    id: 'trap-friedliver', group: 'traps', side: 'b', name: 'The Fried Liver (Black side)',
    summary: 'After 3...Nf6 in the Italian, White can play 4.Ng5 attacking f7. The natural recapture 5...Nxd5? walks into the Fried Liver attack. Play 5...Na5! instead.',
    ideas: [
      '4.Ng5 attacks f7 twice (knight + bishop).',
      'Block with 4...d5 — and after 5.exd5, DON’T take back with the knight.',
      '5...Na5! attacks the bishop; you’re a pawn down but with fast development.',
      'Or avoid all this by playing 3...Bc5 instead of 3...Nf6.',
    ],
    lines: [
      { name: 'The right defense: 5...Na5!', moves: 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 {Attacking f7.} d5 {Block the bishop’s diagonal.} exd5 Na5 {The key move! (5...Nxd5? 6.Nxf7! Kxf7 7.Qf3+ is the Fried Liver.)} Bb5+ c6 {Block with tempo on the bishop.} dxc6 bxc6 Be2 h6 {Kick the knight.} Nf3 e4 {Gain more time.} Ne5 Bd6 {You are a pawn down, but your pieces are much more active.}' },
    ],
  },
  {
    id: 'trap-elephant', group: 'traps', side: 'b', name: 'The Elephant Trap (QGD)',
    summary: 'A famous trap in the Queen’s Gambit Declined. White thinks the d5 knight is pinned — it isn’t, and White loses a piece.',
    ideas: [
      'The knight on f6 looks pinned to the queen by Bg5. After ...Nbd7 it can move, because ...Bb4+ wins back the queen.',
      'When White grabs on d5, you strike with ...Nxd5!',
    ],
    lines: [
      { name: 'Springing the trap', moves: 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 {Looks like it leaves d5 weak…} cxd5 exd5 Nxd5 {White grabs the pawn, thinking the f6 knight is pinned.} Nxd5 {Surprise! It is not really pinned.} Bxd8 Bb4+ {Check! White must block, and you win the queen back.} Qd2 Bxd2+ Kxd2 Kxd8 {You end up a whole piece ahead.}' },
    ],
  },
  {
    id: 'trap-legal', group: 'traps', side: 'w', name: 'Légal’s Mate',
    summary: 'A 250-year-old trap that still works. A pinned knight isn’t truly pinned if moving it creates a bigger threat.',
    ideas: [
      'Black pins your knight to your queen with ...Bg4.',
      'If Black is careless, Nxe5! offers the queen — and if Black takes it, you mate.',
      'Lesson for Black: don’t grab a queen without checking for checks and mates first.',
    ],
    lines: [
      { name: 'The trap', moves: 'e4 e5 Nf3 d6 Bc4 Bg4 {Pinning your knight to the queen.} Nc3 g6 {A careless move.} Nxe5 {Ignore the pin!} Bxd1 {Black greedily takes the queen…} Bxf7+ {Check!} Ke7 Nd5# {Checkmate with three minor pieces.}' },
    ],
  },
];

// Small table of names for recognizing openings during games (longest match wins).
export const OPENING_NAMES = [
  ['e4', 'King’s Pawn Opening'], ['d4', 'Queen’s Pawn Opening'], ['c4', 'English Opening'], ['Nf3', 'Réti Opening'],
  ['e4 e5', 'Open Game'], ['e4 e5 Nf3 Nc6', 'King’s Knight Opening'], ['e4 e5 Nf3 Nc6 Bc4', 'Italian Game'],
  ['e4 e5 Nf3 Nc6 Bc4 Bc5', 'Italian Game: Giuoco Piano'], ['e4 e5 Nf3 Nc6 Bc4 Nf6', 'Italian Game: Two Knights'],
  ['e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5', 'Two Knights: Knight Attack (Fried Liver territory)'],
  ['e4 e5 Nf3 Nc6 Bb5', 'Ruy Lopez'], ['e4 e5 Nf3 Nc6 Bb5 a6', 'Ruy Lopez: Morphy Defense'], ['e4 e5 Nf3 Nc6 Bb5 Nf6', 'Ruy Lopez: Berlin Defense'],
  ['e4 e5 Nf3 Nc6 d4', 'Scotch Game'], ['e4 e5 Nf3 Nf6', 'Petrov Defense'], ['e4 e5 Nf3 Nf6 Nxe5 Nc6', 'Stafford Gambit'],
  ['e4 e5 Nf3 d6', 'Philidor Defense'], ['e4 e5 Qh5', 'Wayward Queen Attack'], ['e4 e5 Bc4', 'Bishop’s Opening'],
  ['e4 e5 f4', 'King’s Gambit'], ['e4 e5 Nc3', 'Vienna Game'],
  ['e4 c5', 'Sicilian Defense'], ['e4 c5 c3', 'Sicilian: Alapin'], ['e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6', 'Sicilian: Najdorf'],
  ['e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6', 'Sicilian: Dragon'], ['e4 c5 Nc3', 'Sicilian: Closed'],
  ['e4 e6', 'French Defense'], ['e4 e6 d4 d5 e5', 'French: Advance'], ['e4 e6 d4 d5 exd5', 'French: Exchange'], ['e4 e6 d4 d5 Nc3', 'French: Classical'],
  ['e4 c6', 'Caro-Kann Defense'], ['e4 c6 d4 d5 e5', 'Caro-Kann: Advance'], ['e4 c6 d4 d5 exd5', 'Caro-Kann: Exchange'],
  ['e4 d5', 'Scandinavian Defense'], ['e4 Nf6', 'Alekhine Defense'], ['e4 d6', 'Pirc Defense'], ['e4 g6', 'Modern Defense'],
  ['d4 d5', 'Closed Game'], ['d4 d5 c4', 'Queen’s Gambit'], ['d4 d5 c4 e6', 'Queen’s Gambit Declined'], ['d4 d5 c4 dxc4', 'Queen’s Gambit Accepted'],
  ['d4 d5 c4 c6', 'Slav Defense'], ['d4 d5 Bf4', 'London System'], ['d4 Nf6 Bf4', 'London System'], ['d4 d5 Nf3 Nf6 Bf4', 'London System'],
  ['d4 Nf6', 'Indian Defense'], ['d4 Nf6 c4 g6', 'King’s Indian Defense'], ['d4 Nf6 c4 e6 Nc3 Bb4', 'Nimzo-Indian Defense'],
  ['d4 f5', 'Dutch Defense'], ['d4 e5', 'Englund Gambit'],
];

// Parse "e4 {comment} e5 ..." into [{san, comment}]
export function parseLine(text) {
  const out = []; const re = /\{([^}]*)\}|(\S+)/g; let m;
  while ((m = re.exec(text))) {
    if (m[1] !== undefined) { if (out.length) out[out.length - 1].comment = m[1].trim(); }
    else out.push({ san: m[2], comment: '' });
  }
  return out;
}

// Opening coach: shown during games when an opening is recognized.
// by = the side that chooses this opening. counter = lesson for the OTHER side; own = lesson for the side playing it.
export const OPENING_COACH = [
  { key: 'Fried Liver', match: ['Knight Attack'], by: 'w', title: 'the Knight Attack (Fried Liver)', counter: 'trap-friedliver', own: null,
    about: 'White’s knight jumps to g5 to hit f7 twice. It looks scary, but there’s a clear answer.',
    setup: 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5', note: 'Knight g5 + bishop c4 both attack f7.' },
  { key: 'Stafford', match: ['Stafford'], by: 'b', title: 'the Stafford Gambit', counter: 'vs-stafford', own: null,
    about: 'Black gives up a pawn for fast piece play and lots of traps. Play safe and you’re simply a pawn up.',
    setup: 'e4 e5 Nf3 Nf6 Nxe5 Nc6', note: 'Black’s pieces come out fast, aiming at your king.' },
  { key: 'Wayward Queen', match: ['Wayward Queen'], by: 'w', title: 'the early queen attack (Scholar’s Mate idea)', counter: 'trap-scholar', own: null,
    about: 'White brings the queen out early to aim at f7. Block it, then chase the queen while you develop.',
    setup: 'e4 e5 Qh5 Nc6 Bc4', note: 'Queen h5 + bishop c4 threaten Qxf7 checkmate.' },
  { key: 'Sicilian', match: ['Sicilian'], by: 'b', title: 'the Sicilian Defense', counter: 'vs-sicilian', own: 'black-sicilian',
    about: 'Black answers 1.e4 with 1…c5, fighting for the center from the side. It’s the most popular defense, so you’ll see it often.',
    setup: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6', note: 'Pawns on a6, d6, e7; knight on f6 hitting e4; pressure down the c-file.' },
  { key: 'French', match: ['French'], by: 'b', title: 'the French Defense', counter: 'vs-french-caro', counterLine: 0, own: 'black-french',
    about: 'Black plays 1…e6 and 2…d5 to challenge your e4 pawn and build a solid pawn chain.',
    setup: 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6', note: 'Black’s chain e6–d5, attacking your d4 with …c5, …Nc6 and …Qb6.' },
  { key: 'Caro-Kann', match: ['Caro-Kann'], by: 'b', title: 'the Caro-Kann Defense', counter: 'vs-french-caro', counterLine: 1, own: 'black-caro',
    about: 'Black plays 1…c6 to prepare …d5. Very solid, and the light bishop gets out early.',
    setup: 'e4 c6 d4 d5 e5 Bf5 Nf3 e6', note: 'Pawns c6–d5–e6, bishop already out on f5.' },
  { key: 'Scandinavian', match: ['Scandinavian'], by: 'b', title: 'the Scandinavian Defense', counter: 'vs-scandi', own: null,
    about: 'Black attacks e4 at once with 1…d5 and brings the queen out early. Gain time by attacking the queen.',
    setup: 'e4 d5 exd5 Qxd5 Nc3 Qa5', note: 'Black’s queen sits on a5, out early — a target.' },
  { key: 'Ruy Lopez', match: ['Ruy Lopez'], by: 'w', title: 'the Ruy Lopez', counter: 'black-e5', counterLine: 1, own: 'ruy',
    about: 'White’s bishop pressures the knight that defends e5. Slow, strong pressure.',
    setup: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7', note: 'Bishop on the a4–e8 diagonal pressuring the c6 knight.' },
  { key: 'Italian', match: ['Italian', 'Giuoco', 'Two Knights'], by: 'w', title: 'the Italian Game', counter: 'black-e5', counterLine: 0, own: 'italian',
    about: 'White’s bishop on c4 aims at f7, your weakest square. Develop, defend f7, and castle.',
    setup: 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O', note: 'Both bishops aim at the opponent’s f-pawn; a slow, central battle.' },
  { key: 'London', match: ['London'], by: 'w', title: 'the London System', counter: 'black-vs-london', own: 'london',
    about: 'White plays the same solid setup against everything: d4, Bf4, e3, c3, Nf3, Bd3.',
    setup: 'd4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nd2 e6 Ngf3 Bd6', note: 'Pawns d4–e3–c3 with the bishop outside on f4. Its weak spot is b2.' },
  { key: 'Queen’s Gambit', match: ['Queen’s Gambit', 'Slav'], by: 'w', title: 'the Queen’s Gambit', counter: 'black-qgd', own: 'qgambit',
    about: 'White offers the c-pawn to pull your d-pawn out of the center. Keep d5 strong with …e6.',
    setup: 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3', note: 'White pressures d5 with c4 and Nc3, and pins with Bg5.' },
];
export function coachFor(name) {
  if (!name) return null;
  return OPENING_COACH.find(c => c.match.some(m => name.includes(m))) || null;
}
