/* ROBOT PLAYERS, page side (n9, 28 Dec 2026). Loaded after test/page.js (QA), games/bench_page.js (makePlayer) and qa/doll.js (DOLL).
   BODY: the robot decides the TRUE pose of a pretend child (33 points), paints the dummy into a pretend camera picture, and the page's
   REAL tracker (MediaPipe Pose, the page's own model file) looks at that picture. What the tracker finds goes down the page's real camera path.
   So nothing of the detection is bypassed, and the true pose is known: hits and misses can be counted.
   ROBOT.body(spec, films) -> starts it.  spec = { game: 'up'|'wave'|'freeze'|'energy'|'door', wide: bool (laptop camera 640x480), view, amp, slow,
     spec: {...makePlayer options}, holds: ['hold'|'move'|'gone', ...], rests: [[t0, t1], ...] (stands still), room: [[t0, t1, {zoom, cx, cy, dx, away, light, noise, messy}], ...],
     direct: true = the true points go to the page WITHOUT the tracker (only for comparing; the report says where this is used) }
   VOICE in a game: ROBOT.speak(text, seconds, at) puts a finished phrase into the page's free hearing layer (listen.js) through the pretend recognizer.
   TRUTH: ROBOT.T = samples of what the dummy really did; ROBOT.judged = every judged moment with what the page decided and what was true. */
