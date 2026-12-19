// Original character piece sets ("personality" pieces). Each returns an SVG string.
// mood: null (normal), 'worried' (under attack / in check), 'cheer' (just captured)
const X = 'xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"';
const SIL = {
  k: 'M46 8h8v8h8v8h-8v6h-8v-6h-8v-8h8z M30 36c6-6 34-6 40 0l-6 40H36z M26 76h48a4 4 0 0 1 4 4v8H22v-8a4 4 0 0 1 4-4z',
  q: 'M24 22l8 14 8-18 10 16 10-16 8 18 8-14-4 54H28z M26 76h48a4 4 0 0 1 4 4v8H22v-8a4 4 0 0 1 4-4z',
  r: 'M28 16h10v8h6v-8h12v8h6v-8h10v18l-6 4v38H34V38l-6-4z M24 76h52a4 4 0 0 1 4 4v8H20v-8a4 4 0 0 1 4-4z',
  b: 'M50 8a5 5 0 1 1 0 .1z M50 16c14 8 18 22 14 34-2 8-8 14-8 26H44c0-12-6-18-8-26-4-12 0-26 14-34z M26 76h48a4 4 0 0 1 4 4v8H22v-8a4 4 0 0 1 4-4z',
  n: 'M30 76h44c-2-14 2-30-2-44-3-12-14-20-28-20l3 6c-12 4-20 12-23 26l-2 8c2 6 8 8 14 4l8-6c2 6-4 14-14 26z M24 76h56a4 4 0 0 1 4 4v8H20v-8a4 4 0 0 1 4-4z',
  p: 'M50 14a14 14 0 1 1 0 28 14 14 0 1 1 0-28z M38 44h24l8 32H30z M26 76h48a4 4 0 0 1 4 4v8H22v-8a4 4 0 0 1 4-4z',
};
const FACE_AT = { k: [50, 54], q: [50, 54], r: [50, 54], b: [50, 40], n: [44, 36], p: [50, 28] };
const sweat = (x, y) => `<path d="M${x} ${y} q3 6 0 9 q-3 -3 0 -9z" fill="#7cc4ff" stroke="#2a6fa8" stroke-width="1"/>`;
const sparkle = (x, y, c = '#ffd23f') => `<path d="M${x} ${y - 6} l1.6 4.4 4.4 1.6 -4.4 1.6 -1.6 4.4 -1.6 -4.4 -4.4 -1.6 4.4 -1.6z" fill="${c}"/>`;

