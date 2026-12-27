import { S } from './store.js';
// Tiny UI helpers.
export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === false || v == null) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid.nodeType ? kid : document.createTextNode(kid));
  return el;
}
export const $ = (s, r = document) => r.querySelector(s);

export function modal({ title, body, buttons = [{ label: 'OK' }], dismissable = true, cls = '' }) {
  return new Promise(resolve => {
    const back = h('div', { class: 'modal-back' });
    const close = (v) => { back.remove(); resolve(v); };
    const box = h('div', { class: 'modal ' + cls, role: 'dialog', 'aria-modal': 'true' },
      title ? h('h2', {}, title) : null,
      typeof body === 'string' ? h('div', { class: 'modal-body', html: body }) : body,
      h('div', { class: 'modal-btns' }, buttons.map(b => h('button', { class: 'btn ' + (b.cls || ''), onclick: () => close(b.value ?? b.label) }, b.label))));
    back.append(box);
    if (dismissable) back.addEventListener('click', e => { if (e.target === back) close(null); });
    (document.getElementById('app') || document.body).append(back);
    const first = box.querySelector('.btn'); first && first.focus({ preventScroll: true }); box.scrollTop = 0;
  });
}

let toastT;
export function toast(msg, ms = 2200) {
  let t = $('#toast'); if (!t) { t = h('div', { id: 'toast' }); (document.getElementById('app') || document.body).append(t); }
  t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms);
}

// Sounds and vibration: both OFF unless switched on in Settings (or the game menu).
let ac;
const BUZZ = { capture: 25, check: [30, 40, 30], bad: [70, 50, 70], good: [20, 40, 20], end: [40, 60, 40] };
export function sound(kind = 'move') {
  const set = S().settings;
  if (set.vibrate && navigator.vibrate && BUZZ[kind]) { try { navigator.vibrate(BUZZ[kind]); } catch (e) { } }
  if (!set.sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const o = ac.createOscillator(), g = ac.createGain();
    const f = { move: 420, capture: 260, check: 660, good: 880, bad: 180, end: 520 }[kind] || 400;
    o.type = kind === 'good' || kind === 'end' ? 'sine' : 'triangle'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.22, ac.currentTime + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + (kind === 'good' || kind === 'end' ? 0.35 : 0.12));
    o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + 0.4);
  } catch (e) { }
}
export const canVibrate = () => !!navigator.vibrate;

