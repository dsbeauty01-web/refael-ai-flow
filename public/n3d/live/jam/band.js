/* THE BAND OF THE JAM (lane n75): one clock for everything that is heard and seen. A part of the music starts on an exact place of the sound clock, so no join can stumble, whatever the picture does.
   parts: groove (96 a minute, four layers) -> last bar (claps that already count 128) -> HIS freeze song (live/freeze3, rounds 1 to 3, cut by his own song.js, not changed) -> wave (128, four layers, as long as it is needed) -> finale (one piece) -> groove again, soft, under the card.
   beat() = the beat that is sounding now; mt() = the beat he HEARS now (a loudspeaker by radio is late, the picture waits for it). The engine's own beat is kept equal, so lanterns, friends and faces follow.
   Film and tests have no sound: then the page's clock is the clock, and every event is written to BAND.log, from which the film's sound is built (tools/n3d/jam/mix.py). */
import { lay } from '../freeze3/song.js';
import { sfx, NAMES } from './sfx.js';
const G = { a0: 1, a1: 1.05, a2: 1, a3: 1, afill: 1, w0: 1, w1: .95, w2: 1, w3: 1, f: .92, song: 1.0 };
export function makeBand(API, D) {
  const S = window.BAND = { log: [], part: '', bps: 1.6, t0: 0, ok: {}, err: [], buf: {}, V: {}, lines: [] }, AC = () => API.FILM ? null : API.AC, now = () => { const c = AC(); return c ? c.currentTime : API.clock; };
  const url = f => new URL(f, D).href, J = f => fetch(url(f)).then(r => { if (!r.ok) throw new Error(f + ' ' + r.status); return r.json(); });
  let M = null, P = null, VO = null, nodes = {}, bus = null, fxBus = null, cut = -1; const LV = {};
  const put = (op, d) => { S.log.push({ op, t: +now().toFixed(4), ...d }); if (S.log.length > 4000) S.log.shift(); };
  /* ---- files. Small ones with the page, the sound in the order in which it is needed, each part while the one before plays ---- */
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext, dec = API.FILM || !OAC ? null : new OAC(1, 1, 44100), raw = f => fetch(url(f)).then(r => { if (!r.ok) throw new Error(f + ' ' + r.status); return r.arrayBuffer(); });
  const tick = b => { const a = b.getChannelData(0), n = Math.min(a.length, Math.round(b.sampleRate * .35)); let m = 0; for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(a[i])); for (let i = 0; i < n; i++) if (Math.abs(a[i]) > m * .5) return i / b.sampleRate; return 0; };   /* every browser unpacks an mp3 with a little silence of its own length: the tick at the start is the ruler */
  const slice = (b, at, d) => { const o = dec.createBuffer(1, Math.max(1, Math.round(d * b.sampleRate)), b.sampleRate), i = Math.max(0, Math.round(at * b.sampleRate)); o.copyToChannel(b.getChannelData(0).subarray(i, i + o.length), 0); return o; };
  const need = {}, get = (n, f) => need[n] || (need[n] = (async () => { if (!dec) { S.ok[n] = 1; return; } for (let k = 0; ; k++) try { await f(); S.ok[n] = 1; return; } catch (e) { if (k >= 2) { S.err.push(n + ': ' + (e && e.message || e)); throw e; } await new Promise(r => setTimeout(r, 800)); } })());
  const two = async (n, f) => { const b = await dec.decodeAudioData(await raw(f)); S.buf[n] = b; b.__tick = tick(b); };
  S.base = Promise.all([J('music.json').then(j => { M = j; }), J('plan.json').then(j => { P = S.plan = j; }), J('voice.json').then(j => { VO = j; for (const n in j.lines) S.V[n] = { ...j.lines[n] }; })]);
  S.load = { voice: () => get('voice', async () => { await S.base; const b = await dec.decodeAudioData(await raw('voice.mp3')), t = tick(b); for (const n in S.V) S.V[n].buf = slice(b, t + S.V[n].at - .004, S.V[n].d + .03); }), a: () => get('a', () => two('a', 'a.mp3')), b: () => get('b', () => two('b', 'b.mp3')),
    song: () => get('song', async () => { await S.base; const b = await dec.decodeAudioData(await raw('song.mp3')), sr = b.sampleRate, src = Array.from({ length: Math.min(2, b.numberOfChannels) }, (_, c) => b.getChannelData(c)); let nb = null; lay(src, sr, P, n => { nb = dec.createBuffer(src.length, n, sr); return src.map((_, c) => nb.getChannelData(c)); }); S.buf.song = nb; }) };
  S.first = async () => { try { await S.base; await Promise.all([S.load.a(), S.load.voice()]); } catch (e) { } }; S.later = async () => { for (const n of ['song', 'b']) try { await S.load[n](); } catch (e) { } };
  const SF = {}; S.cook = async () => { if (!dec) return; for (const n of NAMES) { const a = sfx(n, 24000), b = dec.createBuffer(1, a.length, 24000); b.copyToChannel(a, 0); SF[n] = b; await new Promise(r => setTimeout(r, 0)); } };
  /* ---- the places in the files ---- */
  const LOOP = { a: 16, w: 32 }, where = n => { if (n === 'song') return { b: S.buf.song, off: 0 }; const m = M[n], b = S.buf[m.f]; return { b, off: b ? b.__tick + m.at : 0, d: m.d }; };
  const wire = () => { const c = AC(); if (!c || bus) return; bus = c.createGain(); bus.connect(API.out()); fxBus = c.createGain(); fxBus.gain.value = .9; fxBus.connect(API.out()); };
  /* start one piece at the sound time `at`, from its own beat `b0` */
  function piece(n, at, b0, bps, loop, k) { LV[n] = k; put('play', { n, at: +at.toFixed(4), b0, bps, loop: loop || 0, k: +(k * (G[n] || 1)).toFixed(3) }); const c = AC(); if (!c) { nodes[n] = {}; return; } wire(); const w = where(n); if (!w.b) { S.err.push('late: ' + n); nodes[n] = { late: { at, b0, bps, loop } }; return; } const s = c.createBufferSource(), v = c.createGain(); s.buffer = w.b; if (loop) { s.loop = true; s.loopStart = w.off; s.loopEnd = w.off + loop / bps; } v.gain.value = k * (G[n] || 1); s.connect(v).connect(bus); const t = Math.max(at, c.currentTime + .004), late = t - at; s.start(t, w.off + b0 / bps + late); nodes[n] = { s, v }; }
  S.catchUp = () => { const c = AC(); if (!c) return; for (const n in nodes) { const l = nodes[n].late; if (!l || !where(n).b || c.currentTime < l.at - .05) continue; const el = (c.currentTime + .03 - l.at) * l.bps + l.b0, k = LV[n]; delete nodes[n]; piece(n, c.currentTime + .03, l.loop ? el % l.loop : el, l.bps, l.loop, k); } };
  function stop(n, at, fade = .02) { const o = nodes[n]; if (!o) return; delete nodes[n]; put('stop', { n, at: +at.toFixed(4), fade }); if (o.s) try { o.v.gain.cancelScheduledValues(at); o.v.gain.setTargetAtTime(0, at, fade / 2); o.s.stop(at + fade * 4 + .05); } catch (e) { } }
  S.layer = (n, k = 1, sec = .25, at = 0) => { if (LV[n] === k) return; LV[n] = k; const o = nodes[n], t = Math.max(at, now()); put('gain', { n, at: +t.toFixed(4), k: +(k * (G[n] || 1)).toFixed(3), sec }); if (o && o.v) o.v.gain.setTargetAtTime(k * (G[n] || 1), t, sec / 3); };
  S.level = n => LV[n] || 0;
  /* ---- which part sounds. go(part, {at: sound time}) ---- */
  const KIND = { groove: { bps: 1.6, L: ['a0', 'a1', 'a2', 'a3'], loop: LOOP.a }, fill: { bps: 1.6, L: ['afill'] }, song: { bps: 128 / 60, L: ['song'] }, wave: { bps: 128 / 60, L: ['w0', 'w1', 'w2', 'w3'], loop: LOOP.w }, finale: { bps: 128 / 60, L: ['f'] } };
  let next = null; S.go = (part, o = {}) => { const K = KIND[part], at = o.at ?? now() + .06, b0 = o.b0 || 0; for (const n in { ...nodes }) stop(n, at, o.fade ?? .03); K.L.forEach((n, i) => piece(n, at, b0, K.bps, K.loop, o.k ? o.k[i] ?? 0 : i ? 0 : 1)); next = { part, at, b0, bps: K.bps }; S.follow(); return at; };
  /* the engine's beat is set when the new part really begins */
  S.follow = () => { S.catchUp(); if (!next || now() < next.at - .002) return; S.part = next.part; S.bps = next.bps; S.t0 = next.at - next.b0 / next.bps; next = null; S.sync(); };
  S.sync = () => { API.useSong({ id: 'jam', off: Math.max(0, now() - S.t0), len: 1e7, bps: S.bps, vol: 1 }); API.play(); };
  S.beat = () => (now() - S.t0) * S.bps; S.timeOf = b => S.t0 + b / S.bps; S.next = (n, from = S.beat()) => Math.ceil((from + .12) / n - 1e-6) * n; S.lag = () => { const c = AC(); return c ? Math.min(.25, Math.max(0, c.outputLatency || c.baseLatency || 0)) : 0; }; S.mt = () => S.beat() - S.lag() * S.bps; S.running = () => !!S.part;
  S.off = (sec = 1) => { const t = now(); for (const n in { ...nodes }) stop(n, t, sec); S.part = ''; next = null; API.halt(); };
  API.on('under', d => { put('duck', { k: d.k }); if (bus) bus.gain.setTargetAtTime(d.k, AC().currentTime, d.k < 1 ? .05 : .22); });
  API.on('resume', () => { if (S.part) S.sync(); });
  /* ---- her voice goes through the engine's one mouth; Rio has his own ---- */
  S.say = (n, pr = 1) => { const l = S.V[n]; if (!l) return 0; if (cut >= 0 && pr < 2 && API.clock < cut) return 0; const w = API.say('j_' + n, pr, { t: l.t, m: l.m, d: l.d, buf: l.buf, by: 'jam' }); if (w) { S.lines.push([+(API.clock + w - l.d).toFixed(2), n, l.d]); put('say', { n, at: +(now() + w - l.d).toFixed(4) }); } return w; };
  API.on('saycut', d => put('cut', { n: String(d.n).slice(2) })); S.rest = s => { cut = API.clock + s; };
  S.other = (n, g = 1) => { const l = S.V[n]; if (!l) return 0; put('say', { n, at: +now().toFixed(4), g }); S.lines.push([+API.clock.toFixed(2), n, l.d]); const c = AC(); if (c && l.buf && !API.MUTE) { wire(); const s = c.createBufferSource(), v = c.createGain(); s.buffer = l.buf; v.gain.value = 1.1 * g; s.connect(v).connect(fxBus); s.start(); } return l.d; };
  /* a word that must lie exactly on a beat ("Freeze!"): laid on the sound clock itself */
  S.wordAt = (n, at) => { const l = S.V[n]; if (!l) return; put('say', { n, at: +at.toFixed(4), g: 1.05 }); S.lines.push([+(API.clock + at - now()).toFixed(2), n, l.d]); const c = AC(); if (c && l.buf && !API.MUTE) { wire(); const s = c.createBufferSource(), v = c.createGain(); s.buffer = l.buf; v.gain.value = 1.2; s.connect(v).connect(API.out()); s.start(Math.max(c.currentTime, at - .02)); } };
  S.sfx = (n, g = 1, at = 0) => { put('sfx', { n, g, at: +(at || now()).toFixed(4) }); API.fire('snd', { n: 'jam_' + n, g }); const c = AC(); if (!c || !SF[n]) return; wire(); const s = c.createBufferSource(), v = c.createGain(); s.buffer = SF[n]; v.gain.value = g; s.connect(v).connect(fxBus); s.start(at ? Math.max(c.currentTime, at) : 0); };
  return S;
}
