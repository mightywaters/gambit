// Opening Trainer: a small repertoire (one opening as White, one answer each to 1.e4 and 1.d4),
// practiced with spaced repetition, plus "Spot the opening" recognition drills.
// Coaches' advice it follows: learn the ideas, keep the repertoire small, review on a schedule,
// and grow it from the openings you actually meet in games.
import { Chess } from './chess.js';
import { Board } from './board.js';
import { h, modal, icon, sound } from './ui.js';
import { S, save } from './store.js';
import { OPENINGS, coachFor } from './openings.js';
import { SPAR, sparById } from './spar.js';

const CHOICES = {
  white: { title: 'As White', ids: ['italian', 'ruy', 'qgambit', 'london'], extra: { italian: ['vs-sicilian', 'vs-french-caro', 'vs-scandi', 'vs-stafford'], ruy: ['vs-sicilian', 'vs-french-caro', 'vs-scandi', 'vs-stafford'], qgambit: [], london: [] } },
  e4: { title: 'As Black vs 1.e4', ids: ['black-e5', 'black-sicilian', 'black-caro', 'black-french'], extra: { 'black-e5': ['trap-scholar', 'trap-friedliver'], 'black-sicilian': ['trap-scholar'], 'black-caro': ['trap-scholar'], 'black-french': ['trap-scholar'] } },
  d4: { title: 'As Black vs 1.d4', ids: ['black-qgd', 'black-vs-london'], extra: { 'black-qgd': ['trap-elephant', 'black-vs-london'], 'black-vs-london': ['black-qgd'] } },
};
const DAY = 864e5, GAPS = [0, 1, 2, 4, 8, 16, 32], NEW_PER_DAY = 4;
const op = id => OPENINGS.find(o => o.id === id);

export function rep() {
  const st = S(); st.rep = st.rep || {};
  const r = st.rep; r.white = r.white || 'italian'; r.e4 = r.e4 || 'black-e5'; r.d4 = r.d4 || 'black-qgd'; r.cards = r.cards || {}; r.met = r.met || []; r.spot = r.spot || { right: 0, tried: 0 }; r.newDay = r.newDay || { d: '', n: 0 };
  return r;
}
function repIds(r) { const out = []; for (const k of ['white', 'e4', 'd4']) { const id = r[k]; out.push(id, ...(CHOICES[k].extra[id] || [])); } return [...new Set(out)].filter(op); }
export function allCards(r = rep()) { const out = []; for (const id of repIds(r)) op(id).lines.forEach((l, i) => out.push({ key: `${id}:${i}`, id, line: i, o: op(id), l })); return out; }
export function dueCards(r = rep()) {
  const now = Date.now(); const today = new Date().toDateString(); if (r.newDay.d !== today) r.newDay = { d: today, n: 0 };
  const cards = allCards(r); const due = cards.filter(c => r.cards[c.key] && r.cards[c.key].due <= now);
  const fresh = cards.filter(c => !r.cards[c.key]).slice(0, Math.max(0, NEW_PER_DAY - r.newDay.n));
  return [...due, ...fresh];
}
export function cardResult(id, line, mistakes) {
  const r = rep(); const key = `${id}:${line}`; const isNew = !r.cards[key];
  const c = r.cards[key] || { box: 0 }; c.box = mistakes ? Math.max(1, c.box - 1) : Math.min(GAPS.length - 1, c.box + 1); c.due = Date.now() + GAPS[c.box] * DAY - 36e5; c.last = Date.now(); r.cards[key] = c;
  if (isNew) r.newDay.n++; save();
  return c;
}
export function learned(r, id) { const ls = op(id).lines; return ls.filter((_, i) => (r.cards[`${id}:${i}`] || {}).box >= 3).length + '/' + ls.length; }
// Remember the openings met in games, to grow the repertoire from real play
export function noteOpening(name, color) { if (!name) return; const r = rep(); r.met = r.met.filter(x => x.name !== name); r.met.unshift({ name, color, t: Date.now() }); r.met = r.met.slice(0, 12); save(); }

