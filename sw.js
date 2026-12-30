// Offline support: cache the app shell (engine included). Puzzles from Lichess are cached by the app itself.
const CACHE = 'gambit-v19';
const FILES = ['./', 'index.html', 'styles.css', 'royal.css', 'knight-colors.css', 'masters.js', 'positional.js', 'spar.js', 'look.js', 'trainer.js', 'friend.js', 'online.js', 'peerjs.min.js', 'knight-inhale.mp4', 'knight-inhale-splash.mp4', 'knight-inhale-poster.jpg', 'knight-inhale-light.mp4', 'knight-inhale-light-splash.mp4', 'knight-inhale-light-poster.jpg', 'cinzel-600.woff2', 'cinzel-700.woff2', 'crimson-400.woff2', 'crimson-600.woff2', 'crimson-400i.woff2', 'app.js', 'board.js', 'engine.js', 'coach.js', 'play.js', 'train.js', 'puzzles.js', 'store.js', 'ui.js',
  'openings.js', 'middlegame.js', 'endgame.js', 'puzzledata.js', 'pieces.js', 'chars.js', 'textures.js', 'teach.js', 'lessonui.js', 'chess.js', 'stockfish-18-lite-single.js', 'stockfish-18-lite-single.wasm',
  'manifest.json', 'offline-500.txt', 'offline-700.txt', 'offline-900.txt', 'offline-1100.txt', 'offline-1300.txt', 'icon-192.png', 'icon-parchment-192.png', 'icon-512.png', 'icon-1024.png', 'icon-maskable-512.png', 'favicon-32.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin || e.request.method !== 'GET') return; // let Lichess API calls go to the network
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })).catch(() => caches.match('index.html')));
});