// Simple SVG line chart.
export function lineChart(points, { w = 320, h: H = 140, color = 'var(--accent)', goal } = {}) {
  if (points.length < 2) return h('div', { class: 'muted small' }, 'Play a few more to see your progress chart.');
  const ys = points.map(p => p.r).concat(goal ? [goal] : []);
  const min = Math.min(...ys) - 30, max = Math.max(...ys) + 30;
  const X = i => 8 + i * (w - 16) / (points.length - 1), Y = v => H - 18 - (v - min) * (H - 30) / (max - min);
  const d = points.map((p, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p.r).toFixed(1)).join(' ');
  const ns = 'http://www.w3.org/2000/svg'; const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', `0 0 ${w} ${H}`); svg.setAttribute('class', 'chart');
  svg.innerHTML = (goal ? `<line x1="0" x2="${w}" y1="${Y(goal)}" y2="${Y(goal)}" stroke="var(--good)" stroke-dasharray="4 4" stroke-width="1.5"/><text x="${w - 4}" y="${Y(goal) - 4}" text-anchor="end" font-size="11" fill="var(--good)">Goal ${goal}</text>` : '') +
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>` +
    `<circle cx="${X(points.length - 1)}" cy="${Y(points[points.length - 1].r)}" r="4.5" fill="${color}"/>` +
    `<text x="8" y="${H - 3}" font-size="11" fill="var(--muted)">${Math.round(min + 30)}</text><text x="8" y="12" font-size="11" fill="var(--muted)">${Math.round(max - 30)}</text>`;
  return svg;
}

// The Old King breathing smoke (video). mode 'loop' = full breath on repeat; 'splash' = short clip with the smoke.
export function knightVideo(el, mode = 'loop') {
  const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lt = document.documentElement.dataset.theme === 'light' ? '-light' : '';   // parchment version for the light look
  const poster = `knight-inhale${lt}-poster.jpg`;
  if (still) { const img = h('img', { src: poster, alt: 'Colorful crowned knight breathing smoke', class: 'knight-vid' }); el.append(img); return { stop() { img.remove(); } }; }
  const v = h('video', { class: 'knight-vid', muted: true, autoplay: true, playsinline: true, preload: 'auto', poster, 'aria-label': 'Colorful crowned knight breathing smoke', loop: mode === 'loop' });
  v.muted = true; v.defaultMuted = true; v.playsInline = true; v.setAttribute('webkit-playsinline', '');
  v.src = mode === 'splash' ? `knight-inhale${lt}-splash.mp4` : `knight-inhale${lt}.mp4`;
  el.append(v); const p = v.play(); if (p && p.catch) p.catch(() => { });   // if autoplay is blocked (e.g. Low Power Mode) the still picture shows
  return { video: v, stop() { try { v.pause(); } catch (e) { } v.removeAttribute('src'); v.load(); v.remove(); } };
}

// Engraved line icons (stroke follows the text color).
const IC = {
  home: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
  play: '<path d="M12 3a2.6 2.6 0 0 1 1.6 4.6C15 8.5 15.8 10 15.8 11.5c0 1.3-.6 2.4-1.5 3.1L16 18H8l1.7-3.4A3.9 3.9 0 0 1 8.2 11.5c0-1.5.8-3 2.2-3.9A2.6 2.6 0 0 1 12 3z"/><path d="M6 21h12M7 18h10"/>',
  puzzle: '<path d="M4 8h4a2 2 0 1 1 4 0h4v4a2 2 0 1 1 0 4v4h-4a2 2 0 1 0-4 0H4v-4a2 2 0 1 0 0-4z"/>',
  learn: '<path d="M3 5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1-3-2-6-2-9-1z"/><path d="M12 6v14"/>',
  profile: '<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c1-4 4-6 7.5-6s6.5 2 7.5 6"/>',
  swords: '<path d="M4 4l10 10M14 14l-2 2 4 4 2-2-4-4M20 4 10 14M10 14l2 2-4 4-2-2 4-4"/>',
  scroll: '<path d="M7 4h11a2 2 0 0 1 0 4h-1v10a2 2 0 0 1-2 2H6a2 2 0 0 1 0-4h1z"/><path d="M10 9h5M10 12h5M10 15h3"/>',
  crown: '<path d="M4 18 3 7l5 4 4-6 4 6 5-4-1 11z"/><path d="M4 21h16"/>',
  book: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>',
  tower: '<path d="M6 21h12M7 21l1-11h8l1 11M6 10V5h3v2h2V5h2v2h2V5h3v5z"/>',
  flag: '<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.3 1 2.1h5c0-.8.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.6"/>',
  back: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  chart: '<path d="M4 20V4M4 20h16"/><path d="M7 16l4-5 3 3 5-7"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>',
  share: '<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v7h14v-7"/>',
  fork: '<path d="M8 3v6a4 4 0 0 0 8 0V3M12 3v18"/>',
  pin: '<path d="M9 3h6l-1 6 3 3H7l3-3z"/><path d="M12 12v9"/>',
  skewer: '<path d="M3 21 21 3"/><circle cx="9" cy="15" r="2.5"/><circle cx="15" cy="9" r="2.5"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  hourglass: '<path d="M6 3h12M6 21h12M7 3c0 5 10 6 10 9s-10 4-10 9M17 3c0 5-10 6-10 9s10 4 10 9"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
  deflect: '<path d="M4 20c0-8 4-14 12-14h4M16 2l4 4-4 4"/>',
  shuffle: '<path d="M3 7h4l10 10h4M3 17h4l10-10h4M18 4l3 3-3 3M18 14l3 3-3 3"/>',
  shield: '<path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="1.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  redo: '<path d="M15 4l5 5-5 5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>',
  dice: '<rect x="4" y="4" width="16" height="16" rx="2.5"/><circle cx="9" cy="9" r="1.2" fill="currentColor"/><circle cx="15" cy="15" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>',
  one: '<path d="M10 7l3-2v14M9 19h7"/>', two: '<path d="M8 8a4 4 0 0 1 8 0c0 3-8 6-8 11h8"/>', three: '<path d="M8 6h8l-5 5a4 4 0 1 1-3 6"/>',
  palette: '<path d="M12 3a9 9 0 0 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2a4 4 0 0 0 4-4c0-4.5-4-8-9-8z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10" cy="7" r="1.2"/><circle cx="15" cy="7.5" r="1.2"/>',
  next: '<path d="M9 5l7 7-7 7"/>', prev: '<path d="M15 5l-7 7 7 7"/>', first: '<path d="M18 5l-7 7 7 7M7 5v14"/>', last: '<path d="M6 5l7 7-7 7M17 5v14"/>',
};
export function icon(name, cls = '') { return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[name] || ''}</svg>`; }