export function trainerView(root, ctx) {
  const r = rep(); const due = dueCards(r);
  const pct = id => { const ls = op(id).lines; return Math.round(100 * ls.filter((_, i) => (r.cards[`${id}:${i}`] || {}).box >= 3).length / ls.length); };
  const repRow = (k) => { const id = r[k]; const o = op(id);
    return h('button', { class: 'item rep-row', onclick: () => pick(k) }, h('span', { class: 'pill' }, k === 'white' ? 'White' : 'Black'),
      h('div', { style: { flex: 1 } }, h('b', {}, o.name), h('div', { class: 'muted small' }, `${CHOICES[k].title} · ${learned(r, id)} lines learned · tap to change`), h('div', { class: 'bar' }, h('div', { style: { width: Math.max(3, pct(id)) + '%' } })))); };
  async function pick(k) {
    const body = h('div', {}, h('p', { class: 'muted small' }, 'Pick one and stick with it for a while — coaches recommend a small repertoire you understand well.'),
      ...CHOICES[k].ids.map(id => h('button', { class: 'item' + (r[k] === id ? ' on' : ''), style: { width: '100%' }, onclick: () => { r[k] = id; save(); document.querySelector('.modal .btn.primary')?.click(); } }, h('div', {}, h('b', {}, op(id).name), h('div', { class: 'small muted' }, op(id).summary)))));
    await modal({ title: CHOICES[k].title, body, cls: 'sheet', buttons: [{ label: 'Done', cls: 'primary' }] }); ctx.go('trainer');
  }
  const met = r.met.slice(0, 3).map(m => {
    const sp = SPAR.find(x => m.name.includes(x.name.replace(/ \(.*\)/, '')) || x.name.includes(m.name)); const oc = coachFor(m.name);
    return h('div', { class: 'met' }, h('div', { class: 'small' }, `You met the `, h('b', {}, m.name), ` as ${m.color === 'w' ? 'White' : 'Black'}.`),
      h('div', { class: 'row' }, sp ? h('button', { class: 'btn', onclick: () => ctx.go('play-game', { color: sp.by === 'w' ? 'b' : 'w', spar: sp.id, elo: Math.max(400, S().rating + 100) }) }, 'Practice against it') : null,
        oc && oc.counter && op(oc.counter) && oc.by !== m.color ? h('button', { class: 'btn', onclick: () => ctx.go('opening', { id: oc.counter }) }, 'Learn the answer') : null));
  });
  root.append(h('h1', {}, 'Opening Trainer'),
    h('div', { class: 'card' }, h('div', { class: 'lbl2' }, due.length ? `Due today · ${due.length} line${due.length > 1 ? 's' : ''}` : 'All caught up for today'),
      h('div', { class: 'muted small' }, due.length ? `About ${Math.max(2, Math.round(due.length * 1.2))} minutes. Lines you get right come back later; lines you miss come back sooner.` : 'Come back tomorrow, or sharpen your eye with Spot the opening.'),
      h('div', { class: 'row', style: { marginTop: '8px' } }, due.length ? h('button', { class: 'btn primary', onclick: () => ctx.go('opening-line', { id: due[0].id, line: due[0].line, mode: 'practice', drill: 1 }) }, 'Practice') : null,
        h('button', { class: 'btn' + (due.length ? '' : ' primary'), onclick: () => ctx.go('spot') }, 'Spot the opening'))),
    h('h2', { class: 'sec' }, 'My repertoire'), h('div', { class: 'rep' }, repRow('white'), repRow('e4'), repRow('d4')),
    met.length ? h('div', { class: 'card' }, h('div', { class: 'lbl2' }, 'From your games'), ...met) : null,
    h('div', { class: 'card prose' }, h('h3', {}, 'How this works'),
      h('p', { class: 'small' }, '1. Learn the ideas, not just the moves — every move in a line says why it is played.'),
      h('p', { class: 'small' }, '2. Keep it small: one opening as White, one answer to 1.e4 and one to 1.d4.'),
      h('p', { class: 'small' }, '3. Review on a schedule: a few minutes a day, with missed lines coming back sooner.'),
      h('p', { class: 'small' }, '4. Grow it from real games: when an opponent plays something new, practice against it in Opening sparring.')));
}