function face(type, ink, mood) {
  const [x, y] = FACE_AT[type]; const s = type === 'p' ? .9 : 1; let e = '', m = '', x2 = '';
  const eyes = (dx = 6, r = 2.6) => `<circle cx="${x - dx}" cy="${y - 2}" r="${r}" fill="${ink}"/><circle cx="${x + dx}" cy="${y - 2}" r="${r}" fill="${ink}"/>`;
  if (mood === 'worried') { e = eyes(6, 3) + `<path d="M${x - 10} ${y - 9} l6 3 M${x + 10} ${y - 9} l-6 3" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>`; m = `<path d="M${x - 5} ${y + 7} q5 -4 10 0" fill="none" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/>`; x2 = sweat(x + 14, y - 14); }
  else if (mood === 'cheer') { e = `<path d="M${x - 9} ${y - 1} q3 -5 6 0 M${x + 3} ${y - 1} q3 -5 6 0" fill="none" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/>`; m = `<path d="M${x - 7} ${y + 4} q7 9 14 0z" fill="${ink}"/>`; x2 = sparkle(x + 16, y - 12); }
  else {
    if (type === 'k') { e = eyes() + `<path d="M${x - 10} ${y - 8} l7 2 M${x + 10} ${y - 8} l-7 2" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>`; m = `<path d="M${x - 8} ${y + 7} q4 -4 8 0 q4 -4 8 0" fill="${ink}" stroke="${ink}" stroke-width="2"/>`; }
    if (type === 'q') { e = `<path d="M${x - 9} ${y - 2} q3 -4 6 0 M${x + 3} ${y - 2} q3 -4 6 0" fill="none" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/>`; m = `<path d="M${x - 5} ${y + 5} q5 5 10 0" fill="none" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/><circle cx="${x - 11}" cy="${y + 3}" r="2.6" fill="#ff8fb3" opacity=".7"/><circle cx="${x + 11}" cy="${y + 3}" r="2.6" fill="#ff8fb3" opacity=".7"/>`; }
    if (type === 'r') { e = eyes(6, 2.4) + `<path d="M${x - 11} ${y - 7} h8 M${x + 3} ${y - 7} h8" stroke="${ink}" stroke-width="2.8" stroke-linecap="round"/>`; m = `<path d="M${x - 6} ${y + 7} h12" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>`; }
    if (type === 'b') { e = `<circle cx="${x - 6}" cy="${y - 2}" r="5" fill="none" stroke="${ink}" stroke-width="1.8"/><circle cx="${x + 6}" cy="${y - 2}" r="5" fill="none" stroke="${ink}" stroke-width="1.8"/><path d="M${x - 1} ${y - 2} h2" stroke="${ink}" stroke-width="1.8"/><circle cx="${x - 6}" cy="${y - 2}" r="1.8" fill="${ink}"/><circle cx="${x + 6}" cy="${y - 2}" r="1.8" fill="${ink}"/>`; m = `<path d="M${x - 4} ${y + 7} q4 3 8 0" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>`; }
    if (type === 'n') { e = `<circle cx="${x}" cy="${y - 2}" r="3" fill="${ink}"/><path d="M${x - 6} ${y - 8} l10 2" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>`; m = `<path d="M${x - 14} ${y + 10} q6 4 12 0" fill="none" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/>`; }
    if (type === 'p') { e = `<circle cx="${x - 5}" cy="${y - 1}" r="3.4" fill="${ink}"/><circle cx="${x + 5}" cy="${y - 1}" r="3.4" fill="${ink}"/><circle cx="${x - 4}" cy="${y - 2.4}" r="1.1" fill="#fff"/><circle cx="${x + 6}" cy="${y - 2.4}" r="1.1" fill="#fff"/>`; m = `<path d="M${x - 4} ${y + 5} q4 5 8 0" fill="${ink}"/>`; }
  }
  return `<g transform="translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})">${e}${m}${x2}</g>`;
}

function buddy(type, white, mood, c) {
  const fill = white ? c.w : c.b; const line = white ? '#3b2f2a' : '#0e0d12'; const ink = white ? '#2b2220' : '#f6f0ff';
  return `<svg ${X}><path d="${SIL[type]}" fill="${fill}" stroke="${line}" stroke-width="3" stroke-linejoin="round"/>${face(type, ink, mood)}</svg>`;
}

