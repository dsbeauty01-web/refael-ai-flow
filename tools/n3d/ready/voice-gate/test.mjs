// Test of the voice-gate with a PRETEND voice service (no network, no money): node test.mjs
import api from './worker.js';
const KEY = 'pretend-key-not-real', calls = []; let upstream = 'ok';
globalThis.fetch = async (u, o) => { calls.push({ u: String(u), key: o && o.headers && o.headers['xi-api-key'] }); if (upstream === 'down') throw new Error('boom ' + KEY); if (upstream === 'bad') return new Response('{"detail":"bad"}', { status: 401 }); return new Response(JSON.stringify({ signed_url: 'wss://pretend.example/v1/convai/conversation?agent_id=a&conversation_signature=s' + calls.length })); };
const store = () => { const m = new Map(); return { m, get: async k => m.get(k) ?? null, put: async (k, v, o) => { m.set(k, v); m.ttl = o && o.expirationTtl; } }; };
const env = o => ({ ORIGINS: 'https://play.example, https://www.example', ELEVEN_KEY: KEY, AGENT_ID: 'agent_pretend', SALT: 'salt', KV: store(), ...o });
const ask = (e, { origin = 'https://play.example', device = 'a'.repeat(32), ip = '10.0.0.1', method = 'POST', path = '/voice/start' } = {}) => api.fetch(new Request('https://gate.example' + path, { method, headers: { ...(origin ? { Origin: origin } : {}), 'CF-Connecting-IP': ip, 'Content-Type': 'application/json' }, body: method === 'POST' ? JSON.stringify({ device }) : undefined }), e);
let bad = 0; const all = []; const T = (name, ok, info = '') => { if (!ok) bad++; console.log((ok ? 'pass ' : 'FAIL ') + name + (info ? '  [' + info + ']' : '')); };
const body = async r => { const t = await r.text(); all.push(t + JSON.stringify([...r.headers])); return JSON.parse(t || '{}'); };

let e = env(), r = await ask(e), j = await body(r);
T('our site gets a signed address', r.status === 200 && j.ok && /^wss:/.test(j.signed_url) && j.max_sec === 300, r.status + ' max ' + j.max_sec + ' s');
T('the answer may not be stored by browsers or proxies', r.headers.get('Cache-Control') === 'no-store' && r.headers.get('Access-Control-Allow-Origin') === 'https://play.example');
T('the key went to the voice service only', calls.length === 1 && calls[0].key === KEY && /agent_id=agent_pretend/.test(calls[0].u));
let n = calls.length; r = await ask(e, { origin: 'https://evil.example' }); j = await body(r);
T('another site is refused and the voice service is not called', r.status === 403 && calls.length === n && !r.headers.get('Access-Control-Allow-Origin'), r.status + ' ' + j.why);
r = await ask(e, { origin: '' }); await body(r); T('no origin at all (a script, a copy tool) is refused', r.status === 403 && calls.length === n);
r = await ask(e, { device: 'not-a-device' }); await body(r); T('a made-up phone id is refused', r.status === 400 && calls.length === n);
r = await ask(e, { method: 'OPTIONS' }); T('the browser\'s pre-check is answered', r.status === 204 && r.headers.get('Access-Control-Allow-Methods') === 'POST, OPTIONS');
r = await ask(e, { path: '/other' }); await body(r); T('other paths do not exist', r.status === 404);

e = env(); const st = []; for (let i = 0; i < 5; i++) { r = await ask(e); st.push(r.status); await body(r); }
T('one phone: 3 talks a day, then a kind stop', st.join() === '200,200,200,429,429', st.join());
e = env({ DEVICE_PER_DAY: 99, IP_PER_DAY: 4 }); st.length = 0; for (let i = 0; i < 6; i++) { r = await ask(e, { device: i.toString(16).padStart(32, '0') }); st.push(r.status); await body(r); }
T('one home network: limit holds even with new phone ids', st.join() === '200,200,200,200,429,429', st.join());
e = env({ DEVICE_PER_DAY: 99, IP_PER_DAY: 99, DAY_BUDGET_MIN: 12 }); st.length = 0; n = calls.length; for (let i = 0; i < 4; i++) { r = await ask(e, { device: i.toString(16).padStart(32, '0'), ip: '10.0.1.' + i }); st.push(r.status); j = await body(r); }
T('money cap: 12 minutes a day at 5 a talk = 2 talks for everybody, then stop', st.join() === '200,200,429,429' && j.why === 'budget' && calls.length === n + 2, st.join() + ' ' + j.why);
T('the store holds only counters under hashed names, for 2 days', [...e.KV.m.keys()].every(k => /^(d|i):\d{4}-\d\d-\d\d:[a-f0-9]{32}$|^g:\d{4}-\d\d-\d\d$/.test(k)) && [...e.KV.m.values()].every(v => /^\d+$/.test(v)) && e.KV.m.ttl === 172800 && ![...e.KV.m.keys()].some(k => /10\.0\.1\./.test(k)), [...e.KV.m.keys()].length + ' keys');
e = env({ VOICE_OFF: '1' }); n = calls.length; r = await ask(e); j = await body(r); T('the off switch stops everything at once', r.status === 503 && j.why === 'off' && calls.length === n);
e = env({ ELEVEN_KEY: '' }); r = await ask(e); j = await body(r); T('not set up = a clear refusal, not a crash', r.status === 503 && j.why === 'setup');
upstream = 'down'; e = env(); r = await ask(e); j = await body(r); T('voice service down: short refusal, nothing counted', r.status === 502 && j.why === 'service' && e.KV.m.size === 0);
upstream = 'bad'; e = env(); r = await ask(e); j = await body(r); T('voice service says no: short refusal, nothing counted', r.status === 502 && e.KV.m.size === 0);
T('the key never appears in any answer or header', !all.some(t => t.includes(KEY)), all.length + ' answers checked');
console.log(bad ? `FAILED ${bad}` : 'ALL VOICE-GATE CHECKS PASS'); process.exit(bad ? 1 : 0);
