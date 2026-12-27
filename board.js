// Touch-friendly chessboard: tap-tap or drag. Renders pieces from the chosen set.
import { Chess } from './chess.js';
import { PIECE_SETS } from './pieces.js';
import { CHAR_SETS, charSvg } from './chars.js';
import { texture } from './textures.js';
import { hangingPieces } from './coach.js';

export const BOARD_THEMES = {
  'charcoal-ink': { name: 'Charcoal Ink', light: '#FAF7F0', dark: '#2B2B2B', print: true, group: 'Royal Gambit' },
  'rose-vellum': { name: 'Rose Vellum', light: '#FAF7F0', dark: '#D95B87', print: true, group: 'Royal Gambit' },
  'royal-cobalt': { name: 'Royal Cobalt', light: '#FAF7F0', dark: '#2C5AA0', print: true, group: 'Royal Gambit' },
  'emerald-felt': { name: 'Emerald Felt', light: '#FAF7F0', dark: '#2E6F56', print: true, group: 'Royal Gambit' },
  'cinnabar-wash': { name: 'Cinnabar Wash', light: '#FAF7F0', dark: '#B84A39', print: true, group: 'Royal Gambit' },
  'imperial-ochre': { name: 'Imperial Ochre', light: '#FAF7F0', dark: '#C4943A', print: true, group: 'Royal Gambit' },
  green: { name: 'Tournament Green', light: '#eeeed2', dark: '#769656', note: 'chess.com style', group: 'Colors' },
  brown: { name: 'Classic Brown', light: '#f0d9b5', dark: '#b58863', note: 'Lichess style', group: 'Colors' },
  blue: { name: 'Blue', light: '#dee3e6', dark: '#8ca2ad', note: 'Lichess style', group: 'Colors' },
  walnut: { name: 'Walnut', light: '#e8c99b', dark: '#9b6a3c', group: 'Colors' },
  icy: { name: 'Icy Sea', light: '#d9e4e8', dark: '#7a9db2', group: 'Colors' },
  marble: { name: 'Gray', light: '#e6e6e1', dark: '#9a9a94', group: 'Colors' },
  purple: { name: 'Purple', light: '#ece4f4', dark: '#8a76b8', group: 'Colors' },
  coral: { name: 'Coral', light: '#f7e5d6', dark: '#d27f6a', group: 'Colors' },
  olive: { name: 'Olive', light: '#e9e5c7', dark: '#8f9a5b', group: 'Colors' },
  night: { name: 'Night', light: '#8d99a6', dark: '#4d5866', group: 'Colors' },
  bauhaus: { name: 'Bauhaus', light: '#f3ead3', dark: '#d1493a', group: 'Colors' },
  contrast: { name: 'High Contrast', light: '#ffffff', dark: '#2e6a9e', note: 'easiest to see', group: 'Colors' },
  'wood-walnut': { name: 'Walnut Wood', light: '#e3c193', dark: '#8e5a33', tex: 'wood', op: .45, group: 'Wood' },
  'wood-maple': { name: 'Maple Wood', light: '#f1dcb4', dark: '#c08a52', tex: 'wood', op: .35, arg: 7, group: 'Wood' },
  'wood-ebony': { name: 'Ebony & Ivory', light: '#efe6d2', dark: '#3a2a22', tex: 'wood', op: .3, arg: 11, group: 'Wood' },
  'wood-cherry': { name: 'Cherry Wood', light: '#e9c3a0', dark: '#8b3a2b', tex: 'wood', op: .4, arg: 2, group: 'Wood' },
  'marble-white': { name: 'White Marble', light: '#f2f0ec', dark: '#9ea3a8', tex: 'marble', op: .5, group: 'Marble & Stone' },
  'marble-green': { name: 'Green Marble', light: '#e6efe9', dark: '#3e6b57', tex: 'marble', op: .5, arg: 3, group: 'Marble & Stone' },
  'stone-slate': { name: 'Slate Stone', light: '#b9bec4', dark: '#5b6168', tex: 'stone', op: .45, group: 'Marble & Stone' },
  'stone-sand': { name: 'Sand Dune', light: '#f4e3c1', dark: '#d1a865', tex: 'stone', op: .25, group: 'Marble & Stone' },
  'pink-bubbly': { name: 'Bubbly Pink', light: '#ffd6e7', dark: '#f27aac', tex: 'bubbly', op: 1, group: 'Pink & Pastel' },
  'pink-bubblegum': { name: 'Bubblegum', light: '#fff0f7', dark: '#ff9cc9', tex: 'dots', op: 1, group: 'Pink & Pastel' },
  'pink-blush': { name: 'Blush Pink', light: '#fbeaef', dark: '#e8a0b4', group: 'Pink & Pastel' },
  'pink-hearts': { name: 'Pink Hearts', light: '#ffe4ef', dark: '#ec6a9c', tex: 'hearts', op: 1, group: 'Pink & Pastel' },
  'pink-candy': { name: 'Candy Stripe', light: '#fff3f6', dark: '#e2557b', tex: 'stripes', op: 1, group: 'Pink & Pastel' },
  'pink-marble': { name: 'Pink Marble', light: '#fbe9ee', dark: '#d98aa3', tex: 'marble', op: .45, arg: 5, group: 'Pink & Pastel' },
  lavender: { name: 'Lavender', light: '#efe7fa', dark: '#a98bd6', group: 'Pink & Pastel' },
  peach: { name: 'Peach', light: '#fff0e3', dark: '#f2a477', group: 'Pink & Pastel' },
  mint: { name: 'Mint Chip', light: '#e8fbf2', dark: '#6fcfa4', tex: 'dots', op: 1, group: 'Pink & Pastel' },
  'fun-bubbly-blue': { name: 'Bubbly Blue', light: '#d6efff', dark: '#5aa9e6', tex: 'bubbly', op: 1, group: 'Fun & Textured' },
  'felt-green': { name: 'Tournament Felt', light: '#e7ecd8', dark: '#4d7f5a', tex: 'felt', op: .5, group: 'Fun & Textured' },
  'felt-red': { name: 'Red Patch Felt', light: '#efe7dd', dark: '#b4211f', tex: 'felt', op: .5, group: 'Fun & Textured' },
  leather: { name: 'Brown Leather', light: '#d9b98f', dark: '#6e4429', tex: 'leather', op: .45, group: 'Fun & Textured' },
  paper: { name: 'Old Paper', light: '#f1e6cc', dark: '#b79b6b', tex: 'paper', op: .4, group: 'Fun & Textured' },
  glass: { name: 'Ice Glass', light: '#e3f3fb', dark: '#86b8d6', tex: 'glass', op: 1, group: 'Fun & Textured' },
  ocean: { name: 'Ocean Waves', light: '#cfeef2', dark: '#2e86a6', tex: 'waves', op: 1, group: 'Fun & Textured' },
  space: { name: 'Night Sky', light: '#4a5573', dark: '#1d2238', tex: 'stars', op: 1, group: 'Fun & Textured' },
  neon: { name: 'Neon Arcade', light: '#1a1630', dark: '#120f22', tex: 'neon', op: 1, arg: '#ff4fd8', group: 'Fun & Textured' },
  grass: { name: 'Lawn Grass', light: '#b8d98a', dark: '#5d9b3f', tex: 'grass', op: .4, group: 'Fun & Textured' },
};
export const BOARD_GROUPS = ['Royal Gambit', 'Colors', 'Wood', 'Marble & Stone', 'Pink & Pastel', 'Fun & Textured'];
export function themeOf(id, custom) { return id === 'custom' && custom ? { name: 'My Board', light: custom.light, dark: custom.dark, tex: custom.tex, op: 1, arg: custom.tex === 'neon' ? '#ff4fd8' : undefined } : (BOARD_THEMES[id] || BOARD_THEMES.green); }
export function texStyle(t, strength = 1) { const x = texture(t.tex || 'none', t.arg); return { bg: x.bg, size: x.size, op: t.tex ? Math.min(1, (t.op ?? 1) * strength) : 0 }; }

