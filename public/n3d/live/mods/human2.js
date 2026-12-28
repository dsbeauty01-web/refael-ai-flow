/* HUMAN-2 add-on (28 Dec 2026, lane n11, second look; the first look has its own mods/human.js). For a character whose face has the 15 Oculus mouth shapes (viseme_sil, viseme_PP ... viseme_U),
   like human2/nova-h2.glb. Page json: "mods": ["human2"], optional "human2": { gain, jaw, brow, lead, button, again }.
   What it does, only on a page that lists it:
   1. LIPS FROM THE WORDS. For every recorded line (`say` event) it reads the words of the line, turns them into the 15 mouth shapes
      (letters -> sounds by a short English rule list and a word list), and sets their times by the line's own mouth-cue track
      (lines.json "m": Rhubarb's A..H shapes, measured from the sound): a closed-lips cue pulls the nearest P/B/M to its time, and so on.
      The engine's own 9-shape mouth is written first; this add-on writes its 15 shapes over it while one of its lines is playing.
      Live voice (brain.js -> setMouth, no `say` event) is NOT touched: there the engine's own shapes drive the same face.
   2. Small brow lifts at the start of a phrase and on an open vowel after a pause, on top of the engine's own blink and brows.
   3. The start screen of a talk-only test page: one button, no camera question ("human2": {"button": "..."}).
   A model without the shapes = red banner (no silent fallback). No draw calls, no pictures, no sound of its own. Debug: window.HUMAN.
   [CLI-FILL] the letter rules, the word list, the strength of every shape and the easing speeds: no spec exists; set by looking at
   close-up stills of every shape on nova-h2 (tools/n3d/human2/README.md). */