function critter(type, white, mood, c) {
  const f = white ? c.w : c.b, l = white ? '#4a3a30' : '#120e16', ink = white ? '#2a201c' : '#fff3e6', acc = '#e9a23b';
  const head = () => `<circle cx="50" cy="56" r="26" fill="${f}" stroke="${l}" stroke-width="3"/>`;
  const eyesN = mood === 'cheer' ? `<path d="M37 55 q4 -5 8 0 M55 55 q4 -5 8 0" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>` : `<circle cx="41" cy="54" r="${mood === 'worried' ? 3.8 : 3.2}" fill="${ink}"/><circle cx="59" cy="54" r="${mood === 'worried' ? 3.8 : 3.2}" fill="${ink}"/>`;
  const base = `<path d="M26 84h48a4 4 0 0 1 4 4v6H22v-6a4 4 0 0 1 4-4z" fill="${f}" stroke="${l}" stroke-width="3"/>`;
  let a = '';
  if (type === 'k') a = `<circle cx="50" cy="56" r="34" fill="${acc}" stroke="${l}" stroke-width="2.5"/>${head()}${eyesN}<path d="M44 64 q6 5 12 0" fill="none" stroke="${ink}" stroke-width="2.4"/><path d="M47 60h6l-3 3z" fill="${ink}"/><path d="M36 22l7 10 7-12 7 12 7-10-2 14H38z" fill="${acc}" stroke="${l}" stroke-width="2.5"/>`;
  if (type === 'q') a = `<path d="M28 40 L32 18 L46 32z M72 40 L68 18 L54 32z" fill="${f}" stroke="${l}" stroke-width="3"/>${head()}${mood ? eyesN : `<path d="M37 54 q4 -4 8 0 M55 54 q4 -4 8 0" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>`}<path d="M47 61h6l-3 3z" fill="#ff8fb3"/><path d="M30 64h10 M30 68h10 M60 64h10 M60 68h10" stroke="${ink}" stroke-width="1.4"/><path d="M40 30l4-8 6 6 6-6 4 8z" fill="${acc}" stroke="${l}" stroke-width="2"/>`;
  if (type === 'r') a = `<circle cx="30" cy="34" r="9" fill="${f}" stroke="${l}" stroke-width="3"/><circle cx="70" cy="34" r="9" fill="${f}" stroke="${l}" stroke-width="3"/>${head()}${eyesN}<ellipse cx="50" cy="66" rx="10" ry="7" fill="${white ? '#e8d6bf' : '#574a5e'}"/><circle cx="50" cy="63" r="3" fill="${ink}"/><path d="M36 20h6v6h5v-6h6v6h5v-6h6v10H36z" fill="${acc}" stroke="${l}" stroke-width="2"/>`;
  if (type === 'b') a = `${head()}<circle cx="40" cy="54" r="8" fill="#fff" stroke="${l}" stroke-width="2"/><circle cx="60" cy="54" r="8" fill="#fff" stroke="${l}" stroke-width="2"/><circle cx="40" cy="54" r="${mood === 'worried' ? 2.2 : 3.4}" fill="#222"/><circle cx="60" cy="54" r="${mood === 'worried' ? 2.2 : 3.4}" fill="#222"/><path d="M46 62l4 6 4-6z" fill="${acc}"/><path d="M38 32 q12 -18 24 0z" fill="${acc}" stroke="${l}" stroke-width="2"/><path d="M50 18v-4" stroke="${l}" stroke-width="3"/>`;
  if (type === 'n') a = `<path d="M30 86c0-14 2-26 6-36-4-10 0-22 12-28l4 6c12 2 20 10 20 22 0 6-4 10-10 10h-6c4 10 4 18 2 26z" fill="${f}" stroke="${l}" stroke-width="3" stroke-linejoin="round"/><circle cx="52" cy="40" r="${mood === 'worried' ? 3.8 : 3}" fill="${ink}"/><path d="M36 30 l-6 -8 M44 26 l-4 -10" stroke="${l}" stroke-width="3"/><path d="M60 54 q4 3 8 0" fill="none" stroke="${ink}" stroke-width="2"/>`;
  if (type === 'p') a = `${head()}${eyesN}<path d="M45 62l5 6 5-6z" fill="${acc}" stroke="${l}" stroke-width="1.5"/><path d="M46 30 q4 -8 8 0" fill="${f}" stroke="${l}" stroke-width="2.5"/>`;
  const extra = mood === 'worried' ? sweat(74, 30) : mood === 'cheer' ? sparkle(78, 26) + sparkle(22, 30, '#ff8fb3') : '';
  return `<svg ${X}>${a}${base}${extra}</svg>`;
}

