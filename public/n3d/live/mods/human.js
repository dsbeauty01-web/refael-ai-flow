/* human.js: real viseme lips for a character that carries the 15 Meta/Oculus visemes (page c=nova-h, the human Nova test). 28 Dec 2026, lane n11.
   Page json: "mods": ["human"], "human": { "lines": "../../human/lines.json", "button": "Hear her talk", "tap": true, "gain": 1, "brow": 0.4, "tail": 1 } (all optional).
   lines.json = word timings of recorded lines: { "<line>": { "w": [[word, start, end], ...] } } (made by tools/n3d/human/align.py).
   For every `say` of a line that has word timings, the words are turned into visemes (wordVisemes below) and the 15 viseme shapes are driven
   directly; the engine's own 9-shape mouth is overwritten for that line only. A line without timings, and live voice, keep the engine's mouth.
   The same wordVisemes() can take the live voice's letter timings later (they are exact; these word timings are estimates).
   A model with the bones Tail1, Tail2, Tail3 gets a ponytail that swings after the head (tail: 0 = off; off when the phone asks for less motion).
   Never throws at load: missing data = red banner. Cost: no draw calls, 15 numbers a picture. Debug: window.HUMAN. */
const V = ['sil', 'PP', 'FF', 'TH', 'DD', 'kk', 'CH', 'SS', 'nn', 'RR', 'aa', 'E', 'I', 'O', 'U'];
/* how wide each shape is played, and how long it likes to be (weight inside a word) */
const LV = { PP: 1, FF: .95, TH: .8, DD: .6, kk: .6, CH: .85, SS: .7, nn: .6, RR: .7, aa: .9, E: .8, I: .75, O: .9, U: .9 }, LEN = { PP: .8, FF: .9, TH: .9, DD: .6, kk: .6, CH: 1, SS: .9, nn: .7, RR: .8, aa: 1.6, E: 1.3, I: 1.2, O: 1.6, U: 1.4 };
/* whole words that the letter rules get wrong (the short words of her lines) */
const WORDS = { i: 'aa I', "i'm": 'aa I PP', "i'll": 'aa I nn', "i've": 'aa I FF', you: 'I U', your: 'I O RR', the: 'TH E', to: 'DD U', one: 'U aa nn', "one's": 'U aa nn SS', come: 'kk aa PP', some: 'SS aa PP', love: 'nn aa FF', loved: 'nn aa FF DD', dance: 'DD aa nn SS', dancing: 'DD aa nn SS I nn', called: 'kk O nn DD', watch: 'U aa CH', was: 'U aa SS', what: 'U aa DD', with: 'U I TH', me: 'PP I', we: 'U I', be: 'PP I', been: 'PP I nn', nova: 'nn O FF aa', yo: 'I O', hi: 'aa I', show: 'CH O U', wave: 'U E FF', groove: 'kk RR U FF', waiting: 'U E DD I nn', are: 'aa RR', there: 'TH E RR', here: 'I RR', okay: 'O kk E', do: 'DD U', go: 'kk O U', so: 'SS O U', no: 'nn O U', of: 'aa FF', have: 'aa FF', said: 'SS E DD', move: 'PP U FF', who: 'U', two: 'DD U', every: 'E FF RR I', little: 'nn I DD nn', right: 'RR aa I DD', know: 'nn O U' };
const VOW = 'aeiouy';
export function wordVisemes(word) {
  const w = word.toLowerCase().replace(/[^a-z']/g, ''); if (!w) return []; if (WORDS[w]) return WORDS[w].split(' ');
  const o = [], put = v => { if (v && o[o.length - 1] !== v) o.push(v); }; let i = 0;
  while (i < w.length) {
    const c = w[i], n = w[i + 1] || '', n2 = w[i + 2] || '', last = i === w.length - 1, three = c + n + n2, two = c + n;
    if (three === 'igh') { put('aa'); put('I'); i += 3; continue; } if (three === 'tch') { put('CH'); i += 3; continue; } if (three === 'ing' && i > 0) { put('I'); put('nn'); i += 3; continue; }
    if (two === 'th') { put('TH'); i += 2; continue; } if (two === 'sh' || two === 'ch') { put('CH'); i += 2; continue; } if (two === 'ph') { put('FF'); i += 2; continue; } if (two === 'wh') { put('U'); i += 2; continue; } if (two === 'ck' || two === 'qu') { put('kk'); if (two === 'qu') put('U'); i += 2; continue; } if (two === 'ng') { put('nn'); i += 2; continue; }
    if (two === 'oo' || two === 'ou' || two === 'ew' || two === 'ue') { put('U'); i += 2; continue; } if (two === 'ow') { put('O'); put('U'); i += 2; continue; } if (two === 'ee' || two === 'ea' || two === 'ie') { put('I'); i += 2; continue; } if (two === 'ai' || two === 'ay' || two === 'ey') { put('E'); put('I'); i += 2; continue; } if (two === 'oi' || two === 'oy') { put('O'); put('I'); i += 2; continue; } if (two === 'au' || two === 'aw') { put('O'); i += 2; continue; } if (two === 'oa') { put('O'); i += 2; continue; }
    if (c === "'") { i++; continue; }
    if (VOW.includes(c)) {
      const magic = n && !VOW.includes(n) && n2 === 'e' && i + 2 === w.length - 1;   /* a-consonant-e at the end: "wave", "time", "home" */
      if (c === 'e' && last && o.length && w.length > 2) { i++; continue; }            /* the quiet e */
      if (c === 'a') { if (magic) { put('E'); put('I'); } else put('aa'); } else if (c === 'e') put('E'); else if (c === 'i') { if (magic) { put('aa'); put('I'); } else put('I'); }
      else if (c === 'o') { put('O'); if (magic) put('U'); } else if (c === 'u') put(magic ? 'U' : 'aa'); else if (c === 'y') put(i === 0 ? 'I' : last && w.length <= 3 ? 'aa' : 'I');
      i++; continue; }
    put({ p: 'PP', b: 'PP', m: 'PP', f: 'FF', v: 'FF', t: 'DD', d: 'DD', k: 'kk', g: 'kk', q: 'kk', x: 'kk', s: 'SS', z: 'SS', n: 'nn', l: 'nn', r: 'RR', w: 'U', j: 'CH', c: 'eiy'.includes(n) ? 'SS' : 'kk' }[c]); i++;   /* h: no shape of its own */
  }
  return o;
}
/* words with times -> [[start, end, shape, level]] */
export function track(words) {
  const T = [];
  for (const [word, a, b] of words) { const vs = wordVisemes(word); if (!vs.length) continue; const sum = vs.reduce((s, v) => s + LEN[v], 0); let t = a;
    for (const v of vs) { const d = (b - a) * LEN[v] / sum; T.push([t, t + d, v, LV[v] * (/[!?]/.test(word) ? 1.08 : 1)]); t += d; } }
  return T;
}
export async function make(API) {
  const cfg = Object.assign({ lines: '../../human/lines.json', button: 'Hear her talk', tap: true, lead: .07, fade: .055, brow: .4, gain: 1, tail: 1 }, API.CFG.human), S = { lines: {}, cur: null, w: {}, brow: 0, said: 0 }; window.HUMAN = S; S.wordVisemes = wordVisemes; S.track = track;
  const banner = t => { const d = document.createElement('div'); d.textContent = t; d.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:99;background:#c0182b;color:#fff;font:700 14px system-ui;padding:8px 12px;text-align:center'; document.body.appendChild(d); };
  try { const r = await fetch(new URL(cfg.lines, import.meta.url)); if (!r.ok) throw new Error(r.status); S.lines = await r.json(); } catch (e) { banner('Human Nova: the word timings did not load (' + cfg.lines + '). Her mouth uses the simple shapes.'); }
  const names = V.map(v => 'viseme_' + v), has = API.faces.length && names.every(n => API.faces[API.faces.length - 1].morphTargetDictionary[n] !== undefined);
  if (!has) banner('Human Nova: this model has no viseme shapes. Her mouth cannot move.');
  for (const n of names) S.w[n] = 0;
  API.on('say', e => { const l = S.lines[e.n]; S.said++; S.cur = l && l.w ? { n: e.n, t0: API.clock, T: track(l.w), d: e.d, words: l.w, wi: 0 } : null; });
  API.on('saycut', () => { S.cur = null; });
  /* the test page: one button, she says her lines (the engine's own tap script does the talking) */
  if (cfg.tap && API.CFG.on && API.CFG.on.tap && !API.FILM) { const b = document.createElement('button'); b.id = 'hbtn'; b.textContent = cfg.button; b.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:max(34px,env(safe-area-inset-bottom));z-index:5;font:800 22px/1 inherit;font-family:inherit;border:0;border-radius:999px;padding:16px 34px;background:#ffd23f;color:#34205f;cursor:pointer';
    b.onclick = () => { API.$('c').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); b.textContent = 'Again'; }; document.body.appendChild(b); }
  /* the ponytail (bones Tail1..3 of this model) follows the head late: one soft weight at its tip */
  const T3 = API.T, TB = ['Tail1', 'Tail2', 'Tail3'].map(n => API.B[n]).filter(Boolean), TS = { on: TB.length === 3 && !!API.B.Head && cfg.tail > 0 && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) };
  if (TS.on) { const H = API.B.Head; API.root.updateMatrixWorld(true); const tipW = TB[2].getWorldPosition(new T3.Vector3()), rootW = TB[0].getWorldPosition(new T3.Vector3()); TS.rest = TB.map(b => b.quaternion.clone()); TS.tipL = H.worldToLocal(tipW.clone()); TS.dirL = H.worldToLocal(tipW.clone()).sub(H.worldToLocal(rootW.clone())); TS.len = tipW.distanceTo(rootW); TS.dirL.normalize(); TS.p = tipW.clone(); TS.v = new T3.Vector3(); TS.g = new T3.Vector3(); TS.o = new T3.Vector3(); TS.ax = new T3.Vector3(); TS.q = new T3.Quaternion(); TS.hq = new T3.Quaternion(); TS.inv = new T3.Quaternion(); }
  function tail(dt) { const H = API.B.Head; H.updateWorldMatrix(true, false); TS.g.copy(TS.tipL); H.localToWorld(TS.g); const n = Math.max(1, Math.round(dt / .012)), h = dt / n;
    for (let i = 0; i < n; i++) { TS.v.addScaledVector(TS.o.copy(TS.g).sub(TS.p), 60 * h).multiplyScalar(Math.exp(-7 * h)); TS.p.addScaledVector(TS.v, h); }
    TS.o.copy(TS.p).sub(TS.g); const L = TS.o.length(), max = TS.len * .5; if (L > max) { TS.o.multiplyScalar(max / L); TS.p.copy(TS.g).add(TS.o); } if (!(L < 9)) { TS.p.copy(TS.g); TS.v.set(0, 0, 0); return; }
    H.getWorldQuaternion(TS.hq); TS.o.applyQuaternion(TS.inv.copy(TS.hq).invert());                     /* the lag, seen from the head */
    const a = Math.min(.6, TS.o.length() / TS.len) * cfg.tail; TS.ax.crossVectors(TS.dirL, TS.o); if (TS.ax.lengthSq() < 1e-10) { TB.forEach((b, i) => b.quaternion.copy(TS.rest[i])); return; } TS.ax.normalize();
    TS.inv.identity(); TB.forEach((b, i) => { const ax = TS.o.copy(TS.ax).applyQuaternion(TS.inv); b.quaternion.copy(TS.q.setFromAxisAngle(ax, a * [.25, .4, .5][i])).multiply(TS.rest[i]); TS.inv.premultiply(TS.q.copy(TS.rest[i]).invert()); }); }
  const dict = () => API.faces[API.faces.length - 1].morphTargetDictionary, inf = n => { const f = API.faces[API.faces.length - 1], i = dict()[n]; return i === undefined ? 0 : f.morphTargetInfluences[i]; };
  return {
    after(dt) {
      if (TS.on && dt > 0) tail(dt);
      if (!has) return; if (S.hold) { const D = dict(); for (const k in D) API.mo(k, S.hold[k] || 0); return; }   /* test tool: one face held still */
      const c = S.cur, tgt = {}; let on = false;
      if (c) { const t = API.clock - c.t0 + cfg.lead; if (t > c.d + .3) S.cur = null; else { on = true;
          for (const [a, b, v, lv] of c.T) { if (t < a - cfg.fade || t > b + cfg.fade) continue; const k = Math.min(1, (t - a + cfg.fade) / (2 * cfg.fade), (b + cfg.fade - t) / (2 * cfg.fade)); tgt['viseme_' + v] = Math.max(tgt['viseme_' + v] || 0, k * lv * cfg.gain); }
          while (c.wi < c.words.length && c.words[c.wi][1] <= t) { const w = c.words[c.wi][0]; if (c.wi === 0 || /[!?]$/.test(w)) S.brow = 1; c.wi++; } } }
      if (on || S.fadeOut > 0) { S.fadeOut = on ? .25 : S.fadeOut - dt;
        for (const n of names) { S.w[n] = API.ease(S.w[n], tgt[n] || 0, n === 'viseme_PP' ? 38 : 26, dt); API.mo(n, S.w[n]); } API.mo('jawOpen', Math.min(.3, ((S.w.viseme_aa || 0) * .16 + (S.w.viseme_O || 0) * .08 + (S.w.viseme_E || 0) * .06) * cfg.gain)); }
      S.brow = API.ease(S.brow, 0, 4.5, dt); if (S.brow > .02) { const k = S.brow * cfg.brow; API.mo('browInnerUp', Math.max(inf('browInnerUp'), k)); API.mo('browOuterUpLeft', Math.max(inf('browOuterUpLeft'), k * .8)); API.mo('browOuterUpRight', Math.max(inf('browOuterUpRight'), k * .8)); }
    }
  };
}