export async function make(API) {
  const { CFG, $ } = API, O = Object.assign({ gain: 1, jaw: .12, brow: .3, lead: .05, button: 'Hear her talk', again: 'Say it again' }, CFG.human2 || {});
  const V15 = ['sil', 'PP', 'FF', 'TH', 'DD', 'kk', 'CH', 'SS', 'nn', 'RR', 'aa', 'E', 'I', 'O', 'U'], faces = API.faces, D = faces.length ? faces[0].morphTargetDictionary : {};
  const red = t => { let b = document.getElementById('nb-human'); if (!b) { b = document.createElement('div'); b.id = 'nb-human'; b.setAttribute('role', 'alert'); b.style.cssText = 'position:fixed;left:10px;right:10px;top:max(10px,env(safe-area-inset-top));z-index:91;background:#c62828;color:#fff;padding:12px 14px;border-radius:14px;border:2px solid #fff;font:700 16px/1.3 system-ui,sans-serif'; document.body.appendChild(b); } b.textContent = t; };
  const miss = V15.filter(v => D['viseme_' + v] === undefined);
  if (miss.length) { red('This character has no mouth shapes for speech (' + miss.length + ' of 15 missing: ' + miss.slice(0, 4).join(', ') + '). Her lips will not follow the words.'); window.HUMAN = { missing: miss }; return {}; }

  /* ---------- words -> mouth shapes ---------- */
  const WORDS = { i: 'aa I', "i'm": 'aa I PP', "i'll": 'aa I nn', "i've": 'aa I FF', hi: 'aa I', nova: 'nn O FF aa', right: 'RR aa I DD', here: 'I RR', you: 'I U', your: 'I O RR', "you're": 'I O RR', me: 'PP I', we: 'U I', he: 'I', she: 'CH I', be: 'PP I', the: 'TH E', a: 'E', to: 'DD U', do: 'DD U', "don't": 'DD O nn DD', no: 'nn O', go: 'kk O', so: 'SS O', oh: 'O', okay: 'O kk E I', whoa: 'U O', wow: 'U aa U', now: 'nn aa U', how: 'aa U', down: 'DD aa U nn', come: 'kk aa PP', some: 'SS aa PP', love: 'nn aa FF', loved: 'nn aa FF DD', move: 'PP U FF', moved: 'PP U FF DD', give: 'kk I FF', have: 'aa FF', one: 'U aa nn', two: 'DD U', what: 'U aa DD', was: 'U aa SS', of: 'aa FF', are: 'aa RR', there: 'TH E RR', where: 'U E RR', with: 'U I TH', that: 'TH aa DD', this: 'TH I SS', and: 'aa nn DD', dance: 'DD aa nn SS', back: 'PP aa kk', need: 'nn I DD', rush: 'RR aa CH', music: 'PP I U SS I kk', freeze: 'FF RR I SS', said: 'SS E DD', says: 'SS E SS', say: 'SS E I', high: 'aa I', my: 'PP aa I', by: 'PP aa I', eye: 'aa I', friend: 'FF RR E nn DD', great: 'kk RR E I DD', who: 'U', could: 'kk U DD', would: 'U DD', want: 'U aa nn DD', were: 'U E RR', does: 'DD aa SS', done: 'DD aa nn', again: 'E kk E nn', people: 'PP I PP nn', little: 'nn I DD nn', ready: 'RR E DD I', yes: 'I E SS', yesss: 'I E SS', mhm: 'PP PP', boom: 'PP U PP', ooh: 'U', ohh: 'O' };
  const VOW = 'aeiou', isV = c => !!c && VOW.includes(c), TWO = { th: 'TH', sh: 'CH', ch: 'CH', ph: 'FF', wh: 'U', ck: 'kk', ng: 'nn', qu: 'kk U', ee: 'I', ea: 'I', oo: 'U', ou: 'aa U', oi: 'O I', oy: 'O I', ai: 'E I', ay: 'E I', au: 'O', aw: 'O', oa: 'O', ue: 'U', ew: 'U', er: 'E RR', ir: 'E RR', ur: 'E RR', ar: 'aa RR', or: 'O RR', ie: 'I', ey: 'E I' },
    ONE = { b: 'PP', p: 'PP', m: 'PP', f: 'FF', v: 'FF', d: 'DD', t: 'DD', n: 'nn', l: 'nn', k: 'kk', g: 'kk', q: 'kk', x: 'kk SS', s: 'SS', z: 'SS', j: 'CH', r: 'RR', w: 'U', h: '' }, LONG = { a: 'E I', e: 'I', i: 'aa I', o: 'O', u: 'U' }, SHORT = { a: 'aa', e: 'E', i: 'I', o: 'O', u: 'aa' };
  function word(w) {
    w = w.toLowerCase().replace(/[^a-z']/g, ''); if (!w) return []; if (WORDS[w]) return WORDS[w].split(' ');
    if (w.endsWith("'s") || w.endsWith("'t") || w.endsWith("'d") || w.endsWith("'ll") || w.endsWith("'re") || w.endsWith("'ve")) { const i = w.lastIndexOf("'"); return [...word(w.slice(0, i)), ...(ONE[w[i + 1]] || 'SS').split(' ')].filter(Boolean); }
    w = w.replace(/'/g, ''); const out = [], put = s => { for (const v of s.split(' ')) if (v && out[out.length - 1] !== v) out.push(v); }, n = w.length;
    for (let i = 0; i < n; i++) {
      const c = w[i], d = w[i + 1] || '', e = w[i + 2] || '', two = c + d;
      if (w.startsWith('tch', i)) { put('CH'); i += 2; continue; } if (w.startsWith('igh', i)) { put('aa I'); i += 2; continue; } if (w.startsWith('tion', i)) { put('CH E nn'); i += 3; continue; }
      if (two === 'ow') { put(i + 2 >= n && n > 3 ? 'O' : 'aa U'); i++; continue; }
      if (TWO[two] && !(two === 'ie' && i + 2 < n) && !((two === 'er' || two === 'ar' || two === 'or' || two === 'ir' || two === 'ur') && isV(e))) { put(TWO[two]); i++; continue; }
      if (c === d && !isV(c)) continue;                                                     /* a double letter is one sound */
      if (c === 'c') { put(d === 'e' || d === 'i' || d === 'y' ? 'SS' : 'kk'); continue; }
      if (c === 'y') { put(i === 0 ? 'I' : i === n - 1 ? (n <= 3 ? 'aa I' : 'I') : 'I'); continue; }
      if (isV(c)) {
        if (c === 'e' && i === n - 1 && n > 2 && !isV(w[i - 1])) continue;                  /* the quiet e at the end of "dance" */
        if (d && !isV(d) && e === 'e' && i + 3 >= n) { put(LONG[c]); continue; }           /* "like", "make", "home" */
        if (i === n - 1 && n <= 3 && (c === 'e' || c === 'o' || c === 'i')) { put(LONG[c]); continue; }
        put(SHORT[c]); continue;
      }
      put(ONE[c] || '');
    }
    return out;
  }
  /* how long a shape likes to be (parts of a sound), and which measured cue shapes may stand for it */
  const LEN = { PP: .7, FF: .7, TH: .6, DD: .5, kk: .55, CH: .7, SS: .7, nn: .6, RR: .6, aa: 1.1, E: .9, I: .8, O: 1, U: .9 },
    FIT = { PP: 'A', FF: 'G', TH: 'BH', DD: 'BH', kk: 'BH', CH: 'B', SS: 'B', nn: 'HB', RR: 'EBH', aa: 'DC', E: 'CBD', I: 'BC', O: 'EF', U: 'FE' };
  function track(text, cues, dur) {
    /* phrases of the text, speech spans of the sound (between the rests) */
    const phr = text.split(/[.,!?;:…—]+/).map(p => p.trim().split(/\s+/).flatMap(word)).filter(p => p.length), spans = []; let a = null;
    for (let i = 0; i < cues.length; i++) { const [t, s] = cues[i]; if (s !== 'X' && a === null) a = i; if ((s === 'X' || i === cues.length - 1) && a !== null) { const end = s === 'X' ? t : dur; spans.push({ t0: cues[a][0], t1: end, c: cues.slice(a, s === 'X' ? i : i + 1) }); a = null; } }
    if (!phr.length) return []; if (!spans.length) spans.push({ t0: 0, t1: dur, c: [] });
    /* which phrase goes in which span: one to one when the counts agree, otherwise by length */
    const jobs = []; if (phr.length === spans.length) phr.forEach((p, i) => jobs.push([p, spans[i]]));
    else { const all = phr.flat(), tot = spans.reduce((q, s) => q + s.t1 - s.t0, 0), W = all.reduce((q, v) => q + LEN[v], 0); let k = 0, used = 0; for (const s of spans) { const share = (s.t1 - s.t0) / tot * W, part = []; let w = 0; while (k < all.length && (w + LEN[all[k]] / 2 <= share + 1e-6 || s === spans[spans.length - 1])) { w += LEN[all[k]]; part.push(all[k++]); } used += w; if (part.length) jobs.push([part, s]); } }
    const out = [];
    for (const [vs, sp] of jobs) {
      /* even timing by length first */
      const W = vs.reduce((q, v) => q + LEN[v], 0), T = []; let acc = 0; for (const v of vs) { T.push(sp.t0 + acc / W * (sp.t1 - sp.t0)); acc += LEN[v]; }
      /* then pull shapes to the measured cues that can stand for them (order kept): best pairing by a small table */
      const C = sp.c, n = vs.length, m = C.length, SK = .55, cost = (i, j) => (FIT[vs[i]].includes(C[j][1]) ? 0 : 2) + Math.abs(T[i] - C[j][0]) * 2.5, G = Array.from({ length: n + 1 }, () => new Float32Array(m + 1)), B = Array.from({ length: n + 1 }, () => new Uint8Array(m + 1));
      for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { if (!i && !j) continue; let best = 1e9, b = 0; if (i && G[i - 1][j] + SK < best) { best = G[i - 1][j] + SK; b = 1; } if (j && G[i][j - 1] + SK < best) { best = G[i][j - 1] + SK; b = 2; } if (i && j) { const c = G[i - 1][j - 1] + cost(i - 1, j - 1); if (c < best) { best = c; b = 3; } } G[i][j] = best; B[i][j] = b; }
      const fix = new Array(n).fill(null); for (let i = n, j = m; i || j;) { const b = B[i][j]; if (b === 3) { if (FIT[vs[i - 1]].includes(C[j - 1][1])) fix[i - 1] = C[j - 1][0]; i--; j--; } else if (b === 1) i--; else j--; }
      fix[0] = fix[0] ?? sp.t0; let last = 0; for (let i = 1; i <= n; i++) { const t = i === n ? sp.t1 : fix[i]; if (t == null) continue; if (t <= fix[last] + .02 && i < n) { fix[i] = null; continue; } const w0 = vs.slice(last, i).reduce((q, v) => q + LEN[v], 0); let ac = 0; for (let k = last; k < i; k++) { T[k] = fix[last] + ac / w0 * (t - fix[last]); ac += LEN[vs[k]]; } last = i; }
      vs.forEach((v, i) => out.push([+T[i].toFixed(3), v])); out.push([+sp.t1.toFixed(3), 'sil']);
    }
    return out;
  }

  /* ---------- playing it on the face ---------- */
  const IDX = Object.fromEntries(V15.map(v => [v, D['viseme_' + v]])), JAW = D.jawOpen, val = Object.fromEntries(V15.map(v => [v, 0])); let jaw = 0;
  /* strength of every shape on this face, and how fast the mouth gets there (lips that close must close in time) */
  const AMP = Object.assign({ sil: 0, PP: 1, FF: .9, TH: .8, DD: .75, kk: .7, CH: .85, SS: .8, nn: .7, RR: .8, aa: .9, E: .85, I: .8, O: .95, U: .95 }, O.amp || {}), RATE = { PP: 42, FF: 34, aa: 22, O: 22, U: 24 }, OPEN = { aa: 1, E: .45, O: .5, I: .2 };
  const set = (i, v) => { if (i !== undefined) for (const f of faces) f.morphTargetInfluences[i] = v; }, add = (n, v) => { const i = D[n]; if (i !== undefined) for (const f of faces) f.morphTargetInfluences[i] += v; };
  let cur = null, browT = -9, browK = 0; const H = window.HUMAN = { O, AMP, word, track, hold: null, get line() { return cur; }, said: [] };
  API.on('say', d => { const l = API.LINES[d.n]; if (!l || !l.m || !l.t || d.by === 'sign') { cur = null; return; } const tr = track(l.t, l.m, l.d); cur = tr.length ? { n: d.n, t0: API.clock, d: l.d, tr } : null; H.said.push({ n: d.n, at: +API.clock.toFixed(2), shapes: tr.length }); });
  API.on('saycut', () => { cur = null; });
  /* start screen of a talk-only page: one button, no camera question */
  if (O.button && $('go') && !API.FILM) { const b = document.createElement('button'); b.id = 'hgo'; b.textContent = O.button; b.onclick = () => $('nocam').click(); $('cam').style.display = 'none'; $('nocam').style.display = 'none'; $('go').appendChild(b); API.on('done', () => { b.textContent = O.again; }); }
  return {
    after(dt) {
      if (H.hold) { for (const v of V15) set(IDX[v], H.hold[v] || 0); for (const k in H.hold) if (D[k] !== undefined && !IDX[k]) set(D[k], H.hold[k]); return; }
      let tgt = null, t = 0; if (cur) { t = API.clock - cur.t0 + O.lead; if (t > cur.d + .25 || !API.talking) cur = null; }
      if (cur) { tgt = 'sil'; let at = -1; for (let i = 0; i < cur.tr.length; i++) if (cur.tr[i][0] <= t) { tgt = cur.tr[i][1]; at = i; } else break;
        if (at >= 0 && at !== cur.at) { const prev = cur.at >= 0 ? cur.tr[cur.at][1] : 'sil'; cur.at = at; if (prev === 'sil' && tgt !== 'sil' || tgt === 'aa' && t - browT > .9) { browT = t + cur.t0; browK = prev === 'sil' ? 1 : .6; } } }
      const any = cur || V15.some(v => val[v] > .004) || jaw > .004; if (!any) return;                       /* silent and at rest: the engine's own face stays as it is */
      for (const v of V15) { if (v === 'sil') continue; const g = v === tgt ? AMP[v] * O.gain : 0, k = g > val[v] ? (RATE[v] || 28) : 16; val[v] += (g - val[v]) * (1 - Math.exp(-k * dt)); set(IDX[v], val[v]); }
      set(IDX.sil, 0); const jg = tgt && OPEN[tgt] ? OPEN[tgt] * O.jaw * O.gain : 0; jaw += (jg - jaw) * (1 - Math.exp(-20 * dt)); if (JAW !== undefined) set(JAW, jaw);
      const bk = Math.max(0, 1 - (API.clock - browT) / .55) * browK * O.brow; if (bk > 0) { const e = Math.sin(Math.min(1, (API.clock - browT) / .12) * Math.PI / 2) * bk; add('browInnerUp', e * .6); add('browOuterUpLeft', e * .45); add('browOuterUpRight', e * .45); }
    }
  };
}
