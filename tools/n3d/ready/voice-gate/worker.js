/* voice-gate: the tiny server between the game and the live voice service (design + reference code, 27 Dec 2026).
   NOT deployed. Never run against the real service by the agents. Tested only with a pretend service (test.mjs).

   Why it exists: the game is plain files. If the voice agent's id or key sat in those files, anyone could copy it and
   talk on the owner's bill. So the phone asks THIS server for a one-time address, and the server decides.

   What it does on POST /voice/start  { "device": "<32 hex, made new by the phone every day>" }
     1. Only our own sites may ask (ORIGINS). Others get 403 and the voice service is never called.
     2. Limits per day: per phone (DEVICE_PER_DAY), per home network (IP_PER_DAY), and one for everybody together
        in minutes (DAY_BUDGET_MIN), which is the money cap. Over a limit = 429 with a short reason; the game then
        uses the recorded lines and says so kindly.
     3. Asks the voice service for a signed address (good for 15 minutes to START a talk, per the ElevenLabs docs)
        and hands it to the phone. The key never leaves the server.
     4. Keeps only counters, for two days. The phone id and the network address are stored as salted hashes,
        never in the clear, never in logs. No name, no sound, no text of the talk passes through here.
   Switch off at once: set VOICE_OFF = "1".

   Runs as a Cloudflare Worker as is (export default { fetch }). On Supabase Edge / Deno: Deno.serve(r => api.fetch(r, env)).
   Secrets, set in the host's secret store, never in git:  ELEVEN_KEY, AGENT_ID, SALT (any long random text).
   Store: anything with get(key) and put(key, value, { expirationTtl }) (Cloudflare KV). Its counters are not exact when many
   phones ask in the same second; at larger scale move the counters to a store with real adding (Durable Object, Redis).
   QUESTION before deploy: check SIGN_PATH against the current "Get signed URL" page of the ElevenLabs API reference. */

const DEF = { ORIGINS: '', DEVICE_PER_DAY: 3, IP_PER_DAY: 12, DAY_BUDGET_MIN: 300, SESSION_MIN: 5, VOICE_OFF: '0',
  API: 'https://api.elevenlabs.io', SIGN_PATH: '/v1/convai/conversation/get-signed-url' };

const hex = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
const num = async (kv, k) => +(await kv.get(k)) || 0, add = (kv, k, n) => num(kv, k).then(v => kv.put(k, String(v + n), { expirationTtl: 172800 }));

const api = {
  async fetch(req, env) {
    const C = { ...DEF, ...env }, origin = req.headers.get('Origin') || '', allowed = String(C.ORIGINS).split(',').map(s => s.trim()).filter(Boolean), okOrigin = allowed.includes(origin);
    const head = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', Vary: 'Origin', ...(okOrigin ? { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '600' } : {}) };
    const out = (status, body) => new Response(JSON.stringify(body), { status, headers: head });
    if (!okOrigin) return out(403, { ok: false, why: 'origin' });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: head });
    if (req.method !== 'POST' || new URL(req.url).pathname !== '/voice/start') return out(404, { ok: false, why: 'path' });
    if (String(C.VOICE_OFF) === '1') return out(503, { ok: false, why: 'off' });
    if (!C.ELEVEN_KEY || !C.AGENT_ID || !C.SALT || !C.KV) return out(503, { ok: false, why: 'setup' });
    let device = ''; try { device = String((await req.json()).device || ''); } catch (e) { }
    if (!/^[a-f0-9]{32}$/.test(device)) return out(400, { ok: false, why: 'device' });

    const day = new Date().toISOString().slice(0, 10), ip = req.headers.get('CF-Connecting-IP') || req.headers.get('X-Forwarded-For') || 'none';
    const kd = `d:${day}:${await hex(C.SALT + day + device)}`, ki = `i:${day}:${await hex(C.SALT + day + ip)}`, kg = `g:${day}`;
    const [nd, ni, ng] = await Promise.all([num(C.KV, kd), num(C.KV, ki), num(C.KV, kg)]);
    if (nd >= +C.DEVICE_PER_DAY) return out(429, { ok: false, why: 'device' });
    if (ni >= +C.IP_PER_DAY) return out(429, { ok: false, why: 'network' });
    if (ng + +C.SESSION_MIN > +C.DAY_BUDGET_MIN) return out(429, { ok: false, why: 'budget' });

    let url = '';
    try {
      const r = await fetch(`${C.API}${C.SIGN_PATH}?agent_id=${encodeURIComponent(C.AGENT_ID)}`, { headers: { 'xi-api-key': C.ELEVEN_KEY } });
      if (r.ok) url = String((await r.json()).signed_url || '');
    } catch (e) { }
    if (!/^wss:\/\//.test(url)) return out(502, { ok: false, why: 'service' });   /* no detail goes out: an error text could carry the key */

    await Promise.all([add(C.KV, kd, 1), add(C.KV, ki, 1), add(C.KV, kg, +C.SESSION_MIN)]);
    return out(200, { ok: true, signed_url: url, max_sec: +C.SESSION_MIN * 60 });
  }
};
export default api;
