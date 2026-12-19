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

export function modal({ title, body, buttons = [{ label: 'OK' }], dismissable = true }) {
  return new Promise(resolve => {
    const back = h('div', { class: 'modal-back' });
    const close = (v) => { back.remove(); resolve(v); };
    const box = h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true' },
      title ? h('h2', {}, title) : null,
      typeof body === 'string' ? h('div', { class: 'modal-body', html: body }) : body,
      h('div', { class: 'modal-btns' }, buttons.map(b => h('button', { class: 'btn ' + (b.cls || ''), onclick: () => close(b.value ?? b.label) }, b.label))));
    back.append(box);
    if (dismissable) back.addEventListener('click', e => { if (e.target === back) close(null); });
    document.body.append(back);
    const first = box.querySelector('.btn'); first && first.focus();
  });
}

let toastT;
export function toast(msg, ms = 2200) {
  let t = $('#toast'); if (!t) { t = h('div', { id: 'toast' }); document.body.append(t); }
  t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms);
}

// Small click/thud sounds made with WebAudio (no files needed).
let ac;
export function sound(kind = 'move') {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const o = ac.createOscillator(), g = ac.createGain();
    const f = { move: 420, capture: 260, check: 660, good: 880, bad: 180, end: 520 }[kind] || 400;
    o.type = kind === 'good' || kind === 'end' ? 'sine' : 'triangle'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.25, ac.currentTime + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + (kind === 'good' || kind === 'end' ? 0.35 : 0.12));
    o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + 0.4);
    if (kind === 'good') { const o2 = ac.createOscillator(), g2 = ac.createGain(); o2.frequency.value = 1320; g2.gain.setValueAtTime(0.0001, ac.currentTime + 0.12); g2.gain.exponentialRampToValueAtTime(0.18, ac.currentTime + 0.14); g2.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.5); o2.connect(g2).connect(ac.destination); o2.start(); o2.stop(ac.currentTime + 0.55); }
  } catch (e) { }
}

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
