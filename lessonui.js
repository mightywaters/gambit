// Shared teaching UI: fixed-size coach box, opponent move delay, opening sheet, hint sheet.
import { Chess } from './chess.js';
import { Board } from './board.js';
import { h, modal } from './ui.js';
import { S } from './store.js';
import { OPENINGS, parseLine } from './openings.js';
import { teachHtml } from './teach.js';

export const SPEEDS = { relaxed: { label: 'Relaxed', ms: 3000 }, normal: { label: 'Normal', ms: 2000 }, quick: { label: 'Quick', ms: 1000 } };
export function oppDelay() { return (SPEEDS[S().settings.speed] || SPEEDS.relaxed).ms; }

// A coach box that never changes height (so the board never moves). Long text gets a “Read more”.
export function coachBox(avatar, initial = '') {
  const text = h('div', { class: 'coach-text' });
  const more = h('button', { class: 'coach-more', onclick: () => modal({ title: 'Coach', body: h('div', { class: 'coach-full', html: text.innerHTML }) }) }, 'Read more ▾');
  const el = h('div', { class: 'coach' }, h('div', { class: 'coach-avatar' }, avatar), text, more);
  const check = () => requestAnimationFrame(() => { more.style.display = text.scrollHeight > text.clientHeight + 2 ? 'block' : 'none'; });
  const set = (html, kind = '') => { el.className = 'coach ' + kind; text.innerHTML = html; text.scrollTop = 0; check(); };
  const append = (html) => { text.insertAdjacentHTML('beforeend', html); check(); };
  set(initial);
  return { el, set, append, text };
}

function miniBoard(orientation) {
  const el = h('div', { class: 'mini sm' }); const b = new Board(el, { orientation, coords: false, movable: () => null, animate: S().settings.animate }); return { el, b };
}
function playMoves(list) { const c = new Chess(); for (const m of list) c.move(m); return c; }

// “How to beat it” / “Tips” sheet for a recognized opening, with a step-through of the plan.
export function openingSheet(oc, me, ctx) {
  const theirs = oc.by !== me;
  const lessonId = theirs ? oc.counter : oc.own; const lesson = OPENINGS.find(o => o.id === lessonId);
  const lineIdx = theirs ? (oc.counterLine || 0) : 0; const line = lesson ? lesson.lines[lineIdx] : null;
  const setup = playMoves(oc.setup.split(' '));
  const mb = miniBoard(me); mb.b.setPosition(setup.fen());
  const caption = h('p', { class: 'small muted center-t' }, oc.note);
  const label = h('div', { class: 'lbl' }, theirs ? `${oc.by === 'w' ? 'White' : 'Black'}’s typical setup` : 'The typical setup');
  const plan = h('div', {}, h('div', { class: 'lbl' }, theirs ? 'Your plan' + (line ? ` (${line.name})` : '') : 'Key ideas'), h('ul', { class: 'tight small' }, (lesson ? lesson.ideas : []).map(i => h('li', {}, i))));
  const stepBtn = h('button', { class: 'btn primary' }, '▶ Step through the plan');
  const nav = h('div', { class: 'row hidden' });
  const body = h('div', { class: 'op-sheet' }, h('p', { class: 'muted small' }, oc.about), label, mb.el, caption, plan, nav);
  let ply = 0; const mv = line ? parseLine(line.moves) : [];
  const show = () => {
    const c = playMoves(mv.slice(0, ply).map(x => x.san)); const hs = c.history({ verbose: true }); const l = hs[hs.length - 1];
    mb.b.setPosition(c.fen(), l ? { from: l.from, to: l.to } : null, true);
    label.textContent = ply ? `Move ${Math.floor((ply - 1) / 2) + 1}${(ply - 1) % 2 ? '…' : '.'} ${mv[ply - 1].san}` : 'Starting position';
    caption.textContent = ply ? (mv[ply - 1].comment || '') : `Here’s how to meet ${oc.title}. Tap Next.`;
    caption.classList.remove('muted');
    nav.innerHTML = ''; nav.append(h('button', { class: 'btn', disabled: ply === 0, onclick: () => { ply--; show(); } }, '◀ Back'), h('span', { class: 'muted small' }, `${ply}/${mv.length}`), h('button', { class: 'btn primary', disabled: ply >= mv.length, onclick: () => { ply++; show(); } }, 'Next ▶'));
  };
  stepBtn.onclick = () => { plan.classList.add('hidden'); stepBtn.classList.add('hidden'); nav.classList.remove('hidden'); show(); };
  if (line) body.append(h('div', { class: 'row' }, stepBtn));
  modal({
    title: theirs ? `How to beat ${oc.title}` : `Your opening: ${oc.title}`, body,
    buttons: [lesson ? { label: '📖 Full lesson (your game is saved)', value: 'lesson' } : null, { label: 'Back to the game', value: null, cls: 'primary' }].filter(Boolean),
  }).then(v => { mb.b.destroy(); if (v === 'lesson') ctx.go('opening', { id: lessonId }); });
}

// Full hint explanation with a small board showing the move.
export function hintSheet(L, fen, uci, orientation) {
  const mb = miniBoard(orientation); mb.b.setPosition(fen); mb.b.setArrows([{ from: uci.slice(0, 2), to: uci.slice(2, 4), color: 'good' }]);
  return modal({ title: `💡 Best move: ${L.san}`, body: h('div', {}, mb.el, h('div', { html: teachHtml(L) })), buttons: [{ label: 'Got it', cls: 'primary' }] }).then(() => mb.b.destroy());
}
