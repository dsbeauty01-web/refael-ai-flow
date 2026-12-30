/* [n20, 30 Dec 2026] THE LIVE VOICE LINE IN ITS OWN THREAD. The socket, the microphone sound (straight from the sound thread, never over the page), the answers to pings and the watch over tools and the
   connection live here. The page may stand still for a moment; the line does not. On 30 Dec, on his laptop, all of this waited for the page: words came 8 s late and two tools were never answered.
   In:  { open: { n, url } } · { send: { n, text } } · { tool: { n, id, text } } · { close: { n, code, reason } } · { mic: { port, rate } } · { on } · { rate } · { hb }
   Out: { n, ev: 'open' | 'close' | 'msg' | 'dead' | 'auto', ... } · { lv: [when, loudness, seconds, not zero] } · { st: { buf, rx, gap, gaps, sec } } once a second */
const SK = {}, TOOL_MS = 230 /* a tool is answered within .3 s, whatever the page is doing */, DEAD = 3 /* s without a sign from the service while sound is sent: measured, the service is never silent for more than 1.3 s */;
let cur = 0, mic = null, micRate = 48000, inRate = 16000, on = false, hb = Date.now(), carry = new Float32Array(0), pos = 0, lastIn = 0, gap = 0, gaps = 0, sec = 0, ring = [], ringOn = 0, gate = true, gateTo = 0, pre = [], floor = .004, saved = 0, skipped = 0, sentN = 0, okAt = 0;
const wall = () => performance.timeOrigin + performance.now(), b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 4096) s += String.fromCharCode.apply(null, u8.subarray(i, i + 4096)); return btoa(s); }, unb64 = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
/* what the service hears when the page is too slow: true at that moment, and nothing about pages or tools in it */
const AUTO = { pick_game: () => 'Opening it now. Say one short happy line about it, no question.', set_name: p => 'Saved. Call the child ' + String(p.name || '').replace(/[^\p{L}'-]/gu, '').slice(0, 16) + '. Go on.', remember: () => 'Saved.', cheer: () => 'Done.', start_game: () => 'Started. Wait for its [GAME] note.' };
const tx = (s, o) => { if (s.ws.readyState !== 1) return false; s.ws.send(typeof o === 'string' ? o : JSON.stringify(o)); s.txAt = wall(); return true; };
function open({ n, url }) {
  const s = SK[n] = { n, ws: null, ok: false, rx: wall(), tools: {}, sent: 0, dead: false, bufAt: 0 }; cur = n; let w; try { w = s.ws = new WebSocket(url, ['convai']); } catch (e) { delete SK[n]; return postMessage({ n, ev: 'close', code: 1006, reason: String(e.message || e) }); }
  w.onopen = () => postMessage({ n, ev: 'open' });
  w.onclose = e => { for (const id in s.tools) clearTimeout(s.tools[id]); delete SK[n]; postMessage({ n, ev: 'close', code: e.code, reason: e.reason, quiet: Math.round(wall() - s.rx) }); };
  w.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } s.rx = wall(); s.sent = 0;
    if (m.type === 'ping') { tx(s, { type: 'pong', event_id: (m.ping_event || {}).event_id }); return postMessage({ n, ev: 'msg', m }); }
    if (m.type === 'conversation_initiation_metadata') { s.ok = true; okAt = wall(); const f = /^pcm_(\d+)$/.exec((m.conversation_initiation_metadata_event || {}).user_input_audio_format || 'pcm_16000'); if (f) inRate = +f[1]; replay(s); }
    if (m.type === 'client_tool_call') { const c = m.client_tool_call || {}, id = c.tool_call_id; s.tools[id] = setTimeout(() => { if (!(id in s.tools)) return; delete s.tools[id]; const r = (AUTO[c.tool_name] || (() => 'Done.'))(c.parameters || {}); tx(s, { type: 'client_tool_result', tool_call_id: id, result: r, is_error: false }); postMessage({ n, ev: 'auto', name: c.tool_name, result: r }); }, TOOL_MS); }
    if (m.type === 'audio' && m.audio_event && m.audio_event.audio_base_64) { const u = unb64(m.audio_event.audio_base_64), pcm = u.buffer.slice(0, u.length & ~1); m.audio_event.audio_base_64 = ''; return postMessage({ n, ev: 'msg', m, pcm }, [pcm]); }
    postMessage({ n, ev: 'msg', m }); };
}
/* what he said while the line was dead is not lost: the last seconds are kept and sent again on the new line, if there was a voice in them */
function replay(s) { const R = ring.filter(r => r.at > ringOn && ringOn); ring = []; if (!ringOn) return; ringOn = 0; let v = 0; for (const r of R) if (r.rms > .012) v += r.n / inRate; if (v < .25) return; for (const r of R) tx(s, { user_audio_chunk: r.d }); postMessage({ n: s.n, ev: 'replayed', sec: +(R.length * 2048 / micRate).toFixed(1) }); }
function feed(inp) {
  const t = wall(); if (lastIn) { const g = t - lastIn; if (g > 300) gaps++; gap = Math.max(gap, g); } lastIn = t; if (!on) { carry = new Float32Array(0); pos = 0; return postMessage({ lv: [t, 0, 0, 0] }); }
  const r = micRate / inRate, a = new Float32Array(carry.length + inp.length); a.set(carry); a.set(inp, carry.length); const n = Math.max(0, Math.floor((a.length - pos) / r)), out = new Int16Array(n); let e = 0;
  for (let i = 0; i < n; i++) { const s0 = pos + i * r, k1 = Math.min(a.length, Math.ceil(s0 + r)); let sum = 0, c = 0; for (let k = Math.floor(s0); k < k1; k++) { sum += a[k]; c++; } const v = c ? sum / c : 0; e += v * v; out[i] = Math.max(-32768, Math.min(32767, Math.round(v * 32767))); }
  const used = pos + n * r, keep = Math.floor(used); carry = a.slice(keep); pos = used - keep; if (!n) return; const rms = Math.sqrt(e / n), d = b64(new Uint8Array(out.buffer)), s = SK[cur];
  ring.push({ at: t, d, rms, n }); while (ring.length && ring[0].at < t - 9000) ring.shift();
  /* only sound that can be a voice goes out (another session's finding on the owner's phone, 30 Dec: silence alone was 340 kbit/s and filled a weak line): a quarter of a second before the sound, the sound, 1.4 s of quiet after it. A full line: old sound is left out */
  floor = rms < floor ? rms : floor + (rms - floor) * .002; if (rms > Math.max(.0035, floor * 2)) gateTo = t + 1400; pre.push([d, n]); if (gate && t > gateTo && s && s.ok && t - okAt > 1500) { while (pre.length > 6) pre.shift(); saved += n / inRate; }
  else for (const [x, k] of pre.splice(0)) { if (!s || !s.ok || s.dead) continue; if (s.ws.bufferedAmount > 24000) { skipped++; continue; } if (tx(s, { user_audio_chunk: x })) { sec += k / inRate; s.sent += k / inRate; sentN++; } }
  postMessage({ lv: [t, rms, n / inRate, e > 0 ? 1 : 0] });
}
let tick = 0; setInterval(() => { const t = wall(), s = SK[cur];
  if (s && s.ok && !s.dead && s.ws.readyState === 1) { if (s.ws.bufferedAmount > 48000) s.bufAt = s.bufAt || t; else s.bufAt = 0; const q = (t - s.rx) / 1000; if (q > DEAD && s.sent > DEAD * .5 || q > 5 /* quiet: the service still pings every 2.4 s */ || s.bufAt && t - s.bufAt > 2500) { s.dead = true; ringOn = Math.max(1, s.rx - 600); postMessage({ n: s.n, ev: 'dead', quiet: +q.toFixed(1), buf: s.ws.bufferedAmount }); } }
  if (Date.now() - hb > 45000) for (const k in SK) { try { SK[k].ws.close(1000, 'the page sleeps'); } catch (e) { } }   /* a page that has been standing for 45 s: no open line that costs money */
  if (++tick % 4 === 0) { postMessage({ st: { buf: s ? s.ws.bufferedAmount : 0, rx: s ? Math.round(t - s.rx) : 0, gap: Math.round(gap), gaps, sec: +sec.toFixed(1), saved: +saved.toFixed(1), skipped, n: sentN } }); gap = 0; gaps = 0; } }, 250);
onmessage = e => { const m = e.data; if (m.hb) { hb = Date.now(); return; } if (m.open) return open(m.open); if (m.send) { const s = SK[m.send.n]; if (s) tx(s, m.send.text); return; } if (m.tool) { const s = SK[m.tool.n]; if (s && m.tool.id in s.tools) { clearTimeout(s.tools[m.tool.id]); delete s.tools[m.tool.id]; tx(s, m.tool.text); } return; }
  if (m.close) { const s = SK[m.close.n]; if (s) { s.dead = true; if (!ringOn && m.close.again) ringOn = Math.max(1, s.rx - 600); try { s.ws.close(m.close.code || 1000, m.close.reason || ''); } catch (x) { } } return; }
  if (m.mic) { if (mic) mic.close(); mic = m.mic.port; micRate = m.mic.rate; carry = new Float32Array(0); pos = 0; lastIn = 0; mic.onmessage = ev => feed(ev.data); return; } if ('gate' in m) { gate = m.gate; return; } if ('on' in m) { on = m.on; lastIn = 0; } };