(() => {
  const R = window.ROBOT = { T: [], judged: [], said: [], cues: [], perf: [], lost: [], spec: null, track: { n: 0, found: 0, err: [], ms: [] }, taps: [] };
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), now = () => __n.now;
  const bodyY = l => { const hip = -1.5 + .22 * l.knees + .10 * l.hips, chest = hip + 1.5 + .09 * l.ribs; return { ank: -3.6, knee: (hip - 3.6) / 2, hip, sh: chest + .13 * l.shoulders, ear: chest + .85, nose: chest + .95 + .07 * l.head }; };
  const PARTS = ['knees', 'hips', 'ribs', 'shoulders', 'head'];
  let real = null;
  R.tracker = async () => { if (real) return real; const mp = await import(location.origin + '/mp/vision_bundle.mjs'), fsr = await mp.FilesetResolver.forVisionTasks(location.origin + '/mp/wasm');
    real = await mp.PoseLandmarker.createFromOptions(fsr, { baseOptions: { modelAssetPath: new URL('puppet/pose.task', location.href.replace(/[^/]*$/, '')).href, delegate: 'CPU' }, runningMode: 'VIDEO', numPoses: 1 }); return real; };

  R.body = (spec, films) => {
    const o = R.spec = { game: 'up', amp: 1, view: 'mid', room: [], rests: [], holds: [], fps: 18, ...spec }, wide = !!o.wide, desk = /^desk/.test(o.view);
    const cw = wide || desk ? 640 : 480, ch = wide || desk ? 480 : 640, cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; for (const [k, v] of [['videoWidth', cw], ['videoHeight', ch], ['readyState', 4]]) Object.defineProperty(cv, k, { value: v });
    const g = cv.getContext('2d', { willReadFrequently: true }); let seed = o.seed || 5; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - .5);
    /* ---- the true pose ---- */
    let gen, lifts = Object.fromEntries(PARTS.map(p => [p, 0])), active = false, holdPlan = '';
    const inRest = t => o.rests.some(r => t >= r[0] && t < r[1]);
    if (o.game === 'up') {
      const A = cw / ch, sw = R.upSw = desk ? .30 : wide ? .085 : .097, y0 = desk ? .62 : wide ? .30 : .42, REST = bodyY(lifts);
      const at = (x, y, v = .95) => ({ x: .5 + x * sw / A + rnd() * .003, y: y0 - y * sw + rnd() * .003, z: 0, visibility: v });
      gen = () => { const t = now(), wv = __n.wv, st = wv && wv.st; let l = Object.fromEntries(PARTS.map(p => [p, 0]));
        if (wv && wv.robotY && !inRest(t)) { const y = wv.robotY(), task = st.task, hip = y.hip + 1.5, chest = y.sh; /* robotY gives heights; turn them back into the five lifts */
          const ps = task ? (task.parts === 'all' ? PARTS : task.parts) : []; const kn = ps.includes('knees'), hp = ps.includes('hips'), den = (kn ? .22 : 0) + (hp ? .10 : 0);
          const hipL = den ? cl(hip / den, 0, 1.2) : 0; if (kn) l.knees = hipL; if (hp) l.hips = hipL; const ch0 = y.hip + 1.5; l.ribs = ps.includes('ribs') ? cl((y.ear - .85 - ch0) / .09, 0, 1.2) : 0; const chest2 = y.ear - .85; l.shoulders = ps.includes('shoulders') ? cl((y.sh - chest2) / .13, 0, 1.2) : 0; l.head = ps.includes('head') ? cl((y.nose - chest2 - .95) / .07, 0, 1.2) : 0; }
        for (const p of PARTS) l[p] = l[p] < .15 || (o.skip || []).includes(p) /* parts this child does not move (or no camera could see) */ ? 0 : l[p] * o.amp; lifts = l; active = PARTS.some(p => l[p] > .25);
        const y = bodyY(l), sway = Math.sin(t * .7) * .04, k = Array.from({ length: 33 }, () => at(0, 0, 0)), arm = .0;
        k[0] = at(sway, y.nose); k[7] = at(.2 + sway, y.ear); k[8] = at(-.2 + sway, y.ear); k[11] = at(.5 + sway, y.sh); k[12] = at(-.5 + sway, y.sh);
        k[13] = at(.62 + sway, y.sh - .75); k[14] = at(-.62 + sway, y.sh - .75); k[15] = at(.6 + sway, y.sh - 1.45); k[16] = at(-.6 + sway, y.sh - 1.45);
        k[23] = at(.3 + sway * .5, y.hip); k[24] = at(-.3 + sway * .5, y.hip); k[25] = at(.3, y.knee); k[26] = at(-.3, y.knee); k[27] = at(.3, y.ank); k[28] = at(-.3, y.ank);
        for (const [a, b] of [[17, 15], [19, 15], [21, 15], [18, 16], [20, 16], [22, 16], [29, 27], [31, 27], [30, 28], [32, 28]]) k[a] = { ...k[b] }; return k; };
    } else {
      const view = o.view, mk = s => makePlayer({ game: o.game === 'door' ? 'energy' : o.game, view, fps: 1000, ...s }, films), base = o.game === 'door' ? { kind: 'stand' } : (o.spec || {});
      if (o.game === 'freeze') { const A = mk({ hold: 'star', ...base }), B = mk({ kind: 'moving', dance: base.dance || 'hype' }), S = mk({ kind: 'moving', dance: 'sway' });
        gen = () => { const i = (R.holdI || window.P.i || 1) - 1, plan = o.holds[i] || o.holdsRest || 'hold', holding = window.P.n === 'hold';   /* the hold's number comes from the `freeze` event (the rebuilt Freeze has 8 holds) */ holdPlan = plan; const src = inRest(now()) ? S : holding && plan === 'move' ? B : holding && plan === 'gone' ? null : A; active = !inRest(now()); if (!src) return null; const r = src.landmarker.detectForVideo(src.video, now() * 1000); return r.landmarks[0] || null; };
      } else { const A = mk(base), S = o.game === 'wave' ? mk({ kind: 'stand' }) : mk({ kind: 'stand' });
        gen = () => { const rest = inRest(now()), src = rest ? S : A; active = !rest && !/^(stand|gone)$/.test(base.kind || ''); const r = src.landmarker.detectForVideo(src.video, now() * 1000); return r.landmarks[0] || null; }; }
    }
    /* a laptop camera (wide picture) that sees a standing child: the tall-picture points set into the wide picture, same height */
    const toWide = k => wide && !desk && o.game !== 'up' ? k.map(p => ({ ...p, x: .5 + (p.x - .5) * .5625 })) : k;
    /* ---- the room: too close, too far, half out, gone, dark ---- */
    const roomAt = t => { let r = {}; for (const [a, b, c] of o.room) if (t >= a && t < b) r = { ...r, ...c }; return r; };
    const place = (k, r) => { if (!k || r.away) return null; const z = r.zoom || 1, cx = r.cx ?? .5, cy = r.cy ?? .4, dx = r.dx || 0; if (z === 1 && !dx) return k; return k.map(p => { const x = cx + (p.x - cx) * z + dx, y = cy + (p.y - cy) * z; return { ...p, x, y, visibility: x < -.02 || x > 1.02 || y < -.02 || y > 1.02 ? Math.min(p.visibility, .1) : p.visibility }; }); };
    /* ---- one camera picture: paint, let the real tracker look ---- */
    let lastT = -9, lastOut = { landmarks: [] }, truth = null, ts = 0, cond = {};
    const lm = { detectForVideo(v, t) { const tt = now(); if (tt - lastT < 1 / o.fps - 1e-4) return lastOut; lastT = tt; cond = roomAt(tt); const k0 = gen(); truth = k0 ? place(toWide(k0), cond) : null;
        DOLL.paint(g, cw, ch, truth, { light: cond.light, noise: cond.noise, room: cond.messy || o.messy ? 'messy' : 'day' });
        if (o.direct) { lastOut = { landmarks: truth ? [truth] : [] }; return lastOut; }
        const t0 = performance.now(); let res; try { res = real.detectForVideo(cv, ts += 56); } catch (e) { res = { landmarks: [] }; R.track.fail = String(e).slice(0, 120); } R.track.ms.push(performance.now() - t0); R.track.n++;
        const d = res.landmarks && res.landmarks[0];
        /* DECLARED BYPASS, Up Groove only: the tracker does not see a drawn dummy shrug or lift its chin (measured: it gives back 6% of the shoulder lift and none of the chin lift,
           knees and hips 63%). So for these two parts the true small lift is added to the tracker's own points. Everything else is the tracker's. `assist: false` = without. */
        if (d && truth && o.game === 'up' && o.assist !== false && (lifts.shoulders || lifts.head)) { const a = .13 * lifts.shoulders * R.upSw; d[11].y -= a; d[12].y -= a; d[0].y -= .07 * lifts.head * R.upSw; R.track.assist = (R.track.assist || 0) + 1; }
        if (d && truth) { if (d[11].visibility > .4 && d[12].visibility > .4) R.track.found++; if (R.track.n % 6 === 0) { const sw = Math.hypot((truth[11].x - truth[12].x) * cw, (truth[11].y - truth[12].y) * ch) || 1, e = {}; for (const j of [0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26]) if (truth[j].visibility > .5 && truth[j].x > 0 && truth[j].x < 1 && truth[j].y > 0 && truth[j].y < 1) e[j] = +(Math.hypot((truth[j].x - d[j].x) * cw, (truth[j].y - d[j].y) * ch) / sw).toFixed(3); R.track.err.push(e); } }
        else if (d && !truth) R.track.ghost = (R.track.ghost || 0) + 1;
        lastOut = res; return res; } };
    R.cv = cv; R.truth = () => truth; R.cond = () => cond; R.lifts = () => lifts; R.active = () => active && !!truth; R.holdPlan = () => holdPlan;
    R.paint = () => DOLL.paint(g, cw, ch, truth, { light: cond.light, noise: cond.noise, room: cond.messy || o.messy ? 'messy' : 'day' });
    QA.person = { paint: R.paint, seen: 0, calls: 0, fps: o.fps, spec: o, video: cv };
    __n.fake(cv, lm);
  };

  /* ---- what the dummy truly did, sampled 5 times a second; what the page decided, at every decision ---- */
  let sT = -9, lastEmpty = 0, recent = [];           // recent = [t, lifts{}, active, present, cond]
  const win = (sec, f) => recent.filter(r => r[0] >= now() - sec).some(f);
  R.sample = () => { const t = now(); if (!R.spec) return; if (t - sT < .1) return; sT = t; const l = R.lifts ? { ...R.lifts() } : {}, pres = !!(R.truth && R.truth()), c = R.cond ? R.cond() : {};
    recent.push([t, l, R.active ? R.active() : false, pres, c]); while (recent.length && recent[0][0] < t - 12) recent.shift();
    if (R.T.length === 0 || t - R.T[R.T.length - 1][0] >= .5) R.T.push([+t.toFixed(1), window.P.n + (window.P.i || ''), pres ? 1 : 0, R.active && R.active() ? 1 : 0, Object.keys(c).join('+') || '']);
    /* Up Groove: a judged count that counted nothing shows as st.empty going up */
    const wv = __n.wv, st = wv && wv.st; if (st && R.spec.game === 'up' && st.task && typeof st.empty === 'number') { if (st.empty > lastEmpty) { const part = st.task.parts === 'all' ? 'all' : st.task.parts.join('+'); R.judged.push({ t: +t.toFixed(2), game: 'up', part, page: 'no', true: truthUp(st.task.parts), cond: condNow() }); } lastEmpty = st.empty; } };
  const condNow = () => { const k = new Set(); for (const r of recent) if (r[0] >= now() - 1.5) { for (const c in r[4]) k.add(c); if (!r[3]) k.add('gone'); } return [...k].join('+'); };
  const truthUp = parts => { const ps = parts === 'all' ? PARTS : parts; let m = 0; for (const r of recent) if (r[0] >= now() - .95) for (const p of ps) m = Math.max(m, r[1][p] || 0); return m >= .6 ? 'did' : m >= .2 ? 'small' : 'no'; };
  R.wire = () => { const api = __n.api, G = () => R.spec && R.spec.game;
    api.on('lift', d => { if (!R.spec) return; const t = +now().toFixed(2), g = G(); let tr; if (d.part === 'freeze' || d.part === 'energy') return;   /* the hold and the level are judged once, by `held` and `level` */
      if (g === 'up') tr = truthUp(d.part === 'hips' && __n.wv.st.task && __n.wv.st.task.parts === 'all' ? 'all' : [d.part]);
      else tr = win(2.5, r => r[2]) ? (R.spec.small || R.spec.amp < .6 || (R.spec.spec || {}).amp < .6 ? 'small' : 'did') : 'no';
      R.judged.push({ t, game: g, part: d.part, grade: d.grade, page: 'yes', true: tr, cond: condNow() }); });
    api.on('miss', d => { if (!R.spec) return; const g = G(); if (g === 'up' || d.part === 'freeze' || d.part === 'energy') return; R.judged.push({ t: +now().toFixed(2), game: g, part: d.part, why: d.why, page: 'no', true: win(6, r => r[2]) ? (R.spec.small || R.spec.amp < .6 || (R.spec.spec || {}).amp < .6 ? 'small' : 'did') : 'no', cond: condNow() }); });
    api.on('freeze', d => { R.holdI = (d && d.i) || (R.holdI || 0) + 1; });
    api.on('held', d => { if (!R.spec || G() !== 'freeze') return; const plan = R.holdPlan(); R.judged.push({ t: +now().toFixed(2), game: 'freeze', part: 'hold ' + d.i, page: d.good === true ? 'yes' : d.good === false ? 'no' : 'not measured', true: plan === 'hold' ? 'did' : 'no', plan, m: d.m, danced: d.danced, cond: condNow() }); });
    api.on('level', d => { if (!R.spec) return; R.judged.push({ t: +now().toFixed(2), game: 'energy', part: 'level ' + d.n, page: 'yes', true: win(5, r => r[2]) ? (R.spec.small ? 'small' : 'did') : 'no', cond: condNow() }); });
    api.on('win', () => { if (!R.spec) return; R.judged.push({ t: +now().toFixed(2), game: G(), part: 'WIN', page: 'yes', true: win(12, r => r[2]) ? 'did' : 'no', cond: condNow() }); });
    for (const n of ['lost', 'found', 'near', 'still', 'cue', 'camlost', 'pause', 'resume', 'listen', 'heard', 'voice', 'told']) api.on(n, d => { R.lost.push([+now().toFixed(2), n, JSON.stringify(d || {}).slice(0, 140)]); if (/^(lost|found|near|cue)$/.test(n)) QA.mark(n, d && d.part || ''); /* something the child can see happened */ });
    api.on('say', d => R.said.push({ t: +now().toFixed(2), n: d.n, d: +(d.d || 0).toFixed(2), text: d.t || '', by: d.by || '', pres: !!(R.truth && R.truth()), act: win(8, r => r[2]), cond: condNow() }));
  };

  /* ---- the voice of the pretend child inside a game: a finished phrase for the page's free hearing layer ---- */
  const plan = [];
  R.speak = (text, sec, at, wav, rude) => plan.push({ at, text, sec, wav, st: 0, rude });
  R.tap = (sel, at, note) => plan.push({ at, tap: sel, note, st: 0 });
  R.heard = [];
  R.voiceTick = () => { const t = now(); if (__n.api.talking) R.quietSince = t; for (const u of plan) { if (u.st === 0 && t >= u.at && !u.tap && !u.rude && (__n.api.talking || t - (R.quietSince || 0) < .45) && t < u.at + 12) { if (__n.api.talking) R.quietSince = t; continue; } /* a polite child waits until she has finished (at most 12 s) */
      if (u.st === 0 && t >= u.at) { u.st = 1; if (!u.tap) u.at = t;
        if (u.tap) { const e = typeof u.tap === 'function' ? u.tap() : document.querySelector(u.tap); const ok = !!(e && !e.hidden && !e.disabled && e.offsetParent !== null); if (ok) e.click(); R.taps.push({ t: +t.toFixed(2), tap: u.note || String(u.tap), ok, part: window.P.n }); u.st = 3; continue; }
        u.t0 = t; u.talking0 = __n.api.talking; u.music = !!__n.api.song(); u.part = window.P.n; if (window.FAKE && FAKE.live) FAKE.interim(u.text.split(' ')[0]); }
      if (u.st === 1 && t >= u.at + u.sec) { u.st = 2; u.t1 = t; u.talking1 = __n.api.talking; const mic = window.LISTEN ? LISTEN.on : false, n0 = (window.CHAT ? CHAT.lines.length : 0), a0 = window.LISTEN ? (LISTEN.acts || []).length : 0, d0 = window.LISTEN ? (LISTEN.dropped || 0) : 0; let sent = false; if (window.FAKE && FAKE.live) { sent = FAKE.final(u.text, .92); }
        R.heard.push(u.rec = { t0: +u.t0.toFixed(2), t1: +u.t1.toFixed(2), text: u.text, wav: u.wav, part: u.part, mic, sent, overHer: !!(u.talking0 || u.talking1), music: u.music, n0, a0, d0, answer: null }); } }
    /* her answer. The hearing layer's own record says what it did with the phrase: an action (name, pick, again, help, ...), "unknown" (she says she did not get it),
       or nothing at all ("round" = a dance round ignores words, "unknown quiet" = she said "didn't get that" less than 20 s ago, dropped = she was talking). Only a line that starts after the phrase is an answer. */
    for (const h of R.heard) if (h.line && !h.voice && t - h.t1 < 5) { const v = R.said.find(x => /^k_/.test(x.n) && x.t >= h.t1 - .05); if (v) h.voice = v.n + ' ' + (v.t - h.t1).toFixed(1) + ' s'; }   /* was the answer also SAID, and when */
    for (const h of R.heard) if (h.answer === null) { const acts = window.LISTEN ? (LISTEN.acts || []).slice(h.a0) : [], norm = x => String(x || '').toLowerCase().replace(/[^a-z0-9 ]/g, '').trim(), a = acts.find(x => norm(x[2]) === norm(h.text)), did = a ? a[1] : '', quietly = /^(round|unknown quiet|twice)$/.test(did);
      if (a && a[3]) { h.answer = +Math.max(0, a[0] - h.t1).toFixed(2); h.did = did; h.line = 'on the screen: ' + a[3]; continue; }   /* [n13] her answer stands in his bubble at once; the voice, if any, comes in the next gap */
      if (a && !quietly) { const s = R.said.find(x => x.t >= h.t1 - .05) , m = QA.mouth.find(x => x[0] >= h.t1 - .05), first = [s && s.t, m && m[0]].filter(x => x != null).sort((p, q) => p - q)[0]; if (first != null && first - h.t1 <= 6) { h.answer = +(first - h.t1).toFixed(2); h.did = did; h.line = s && Math.abs(s.t - first) < .06 ? s.n : 'chat answer'; } else if (t - h.t1 > 6) { h.answer = -1; h.did = did; h.why = 'the page took it as "' + did + '" but she said nothing'; } }
      else if (t - h.t1 > 3.2) { h.answer = -1; h.did = did; const dr = window.LISTEN ? (LISTEN.dropped || 0) - h.d0 : 0; h.why = !window.LISTEN ? 'this page has no hearing layer' : !h.mic ? 'the microphone button was off' : did === 'round' ? 'ignored: in a dance round words do nothing' : did === 'unknown quiet' ? 'ignored: she already said "I didn\'t get that" less than 20 s before' : did === 'twice' ? 'ignored as a repeat' : dr > 0 || h.overHer ? 'dropped: she was talking' : 'not heard'; } } };

  /* ---- cue lights: where they were drawn, against the half they belong to and against the true joint ---- */
  const JOINT = { knees: [25, 26], hips: [23, 24], ribs: [11, 12], shoulders: [11, 12], head: [0], hands: [15, 16] }, WJ = { wrist: [15, 16], elbow: [13, 14], shoulder: [11, 12] };
  R.cueLook = () => { const C = window.CUE; if (!C) return; const t = now(), cv = document.getElementById('yc2') && document.getElementById('yc2').style.display !== 'none' ? document.getElementById('yc2') : document.getElementById('yc'), her = document.getElementById('c').getBoundingClientRect(), his = cv.getBoundingClientRect();
    const g = cv.getContext('2d'), c = g.__cam, m = g.__m, k = R.truth && R.truth(), vid = __n.api.vid, rec = { t: +t.toFixed(1), part: window.P.n, you: {}, nova: {} };
    const inR = (x, y, r, pad = 6) => x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad;
    const toScreen = p => [his.left + p[0] / cv.width * his.width, his.top + p[1] / cv.height * his.height];
    const mapK = K => i => c && m && K && K[i] && vid ? [(c.w - (K[i].x * vid.videoWidth - c.sx) / c.Wp * c.w + m.x) * m.k, ((K[i].y * vid.videoHeight - c.sy) / c.Hp * c.h + m.y) * m.k] : null, trueAt = mapK(k), seenAt = mapK(__n.pl.pts);
    const bodyH = () => { const a = trueAt(0), b = trueAt(27) || trueAt(23); return a && b ? Math.abs(b[1] - a[1]) || 1 : 1; };
    const list = L => (Array.isArray(L) ? L : [L]).filter(p => p && isFinite(p.x) && isFinite(p.y));
    /* which true joint a light belongs to. Knee, hip, shoulder and hand bands sit ON the joint. Two sit beside it on purpose (tools/n3d/CUES.md): the chest hoop between shoulders and hips,
       the crown above the head. For those two the robot checks the side-to-side place and that the light is on the right stretch of the body. Wave: six places j0..j5, left to right on the screen. */
    const WAVEJ = { j0: 15, j1: 13, j2: 11, j3: 12, j4: 14, j5: 16 }, midOf = (at, a, b) => { const p = at(a), q = at(b); return p && q ? [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2] : null; };
    for (const part in (C.you || {})) { const pts = list(C.you[part]); pts.forEach((p, i) => { const q0 = m ? [(p.x + m.x) * m.k, (p.y + m.y) * m.k] : [p.x, p.y], s = toScreen(q0), rr = { in: inR(s[0], s[1], his), on: !!p.on }, H = bodyH();
        if (k && R.spec.game !== 'wave' /* the Wave draws its own close picture of the arm; its place map is not exposed, so only "inside the half" is checked there */) for (const [name, at] of [['off', trueAt], ['offSeen', seenAt]]) { let d = null;
          if (part === 'ribs') { const a = midOf(at, 11, 12), b = midOf(at, 23, 24); if (a && b) { d = Math.abs(q0[0] - (a[0] + b[0]) / 2); if (name === 'offSeen') rr.place = q0[1] > Math.min(a[1], b[1]) - H * .03 && q0[1] < Math.max(a[1], b[1]) + H * .03 ? 'between shoulders and hips' : 'NOT between shoulders and hips'; } }
          else if (part === 'head') { const a = at(0), sh = midOf(at, 11, 12); if (a && sh) { d = Math.abs(q0[0] - a[0]); if (name === 'offSeen') rr.place = q0[1] < a[1] + H * .02 && a[1] - q0[1] < Math.abs(sh[1] - a[1]) * 1.6 ? 'on top of the head' : 'NOT on top of the head'; } }
          else { const js = WAVEJ[part] != null ? [WAVEJ[part]] : JOINT[part] || WJ[part]; if (js) { const cand = js.map(at).filter(Boolean); if (part === 'hips' && pts.length === 1 && cand.length === 2) d = Math.hypot(q0[0] - (cand[0][0] + cand[1][0]) / 2, q0[1] - (cand[0][1] + cand[1][1]) / 2); else for (const q of cand) d = Math.min(d ?? 1e9, Math.hypot(q0[0] - q[0], q0[1] - q[1])); } }
          if (d != null && d < 1e8) rr[name] = +(d / H * 100).toFixed(1); }
        rec.you[part + (pts.length > 1 ? i : '')] = rr; }); }
    for (const part in (C.nova || {})) { const pts = list(C.nova[part]); pts.forEach((p, i) => { rec.nova[part + (pts.length > 1 ? i : '')] = { in: inR(p.x, p.y, her, 10) }; }); }
    if (!R.cueRaw && Object.keys(C.you || {}).length) R.cueRaw = JSON.stringify({ you: C.you, m, c, cv: [cv.width, cv.height], his: [his.left, his.top, his.width, his.height], t0: k && trueAt(0), t11: k && trueAt(11), t25: k && trueAt(25) }).slice(0, 900);
    if (Object.keys(rec.you).length || Object.keys(rec.nova).length) R.cues.push(rec); };

  /* ---- words on a face: her face (from her head bone) and HIS face (the dummy's true head in his half) under any text or button ---- */
  R.faces = {}; R.faceLook = () => { const bx = QA.boxes(true), cv = document.getElementById('yc2') && document.getElementById('yc2').style.display !== 'none' ? document.getElementById('yc2') : document.getElementById('yc'), his = cv.getBoundingClientRect(), g = cv.getContext('2d'), c = g.__cam, m = g.__m, k = R.truth && R.truth(), vid = __n.api.vid;
    if (c && m && k && vid && document.body.classList.contains('split') && window.P.n !== 'done') { const at = i => [his.left + (c.w - (k[i].x * vid.videoWidth - c.sx) / c.Wp * c.w + m.x) * m.k / cv.width * his.width, his.top + ((k[i].y * vid.videoHeight - c.sy) / c.Hp * c.h + m.y) * m.k / cv.height * his.height], a = at(11), b = at(12), sw = Math.hypot(a[0] - b[0], a[1] - b[1]), hd = at(0); if (hd[1] > his.top && hd[1] < his.bottom && hd[0] > his.left && hd[0] < his.right) bx['his face'] = [hd[0] - sw * .4, hd[1] - sw * .5, hd[0] + sw * .4, hd[1] + sw * .45].map(Math.round); }
    const hit = (a, b) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 4 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 4;
    for (const f of ['face', 'his face']) if (bx[f]) for (const k2 in bx) { if (k2[0] === '_' || k2 === f || k2 === 'face' || k2 === 'his face' || k2 === 'the player' || k2 === 'you') continue; if (hit(bx[f], bx[k2])) { const key = k2 + ' over ' + (f === 'face' ? 'HER face' : 'HIS face'); if (!R.faces[key]) R.faces[key] = [+now().toFixed(1), window.P.n, (document.getElementById(k2) || {}).textContent ? document.getElementById(k2).textContent.trim().slice(0, 50) : '']; } } };
  /* ---- hook the robot into every step of the test clock ---- */
  R.hook = () => { if (R.hooked) return; R.hooked = true; R.wire(); const tick0 = QA.tick; let cueT = 0; QA.tick = dt => { R.voiceTick(); const r = tick0(dt); R.sample(); if (now() >= cueT) { cueT = now() + .5; try { if (window.CUE) R.cueLook(); R.faceLook(); } catch (e) { R.cueErr = String(e).slice(0, 200); } } return r; }; };
  /* how long one picture takes HERE (software drawing on a test server: not a phone number), and what the picture costs (the same on every machine) */
  R.cost = n => { const out = [], info = __n.renderer.info; __n.renderer.render = QA.R0; for (let i = 0; i < n; i++) { const t0 = performance.now(); step(1 / 30); out.push(performance.now() - t0); } __n.renderer.render = () => { }; out.sort((a, b) => a - b); const r = { ms: +out[out.length >> 1].toFixed(0), worst: +out[out.length - 1].toFixed(0), calls: (window.stats || {}).calls || 0, tris: (window.stats || {}).tri || 0, t: +now().toFixed(0), part: window.P.n }; R.perf.push(r); return r; };
  R.result = () => { const tr = R.track, med = a => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[b.length >> 1] : null; }, err = {}; for (const e of tr.err) for (const j in e) (err[j] = err[j] || []).push(e[j]); for (const j in err) err[j] = [med(err[j]), Math.max(...err[j])];
    return { judged: R.judged, said: R.said, heard: R.heard, taps: R.taps, cues: R.cues, cueRaw: R.cueRaw, faces: R.faces, perf: R.perf, lost: R.lost, T: R.T, cueErr: R.cueErr, track: { n: tr.n, found: tr.found, ghost: tr.ghost || 0, assist: tr.assist || 0, ms: tr.ms.length ? +med(tr.ms).toFixed(1) : null, fail: tr.fail, err } }; };
})();
