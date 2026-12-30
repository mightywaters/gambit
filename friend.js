// Screens for playing people: Pass & Play on one phone, and Play a Friend on two phones.
import { Chess } from './chess.js';
import { h, modal, toast, icon } from './ui.js';
import { S, save } from './store.js';
import * as net from './online.js';

const START = new Chess().fen();
const pickColor = c => c === 'r' ? (Math.random() < .5 ? 'w' : 'b') : c;
function seg(opts, get, put) { const el = h('div', { class: 'seg' }, opts.map(([v, l]) => h('button', { class: 'seg-btn' + (v === get() ? ' on' : ''), onclick: e => { put(v); [...el.children].forEach(b => b.classList.remove('on')); e.currentTarget.classList.add('on'); } }, l))); return el; }
const tog = (obj, k, label, sub) => h('label', { class: 'toggle' }, h('input', { type: 'checkbox', checked: !!obj[k], onchange: e => { obj[k] = e.target.checked; } }), h('span', { class: 'tg' }), h('div', {}, h('b', {}, label), h('div', { class: 'muted small' }, sub)));
const nameInput = (val, ph) => h('input', { class: 'name-in', value: val, placeholder: ph, maxlength: 18 });

// ── Pass & Play ──
export function localSetup(root, ctx) {
  const st = S(); const p = Object.assign({ w: st.settings.myName || 'Me', b: st.settings.friendName || 'Friend', sit: 'side', coach: true, net: false }, st.settings.local || {});
  const wIn = nameInput(p.w, 'White'), bIn = nameInput(p.b, 'Black');
  root.append(h('h1', {}, 'Pass & Play'),
    h('p', { class: 'muted center-t small' }, 'Two people, one phone. Take turns on the same board.'),
    h('div', { class: 'card' }, h('div', { class: 'lbl' }, '♔ White'), wIn, h('div', { class: 'lbl', style: { marginTop: '8px' } }, '♚ Black'), bIn,
      h('button', { class: 'btn ghost', style: { marginTop: '8px' }, onclick: () => { const t = wIn.value; wIn.value = bIn.value; bIn.value = t; } }, '⇅ Swap colors')),
    h('div', { class: 'card' }, h('h3', {}, 'How you sit'), seg([['side', 'Side by side'], ['face', 'Face to face']], () => p.sit, v => p.sit = v),
      h('p', { class: 'muted small' }, 'Side by side: the board turns around after every move. Face to face: lay the phone flat between you — the board stays put and the coach and buttons turn to face whoever is moving.'),
      tog(p, 'coach', 'Coach for both players', 'Hints, threats and “why” explanations for whoever is moving.'),
      tog(p, 'net', 'Safety Net', 'Warn before a blunder.')),
    h('button', { class: 'btn primary big', onclick: () => {
      p.w = wIn.value.trim() || 'White'; p.b = bIn.value.trim() || 'Black'; st.settings.local = p; st.settings.myName = p.w; save();
      ctx.go('play-game', { local: 1, names: { w: p.w, b: p.b }, sit: p.sit, coach: p.coach, net: p.net });
    } }, 'Start the game'));
}

