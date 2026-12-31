// Tiny signaling server for the couples game «يدًا بيد».
// It only hands a short connection description from one phone to the other, using a 4-digit room code.
// The game itself never passes through here: the two phones talk directly (WebRTC).
// Nothing personal is stored: an offer/answer text per room, deleted after 10 minutes.
//
//  POST /r/:code            {offer}   -> {ok:true}                    host opens room (409 if the code is taken)
//  GET  /r/:code                      -> {ok:true, offer}             guest reads the offer (404 if unknown/expired)
//  POST /r/:code/answer     {answer}  -> {ok:true}                    guest sends the reply (once)
//  GET  /r/:code/answer               -> {ok:true, answer|null}       host polls for the reply
const ORIGINS = ['https://www.sofian-trabelsi.de', 'https://sofian-trabelsi.de'];
const TTL = 10 * 60 * 1000, MAX = 6000;
const cors = (o) => ({ 'Access-Control-Allow-Origin': ORIGINS.includes(o) ? o : ORIGINS[0], 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Vary': 'Origin' });
const json = (b, st, o) => new Response(JSON.stringify(b), { status: st || 200, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...cors(o) } });
const okText = (s) => typeof s === 'string' && s.length > 20 && s.length <= MAX && /^[A-Za-z0-9_-]+$/.test(s);

export class Room {
  constructor(state) { this.s = state.storage; this.state = state; }
  async fetch(req) {
    const u = new URL(req.url), isAns = u.pathname.endsWith('/answer');
    const offer = await this.s.get('offer'), answer = await this.s.get('answer');
    if (req.method === 'POST' && !isAns) {
      if (offer) return new Response('{"ok":false,"r":"taken"}', { status: 409 });
      const b = await req.json().catch(() => ({}));
      if (!okText(b.offer)) return new Response('{"ok":false,"r":"bad_request"}', { status: 400 });
      await this.s.put('offer', b.offer); await this.s.setAlarm(Date.now() + TTL);
      return new Response('{"ok":true}');
    }
    if (!offer) return new Response('{"ok":false,"r":"not_found"}', { status: 404 });
    if (req.method === 'GET' && !isAns) return new Response(JSON.stringify({ ok: true, offer }));
    if (req.method === 'GET' && isAns) return new Response(JSON.stringify({ ok: true, answer: answer || null }));
    if (req.method === 'POST' && isAns) {
      if (answer) return new Response('{"ok":false,"r":"taken"}', { status: 409 });
      const b = await req.json().catch(() => ({}));
      if (!okText(b.answer)) return new Response('{"ok":false,"r":"bad_request"}', { status: 400 });
      await this.s.put('answer', b.answer); return new Response('{"ok":true}');
    }
    return new Response('{"ok":false}', { status: 405 });
  }
  async alarm() { await this.s.deleteAll(); }
}

export default {
  async fetch(req, env) {
    const o = req.headers.get('Origin') || '';
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(o) });
    if (o && !ORIGINS.includes(o)) return json({ ok: false, r: 'forbidden' }, 403, o);
    const m = new URL(req.url).pathname.match(/^\/r\/(\d{4})(\/answer)?$/);
    if (!m) return json({ ok: false, r: 'not_found' }, 404, o);
    const stub = env.ROOMS.get(env.ROOMS.idFromName('yby-' + m[1]));
    const r = await stub.fetch(req);
    return new Response(r.body, { status: r.status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...cors(o) } });
  }
};