// ── Spot the opening ──
const allLines = SPAR.flatMap(e => e.lines.map(l => ({ e, mv: l.split(' ') })));
function uniquePrefix(e) {
  const mv = e.lines[0].split(' ');
  for (let n = 2; n <= mv.length; n++) { const pre = mv.slice(0, n).join(' '); if (!allLines.some(x => x.e.id !== e.id && x.mv.slice(0, n).join(' ') === pre)) return Math.min(mv.length, n + (n % 2 === (e.by === 'w' ? 1 : 0) ? 0 : 0)); }
  return mv.length;
}
function similar(e, k) {
  const mv = e.lines[0].split(' ');
  const score = x => { const m = x.lines[0].split(' '); let i = 0; while (i < m.length && m[i] === mv[i]) i++; return i + (x.by === e.by ? 0.5 : 0); };
  return SPAR.filter(x => x.id !== e.id).sort((a, b) => score(b) - score(a) || Math.random() - .5).slice(0, k);
}
export function spotView(root, ctx) {
  const r = rep(); let board = null;
  const area = h('div'); root.append(h('h1', {}, 'Spot the Opening'), h('div', { class: 'muted small center-t' }, `Score: ${r.spot.right} of ${r.spot.tried}`), area);
  ctx.onLeave(() => board && board.destroy());
  function next() {
    const e = SPAR[Math.floor(Math.random() * SPAR.length)]; const n = uniquePrefix(e); const mv = e.lines[0].split(' ').slice(0, n);
    const c = new Chess(); let last = null; for (const m of mv) last = c.move(m);
    const you = e.by === 'w' ? 'b' : 'w';
    area.innerHTML = ''; const bEl = h('div', { class: 'spot-board' });
    const opts = [e, ...similar(e, 2)].sort(() => Math.random() - .5);
    const ask = h('h3', { class: 'center-t' }, `${e.by === 'w' ? 'White' : 'Black'} has played: what is it?`);
    const moves = h('div', { class: 'muted small center-t' }, mv.map((m, i) => (i % 2 ? '' : (i / 2 + 1) + '.') + m).join(' '));
    const fb = h('div');
    const btns = opts.map(o => h('button', { class: 'btn choice', onclick: ev => answer(o, ev.currentTarget) }, o.name));
    area.append(ask, bEl, moves, ...btns, fb);
    if (board) board.destroy(); board = new Board(bEl, { orientation: you, coords: false, movable: () => null }); board.setPosition(c.fen(), last && { from: last.from, to: last.to });
    function answer(o, el) {
      if (fb.childNodes.length) return; const ok = o.id === e.id; r.spot.tried++; if (ok) r.spot.right++; save(); sound(ok ? 'good' : 'bad');
      btns.forEach(b => { if (b.textContent === e.name) b.classList.add('ok'); }); if (!ok) el.classList.add('no');
      fb.append(h('div', { class: 'card' }, h('p', { class: 'small', html: `<b>${ok ? 'Right!' : 'Not quite — it’s the ' + e.name + '.'}</b> <b>Recognize it:</b> ${e.rec}` }), h('p', { class: 'small', html: `<b>Your answer:</b> ${e.ans}` })),
        h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: next }, 'Next'), h('button', { class: 'btn', onclick: () => ctx.go('play-game', { color: you, spar: e.id, elo: Math.max(400, Math.round((S().rating + 100) / 50) * 50) }) }, 'Practice against it')));
    }
  }
  next();
}