// ── Play a Friend (two phones) ──
export function friendHome(root, ctx) {
  const st = S(); const ng = st.online && st.online.g && !st.online.g.over ? st.online : null;
  const corr = Object.values(st.corr || {}).filter(g => !g.over).sort((a, b) => (b.t || 0) - (a.t || 0));
  root.append(h('h1', {}, 'Play a Friend'),
    ng ? h('div', { class: 'card accent' }, h('b', {}, `Live game with ${ng.g.names[ng.g.color === 'w' ? 'b' : 'w']} in progress.`), h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: () => ctx.go('play-game', { online: 1 }) }, 'Resume'), h('button', { class: 'btn', onclick: () => { st.online = null; save(); net.leave(); ctx.go('friend'); } }, 'End it'))) : null,
    h('div', { class: 'opt' }, h('span', { class: 'ic', html: icon('bolt') }), h('div', {}, h('b', {}, 'Live game'), h('div', { class: 'small' }, 'Text a link. When your friend opens it, you’re connected and moves appear instantly on both phones.'), h('button', { class: 'btn primary', style: { marginTop: '8px' }, onclick: () => startLive(ctx) }, 'Text an invite'))),
    h('div', { class: 'opt' }, h('span', { class: 'ic', html: icon('scroll') }), h('div', {}, h('b', {}, 'Play by text'), h('div', { class: 'small' }, 'No need to be online together. Each move becomes a link you text back and forth — great for a game over a day or a week.'), h('button', { class: 'btn', style: { marginTop: '8px' }, onclick: () => startCorr(ctx) }, 'Start by text'))),
    corr.length ? h('div', { class: 'card' }, h('div', { class: 'lbl2' }, 'Games by text'), ...corr.slice(0, 6).map(g => { const turn = new Chess(g.startFen); g.moves.forEach(u => { try { turn.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }); } catch (e) { } });
      const mine = turn.turn() === g.color; return h('button', { class: 'item', style: { width: '100%' }, onclick: () => ctx.go('play-game', { corr: g.corrId }) }, h('div', {}, h('b', {}, `vs ${g.names[g.color === 'w' ? 'b' : 'w']}`), h('div', { class: 'small muted' }, `${Math.ceil(g.moves.length / 2)} moves · ${mine ? 'your move' : 'waiting for their move'}`))); })) : null,
    h('p', { class: 'muted small' }, 'Your friend doesn’t need to install anything — the link opens Royal Gambit in their browser. Live games use PeerJS, a free service that connects the two phones directly; if it’s slow or busy, Play by text always works.'));
}
async function askSetup(title, withColor = true) {
  const st = S(); let color = 'w'; const me = nameInput(st.settings.myName || '', 'Your name'), fr = nameInput(st.settings.friendName || '', 'Friend’s name');
  const body = h('div', {}, h('div', { class: 'lbl' }, 'Your name'), me, h('div', { class: 'lbl', style: { marginTop: '8px' } }, 'Friend’s name'), fr, withColor ? h('div', { class: 'lbl', style: { marginTop: '8px' } }, 'You play') : null, withColor ? seg([['w', '♔ White'], ['r', '🎲 Random'], ['b', '♚ Black']], () => color, v => color = v) : null);
  const v = await modal({ title, body, cls: 'sheet', buttons: [{ label: 'Continue', value: 'go', cls: 'primary' }, { label: 'Cancel', value: null }] });
  if (v !== 'go') return null;
  st.settings.myName = me.value.trim() || 'Me'; st.settings.friendName = fr.value.trim() || 'Friend'; save();
  return { me: st.settings.myName, friend: st.settings.friendName, color: pickColor(color) };
}
async function startLive(ctx) {
  const a = await askSetup('Live game'); if (!a) return;
  const st = S(); const code = net.newCode();
  const names = a.color === 'w' ? { w: a.me, b: a.friend } : { w: a.friend, b: a.me };
  st.online = { code, role: 'host', g: { mode: 'online', color: a.color, names, startFen: START, moves: [], info: [], started: false } }; save();
  ctx.go('friend-wait');
}
export function friendWait(root, ctx) {
  const st = S(); const o = st.online; if (!o) { ctx.go('friend'); return; }
  const opp = o.g.names[o.g.color === 'w' ? 'b' : 'w'];
  const url = net.inviteUrl(o.code, st.settings.myName || 'A friend', o.g.color === 'w' ? 'b' : 'w');
  const text = `Play chess with me on Royal Gambit! ♞ Tap to join our live game:`;
  const stat = h('div', { class: 'turnbar' }, h('span', {}, 'Starting the connection…'));
  root.append(h('h1', { style: { fontSize: '1.1em' } }, `Waiting for ${opp}…`),
    h('div', { class: 'card' }, h('div', { class: 'small' }, `Game code ${o.code}. Send this link to ${opp}:`), h('div', { class: 'link' }, url),
      h('div', { class: 'row', style: { marginTop: '10px' } },
        h('button', { class: 'btn primary', onclick: async () => { const r = await net.shareText(text, url); if (r === 'copied') toast('Link copied — paste it into a text message'); } }, 'Text the invite'),
        h('a', { class: 'btn', href: net.smsHref(text, url) }, 'Messages app'),
        h('button', { class: 'btn', onclick: async () => { try { await navigator.clipboard.writeText(url); toast('Link copied'); } catch (e) { toast('Press and hold the link to copy it'); } } }, 'Copy link'))),
    stat, h('p', { class: 'muted small' }, 'Keep this screen open until your friend joins. The game is saved, so you can come back to it from Play › Play a Friend.'));
  const show = s => { stat.innerHTML = ''; stat.className = 'turnbar' + (s === 'connected' ? ' me' : ''); stat.append(h('span', { html: s === 'waiting' ? '⏳ Ready — waiting for your friend to open the link' : s === 'connected' ? '<span class="dot"></span>Connected!' : s === 'error' ? '⚠️ The connection service didn’t answer. Check your internet, or use Play by text.' : 'Starting the connection…' })); };
  net.on('status', show); net.on('error', () => show('error'));
  net.on('data', d => {
    if (d && d.t === 'hello') {
      const g = o.g; g.names[g.color === 'w' ? 'b' : 'w'] = d.name || g.names[g.color === 'w' ? 'b' : 'w']; g.started = true; save();
      net.send({ t: 'state', g: { names: g.names, startFen: g.startFen, moves: g.moves, color: g.color === 'w' ? 'b' : 'w' } });
      ctx.go('play-game', { online: 1 });
    }
  });
  ctx.onLeave(() => net.off());
  net.host(o.code).then(() => show(net.liveStatus())).catch(() => show('error'));
}
// Opened from a friend's invite link
export function joinView(root, ctx, params) {
  const st = S(); const nm = nameInput(st.settings.myName || '', 'Your name');
  const stat = h('div', { class: 'turnbar hidden' });
  root.append(h('h1', {}, 'Join the Game'), h('p', { class: 'center-t' }, `${params.host || 'Your friend'} invited you to a live game of chess. You play ${params.c === 'w' ? 'White' : 'Black'}.`),
    h('div', { class: 'card' }, h('div', { class: 'lbl' }, 'Your name'), nm),
    h('button', { class: 'btn primary big', onclick: () => go() }, 'Join'), stat);
  async function go() {
    st.settings.myName = nm.value.trim() || 'Friend'; save(); stat.classList.remove('hidden'); stat.innerHTML = '<span>Connecting…</span>';
    net.on('status', s => { stat.innerHTML = `<span>${s === 'waiting' ? '⏳ Your friend’s app isn’t open right now — keep this screen open; it will connect when they open the game.' : s === 'error' ? '⚠️ Couldn’t reach the connection service. Ask your friend to start a “Play by text” game instead.' : 'Connecting…'}</span>`; });
    net.on('open', () => net.send({ t: 'hello', name: st.settings.myName }));
    net.on('data', d => {
      if (d && d.t === 'state') {
        st.online = { code: params.code, role: 'guest', g: { mode: 'online', color: d.g.color, names: d.g.names, startFen: d.g.startFen, moves: d.g.moves || [], info: (d.g.moves || []).map(() => ({ by: '?' })), started: true } }; save();
        ctx.go('play-game', { online: 1 });
      }
    });
    ctx.onLeave(() => net.off());
    try { await net.join(params.code); } catch (e) { stat.innerHTML = '<span>⚠️ Couldn’t load the connection. Check your internet.</span>'; }
  }
}

