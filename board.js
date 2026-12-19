// Touch-friendly chessboard: tap-tap or drag. Renders pieces from the chosen set.
import { Chess } from './chess.js';
import { PIECE_SETS } from './pieces.js';

export const BOARD_THEMES = {
  green: { name: 'Tournament Green', light: '#eeeed2', dark: '#769656', note: 'chess.com style' },
  brown: { name: 'Classic Brown', light: '#f0d9b5', dark: '#b58863', note: 'Lichess style' },
  blue: { name: 'Blue', light: '#dee3e6', dark: '#8ca2ad', note: 'Lichess style' },
  walnut: { name: 'Walnut', light: '#e8c99b', dark: '#9b6a3c' },
  icy: { name: 'Icy Sea', light: '#d9e4e8', dark: '#7a9db2' },
  marble: { name: 'Marble', light: '#e6e6e1', dark: '#9a9a94' },
  purple: { name: 'Purple', light: '#ece4f4', dark: '#8a76b8' },
  coral: { name: 'Coral', light: '#f7e5d6', dark: '#d27f6a' },
  olive: { name: 'Olive', light: '#e9e5c7', dark: '#8f9a5b' },
  night: { name: 'Night', light: '#8d99a6', dark: '#4d5866' },
  bauhaus: { name: 'Bauhaus', light: '#f3ead3', dark: '#d1493a' },
  contrast: { name: 'High Contrast', light: '#ffffff', dark: '#2e6a9e', note: 'easiest to see' },
};

const FILES = 'abcdefgh';
let styleEl;
export function applyPieceSet(id) {
  const set = PIECE_SETS[id] || PIECE_SETS.cburnett;
  styleEl = styleEl || document.head.appendChild(document.createElement('style'));
  styleEl.textContent = Object.entries(set.svg).map(([k, svg]) => `.pc-${k}{background-image:url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}")}`).join('\n');
}
export function pieceImg(setId, code) { const s = (PIECE_SETS[setId] || PIECE_SETS.cburnett).svg[code]; return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); }
export function applyBoardTheme(id) {
  const t = BOARD_THEMES[id] || BOARD_THEMES.green;
  document.documentElement.style.setProperty('--sq-light', t.light);
  document.documentElement.style.setProperty('--sq-dark', t.dark);
}

export class Board {
  // opts: {orientation:'w'|'b', movable: fn()-> color|null, onMove(from,to) -> Promise|bool, coords:true, animate:true}
  constructor(el, opts = {}) {
    this.el = el; this.opts = Object.assign({ orientation: 'w', coords: true, animate: true }, opts);
    this.chess = new Chess(); this.sel = null; this.marks = {}; this.arrows = []; this.lastMove = null;
    el.classList.add('board-wrap'); el.innerHTML = '';
    this.grid = document.createElement('div'); this.grid.className = 'board';
    this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); this.svg.setAttribute('viewBox', '0 0 8 8'); this.svg.classList.add('arrows');
    this.svg.innerHTML = '<defs><marker id="ah-g" markerWidth="4" markerHeight="4" refX="2.2" refY="2" orient="auto"><path d="M0,0 L4,2 L0,4 z" fill="var(--arrow-good)"/></marker><marker id="ah-r" markerWidth="4" markerHeight="4" refX="2.2" refY="2" orient="auto"><path d="M0,0 L4,2 L0,4 z" fill="var(--arrow-bad)"/></marker><marker id="ah-b" markerWidth="4" markerHeight="4" refX="2.2" refY="2" orient="auto"><path d="M0,0 L4,2 L0,4 z" fill="var(--arrow-info)"/></marker></defs><g class="ar"></g>';
    el.append(this.grid, this.svg);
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
    this.render();
  }
  setOrientation(o) { this.opts.orientation = o; this._layout(); this.drawArrows(); }
  flip() { this.setOrientation(this.opts.orientation === 'w' ? 'b' : 'w'); }
  setPosition(fen, lastMove = null, animate = false) {
    const prev = this.chess.fen();
    this.chess.load(fen, { skipValidation: true }); this.lastMove = lastMove; this.sel = null;
    if (animate && lastMove && this.opts.animate) this._animate(prev, lastMove); else this.render();
  }
  _animate(prevFen, lm) {
    const from = this.squares[lm.from], to = this.squares[lm.to];
    if (!from || !to) return this.render();
    const old = new Chess(); try { old.load(prevFen, { skipValidation: true }); } catch (e) { return this.render(); }
    const pc = old.get(lm.from); if (!pc) return this.render();
    const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), g = this.grid.getBoundingClientRect();
    const fly = document.createElement('div'); fly.className = `pc fly pc-${pc.color}${pc.type.toUpperCase()}`;
    Object.assign(fly.style, { left: (a.left - g.left) + 'px', top: (a.top - g.top) + 'px', width: a.width + 'px', height: a.height + 'px' });
    from.querySelector('.pc').className = 'pc';
    this.grid.append(fly);
    requestAnimationFrame(() => { fly.style.transform = `translate(${b.left - a.left}px, ${b.top - a.top}px)`; });
    setTimeout(() => { fly.remove(); this.render(); }, 190);
  }
  render() {
    const board = this.chess.board();
    const check = this.chess.inCheck() ? this.chess.findPiece({ type: 'k', color: this.chess.turn() })[0] : null;
    for (const [s, d] of Object.entries(this.squares)) {
      const f = s.charCodeAt(0) - 97, r = +s[1] - 1; const p = board[7 - r][f];
      const pc = d.querySelector('.pc'); pc.className = 'pc' + (p ? ` pc-${p.color}${p.type.toUpperCase()}` : '');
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
    if (d.started) { d.pc.style.transform = `translate(${dx}px, ${dy - d.w * 0.35}px) scale(1.15)`; }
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
