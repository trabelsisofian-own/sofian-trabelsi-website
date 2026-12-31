// Room server for the couples game «يدًا بيد» (yadan-biyad).
// Two phones share one room. The server relays and keeps the game's small documents (names, choices,
// short notes) so a phone that was locked can catch up. Everything is deleted 24 hours after the room opens.
//
//  GET  /health             -> {ok:true, v:2}
//  POST /new                -> {ok, room, code}   opens a room; the 4-digit code works once, for 30 minutes
//  POST /room/:room/code    -> {ok, code}         new code while the partner has not joined yet
//  POST /join {code}        -> {ok, room}         consumes the code
//  WS   /ws/:room           <-> {op:'set',p,d,t} | {op:'sync',docs} | {op:'joined'} | {op:'code',...}
// `room` is a random 128-bit id known only to the two phones, so a guessed code cannot open a running game.
const ORIGINS = ['https://www.sofian-trabelsi.de', 'https://sofian-trabelsi.de'];
const ROOM_TTL = 24 * 3600e3, CODE_TTL = 30 * 60e3, MAX_MSG = 200000, MAX_DOC = 1500, MAX_DOCS = 400, MAX_SOCKETS = 6;
const PATH = /^(game\/current|(seats|moves)\/[A-Za-z0-9.-]{1,80})$/;
const allowed = (o, env) => ORIGINS.includes(o) || (!!env.DEV_ORIGIN && o === env.DEV_ORIGIN);
const J = (b, status = 200) => new Response(JSON.stringify(b), { status, headers: { 'Content-Type': 'application/json' } });
const withCors = (r, o, env) => { const h = new Headers(r.headers); h.set('Access-Control-Allow-Origin', allowed(o, env) ? o : ORIGINS[0]); h.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS'); h.set('Access-Control-Allow-Headers', 'Content-Type'); h.set('Vary', 'Origin'); h.set('Cache-Control', 'no-store'); return new Response(r.body, { status: r.status, headers: h }); };
const goodDoc = (p, v) => typeof p === 'string' && PATH.test(p) && v && typeof v.d === 'object' && v.d !== null && !Array.isArray(v.d) && Number.isFinite(v.t) && JSON.stringify(v.d).length <= MAX_DOC;

// One class, three uses, by object name: "room-<id>", "code-<4 digits>", "ip-<address>" (memory only, never stored).
export class Room {
  constructor(state) { this.state = state; this.s = state.storage; this.hits = []; }
  async fetch(req) {
    const path = new URL(req.url).pathname, now = Date.now();
    if (path === '/limit') { this.hits = this.hits.filter(t => now - t < 600e3); if (this.hits.length >= 20) return J({ ok: false }, 429); this.hits.push(now); return J({ ok: true }); }
    if (path === '/code/put') { const c = await this.s.get('c'); if (c && c.exp > now) return J({ ok: false }, 409); await this.s.put('c', { room: await req.text(), exp: now + CODE_TTL }); await this.s.setAlarm(now + CODE_TTL); return J({ ok: true }); }
    if (path === '/code/take') { const c = await this.s.get('c'); await this.s.deleteAlarm(); await this.s.deleteAll(); return c && c.exp > now ? J({ ok: true, room: c.room }) : J({ ok: false }, 404); }
    if (path === '/room/open') { await this.s.put('meta', { exp: now + ROOM_TTL, joined: false }); await this.s.setAlarm(now + ROOM_TTL); return J({ ok: true }); }
    const meta = await this.s.get('meta');
    if (!meta || meta.exp <= now) {
      if (path !== '/ws') return J({ ok: false, r: 'gone' }, 404);
      const [a, b] = Object.values(new WebSocketPair()); b.accept(); b.close(4404, 'gone'); return new Response(null, { status: 101, webSocket: a });
    }
    if (path === '/room/code') { if (meta.joined) return J({ ok: false, r: 'joined' }, 409); const { code } = await req.json(); await this.s.put('meta', { ...meta, code, codeExp: now + CODE_TTL }); return J({ ok: true }); }
    if (path === '/room/state') return J({ ok: true, joined: meta.joined });
    if (path === '/room/joined') { await this.s.put('meta', { exp: meta.exp, joined: true }); this.cast({ op: 'joined' }); return J({ ok: true }); }
    if (path === '/ws') {
      if (this.state.getWebSockets().length >= MAX_SOCKETS) return J({ ok: false, r: 'full' }, 429);
      const [a, b] = Object.values(new WebSocketPair()); this.state.acceptWebSocket(b);
      const docs = [...await this.s.list({ prefix: 'd:' })].map(([k, v]) => [k.slice(2), v]);
      b.send(JSON.stringify({ op: 'sync', docs, joined: meta.joined, code: meta.codeExp > now ? meta.code : null }));
      return new Response(null, { status: 101, webSocket: a });
    }
    return J({ ok: false }, 404);
  }
  cast(m, except) { const t = JSON.stringify(m); for (const w of this.state.getWebSockets()) if (w !== except) try { w.send(t); } catch {} }
  async webSocketMessage(ws, raw) {
    if (raw === 'ping') { ws.send('pong'); return; }
    if (typeof raw !== 'string' || raw.length > MAX_MSG) return;
    const meta = await this.s.get('meta'); if (!meta || meta.exp <= Date.now()) { ws.close(4404, 'gone'); return; }
    let m; try { m = JSON.parse(raw); } catch { return; }
    const list = m?.op === 'set' ? [[m.p, { d: m.d, t: m.t }]] : m?.op === 'sync' && Array.isArray(m.docs) ? m.docs.slice(0, MAX_DOCS) : [];
    let n = (await this.s.list({ prefix: 'd:' })).size; const fresh = [];
    for (const e of list) {
      if (!Array.isArray(e)) continue; const [p, v] = e; if (!goodDoc(p, v)) continue;
      const old = await this.s.get('d:' + p); if (old ? old.t >= v.t : n >= MAX_DOCS) continue;
      if (!old) n++; const rec = { d: v.d, t: v.t }; await this.s.put('d:' + p, rec); fresh.push([p, rec]);
    }
    if (fresh.length) this.cast({ op: 'sync', docs: fresh }, ws);
  }
  webSocketClose(ws) { try { ws.close(); } catch {} }
  async alarm() { for (const w of this.state.getWebSockets()) try { w.close(4404, 'gone'); } catch {} await this.s.deleteAll(); }
}

const call = (env, name, path, body) => env.ROOMS.get(env.ROOMS.idFromName(name)).fetch('https://room' + path, body === undefined ? {} : { method: 'POST', body });
async function newCode(env, room) {
  for (let i = 0; i < 12; i++) {
    const code = String(1000 + crypto.getRandomValues(new Uint32Array(1))[0] % 9000);
    if ((await call(env, 'code-' + code, '/code/put', room)).status !== 200) continue;
    const r = await call(env, 'room-' + room, '/room/code', JSON.stringify({ code }));
    if (r.status !== 200) { await call(env, 'code-' + code, '/code/take', ''); return null; }
    return code;
  }
  return null;
}
async function route(req, env, url) {
  const p = url.pathname, post = req.method === 'POST';
  if (p === '/health') return J({ ok: true, v: 2 });
  let m = p.match(/^\/ws\/([0-9a-f]{32})$/);
  if (m) return req.headers.get('Upgrade') === 'websocket' ? env.ROOMS.get(env.ROOMS.idFromName('room-' + m[1])).fetch(new Request('https://room/ws', req)) : J({ ok: false }, 426);
  if (!post) return J({ ok: false }, 404);
  const ip = req.headers.get('CF-Connecting-IP') || 'local';
  if ((await call(env, 'ip-' + ip, '/limit', '')).status !== 200) return J({ ok: false, r: 'slow' }, 429);
  if (p === '/new') {
    const room = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');
    await call(env, 'room-' + room, '/room/open', ''); const code = await newCode(env, room);
    return code ? J({ ok: true, room, code }) : J({ ok: false, r: 'busy' }, 503);
  }
  m = p.match(/^\/room\/([0-9a-f]{32})\/code$/);
  if (m) {
    const st = await call(env, 'room-' + m[1], '/room/state'); if (st.status !== 200) return st;
    if ((await st.json()).joined) return J({ ok: false, r: 'joined' }, 409);
    const code = await newCode(env, m[1]); return code ? J({ ok: true, code }) : J({ ok: false }, 503);
  }
  if (p === '/join') {
    const b = await req.json().catch(() => ({})); if (!/^\d{4}$/.test(b?.code)) return J({ ok: false, r: 'bad' }, 400);
    const r = await call(env, 'code-' + b.code, '/code/take', ''); if (r.status !== 200) return J({ ok: false, r: 'not_found' }, 404);
    const { room } = await r.json(); const j = await call(env, 'room-' + room, '/room/joined', '');
    return j.status === 200 ? J({ ok: true, room }) : J({ ok: false, r: 'gone' }, 404);
  }
  return J({ ok: false }, 404);
}
export default {
  async fetch(req, env) {
    const o = req.headers.get('Origin') || '', url = new URL(req.url);
    if (req.method === 'OPTIONS') return withCors(new Response(null, { status: 204 }), o, env);
    if (url.pathname !== '/health' && !allowed(o, env)) return withCors(J({ ok: false, r: 'forbidden' }, 403), o, env);
    const r = await route(req, env, url);
    return r.status === 101 ? r : withCors(r, o, env);
  }
};
