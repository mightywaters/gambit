// Two phones: live games over PeerJS (a free service that connects the two phones directly),
// and "play by text" games where every move travels as a link.
import { S, save } from './store.js';

// ── Live (PeerJS) ──
let peer = null, conn = null, handlers = {}, queue = [], code = null, role = null, status = 'idle';
const PREFIX = 'royalgambit-';
function emit(ev, d) { const f = handlers[ev]; if (f) try { f(d); } catch (e) { console.error(e); } }
export function on(ev, fn) { handlers[ev] = fn; }
export function off() { handlers = {}; }
export function liveStatus() { return status; }
function setStatus(s) { status = s; emit('status', s); }
let loading = null;
function loadPeer() {
  if (window.Peer) return Promise.resolve();
  return loading || (loading = new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = 'peerjs.min.js'; sc.onload = res; sc.onerror = () => rej(new Error('Could not load the connection library')); document.head.append(sc); }));
}
function attach(c) {
  conn = c;
  c.on('open', () => { setStatus('connected'); const q = queue; queue = []; q.forEach(m => c.send(m)); emit('open'); });
  c.on('data', d => emit('data', d));
  c.on('close', () => { if (conn === c) { conn = null; setStatus('disconnected'); emit('close'); } });
  c.on('error', e => emit('error', e));
}
export function newCode() { const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 6; i++) s += A[Math.floor(Math.random() * A.length)]; return s; }
// Host: wait for the friend on a known id. Retries if the id is still held from a previous session.
export async function host(c, tries = 0) {
  await loadPeer(); code = c; role = 'host'; if (peer && !peer.destroyed && peer.id === PREFIX + c) return;
  if (peer) try { peer.destroy(); } catch (e) { }
  setStatus('waiting');
  peer = new window.Peer(PREFIX + c);
  peer.on('connection', x => { if (conn && conn.open) try { conn.close(); } catch (e) { } attach(x); });
  peer.on('disconnected', () => { try { peer.reconnect(); } catch (e) { } });
  peer.on('error', e => {
    if (e.type === 'unavailable-id' && tries < 6) { setTimeout(() => host(c, tries + 1), 2500); return; }
    setStatus('error'); emit('error', e);
  });
}
// Guest: connect to the host's id.
export async function join(c) {
  await loadPeer(); code = c; role = 'guest';
  if (!peer || peer.destroyed) {
    setStatus('connecting'); peer = new window.Peer();
    peer.on('error', e => { if (e.type === 'peer-unavailable') { setStatus('waiting'); emit('away'); setTimeout(() => connectTo(), 4000); return; } setStatus('error'); emit('error', e); });
    peer.on('disconnected', () => { try { peer.reconnect(); } catch (e) { } });
    await new Promise(res => peer.on('open', res));
  }
  connectTo();
}
function connectTo() { if (!peer || peer.destroyed || (conn && conn.open)) return; setStatus('connecting'); attach(peer.connect(PREFIX + code, { reliable: true })); }
export function send(msg) { if (conn && conn.open) conn.send(msg); else queue.push(msg); }
export function leave() { try { conn && conn.close(); } catch (e) { } try { peer && peer.destroy(); } catch (e) { } conn = null; peer = null; setStatus('idle'); }
export function inviteUrl(c, hostName, guestColor) {
  return location.origin + location.pathname + '#join?' + encodeURIComponent(JSON.stringify({ code: c, host: hostName, c: guestColor }));
}

// ── Play by text: the whole game travels in the link ──
const b64 = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = s => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));
export function corrUrl(g) {
  const d = { i: g.corrId, w: g.names.w, b: g.names.b, m: g.moves.join(' ') };
  if (g.startFen && !g.startFen.startsWith('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w')) d.f = g.startFen;
  if (g.over) d.r = g.over;
  return location.origin + location.pathname + '#move?' + b64(JSON.stringify(d));
}
export function readCorr(token) { try { return JSON.parse(unb64(token)); } catch (e) { return null; } }
export async function shareText(text, url) {
  try { if (navigator.share) { await navigator.share({ text, url }); return 'shared'; } } catch (e) { if (e && e.name === 'AbortError') return 'cancel'; }
  try { await navigator.clipboard.writeText(text + ' ' + url); return 'copied'; } catch (e) { return 'manual'; }
}
export function smsHref(text, url) { return 'sms:?&body=' + encodeURIComponent(text + ' ' + url); }