const FILES = 'abcdefgh';
let styleEl; let charMode = false; let reactFaces = true;
const CODES = ['wK', 'wQ', 'wR', 'wB', 'wN', 'wP', 'bK', 'bQ', 'bR', 'bB', 'bN', 'bP'];
const url = svg => `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}")`;
// opts: {colors:{w,b}, react:true}
export function applyPieceSet(id, opts = {}) {
  styleEl = styleEl || document.head.appendChild(document.createElement('style'));
  if (CHAR_SETS[id]) {
    charMode = true; reactFaces = opts.react !== false;
    styleEl.textContent = CODES.map(k => `.pc-${k}{background-image:${url(charSvg(id, k, null, opts.colors))}}.pc-${k}.mood-worried{background-image:${url(charSvg(id, k, 'worried', opts.colors))}}.pc-${k}.mood-cheer{background-image:${url(charSvg(id, k, 'cheer', opts.colors))}}`).join('\n');
  } else {
    charMode = false; const set = PIECE_SETS[id] || PIECE_SETS.cburnett;
    styleEl.textContent = Object.entries(set.svg).map(([k, svg]) => `.pc-${k}{background-image:${url(svg)}}`).join('\n');
  }
}
export function pieceImg(setId, code, colors) { const svg = CHAR_SETS[setId] ? charSvg(setId, code, null, colors) : (PIECE_SETS[setId] || PIECE_SETS.cburnett).svg[code]; return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); }
export function applyBoardTheme(id, custom, strength = 1, printOn = true) {
  const t = themeOf(id, custom); document.documentElement.dataset.print = t.print && printOn ? 'on' : 'off'; const r = document.documentElement.style; const x = texStyle(t, strength);
  r.setProperty('--sq-light', t.light); r.setProperty('--sq-dark', t.dark);
  r.setProperty('--tex-bg', x.bg); r.setProperty('--tex-size', x.size); r.setProperty('--tex-op', x.op);
}

