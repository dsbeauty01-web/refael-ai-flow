#!/usr/bin/env node
/* A stand-in for the ElevenLabs Agents WebSocket, so the brain add-on can be tested for $0. No packages, no network, no key.
   It speaks the same messages as the real service (docs + @elevenlabs/types 0.34.0, read 2026-12-27):
     page -> here : conversation_initiation_client_data · {user_audio_chunk} · pong · contextual_update · user_message · user_activity · client_tool_result
     here -> page : conversation_initiation_metadata · audio (with alignment, timed from ZERO in every chunk, like the real one) · agent_response
                    · user_transcript · interruption · ping · client_tool_call · vad_score
   Her "voice" is made here by code (tones for vowels, hiss for consonants), with exact letter timings.
   Run alone:  node mock-el.cjs [port]      then open  live.html?c=talk2&brainws=ws://127.0.0.1:<port>/v1/convai/conversation?agent_id=mock
   In a test:  const mock = require('./mock-el.cjs').start({ port, kid: ["I'm Maya", 'yes!'] })  ->  mock.log, mock.conn, mock.close() */
const http = require('http'), crypto = require('crypto');
const NUM = { 2: 'Two', 3: 'Three', 4: 'Four', 5: 'Five', 8: 'Eight', 10: 'Ten' };

/* ---- her canned voice: text -> 16-bit sound + letter timings ---- */
/* [n20] for films: MOCK_VOICE=<folder> with <sha1 of the words, 12 letters>.pcm (16-bit, 16000 a second, any free voice) makes her speak words instead of tones; the letters are spread evenly */
const spoken = (text, rate) => { const D = process.env.MOCK_VOICE; if (!D || rate !== 16000) return null; const f = require('path').join(D, crypto.createHash('sha1').update(text).digest('hex').slice(0, 12) + '.pcm'); let b; try { b = require('fs').readFileSync(f); } catch (e) { return null; }
  const pcm = new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), ms = pcm.length / 16, chars = [...text], d = ms / chars.length; return { chars, starts: chars.map((_, i) => Math.round(i * d)), durs: chars.map(() => Math.round(d)), pcm, ms }; };
function voice(text, rate) { const sp = spoken(text, rate); if (sp) return sp;
  const chars = [...text], starts = [], durs = [], F = { a: [800, 1200], e: [500, 1900], i: [320, 2300], o: [500, 900], u: [350, 800], y: [320, 2100] }; let t = 0;
  for (const c of chars) { const d = /\p{L}|\d/u.test(c) ? 65 : /[.,!?;:]/.test(c) ? 180 : 40; starts.push(t); durs.push(d); t += d; }
  const n = Math.round(t / 1000 * rate), pcm = new Int16Array(n);
  chars.forEach((c, k) => { const lo = c.toLowerCase(), a = Math.round(starts[k] / 1000 * rate), b = Math.round((starts[k] + durs[k]) / 1000 * rate), f = F[lo], isL = /\p{L}|\d/u.test(c);
    for (let i = a; i < b && i < n; i++) { const x = (i - a) / (b - a), env = Math.min(1, x * 8, (1 - x) * 8), tt = i / rate; let v = 0; if (f) v = (Math.sin(6.2832 * f[0] * tt) * .34 + Math.sin(6.2832 * f[1] * tt) * .16 + Math.sin(6.2832 * 220 * tt) * .2) * env; else if (isL) v = (Math.random() * 2 - 1) * .1 * env; pcm[i] = Math.round(v * 32767); } });
  return { chars, starts, durs, pcm, ms: t };
}
/* cut into chunks on letter borders; the timings of every chunk start again at zero (this is what the real service does) */
function chunks(v, rate, per = 9) { const out = []; for (let a = 0; a < v.chars.length; a += per) { const b = Math.min(v.chars.length, a + per), t0 = v.starts[a], t1 = b < v.chars.length ? v.starts[b] : v.ms, s0 = Math.round(t0 / 1000 * rate), s1 = Math.round(t1 / 1000 * rate), pcm = v.pcm.subarray(s0, s1);
    out.push({ b64: Buffer.from(pcm.buffer, pcm.byteOffset, pcm.byteLength).toString('base64'), ms: t1 - t0, alignment: { chars: v.chars.slice(a, b), char_start_times_ms: v.starts.slice(a, b).map(x => x - t0), char_durations_ms: v.durs.slice(a, b) } }); } return out; }