function bot(type, white, mood, c) {
  const f = white ? c.w : c.b, l = white ? '#4b5563' : '#0f1319'; const led = mood === 'worried' ? '#ffb020' : mood === 'cheer' ? '#3ee07a' : (white ? '#22c3e6' : '#ff5a7a');
  const top = { k: `<path d="M46 6h8v6h6v8h-6v6h-8v-6h-6v-8h6z" fill="${led}"/>`, q: `<circle cx="50" cy="14" r="7" fill="${led}"/><path d="M36 28l6-8 8 6 8-6 6 8z" fill="${f}" stroke="${l}" stroke-width="2.5"/>`, r: `<path d="M30 14h8v6h6v-6h12v6h6v-6h8v14H30z" fill="${f}" stroke="${l}" stroke-width="2.5"/>`, b: `<path d="M50 6 l10 22H40z" fill="${f}" stroke="${l}" stroke-width="2.5"/><circle cx="50" cy="18" r="2.5" fill="${led}"/>`, n: `<path d="M34 28 l4 -16 8 12 M66 28 l-4 -16 -8 12" fill="${f}" stroke="${l}" stroke-width="2.5"/>`, p: `<path d="M50 28v-12" stroke="${l}" stroke-width="3"/><circle cx="50" cy="13" r="4" fill="${led}"/>` }[type];
  const eyes = mood === 'cheer' ? '<path d="M36 49 q5 -7 10 0 M54 49 q5 -7 10 0" fill="none" stroke="' + led + '" stroke-width="3.4" stroke-linecap="round"/>' : { k: '<rect x="36" y="44" width="10" height="5" rx="2"/><rect x="54" y="44" width="10" height="5" rx="2"/>', q: '<circle cx="41" cy="47" r="4.5"/><circle cx="59" cy="47" r="4.5"/>', r: '<rect x="35" y="43" width="30" height="7" rx="3"/>', b: '<circle cx="41" cy="47" r="4"/><circle cx="59" cy="47" r="4"/>', n: '<circle cx="44" cy="47" r="5"/>', p: '<circle cx="41" cy="47" r="5"/><circle cx="59" cy="47" r="5"/>' }[type];
  const mouth = mood === 'worried' ? `<path d="M42 59 q8 -5 16 0" fill="none" stroke="${l}" stroke-width="2.5"/>` : `<path d="M42 57h16" stroke="${l}" stroke-width="2.5" stroke-dasharray="3 2"/>`;
  const extra = mood === 'worried' ? sweat(76, 26) : mood === 'cheer' ? sparkle(80, 24) : '';
  return `<svg ${X}>${top}<rect x="28" y="28" width="44" height="36" rx="9" fill="${f}" stroke="${l}" stroke-width="3"/><g fill="${led}">${eyes}</g>${mouth}<rect x="36" y="66" width="28" height="12" rx="3" fill="${f}" stroke="${l}" stroke-width="3"/><path d="M26 80h48a4 4 0 0 1 4 4v8H22v-8a4 4 0 0 1 4-4z" fill="${f}" stroke="${l}" stroke-width="3"/>${extra}</svg>`;
}

export const CHAR_SETS = {
  buddies: { name: 'Buddies', desc: 'Grumpy king, confident queen, tough rook, wise bishop, brave knight, eager pawn.', fn: buddy, colors: { w: '#fbf6ec', b: '#2c2a33' } },
  critters: { name: 'Critters', desc: 'Lion king, cat queen, bear rook, owl bishop, pony knight, chick pawn.', fn: critter, colors: { w: '#f8efe2', b: '#3a3140' } },
  bots: { name: 'Bots', desc: 'Robots with glowing eyes, each wearing its piece shape.', fn: bot, colors: { w: '#e9eef3', b: '#38404d' } },
};
export const WHITE_COLORS = ['#fbf6ec', '#ffffff', '#ffd3e4', '#d6efff', '#fff2b8', '#d8f5e3', '#e9e1ff'];
export const BLACK_COLORS = ['#2c2a33', '#111111', '#6b3fa0', '#1f4e8c', '#8b2b2b', '#2f6b4f', '#c2185b'];

// code like 'wK'; mood optional; colors {w,b} optional overrides
export function charSvg(setId, code, mood = null, colors = null) {
  const s = CHAR_SETS[setId]; if (!s) return null;
  const c = { w: (colors && colors.w) || s.colors.w, b: (colors && colors.b) || s.colors.b };
  return s.fn(code[1].toLowerCase(), code[0] === 'w', mood, c);
}