export class Board {
  // opts: {orientation:'w'|'b', movable: fn()-> color|null, onMove(from,to) -> Promise|bool, coords:true, animate:true}
  constructor(el, opts = {}) {
    this.el = el; this.opts = Object.assign({ orientation: 'w', coords: true, animate: true }, opts);
    this.chess = new Chess(); this.sel = null; this.marks = {}; this.arrows = []; this.lastMove = null;
    el.classList.add('board-wrap'); if (this.opts.frame !== false) el.classList.add('framed'); el.innerHTML = '';
    this.grid = document.createElement('div'); this.grid.className = 'board';
    this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); this.svg.setAttribute('viewBox', '0 0 8 8'); this.svg.classList.add('arrows');
    this.svg.innerHTML = '<defs><marker id="ah-g" markerWidth="4" markerHeight="4" refX="2.2" refY="2" orient="auto"><path d="M0,0 L4,2 L0,4 z" fill="var(--arrow-good)"/></marker><marker id="ah-r" markerWidth="4" markerHeight="4" refX="2.2" refY="2" orient="auto"><path d="M0,0 L4,2 L0,4 z" fill="var(--arrow-bad)"/></marker><marker id="ah-b" markerWidth="4" markerHeight="4" refX="2.2" refY="2" orient="auto"><path d="M0,0 L4,2 L0,4 z" fill="var(--arrow-info)"/></marker></defs><g class="ar"></g>';
    el.append(this.grid, this.svg);
    this.tex = document.createElement('div'); this.tex.className = 'tex';
    this.squares = {};
    for (let i = 0; i < 64; i++) { const d = document.createElement('div'); d.className = 'sq'; this.grid.append(d); }
    this._layout();
    this.grid.addEventListener('pointerdown', e => this._down(e));
    window.addEventListener('pointermove', this._mv = e => this._move(e));
    window.addEventListener('pointerup', this._up = e => this._release(e));
  }
  destroy() { window.removeEventListener('pointermove', this._mv); window.removeEventListener('pointerup', this._up); }
  _layout() {
    const cells = [...this.grid.children]; this.squares = {};
    for (let i = 0; i < 64; i++) {
      const r = Math.floor(i / 8), f = i % 8;
      const file = this.opts.orientation === 'w' ? f : 7 - f, rank = this.opts.orientation === 'w' ? 7 - r : r;
      const s = FILES[file] + (rank + 1); const d = cells[i];
      d.dataset.sq = s; d.className = 'sq ' + ((file + rank) % 2 ? 'light' : 'dark');
      d.innerHTML = '';
      if (this.opts.coords) {
        if (f === 0) d.insertAdjacentHTML('beforeend', `<span class="co rk">${rank + 1}</span>`);
        if (r === 7) d.insertAdjacentHTML('beforeend', `<span class="co fl">${FILES[file]}</span>`);
      }
      const p = document.createElement('div'); p.className = 'pc'; d.append(p);
      this.squares[s] = d;
    }
    this.grid.append(this.tex);
    this.render();
  }
  setOrientation(o) { this.opts.orientation = o; this._layout(); this.drawArrows(); }
  flip() { this.setOrientation(this.opts.orientation === 'w' ? 'b' : 'w'); }
  setPosition(fen, lastMove = null, animate = false) {
    const prev = this.chess.fen();
    // a capture just happened? (for the cheering face)
    this.cheerSq = null;
    if (lastMove) { try { const o = new Chess(); o.load(prev, { skipValidation: true }); const was = o.get(lastMove.to), mover = o.get(lastMove.from); if (was && mover && was.color !== mover.color) this.cheerSq = lastMove.to; } catch (e) { } }
    this.chess.load(fen, { skipValidation: true }); this.lastMove = lastMove; this.sel = null;
    if (animate && lastMove && this.opts.animate) this._animate(prev, lastMove); else this.render();
  }
  _animate(prevFen, lm) {
    const from = this.squares[lm.from], to = this.squares[lm.to];
    if (!from || !to) return this.render();
    const old = new Chess(); try { old.load(prevFen, { skipValidation: true }); } catch (e) { return this.render(); }
    const pc = old.get(lm.from); if (!pc) return this.render();
    const a = { left: from.offsetLeft, top: from.offsetTop, width: from.offsetWidth, height: from.offsetHeight }, b = { left: to.offsetLeft, top: to.offsetTop };
    const fly = document.createElement('div'); fly.className = `pc fly pc-${pc.color}${pc.type.toUpperCase()}`;
    Object.assign(fly.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
    from.querySelector('.pc').className = 'pc';
    this.grid.append(fly);
    requestAnimationFrame(() => { fly.style.transform = `translate(${b.left - a.left}px, ${b.top - a.top}px)`; });
    setTimeout(() => { fly.remove(); this.render(); }, 340);
  }
  render() {
    const board = this.chess.board();
    const check = this.chess.inCheck() ? this.chess.findPiece({ type: 'k', color: this.chess.turn() })[0] : null;
    let worried = new Set();
    if (charMode && reactFaces) { try { worried = new Set([...hangingPieces(this.chess, 'w'), ...hangingPieces(this.chess, 'b')]); } catch (e) { } if (check) worried.add(check); }
    for (const [s, d] of Object.entries(this.squares)) {
      const f = s.charCodeAt(0) - 97, r = +s[1] - 1; const p = board[7 - r][f];
      const pc = d.querySelector('.pc'); pc.className = 'pc' + (p ? ` pc-${p.color}${p.type.toUpperCase()}` : '') + (p && charMode && reactFaces ? (s === this.cheerSq ? ' mood-cheer' : worried.has(s) ? ' mood-worried' : '') : '');
      d.classList.toggle('last', !!(this.lastMove && (this.lastMove.from === s || this.lastMove.to === s)));
      d.classList.toggle('sel', this.sel === s);
      d.classList.toggle('check', check === s);
      d.classList.remove('dot', 'ring', 'm-hang', 'm-good', 'm-bad', 'm-hint');
      const mk = this.marks[s]; if (mk) for (const c of mk.split(' ')) d.classList.add('m-' + c);
    }
    if (this.sel) for (const m of this.chess.moves({ square: this.sel, verbose: true })) this.squares[m.to].classList.add(m.captured ? 'ring' : 'dot');
  }
  setMarks(m) { this.marks = m || {}; this.render(); }
  setArrows(list) { this.arrows = list || []; this.drawArrows(); }
  drawArrows() {
    const g = this.svg.querySelector('.ar'); g.innerHTML = '';
    const c = s => { const f = s.charCodeAt(0) - 97, r = +s[1] - 1; return this.opts.orientation === 'w' ? [f + .5, 7 - r + .5] : [7 - f + .5, r + .5]; };
    for (const a of this.arrows) {
      const [x1, y1] = c(a.from), [x2, y2] = c(a.to); const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy);
      const ex = x2 - dx / L * .32, ey = y2 - dy / L * .32;
      const col = { good: 'var(--arrow-good)', bad: 'var(--arrow-bad)', info: 'var(--arrow-info)' }[a.color || 'good'];
      const mk = { good: 'ah-g', bad: 'ah-r', info: 'ah-b' }[a.color || 'good'];
      g.insertAdjacentHTML('beforeend', `<line x1="${x1}" y1="${y1}" x2="${ex}" y2="${ey}" stroke="${col}" stroke-width=".17" stroke-linecap="round" marker-end="url(#${mk})" opacity=".85"/>`);
    }
  }
  _sqAt(e) { const el = document.elementFromPoint(e.clientX, e.clientY); const d = el && el.closest && el.closest('.sq'); return d && this.grid.contains(d) ? d.dataset.sq : null; }
  _canMove(s) { const color = this.opts.movable && this.opts.movable(); const p = this.chess.get(s); return color && p && p.color === color && this.chess.turn() === color; }
  _down(e) {
    const s = this._sqAt(e); if (!s) return;
    if (this.sel && this.sel !== s && this._legal(this.sel, s)) { this._try(this.sel, s); return; }
    if (this._canMove(s)) {
      e.preventDefault();
      const already = this.sel === s;
      this.sel = s; this.render();
      const d = this.squares[s]; const pc = d.querySelector('.pc'); const r = d.getBoundingClientRect();
      this.drag = { from: s, x: e.clientX, y: e.clientY, pc, w: r.width, started: false, already };
    } else { this.sel = null; this.render(); }
  }
  _move(e) {
    const d = this.drag; if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.started && Math.hypot(dx, dy) > 6) { d.started = true; d.pc.classList.add('dragging'); }
    if (d.started) {
      // When the app is rotated to stay upright, turn the finger movement into board directions.
      const R = document.documentElement.classList; let x = dx, y = dy;
      if (R.contains('rot-l')) { x = -dy; y = dx; } else if (R.contains('rot-r')) { x = dy; y = -dx; }
      d.pc.style.transform = `translate(${x}px, ${y - d.w * 0.35}px) scale(1.15)`;
    }
  }
  _release(e) {
    const d = this.drag; if (!d) return; this.drag = null;
    d.pc.classList.remove('dragging'); d.pc.style.transform = '';
    if (d.started) { const s = this._sqAt(e); if (s && s !== d.from && this._legal(d.from, s)) this._try(d.from, s); else { this.render(); } }
    else if (d.already) { this.sel = null; this.render(); }
  }
  _legal(from, to) { return this.chess.moves({ square: from, verbose: true }).some(m => m.to === to); }
  async _try(from, to) {
    this.sel = null;
    const moves = this.chess.moves({ square: from, verbose: true }).filter(m => m.to === to);
    let promo; if (moves.some(m => m.promotion)) promo = await (this.opts.choosePromotion ? this.opts.choosePromotion(this.chess.turn()) : 'q');
    if (moves.some(m => m.promotion) && !promo) { this.render(); return; }
    this.render();
    if (this.opts.onMove) this.opts.onMove(from, to, promo);
  }
}

// A framed board that fills the width, with a–h and 1–8 printed around the edge
// (Settings › Coordinates: around the board / on the squares / off).
export function coordMode() { const s = (window.__gambitSettings && window.__gambitSettings()) || {}; return s.coordsMode || (s.coords === false ? 'off' : 'edge'); }
export function boardFrame() {
  const mode = coordMode();
  const el = document.createElement('div'); el.className = 'bframe' + (mode === 'edge' ? ' edge' : '');
  const inner = document.createElement('div'); const ax = document.createElement('div'), ay = document.createElement('div');
  ax.className = 'axis-x'; ay.className = 'axis-y';
  el.append(inner); if (mode === 'edge') el.append(ax, ay);
  const draw = o => { const f = o === 'b' ? 'hgfedcba' : 'abcdefgh', r = o === 'b' ? '12345678' : '87654321'; ax.innerHTML = [...f].map(x => `<span>${x}</span>`).join(''); ay.innerHTML = [...r].map(x => `<span>${x}</span>`).join(''); };
  return {
    el, inner, inSquares: mode === 'in',
    attach(board) { draw(board.opts.orientation); const so = board.setOrientation.bind(board); board.setOrientation = o => { so(o); draw(o); }; return board; },
  };
}
