// "Board & pieces" sheet: change the board colors and piece shapes any time, even mid-game.
import { h, modal } from './ui.js';
import { S, save } from './store.js';
import { BOARD_THEMES, BOARD_GROUPS, texStyle, pieceImg, applyBoardTheme } from './board.js';
import { PIECE_SETS } from './pieces.js';
import { CHAR_SETS } from './chars.js';
import { masterById, COLORWAYS } from './masters.js';

export function lookSheet(ctx, opts = {}) {
  const s = S().settings; const m = opts.master ? masterById(opts.master) : null;
  const apply = () => { ctx.applySettings && ctx.applySettings(); if (m && s.masterBoard !== false) applyBoardTheme(m.board, null, 1, s.printTexture !== false); };
  const body = h('div', { class: 'look' });
  const swatch = (id, t) => {
    const x = texStyle(t, s.boardStrength ?? 1); const hatch = t.print && s.printTexture !== false ? 'repeating-linear-gradient(-45deg, rgba(26,26,26,.2) 0 1.5px, transparent 1.5px 4px), ' : '';
    const on = (m && s.masterBoard !== false) ? false : s.boardTheme === id;
    return h('button', { class: 'swatch' + (on ? ' on' : ''), title: t.name, onclick: () => { s.boardTheme = id; if (m) s.masterBoard = false; save(); apply(); draw(); } },
      h('div', { class: 'sw-board', style: { background: `${hatch}conic-gradient(${t.dark} 0 25%, ${t.light} 0 50%, ${t.dark} 0 75%, ${t.light} 0)`, backgroundSize: hatch ? 'auto, 50% 50%' : '50% 50%' } },
        h('div', { class: 'tx', style: { backgroundImage: x.bg, backgroundSize: x.size === '100% 100%' ? '100% 100%' : 'auto', opacity: x.op } })), h('span', {}, t.name));
  };
  function draw() {
    body.innerHTML = '';
    if (m) body.append(h('label', { class: 'toggle' }, h('input', { type: 'checkbox', checked: s.masterBoard !== false, onchange: e => { s.masterBoard = e.target.checked; save(); apply(); draw(); } }), h('span', { class: 'tg' }),
      h('div', {}, h('b', {}, `Use ${m.name}’s board`), h('div', { class: 'muted small' }, `${COLORWAYS[m.board].name}. Pick any board below to use your own instead.`))));
    body.append(h('h3', {}, 'Board'));
    for (const g of BOARD_GROUPS) {
      const grid = h('div', { class: g === 'Royal Gambit' ? 'swatches cw-grid' : 'swatches' });
      for (const [id, t] of Object.entries(BOARD_THEMES).filter(([, t]) => t.group === g)) grid.append(swatch(id, t));
      body.append(h('h4', {}, g), grid);
    }
    body.append(h('h3', {}, 'Pieces'));
    const ps = h('div', { class: 'piecesets' }); const colors = { w: s.pieceColorW, b: s.pieceColorB };
    for (const [id, c] of Object.entries(CHAR_SETS)) ps.append(h('button', { class: 'pset char' + (s.pieceSet === id ? ' on' : ''), onclick: () => { s.pieceSet = id; save(); apply(); draw(); } }, h('div', { class: 'pset-imgs' }, ['wK', 'wQ', 'bN', 'bP'].map(k => h('img', { src: pieceImg(id, k, colors), alt: '' }))), h('span', {}, c.name)));
    for (const [id, p] of Object.entries(PIECE_SETS)) ps.append(h('button', { class: 'pset' + (s.pieceSet === id ? ' on' : ''), onclick: () => { s.pieceSet = id; save(); apply(); draw(); } }, h('div', { class: 'pset-imgs' }, ['wK', 'wN', 'bQ', 'bP'].map(k => h('img', { src: pieceImg(id, k), alt: '' }))), h('span', {}, p.name)));
    body.append(ps, h('p', { class: 'muted small' }, 'More: custom colors, textures and piece colors are in Settings.'));
  }
  draw();
  return modal({ title: 'Board & pieces', body, cls: 'sheet', buttons: [{ label: 'Done', cls: 'primary' }] });
}
