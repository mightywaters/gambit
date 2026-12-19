/* Gambit: the Old King knight, breathing smoke.
   Use:  const k = KnightSmoke.mount(element);   later:  k.stop();
   Needs knight.webp and smoke.webp in the same folder. The background is clear, so place it on black or another dark color. */
(function () {
  const W = 1092, H = 1274, P = 0.78;                       // picture size
  const FW = 340, FH = 458, N = 82, COLS = 9;               // smoke frames
  const DX = (900 + 20) * P, DY = (340 + 145) * P, DW = 460 * P, DH = 620 * P;
  const FAST = 36, REST = 1300;                             // frames in the blast; pause between breaths (ms)
  const src = (window.KNIGHT_SMOKE_SRC = window.KNIGHT_SMOKE_SRC || { knight: 'knight.webp', smoke: 'smoke.webp' });
  let cache;
  const load = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
  const images = () => cache || (cache = Promise.all([load(src.knight), load(src.smoke)]).catch(e => { cache = null; throw e; }));

  // The blast is quick, then time slows down while the smoke thins away.
  const SPAN = N - 1 - FAST, tBlast = FAST / 22 * 1000, tFade = 7600, BREATH = tBlast + tFade;
  function frameAt(ms) {
    if (ms < tBlast) return ms / tBlast * FAST;
    const u = Math.min(1, (ms - tBlast) / tFade);
    return FAST + SPAN * (1 - Math.pow(1 - u, 0.022 * tFade / SPAN));   // starts at blast speed, eases to a drift
  }

  function mount(el, opt) {
    opt = Object.assign({ loop: true, delay: 500 }, opt);
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Crowned knight blowing smoke from his nostrils');
    c.style.cssText = 'display:block;width:100%;height:auto'; el.appendChild(c);
    const g = c.getContext('2d'); let raf = 0, dead = false, t = -opt.delay, last = 0, im;
    const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    function smoke(i, a) { if (a <= 0 || i >= N) return; g.globalAlpha = a; g.drawImage(im[1], i % COLS * FW, (i / COLS | 0) * FH, FW, FH, DX, DY, DW, DH); g.globalAlpha = 1; }
    function draw(f) {
      if (!im) return;
      g.clearRect(0, 0, W, H); g.drawImage(im[0], 0, 0, W, H);
      if (f == null) return;
      const i = f | 0, m = f - i;
      // blend neighbouring frames so the slow drift stays smooth
      smoke(i, 1 - m * m); smoke(i + 1, m);
    }
    function tick(now) {
      if (dead) return;
      if (!c.isConnected) { dead = true; return; }          // screen was closed: stop by itself
      t += last ? Math.min(60, now - last) : 0; last = now;
      if (t > BREATH + REST && opt.loop) t = 0;
      draw(t < 0 || t >= BREATH ? null : frameAt(t));
      if (t < BREATH || opt.loop) raf = requestAnimationFrame(tick);
    }
    const ready = images().then(x => { im = x; if (dead) return; if (still) draw(34); else { draw(null); raf = requestAnimationFrame(tick); } });
    return {
      ready, canvas: c,
      seek(ms) { cancelAnimationFrame(raf); draw(ms == null ? null : frameAt(ms)); },
      stop() { dead = true; cancelAnimationFrame(raf); c.remove(); }
    };
  }
  window.KnightSmoke = { mount, BREATH };
})();
