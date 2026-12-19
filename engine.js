// Stockfish wrapper: one worker, one request at a time (queued).
export class Engine {
  constructor(path = 'stockfish-18-lite-single.js') {
    this.path = path; this.queue = []; this.busy = false; this.ready = this._init();
  }
  _init() {
    return new Promise((resolve, reject) => {
      try { this.w = new Worker(this.path); } catch (e) { reject(e); return; }
      this.handlers = [];
      this.w.onmessage = (e) => { const line = typeof e.data === 'string' ? e.data : ''; for (const h of [...this.handlers]) h(line); };
      this.w.onerror = (e) => reject(e);
      const once = (l) => { if (l === 'uciok') { this._off(once); this.w.postMessage('isready'); } if (l === 'readyok') { this._off(once); resolve(); } };
      this.handlers.push(once);
      // readyok handler must survive the first removal, so add separately
      const r2 = (l) => { if (l === 'readyok') { this._off(r2); resolve(); } }; this.handlers.push(r2);
      this.w.postMessage('uci');
    });
  }
  _off(h) { this.handlers = this.handlers.filter(x => x !== h); }
  // analyse(fen, {depth, multipv, movetime}) -> {best, lines:[{move, pv, type, score, cp}]}
  // scores are from the side-to-move's point of view; cp = mate folded into large numbers.
  analyse(fen, opts = {}) {
    return new Promise((resolve) => { this.queue.push({ fen, opts, resolve }); this._pump(); });
  }
  async _pump() {
    if (this.busy || !this.queue.length) return;
    this.busy = true; await this.ready;
    const { fen, opts, resolve } = this.queue.shift();
    const multipv = opts.multipv || 1; const res = {};
    const h = (l) => {
      if (l.startsWith('info') && l.includes(' pv ')) {
        const mp = l.match(/ multipv (\d+)/); const k = mp ? +mp[1] : 1;
        const sc = l.match(/score (cp|mate) (-?\d+)/); if (!sc) return;
        const pv = l.split(' pv ')[1].trim().split(' ');
        const type = sc[1], score = +sc[2];
        res[k] = { move: pv[0], pv, type, score, cp: type === 'mate' ? (score > 0 ? 100000 - score * 100 : -100000 - score * 100) : score };
      } else if (l.startsWith('bestmove')) {
        this._off(h);
        const best = l.split(' ')[1];
        const lines = Object.keys(res).map(Number).sort((a, b) => a - b).map(k => res[k]);
        this.busy = false; resolve({ best: best === '(none)' ? null : best, lines }); this._pump();
      }
    };
    this.handlers.push(h);
    this.w.postMessage('setoption name MultiPV value ' + multipv);
    this.w.postMessage('position fen ' + fen);
    if (opts.movetime) this.w.postMessage('go movetime ' + opts.movetime + (opts.depth ? ' depth ' + opts.depth : ''));
    else this.w.postMessage('go depth ' + (opts.depth || 12));
  }
  stop() { this.queue.length = 0; if (this.busy) this.w.postMessage('stop'); }
}

// Win chance (0..100) for the side the score belongs to (Lichess formula).
export function winPct(cp) { const c = Math.max(-1500, Math.min(1500, cp)); return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * c)) - 1); }

// Bot levels. Weakness comes from shallow search, picking among several good moves, and occasional random moves.
export const LEVELS = [
  { elo: 400, name: 'Beginner', depth: 3, mpv: 10, temp: 280, rand: 0.25 },
  { elo: 600, name: 'Novice', depth: 4, mpv: 8, temp: 190, rand: 0.14 },
  { elo: 800, name: 'Casual', depth: 5, mpv: 6, temp: 120, rand: 0.08 },
  { elo: 1000, name: 'Club', depth: 7, mpv: 5, temp: 75, rand: 0.04 },
  { elo: 1200, name: 'Solid', depth: 8, mpv: 4, temp: 45, rand: 0.02 },
  { elo: 1500, name: 'Strong', depth: 10, mpv: 3, temp: 22, rand: 0.005 },
  { elo: 1800, name: 'Expert', depth: 12, mpv: 2, temp: 10, rand: 0 },
  { elo: 2400, name: 'Maximum', depth: 16, mpv: 1, temp: 0, rand: 0 },
];

export async function botMove(engine, chess, level) {
  const moves = chess.moves({ verbose: true });
  if (!moves.length) return null;
  if (level.rand && Math.random() < level.rand) {
    const m = moves[Math.floor(Math.random() * moves.length)];
    return m.from + m.to + (m.promotion || '');
  }
  const r = await engine.analyse(chess.fen(), { depth: level.depth, multipv: Math.min(level.mpv, moves.length) });
  if (!r.lines.length) return r.best;
  // Always take a forced mate when it's short; strong levels never miss mate in 1.
  const top = r.lines[0];
  if (level.temp === 0 || (top.type === 'mate' && top.score > 0 && top.score <= (level.elo >= 800 ? 2 : 1))) return top.move;
  const ws = r.lines.map(l => Math.exp(-(top.cp - l.cp) / level.temp));
  let t = Math.random() * ws.reduce((a, b) => a + b, 0);
  for (let i = 0; i < ws.length; i++) { t -= ws[i]; if (t <= 0) return r.lines[i].move; }
  return top.move;
}