// ── Play by text ──
async function startCorr(ctx) {
  const a = await askSetup('Play by text'); if (!a) return;
  const st = S(); st.corr = st.corr || {}; const id = net.newCode() + net.newCode();
  const names = a.color === 'w' ? { w: a.me, b: a.friend } : { w: a.friend, b: a.me };
  st.corr[id] = { mode: 'corr', corrId: id, color: a.color, names, startFen: START, moves: [], info: [], t: Date.now() }; save();
  if (a.color === 'b') { // they move first: send them the invite now
    await sendCorr(st.corr[id], `${a.me} wants to play chess by text on Royal Gambit! ♞ You’re White — tap to make your first move:`);
  }
  ctx.go('play-game', { corr: id });
}
export async function sendCorr(g, text) {
  const url = net.corrUrl(g); const opp = g.names[g.color === 'w' ? 'b' : 'w'];
  const body = h('div', {}, h('p', {}, `Send this link to ${opp}. When they open it, they’ll see the board with your move and can reply the same way.`), h('div', { class: 'link' }, url),
    h('div', { class: 'row', style: { marginTop: '10px' } }, h('a', { class: 'btn', href: net.smsHref(text, url) }, 'Messages app'), h('button', { class: 'btn', onclick: async () => { try { await navigator.clipboard.writeText(text + ' ' + url); toast('Copied — paste it into a text'); } catch (e) { toast('Press and hold the link to copy it'); } } }, 'Copy')));
  const v = await modal({ title: `Send your move to ${opp}`, body, cls: 'sheet', buttons: [{ label: 'Share…', value: 'share', cls: 'primary' }, { label: 'Done', value: null }] });
  if (v === 'share') { const r = await net.shareText(text, url); if (r === 'copied') toast('Copied — paste it into a text'); }
}
// Opened from a "play by text" link
export function corrIncoming(root, ctx, params, raw) {
  const d = net.readCorr(raw || ''); const st = S(); st.corr = st.corr || {};
  if (!d || !d.i) { root.append(h('h1', {}, 'Play by text'), h('p', {}, 'This link looks incomplete. Ask your friend to send it again.')); return; }
  const moves = d.m ? d.m.split(' ').filter(Boolean) : [];
  let g = st.corr[d.i];
  const c = new Chess(d.f || START); for (const u of moves) { try { c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }); } catch (e) { } }
  if (!g) { // first time: I am whoever's turn it is now
    const color = c.turn(); g = st.corr[d.i] = { mode: 'corr', corrId: d.i, color, names: { w: d.w, b: d.b }, startFen: d.f || START, moves: [], info: [], t: Date.now() };
  }
  if (moves.length > g.moves.length && moves.slice(0, g.moves.length).join(' ') === g.moves.join(' ')) { g.newFrom = g.moves.length; g.moves = moves; g.info = moves.map((_, i) => g.info[i] || { by: '?' }); }
  else if (moves.length > g.moves.length) { g.moves = moves; g.info = moves.map(() => ({ by: '?' })); }
  if (d.r) g.over = d.r;
  g.t = Date.now(); save();
  ctx.go('play-game', { corr: d.i });
}