/* ---- the smallest WebSocket server (RFC 6455): text frames, ping/pong, close ---- */
function accept(req, sock) { const key = req.headers['sec-websocket-key']; if (!key) { sock.destroy(); return false; } const proto = (req.headers['sec-websocket-protocol'] || '').split(',').map(s => s.trim()).filter(Boolean);
  sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + crypto.createHash('sha1').update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64') + '\r\n' + (proto.includes('convai') ? 'Sec-WebSocket-Protocol: convai\r\n' : '') + '\r\n'); return true; }
function frame(op, data) { const p = Buffer.isBuffer(data) ? data : Buffer.from(data || ''), n = p.length, h = n < 126 ? Buffer.from([0x80 | op, n]) : n < 65536 ? Buffer.from([0x80 | op, 126, n >> 8, n & 255]) : (() => { const b = Buffer.alloc(10); b[0] = 0x80 | op; b[1] = 127; b.writeBigUInt64BE(BigInt(n), 2); return b; })(); return Buffer.concat([h, p]); }
function reader(sock, onText, onClose) { let buf = Buffer.alloc(0), parts = [];
  sock.on('data', d => { buf = Buffer.concat([buf, d]);
    for (;;) { if (buf.length < 2) return; const fin = buf[0] & 0x80, op = buf[0] & 15, masked = buf[1] & 0x80; let len = buf[1] & 127, o = 2; if (len === 126) { if (buf.length < 4) return; len = buf.readUInt16BE(2); o = 4; } else if (len === 127) { if (buf.length < 10) return; len = Number(buf.readBigUInt64BE(2)); o = 10; }
      const m = masked ? 4 : 0; if (buf.length < o + m + len) return; const p = Buffer.from(buf.subarray(o + m, o + m + len)); if (masked) { const k = buf.subarray(o, o + 4); for (let i = 0; i < p.length; i++) p[i] ^= k[i & 3]; } buf = buf.subarray(o + m + len);
      if (op === 8) { const code = p.length >= 2 ? p.readUInt16BE(0) : 1005; try { sock.write(frame(8, p.subarray(0, 2))); sock.end(); } catch (e) { } onClose(code, p.subarray(2).toString()); return; }
      if (op === 9) { sock.write(frame(10, p)); continue; } if (op === 10) continue;
      parts.push(p); if (fin) { const t = Buffer.concat(parts).toString('utf8'); parts = []; onText(t); } } });
  sock.on('close', () => onClose(1006, '')); sock.on('error', () => { }); }

function start(opt = {}) {
  const port = opt.port || 18982, rate = opt.rate || 16000, t0 = Date.now(), log = [], api = { port, log, conn: null, conns: 0, opt, t0, mic: [] /* [n20] every bit of his sound: [when it arrived, which talk, ms of sound] */, tools: [] /* [n20] every tool call: how long the page took */ };
  const L = (dir, type, d = {}) => { const e = { t: +((Date.now() - t0) / 1000).toFixed(3), dir, type, ...d }; log.push(e); if (opt.print) console.log(JSON.stringify(e)); return e; };
  const server = http.createServer((req, res) => { res.setHeader('Access-Control-Allow-Origin', '*'); res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type'); res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS'); if (req.method === 'OPTIONS') { res.statusCode = 204; return res.end(); }
    if (req.url.startsWith('/voice/start')) { let body = ''; req.on('data', d => body += d); req.on('end', () => { let device = ''; try { device = JSON.parse(body).device || ''; } catch (e) { } L('in', 'http_voice_start', { method: req.method, device_ok: /^[a-f0-9]{32}$/.test(device) }); res.setHeader('Content-Type', 'application/json'); if (opt.gate429) { res.statusCode = 429; return res.end(JSON.stringify({ ok: false, why: 'device' })); } res.end(JSON.stringify({ ok: true, signed_url: `ws://127.0.0.1:${port}/v1/convai/conversation?agent_id=mock&conversation_signature=mock-not-a-secret`, max_sec: 300 })); }); return; }   /* the shape of tools/n3d/ready/voice-gate/worker.js */
    if (req.url.startsWith('/signed-url')) { L('in', 'http_signed_url'); res.setHeader('Content-Type', 'application/json'); return res.end(JSON.stringify({ signed_url: `ws://127.0.0.1:${port}/v1/convai/conversation?agent_id=mock&conversation_signature=mock-not-a-secret` })); }
    if (req.url.startsWith('/log')) { res.setHeader('Content-Type', 'application/json'); return res.end(JSON.stringify(log)); } res.statusCode = 404; res.end('mock-el'); });
  server.on('upgrade', (req, sock) => { if (!req.url.startsWith('/v1/convai/conversation')) return sock.destroy(); if (opt.refuse) { sock.write('HTTP/1.1 403 Forbidden\r\n\r\n'); return sock.destroy(); } if (!accept(req, sock)) return;
    const c = { sock, open: true, ev: 0, turn: 1, vars: {}, name: '', timers: [], speakUntil: 0, loud: 0, quietAt: 0, spoke: 0, kidI: 0, kidQ: [], tools: {}, toolN: 0, audio: { n: 0, loud: 0, max: 0, samples: 0 }, url: req.url, proto: req.headers['sec-websocket-protocol'] || '', origin: req.headers.origin || '' }; api.conn = c; api.conns++; L('in', 'socket_open', { url: req.url, proto: c.proto });
    const send = o => { if (c.open && !c.stall) { try { sock.write(frame(1, JSON.stringify(o))); } catch (e) { } } }, clear = () => { c.timers.forEach(clearTimeout); c.timers = []; };
    /* she speaks: chunks leave faster than real time, like a real TTS stream */
    c.say = (text, o = {}) => new Promise(done => { clear(); const id = ++c.turn, v = voice(text, rate), cs = chunks(v, rate, o.per || opt.per || 9), pace = o.pace ?? opt.pace ?? 70; c.sayId = id; c.speakUntil = Date.now() + 150 + v.ms; L('out', 'say', { text, id, chunks: cs.length, ms: v.ms });
      cs.forEach((k, i) => c.timers.push(setTimeout(() => { send({ type: 'audio', audio_event: { audio_base_64: k.b64, event_id: id, ...(o.noAlign || opt.noAlign ? {} : { alignment: k.alignment }) } }); if (i === cs.length - 1) { send({ type: 'agent_response', agent_response_event: { agent_response: text, event_id: id } }); done(v.ms); } }, i * pace + (o.late && i === o.late.at ? o.late.ms : 0)))); });
    c.tool = (tool_name, parameters) => new Promise(res => { const id = 'tool_' + (++c.toolN), tc = { name: tool_name, at: Date.now(), ms: null }; api.tools.push(tc); c.tools[id] = m => { if (tc.ms === null) { tc.ms = Date.now() - tc.at; tc.result = m.result; tc.err = !!m.is_error; } res(m); }; send({ type: 'client_tool_call', client_tool_call: { tool_name, tool_call_id: id, parameters, event_id: c.turn } }); L('out', 'client_tool_call', { tool_name, parameters }); setTimeout(() => res({ result: '(no answer from the page in 10 s)', is_error: true, timeout: true }), 10000); });
    c.transcript = t => { send({ type: 'user_transcript', user_transcription_event: { user_transcript: t, event_id: c.turn + 1 } });   /* [n13] as on the real service: his words and her answer to them carry the same number (it counted the pings before, so the page sent his line again) */ L('out', 'user_transcript', { text: t }); };
    c.interrupt = (stale = opt.stale) => { const old = c.sayId; clear(); c.speakUntil = 0; const id = ++c.turn; send({ type: 'interruption', interruption_event: opt.noIntId ? { reason: 'user' } : { event_id: id } });   /* noIntId: the shape one docs page shows */ L('out', 'interruption', { id });
      if (stale) { const k = chunks(voice('late sound', rate), rate)[0]; send({ type: 'audio', audio_event: { audio_base_64: k.b64, event_id: old, alignment: k.alignment } }); L('out', 'stale_audio', { id: old }); } };
    c.close = (code = 1000, reason = 'agent ended the call') => { if (!c.open) return; clear(); clearInterval(c.ping); const b = Buffer.alloc(2 + Buffer.byteLength(reason)); b.writeUInt16BE(code, 0); b.write(reason, 2); try { sock.write(frame(8, b)); sock.end(); } catch (e) { } c.open = false; L('out', 'close', { code, reason }); };
    c.stop = () => { c.stall = true; clear(); L('out', 'drop', { stall: true }); };   /* [n20] the line dies without closing: nothing comes back any more */
    c.drop = () => { clear(); clearInterval(c.ping); c.open = false; sock.destroy(); L('out', 'drop'); };
    /* a tiny scripted Nova, enough to play a whole visit */
    const reply = async text => { if (opt.script === false) return;
      /* [n20] real: true = in a game she answers like the real agent does since 30 Dec: one short line to him, tiny words for what the page does by itself */
      if (opt.real && c.vars.page === 'game' && c.vars.child_name !== 'unknown') { const t = text.toLowerCase(); if (/can you hear|hear me/.test(t)) return c.say('Every word, Rafi!'); if (/\bright\b/.test(t)) return c.say('Right arm!'); if (/\bleft\b/.test(t)) return c.say('Left arm!'); if (/what do i do/.test(t)) return c.say('Do it with me, right when I stop!'); if (opt.leak && /hard/.test(t)) return c.say('Okay! Here we go! No words. Just watch the screen.'); /* [n20c] what the real one said aloud on 30 Dec */ if (/hard/.test(t)) return c.say("Ooh, tricky one! Go slow, I'm with you."); if (/whose turn/.test(t)) return c.say('Your turn! I go after you.'); if (/^(next|again|slower)/.test(t)) return c.say('Okay!'); if (/^(okay|ok|yes|yeah)\W*$/.test(t)) return c.say('Mm-hm!'); return c.say("Ooh! Let's see it!"); } const nm = /(?:i'?m|i am|my name is|call me|it'?s)\s+([\p{L}'-]+)/iu.exec(text);
      const door = c.vars.page === 'door', GAME = { up: /\b(up|groove|bounce)\b/i, wave: /\bwave\b/i, freeze: /\b(freeze|statue)\b/i, energy: /\benergy\b/i }, LAB = { up: 'the Up Groove', wave: 'the Wave', freeze: 'Freeze', energy: 'Energy' };
      const EX = x => (/exactly[^:]*: "([^"]+)"/.exec(x || '') || [])[1];   /* [n18] the page hands her the exact words */
      if (nm) { const r = await c.tool('set_name', { name: nm[1] }); if (r && EX(r.result)) { c.name = nm[1]; return c.say(EX(r.result)); } if (r && /^Saved/.test(r.result)) { c.name = nm[1][0].toUpperCase() + nm[1].slice(1).toLowerCase(); return c.say(door ? `Ohh, ${c.name}! Cool name! Up Groove, Wave, Freeze, or Energy?` : `Ohh, ${c.name}! Ready to play?`); } return c.say('Ohh, say it again? What should I call you?'); }
      if (door) { const g = Object.keys(GAME).find(k => GAME[k].test(text)); if (g) { const r = await c.tool('pick_game', { game: g }); if (r && /^Opening/.test(r.result)) return c.say(`Ohh yes, ${LAB[g]}! Let's go!`); return c.say('Say it again? Or tap a game.'); }
        if (/\b(bye|stop|have to go)\b/i.test(text)) { await c.say(`Come back whenever${c.name ? ', ' + c.name : ''}, I'll be here.`); return setTimeout(() => c.close(), 200); } return c.say('Hmm, which game? Up Groove, Wave, Freeze, or Energy?'); }
      if (/\b(bye|stop|have to go)\b/i.test(text)) { await c.say(`You moved so well today${c.name ? ', ' + c.name : ''}! Come back whenever, I'll be here.`); return setTimeout(() => c.close(), 200); }
      if (/\b(yes|yeah|ready|okay|ok|sure)\b/i.test(text)) { await c.say('Okay okay! Reach both hands to the sky!'); return c.tool('start_game', { game: 'hands_high' }); }
      return c.say('Ohh! Show me a move, I want to see it.'); };
    const stage = async text => { if (opt.script === false) return; if (opt.eot && c.loud >= 2) return L('out', 'waits_for_his_turn'); const m = /^\[(\w+)\]\s*(.*)$/s.exec(text); if (!m) return reply(text); const [, tag, rest] = m;
      if (tag === 'GAME') { const r = /(\d+) clean (\w+) lifts in a row/.exec(rest); if (r) { await c.say(`BOOM! ${NUM[r[1]] || r[1]} ${r[2]} lifts, all clean!`); return c.tool('cheer', { size: 'big' }); } if (/No clear move|cannot see/.test(rest)) return c.say('Hmm, come closer! Try it with me.'); if (/hands went up/.test(rest)) { await c.say('WHOA, both hands, sky high!'); return c.tool('cheer', { size: 'small' }); } if (/Streak: (\d+)/.test(rest)) return c.say(`YESSS! ${NUM[RegExp.$1] || RegExp.$1} in a row!`); return c.say('Ohh yes, I saw that one!'); }
      if (tag === 'DOOR' && opt.real && /opens in a moment|nearly there|still on its way|warm new thing/.test(rest)) { c.dn = (c.dn || 0) + 1; return c.say(/nearly/.test(rest) ? 'Here we go!' : c.dn < 2 ? 'Ooh, shake your arms out!' : ['What did you do today?', 'I love that you came to dance!', 'What is your favourite colour?', 'My feet are dancing already!'][c.dn % 4]); }
      if (tag === 'DOOR') { const ex = /exactly[^:]*: "([^"]+)"/.exec(rest); if (ex) return c.say(ex[1]); const n = /typed their name: ([\p{L}'-]+)/u.exec(rest), g = /game button: ([^.]+)\./.exec(rest); if (n) { c.name = n[1]; return c.say(`Ohh, ${n[1]}! Cool name! Up Groove, Wave, Freeze, or Energy?`); } if (g) return c.say(`Ohh yes, ${g[1]}! Let's go!`); return c.say('Okay okay! Up Groove, Wave, Freeze, or Energy?'); }
      if (tag === 'NUDGE') return c.say(`Hey${c.name ? ' ' + c.name : ''}? Still there?`); if (tag === 'SAY') return c.say(rest);
      if (tag === 'BYE') { const one = /One true thing[^:]*: (.+?)\.$/.exec(rest); return c.say(`${one ? 'Today ' + one[1] + '! ' : ''}Come back whenever, I'll be here.`); } };
    reader(sock, text => { if (c.stall) return; let m; try { m = JSON.parse(text); } catch (e) { return L('in', 'bad_json'); }
      if (m.user_audio_chunk !== undefined) { const b = Buffer.from(m.user_audio_chunk, 'base64'); let e = 0; const n = b.length >> 1; for (let i = 0; i < n; i++) { const v = b.readInt16LE(i * 2) / 32768; e += v * v; } const rms = Math.sqrt(e / Math.max(1, n)), now = Date.now(); api.mic.push([now, api.conns, Math.round(n / 16)]); c.audio.n++; c.audio.max = Math.max(c.audio.max, rms); c.audio.samples += n;
        if (rms > .05) { c.audio.loud++; c.loud++; c.quietAt = 0; if (c.loud === 2) { c.spoke = now; send({ type: 'vad_score', vad_score_event: { vad_score: .93 } }); L('in', 'kid_speech_start'); if (now < c.speakUntil && opt.bargeIn !== false) c.interrupt(); } }
        else if (c.loud >= 2) { c.quietAt = c.quietAt || now; if (now - c.quietAt > (opt.eot || 500)) { /* [n20] eot: ms of QUIET SOUND the service needs before it takes his turn as finished; without that sound it waits, and answers nothing else, like the real one */ c.loud = 0; c.quietAt = 0; L('in', 'kid_speech_end'); const kid = c.kidQ.length ? c.kidQ.shift() : (opt.kid || [])[c.kidI++];   /* what the child "said": the test's next line, or the next one of the list */ if (kid !== undefined) { c.transcript(kid); setTimeout(() => reply(kid), opt.think || 0); } } } else c.loud = 0; return; }
      switch (m.type) {
        case 'conversation_initiation_client_data': c.vars = m.dynamic_variables || {}; L('in', m.type, { dynamic_variables: c.vars, override: !!m.conversation_config_override }); c.name = c.vars.child_name && c.vars.child_name !== 'unknown' ? c.vars.child_name : '';
          if (c.vars.hello_line === undefined) { send({ type: 'error', error_event: { code: 1008, error_type: 'missing_dynamic_variable', message: 'Missing required dynamic variable: hello_line' } }); return c.close(1008, 'missing_dynamic_variable'); }
          send({ type: 'conversation_initiation_metadata', conversation_initiation_metadata_event: { conversation_id: 'conv_mock_' + api.conns, agent_output_audio_format: 'pcm_' + rate, user_input_audio_format: 'pcm_16000' } });
          c.ping = setInterval(() => send({ type: 'ping', ping_event: { event_id: ++c.ev, ping_ms: 20 } }), 1500); if (opt.hello !== false) c.timers.push(setTimeout(() => c.say(c.vars.hello_line), 120)); break;
        case 'pong': L('in', 'pong', { event_id: m.event_id }); break;
        case 'contextual_update': L('in', m.type, { text: m.text }); break;          /* background only: no reply, as on the real service */
        case 'user_message': L('in', m.type, { text: m.text, during_speech: Date.now() < c.speakUntil }); setTimeout(() => stage(m.text || ''), opt.think || 0); break;
        case 'user_activity': L('in', m.type); break;
        case 'client_tool_result': L('in', m.type, { id: m.tool_call_id, result: m.result, is_error: m.is_error }); if (c.tools[m.tool_call_id]) c.tools[m.tool_call_id](m); break;
        default: L('in', 'unknown', { type: m.type });
      } }, (code, reason) => { if (c.open || code !== 1006) L('in', 'socket_closed', { code, reason }); c.open = false; clear(); clearInterval(c.ping); });
  });
  api.close = () => new Promise(r => { if (api.conn && api.conn.open) api.conn.drop(); server.close(() => r()); server.closeAllConnections && server.closeAllConnections(); });
  api.ready = new Promise((r, bad) => { server.once('error', bad); server.listen(port, '127.0.0.1', r); }); api.find = (type, dir) => log.filter(e => e.type === type && (!dir || e.dir === dir));
  return api;
}
module.exports = { start, voice, chunks };
if (require.main === module) { const port = +process.argv[2] || 18982; start({ port, print: true, kid: ["I'm Maya", 'yes!', 'bye'] }).ready.then(() => console.log(`mock ElevenLabs agent on ws://127.0.0.1:${port}/v1/convai/conversation?agent_id=mock   (signed URL: http://127.0.0.1:${port}/signed-url)`)); }
