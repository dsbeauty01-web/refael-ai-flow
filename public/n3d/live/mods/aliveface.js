/* ALIVEFACE (1 Jan 2027, lane n69): the face that is never dead. For the ORIGINAL Nova (puppet/nova.glb) and for RIO (rio-film.glb, rio-star.glb). Page json: "mods": [..., "aliveface"], LAST of the acting files (before "touchup"). ?aliveface=0 = off.
   It writes the whole face after everybody else and keeps only the sounds of the mouth (visemes, jaw) that the page made. No picture, no draw call, no file of its own.
   1. MEND: many of Nova's face shapes were empty (cheeks, outer brows, dimples). They are filled here, in memory, with real ones cut from her own shapes: half smiles, lower lids that rise with a smile, whole brows, wide eyes without worried brows, full cheeks. Who she is does not change.
   2. EYES: a world point is chosen for a reason (the child's place in the picture, the part that is taught, the light, the child in front of the phone), the eyes jump there, stay locked while the head moves, and come back. Head a little later.
   3. FEELINGS: a mood (from what the game is doing) that never stands still, and one act at a time on top (from what really happened): notice, feel, settle, let go. Never the same act twice in a row. Never sad, never negative.
   4. BLINKS with a reason.   Debug: window.AFACE. Notes and measuring tools: tools/n3d/aliveface/README.md */
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = x => { x = cl(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, ez = (a, b, r, d) => a + (b - a) * (1 - Math.exp(-r * d)), PI = Math.PI;

/* ---------- 1. mend the shapes ---------- */
function mendNova(faces, T) {
  const need = ['smileSoft', 'eyeWideLeft', 'eyeLookUpLeft', 'mouthDimpleLeft', 'browOuterUpLeft', 'cheekSquintLeft', 'noseSneerLeft', 'cheekPuff']; for (const k of need) if (faces[0].morphTargetDictionary[k] === undefined) return 'no shape ' + k;
  /* where her eyes are and how big: from the eyeballs, so another head size works too */
  let lo = [9, 9, 9], hi = [-9, -9, -9]; for (const f of faces) { const d = f.morphTargetDictionary, a = f.geometry.morphAttributes.position[d.eyeLookUpLeft], p = f.geometry.attributes.position; if (!a) return 'no eye shape'; for (let i = 0; i < p.count; i++) if (Math.abs(a.getY(i)) > .004) { const q = [p.getX(i), p.getY(i), p.getZ(i)]; for (let c = 0; c < 3; c++) { lo[c] = Math.min(lo[c], q[c]); hi[c] = Math.max(hi[c], q[c]); } } }
  const R = (hi[1] - lo[1]) / 2, ey = (lo[1] + hi[1]) / 2; if (!(R > .01 && R < .1)) return 'eyeballs not found'; const u = R / .0425, X0 = .0457 * u, Y0 = ey - .0085 * u, HW = .0300 * u, HH = .0235 * u;
  for (const f of faces) { if (f.geometry.userData.af) continue; f.geometry.userData.af = 1; const g = f.geometry, d = f.morphTargetDictionary, mp = g.morphAttributes.position, P = g.attributes.position, n = P.count, src = k => mp[d[k]], out = {}; for (const k of ['mouthDimpleLeft', 'mouthDimpleRight', 'browOuterUpLeft', 'browOuterUpRight', 'cheekSquintLeft', 'cheekSquintRight', 'noseSneerLeft', 'noseSneerRight', 'cheekPuff']) out[k] = new Float32Array(n * 3);
    const soft = src('smileSoft'), look = [src('eyeLookUpLeft'), src('eyeLookUpRight')], wide = [src('eyeWideLeft'), src('eyeWideRight')], down = [src('browDownLeft'), src('browDownRight')]; let skin = false; for (let i = 0; i < n; i += 7) if (P.getY(i) < Y0 - .15 * u) { skin = true; break; }   /* the part with the neck is the skin */
    for (let i = 0; i < n; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), j = i * 3, ball = Math.abs(look[0].getY(i)) + Math.abs(look[1].getY(i)) > .0006;
      if (!ball) { const m = ss((x / u + .018) / .036); for (let c = 0; c < 3; c++) { const v = soft.getComponent(i, c); out.mouthDimpleLeft[j + c] = v * m; out.mouthDimpleRight[j + c] = v * (1 - m); } }
      const w0 = 1 - ss((y - Y0 - .0265 * u) / (.008 * u)); for (const s of [0, 1]) { const S = s ? 'Right' : 'Left', sx = s ? -x : x; for (let c = 0; c < 3; c++) out['noseSneer' + S][j + c] = wide[s].getComponent(i, c) * w0;
        /* the whole brow goes up, the outer end a little more; the skin of the forehead goes with it and the lid fold follows a little */
        const browPart = !skin && Math.abs(down[s].getY(i)) > .006 && y > Y0 + .020 * u && !ball; if (sx > -.004 * u && z > 0) { const yy = (y - Y0) / u, kx = browPart ? 1 : ss((sx / u + .004) / .018) * (1 - ss((sx / u - .078) / .022)), ky = browPart ? 1 : yy < .036 ? ss((yy - .0235) / .0125) : 1 - ss((yy - .046) / .036), w = (browPart || skin) ? kx * ky : 0; if (w > 0) { const a = .0135 * u * (.72 + .42 * cl((sx / u - .018) / .062)); out['browOuterUp' + S][j + 1] = a * w; out['browOuterUp' + S][j + 2] = -a * w * .16; } }
        /* a smile in the eyes: the lower lid rises as one band, pinned at both corners, the cheek under it comes up and forward */
        if (skin && z > .03 * u) { const ex = (sx - X0) / HW, eh = (y - Y0) / HH, pin = Math.pow(cl(1 - ex * ex * .92), .6), wide_ = Math.exp(-((ex + .05) * (ex + .05)) / .9), lid = eh > -1.12 ? 1 - ss((eh + .62) / .5) : Math.exp(-((eh + 1.12) * (eh + 1.12)) / .5), ck = Math.exp(-((eh + 1.75) * (eh + 1.75)) / .32) * wide_ * ss((sx / u - .018) / .022); if (sx > .004 * u && eh < 0) { const a = lid * pin; out['cheekSquint' + S][j + 1] = (.0092 * a + .0030 * ck) * u; out['cheekSquint' + S][j + 2] = (.0036 * a + .0036 * ck) * u; out['cheekSquint' + S][j] = (s ? -1 : 1) * .0008 * ck * u; }
          /* held breath: round cheeks */ const px = (sx / u - .058) / .026, py = (y - Y0 + .055 * u) / (.024 * u), q = Math.exp(-px * px - py * py); if (q > .01) { const m = ss((sx / u - .030) / .018); out.cheekPuff[j] += (s ? -1 : 1) * .0135 * q * m * u; out.cheekPuff[j + 2] += .0095 * q * m * u; } } } }
    for (const k in out) { const a = mp[d[k]], b = new T.BufferAttribute(out[k], 3); b.name = a.name; mp[d[k]] = b; } g.dispose(); /* only what the card keeps is thrown away: it is sent again, with the new shapes */ }
  return ''; }
/* Rio: his outer brow shape pulled only half of the brow (it got thin). One whole brow, in the two empty "frown" shapes: he never frowns here */
function mendRio(faces, T) {
  for (const f of faces) { const g = f.geometry; if (g.userData.af) continue; g.userData.af = 1; const d = f.morphTargetDictionary, mp = g.morphAttributes.position, P = g.attributes.position, n = P.count; if (d.mouthFrownLeft === undefined || d.browOuterUpLeft === undefined) return 'no brow shape'; const hairs = f.name === 'Brows'; 
    for (const s of ['Left', 'Right']) { const a0 = mp[d['browOuterUp' + s]], lash = mp[d['eyeBlink' + s]], o = new Float32Array(n * 3); let mx = 0, y0 = 0, w0 = 0; for (let i = 0; i < n; i++) { const v = a0.getY(i); if (v > mx) mx = v; } if (mx > .003) { for (let i = 0; i < n; i++) { const v = a0.getY(i); if (v > mx * .6) { y0 += P.getY(i) * v; w0 += v; } } y0 /= w0; const sg = s === 'Left' ? 1 : -1;
        for (let i = 0; i < n; i++) { const x = P.getX(i) * sg, y = P.getY(i), z = P.getZ(i); if (x < -.006) continue; let w = 0; if (hairs) w = y > y0 - .03 && Math.abs(lash.getY(i)) < .003 ? 1 : 0; /* not the lashes */ else if (z > 0) w = ss((x + .002) / .024) * (1 - ss((x - .112) / .02)) * (y < y0 ? ss((y - y0 + .030) / .022) : 1 - ss((y - y0 - .012) / .045)); if (w > 0) { const a = .0115 * (.8 + .3 * cl((x - .02) / .08)) * w; o[i * 3 + 1] = a; o[i * 3 + 2] = -a * .22; } } }
      const t = mp[d['mouthFrown' + s]]; if (!t) { console.warn('aliveface: no', s, 'brow slot in', f.name, mp.length); continue; } const b = new T.BufferAttribute(o, 3); b.name = t.name; mp[d['mouthFrown' + s]] = b; } g.dispose(); }
  return ''; }

/* ---------- who they are ----------
   A face is a list of plain numbers: sm closed smile, grin smile with teeth, open laughing mouth, wow round mouth, ck smile in the eyes (lower lids, cheeks), bL bR whole brow (below 0 = down), inr inner brow, foc a working brow, wd wide eyes, lid heavy lids, puff full cheeks, side one corner higher (+ = lead side);
   hx hy hz head: nod down, turn, tilt (radians). */
const KEYS = ['sm', 'grin', 'open', 'wow', 'ck', 'bL', 'bR', 'inr', 'foc', 'wd', 'lid', 'puff', 'side', 'hx', 'hy', 'hz'], ZERO = Object.fromEntries(KEYS.map(k => [k, 0]));
const RATE = { sm: 9, grin: 9, open: 11, wow: 15, ck: 7, bL: 12, bR: 10.5, inr: 9, foc: 8, wd: 15, lid: 8, puff: 7, side: 6, hx: 6.5, hy: 5.5, hz: 4.6 }, LATE = { ck: .07, bR: .05, hx: .09, hy: .10, hz: .13, side: .04 };   /* parts do not start on one picture */
const WHO = {
  nova: { tempo: 1, head: 1, blink: 3.1,
    mood: {   /* two to four faces each; the mood walks between them, never the same one again */
      wait: [{ sm: .55, bL: .35, bR: .15, hz: .07, ck: .2 }, { sm: .75, bL: .2, bR: .25, hz: -.05, ck: .45 }, { sm: .4, bL: .15, bR: .5, hz: .09, side: -.25, wd: .15 }, { sm: .7, open: .22, bL: .4, bR: .4, ck: .4, hz: -.02 }],
      curious: [{ sm: .42, bL: .7, bR: .35, wd: .35, hz: .11, hx: .03 }, { sm: .6, bL: .5, bR: .6, wd: .25, hz: -.07, open: .15 }, { sm: .35, bL: .25, bR: .75, wd: .3, hz: .08, side: .2 }],
      show: [{ sm: .45, foc: .2, bL: .1, ck: .25, hx: .03 }, { sm: .6, bL: .4, bR: .25, ck: .35, hz: .04 }, { sm: .3, foc: .32, bR: .15, ck: .3, side: .35, hx: .04 }, { sm: .7, open: .18, bL: .45, bR: .5, ck: .4 }],
      watch: [{ sm: .5, bL: .45, bR: .25, wd: .22, hz: .06, ck: .15 }, { sm: .7, bL: .3, bR: .4, ck: .4, hz: -.05 }, { sm: .4, bL: .3, bR: .6, wd: .3, side: .25, hz: .05 }, { sm: .8, open: .25, bL: .5, bR: .5, ck: .45, wd: .1 }],
      dance: [{ sm: .9, open: .62, ck: .6, bL: .5, bR: .4, hz: .06 }, { sm: .85, ck: .75, bL: .2, bR: .55, side: .35, hz: -.07 }, { sm: .8, open: .45, bL: .75, bR: .7, wd: .3, ck: .3 }, { sm: .55, foc: .3, ck: .55, side: -.35, hz: .05 }, { sm: 1, open: .85, ck: .8, bL: .55, bR: .65 }],
      hold: [{ sm: .35, puff: .9, bL: .8, bR: .7, wd: .5, ck: .2 }, { sm: .6, puff: .55, bL: .65, bR: .95, wd: .42, ck: .45 }, { sm: .45, puff: 1, bL: .95, bR: .6, wd: .55, ck: .1, side: .3 }],
      proud: [{ sm: .9, ck: .8, bL: .35, bR: .3, hz: .09, lid: .05 }, { sm: .95, open: .5, ck: .65, bL: .5, bR: .45, hz: -.06 }, { sm: .75, ck: .6, bL: .15, bR: .4, hz: .06, side: .25 }],
      talk: [{ sm: .5, bL: .35, bR: .25, ck: .3 }, { sm: .6, bL: .2, bR: .45, ck: .35, hz: .05 }, { sm: .4, bL: .5, bR: .5, ck: .15, wd: .15, hz: -.05 }],
      gone: [{ sm: .25, bL: .6, bR: .4, wd: .35, hz: .08 }, { sm: .35, bL: .35, bR: .65, wd: .25, hz: -.09 }] },
    joy: [['beam', { sm: 1.05, open: .8, ck: .85, bL: .6, bR: .5, hx: -.05 }], ['wow', { sm: .2, wow: 1, bL: 1, bR: .9, wd: .7, hx: -.06 }, { sm: 1, open: .6, ck: .75, bL: .6, bR: .7 }], ['laugh', { sm: 1.1, open: .95, ck: 1, bL: .35, bR: .5, hx: -.08, hz: .08 }], ['glow', { sm: 1.05, ck: .95, bL: .5, bR: .25, hz: .1, side: .2 }]],
    cheer: [['almost', { sm: .6, bL: .7, bR: .45, ck: .3, hz: .11, hx: .04 }], ['again', { sm: .7, open: .3, bL: .5, bR: .75, ck: .4, hx: .06, wd: .12 }], ['withyou', { sm: .75, ck: .65, bL: .3, bR: .4, hz: -.11, hx: .05 }]],
    small: [['brows', { bL: .8, bR: .75, wd: .2 }], ['corner', { sm: .8, side: .6, ck: .4, bR: .55 }], ['think', { sm: .2, side: -.5, bL: .1, bR: .7, foc: .15, hz: -.08 }, 'up'], ['secret', { sm: .9, ck: .8, hz: .1 }], ['breath', { sm: .35, puff: .45, bL: .45, bR: .4 }], ['oh', { sm: .2, wow: .6, bL: .65, bR: .7, wd: .3 }]] },
  rio: { tempo: .85, head: .9, blink: 3.6,   /* cool: fewer things, one brow, half a smile, later */
    mood: {
      wait: [{ sm: .6, side: .7, bL: .35, ck: .1, hz: .05 }, { sm: .75, side: .4, bL: .1, bR: .1, ck: .3, hz: -.04 }, { sm: .45, side: .8, bR: .45, hz: .07, lid: .06 }, { grin: .5, sm: .2, ck: .3, bL: .4, hz: .03 }],
      curious: [{ sm: .45, side: .5, bL: .75, bR: .1, wd: .35, hz: .08 }, { sm: .6, side: .3, bL: .45, bR: .45, wd: .3, hz: -.05 }],
      show: [{ sm: .4, side: .6, foc: .4, ck: .1, hx: .03 }, { sm: .65, side: .5, bL: .5, ck: .25, hz: .04 }, { sm: .5, side: .7, foc: .2, bR: .3, hx: .02 }, { grin: .45, sm: .2, bL: .45, bR: .2, ck: .25 }],
      watch: [{ sm: .55, side: .6, bL: .55, wd: .25, hz: .05 }, { sm: .7, side: .4, bL: .2, bR: .25, ck: .3, hz: -.05 }, { sm: .5, side: .8, bR: .5, wd: .15, hx: -.02 }, { grin: .6, ck: .35, bL: .4, bR: .2 }],
      dance: [{ grin: .85, ck: .4, bL: .5, bR: .25, hz: .05 }, { sm: .9, side: .8, bL: .8, ck: .35, hz: -.06 }, { open: .8, ck: .5, bL: .5, bR: .5, wd: .2 }, { sm: .6, side: .6, foc: .5, ck: .4, lid: .04, hz: .05 }, { sm: .55, side: -.3, bR: .8, bL: .1, ck: .2 }],
      hold: [{ sm: .6, side: .7, bL: .9, wd: .45 }, { sm: .5, side: .4, bL: .6, bR: .6, wd: .5, puff: .6 }],
      proud: [{ grin: .8, ck: .45, bL: .35, hz: .07 }, { sm: .95, side: .5, ck: .5, bL: .2, bR: .1, hz: -.05, hx: .04 }, { sm: .8, side: .8, bL: .6, ck: .35, hz: .05 }],
      talk: [{ sm: .5, side: .6, bL: .45, ck: .15 }, { sm: .6, side: .4, bL: .15, bR: .35, ck: .2, hz: .05 }, { sm: .45, side: .7, bL: .6, bR: .3, wd: .15, hz: -.04 }],
      gone: [{ sm: .35, side: .5, bL: .7, wd: .3, hz: .07 }, { sm: .3, side: .3, bL: .3, bR: .5, wd: .25, hz: -.07 }] },
    joy: [['grin', { grin: 1, ck: .5, bL: .6, bR: .3, hx: -.04 }], ['yeah', { open: .95, ck: .55, bL: .5, bR: .5, hx: -.07, hz: .06 }], ['brow', { sm: 1, side: .8, bL: 1, ck: .4, hx: .05 }], ['whoa', { wow: .75, bL: .9, bR: .8, wd: .7, hx: -.05 }, { grin: .95, ck: .45, bL: .5, bR: .3 }]],
    cheer: [['almost', { sm: .65, side: .6, bL: .7, bR: .3, hz: .09, hx: .03 }], ['come on', { grin: .5, sm: .2, bL: .5, bR: .5, ck: .3, hx: .06 }], ['easy', { sm: .8, side: .5, ck: .4, hz: -.09 }]],
    small: [['onebrow', { sm: .6, side: .7, bL: 1, hz: .04 }], ['corner', { sm: .95, side: 1, ck: .35 }], ['cool', { sm: .6, side: .6, lid: .14, hx: .05 }], ['think', { sm: .35, side: -.2, bR: .6, foc: .2, hz: -.06 }, 'side'], ['teeth', { grin: .75, ck: .3, bL: .3 }]] } };

export async function make(API) {
  const { T, B, CFG, Q, cam, on, pl, part, root } = API; if (Q.get('aliveface') === '0') return {};
  const O = Object.assign({ head: 1, mend: 1, shy: 1 }, CFG.aliveface), banner = t => { const d = document.createElement('div'); d.textContent = t; d.setAttribute('role', 'alert'); d.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:99;background:#c81e1e;color:#fff;font:700 15px/1.3 system-ui,sans-serif;padding:10px 14px;text-align:center'; document.body.append(d); console.error(t); };
  const rio = window.RIO || null, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, faces = []; root.traverse(o => { if (o.isMesh && o.morphTargetInfluences && o.morphTargetDictionary && o.morphTargetDictionary.eyeBlinkLeft !== undefined) faces.push(o); });
  if (!faces.length || !(rio ? faces[0].morphTargetDictionary.smirk !== undefined : faces[0].morphTargetDictionary.smileSoft !== undefined)) { banner('The living face does not know this character. The face is shown as before.'); return {}; }
  if (O.mend) { const why = rio ? mendRio(faces, T) : mendNova(faces, T); if (why) { banner('The living face could not mend the shapes: ' + why); return {}; } }
  const W = WHO[rio ? 'rio' : 'nova'], F = faces.map(f => [f.morphTargetDictionary, f.morphTargetInfluences]), D0 = F[0][0], I0 = F[0][1], has = k => D0[k] !== undefined, put = (k, v) => { for (let n = 0; n < F.length; n++) { const i = F[n][0][k]; if (i !== undefined) F[n][1][i] = v; } }, get = k => { const i = D0[k]; return i === undefined ? 0 : I0[i]; };
  let seed = 4711 + (rio ? 88 : 0) + (API.FILM ? 0 : (performance.now() * 7 | 0) % 9999); const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * rnd(), nz = (t, k) => Math.sin(t * 1.13 + k * 2.3) * .5 + Math.sin(t * 2.03 + k * 5.1) * .3 + Math.sin(t * .47 + k * 3.7) * .4;
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), q1 = new T.Quaternion(), q2 = new T.Quaternion(), q3 = new T.Quaternion(), e1 = new T.Euler(), v1 = V(), v2 = V();
  const S = window.AFACE = { t: 0, mood: 'wait', act: null, acts: [], looks: [], blinks: [], face: null, gaze: [0, 0], who: rio ? 'rio' : 'nova', who_: W, now: () => S.mood + (S.act ? ' / ' + S.act.n : '') + ' -> ' + LK.n };
  const note = (l, x) => { l.push(x); if (l.length > 400) l.shift(); };

  /* the head as the model was built: from there every look is measured */
  const sk = (faces.find(f => f.skeleton) || {}).skeleton, hi = sk ? sk.bones.indexOf(B.Head) : -1, bind = hi >= 0 ? sk.boneInverses[hi].clone() : null, EYE = V(); if (bind) { const b = bind.clone().invert(); q3.setFromRotationMatrix(b); } else B.Head.getWorldQuaternion(q3); const RH = q3.clone().invert();
  if (rio) EYE.set(0, .085, .06).applyQuaternion(q3.clone().invert()); else { const g = faces.find(f => f.geometry.attributes.position.count > 9000) || faces[0], a = g.geometry.morphAttributes.position[D0.eyeLookUpLeft], p = g.geometry.attributes.position; let n = 0; const c = V(); for (let i = 0; i < p.count; i++) if (Math.abs(a.getY(i)) > .004) { c.x += p.getX(i); c.y += p.getY(i); c.z += p.getZ(i); n++; } if (n) { c.multiplyScalar(1 / n); c.x = 0; EYE.copy(c).applyMatrix4(bind); } }

  /* ---------- what happens in the game ---------- */
  let talkT = -9, talkEnd = -9, lineD = 0, evT = -9, lastJoy = '', lastCheer = '', lastSmall = '', lastMood = -1, moodT = 0, mood = { ...ZERO }, nextAct = 3, seen = null, goneT = 0, cueP = null, cueT = -9, lastAct = -9, doneT = -9, row = 0, lastMiss = -99, over = false;
  const pick = (l, last) => { let n = 0, x; do x = l[Math.floor(rnd() * l.length)]; while (x[0] === last && ++n < 9); return x; };
  /* an act: in quickly, hold (and keep moving), let go slower. prio: a small one never covers a big one. Near the end of the old one the new one may start */
  function act(kind, n, pose, o = {}) { const a = S.act, pr = o.pr || 1; if (a && S.t < a.t + a.d * .75 && a.pr > pr) return false; S.act = { kind, n, p: { ...ZERO, ...pose }, p2: o.then ? { ...ZERO, ...o.then } : null, sw: o.sw || .42, t: S.t, k: o.k ?? 1, in: o.in || .14, d: o.d || 1.4, out: o.out || .75, pr, from: a && a.w > .05 ? a.w : 0 }; lastAct = S.t; nextAct = S.t + S.act.d + rr(2.2, 5) / W.tempo; note(S.acts, [+S.t.toFixed(2), kind, n, +S.act.k.toFixed(2)]); return true; }
  const joy = (k = .7, why) => { if (S.t - evT < .5) return; const big = k > .85, l = big ? W.joy : W.joy.filter(x => !/laugh|yeah|wow|whoa/.test(x[0])), x = pick(l, lastJoy); if (act('joy', x[0], x[1], { k: .55 + .45 * k, d: 1 + .9 * k, in: .12, out: .9, pr: 3, then: x[2] })) { lastJoy = x[0]; evT = S.t; look('child', .9 + k * .6, 1); blinkAt(.03, 'fast', big ? 1 : .5); } };
  const cheer = () => { if (S.t - lastMiss < 2.5 || S.t - evT < .6) return; lastMiss = S.t; const x = pick(W.cheer, lastCheer); if (act('cheer', x[0], x[1], { d: 1.5, in: .22, out: .9, pr: 2 })) { lastCheer = x[0]; look('face', 1.4, 1); } };
  on('lift', d => { const g = d && d.grade; if (part.n && /^hold/.test(part.n) && d && d.part !== 'freeze') return; joy(g === 'perfect' ? 1 : g === 'good' ? .7 : .4); });
  on('streak', d => { row = d && d.n || 0; if (row >= 3 && row % 3 === 0) joy(cl(.6 + row * .05)); }); on('stepdone', () => joy(.9)); on('level', () => joy(.9));
  on('held', d => { if (d && d.good === true) joy(1); else if (d && d.good === false) cheer(); }); on('miss', () => cheer()); on('near', () => cheer());
  on('win', () => { over = true; const x = W.joy.find(x => /laugh|yeah/.test(x[0])); act('joy', x[0], x[1], { k: 1, d: 2.2, in: .12, out: 1.2, pr: 4 }); lastJoy = x[0]; evT = S.t; look('child', 2, 1); }); on('done', () => { doneT = S.t; }); on('start', () => { over = false; look('child', 1.6, 1); blinkAt(.1); });
  on('say', d => { const a = S.t - talkEnd > .6; talkT = S.t; lineD = d && d.d || 1; talkEnd = S.t + lineD; if (a) { kick.bL += .35; kick.bR += .3; if (rnd() < .55) blinkAt(0); if (lineD > 1.6 && !/^(hold|watch)/.test(part.n || '')) look(rnd() < .35 ? 'away' : 'child', .45, 0); } });
  on('saycut', () => { talkEnd = S.t; }); on('cue', d => { cueP = d && (d.part || d.parts && d.parts[0]); cueT = S.t; }); on('wave', () => joy(.8)); on('lost', () => look('child', 1.2, 1)); on('found', () => joy(.5)); on('name', () => joy(.6)); on('freeze', () => { act('catch', 'freeze', W.mood.hold[0], { d: .5, in: .07, out: .5, pr: 4 }); look('face', .8, 1); });
  const kick = { bL: 0, bR: 0, sm: 0 };

  /* ---------- eyes ---------- */
  const LK = { n: 'face', t: 0, d: 1, hard: 0 }, E = { x: 0, y: 0, tx: 0, ty: 0, jx: 0, jy: 0, nj: .6, jt: 9, fx: 0, fy: 0, jd: .05 }, HD = { x: 0, y: 0, vx: 0, vy: 0 }; let lastLook = '', plan = 0;
  function look(n, d = 1, hard = 0) { if (LK.hard && !hard && S.t < LK.t + LK.d) return; if (n !== LK.n) { lastLook = LK.n; note(S.looks, [+S.t.toFixed(2), n]); } LK.n = n; LK.t = S.t; LK.d = d; LK.hard = hard; E.nj = S.t + rr(.35, .9); }
  /* the child on the glass: where his picture is, and his body in it */
  const you = { t: -9, r: null, own: null }, glass = V(), rt = V(), up = V(), joints = { wrist: [15, 16], elbow: [13, 14], shoulder: [11, 12], shoulders: [11, 12], knees: [25, 26], hips: [23, 24], chest: [11, 12], ribs: [11, 12], head: [0, 0], hands: [15, 16], arms: [15, 16], all: [15, 16], play: [15, 16], dance: [15, 16] };
  function rects() { if (S.t - you.t < .8) return; you.t = S.t; const c = document.getElementById('c'), y2 = document.getElementById('yc2'), y1 = document.getElementById('yc'), v = [y2, y1].find(e => e && e.style.display !== 'none' && e.offsetWidth > 20); you.own = c ? c.getBoundingClientRect() : null; you.r = v ? v.getBoundingClientRect() : null; }
  function onGlass(part_, o) { rects(); const r = you.r, W0 = innerWidth, H0 = innerHeight, vp = window.__vp || { w: W0, h: H0 }; let px = .5, py = .3; const k = pl.pts; if (k && pl.seen) { const j = joints[part_] || [0, 0], s = k[j[0]].visibility * (part_ === 'head' || !part_ ? 1 : 1), a = k[j[side]] || k[0]; px = 1 - a.x; py = part_ ? cl(a.y, .08, .95) : cl(k[0].y, .08, .8); px = .5 + (px - .5) * .8; } const sx = r ? r.left + r.width * px : W0 * .5, sy = r ? r.top + r.height * py : H0 * .6;
    /* a point of the glass, seen from her: a little further out than it is, so that it can be seen that she looks there */ const nx = (sx - vp.w / 2) / H0, ny = (vp.h / 2 - sy) / H0; rt.set(1, 0, 0).applyQuaternion(cam.quaternion); up.set(0, 1, 0).applyQuaternion(cam.quaternion); const d = cam.position.distanceTo(v2.copy(HP)) * .62; return o.copy(cam.position).addScaledVector(rt, nx * d).addScaledVector(up, ny * d); }
  let side = 0; const HP = V(), TG = V(), bone = (n, o) => { const w = rio && rio.W && rio.W[n]; if (w) return o.copy(w); const b = B[n]; return b ? o.setFromMatrixPosition(b.matrixWorld) : null; };
  const step_ = () => { const w = window.W3 && W3.on && W3.step || window.RUP && RUP.on && RUP.step || ''; if (w) return w; if (cueP && S.t - cueT < 2.5) return cueP; return ''; };
  const OWN = { wrist: 'Hand', elbow: 'ForeArm', shoulder: 'Arm', all: 'Hand', play: 'Hand', hands: 'Hand', arms: 'Hand', knees: 'Leg', hips: 'Hips', chest: 'Spine2', ribs: 'Spine2', shoulders: 'Arm', dance: 'Hand' };
  function target(n, o) { const st = step_();
    if (n === 'child') return onGlass('', o); if (n === 'hispart') return onGlass(st || 'hands', o);
    if (n === 'part') { const b = OWN[st] || 'Hand', a = side ? 'Right' : 'Left'; const r = bone(/Hips|Spine/.test(b) ? b : a + b, o); if (r) { r.z += .05; return r; } }
    if (n === 'light') { const a = bone('LeftHand', v1), x = a && a.y; bone('RightHand', o); if (x > o.y) o.copy(v1); o.y += .03; return o; }
    o.copy(cam.position); if (n === 'face') { o.x += (API.sm ? API.sm.x : 0) * .5; return o; }
    rt.set(1, 0, 0).applyQuaternion(cam.quaternion); if (n === 'away') { o.addScaledVector(rt, AW[0]); o.y += AW[1]; } return o; }
  const AW = [0, 0];
  /* what she would look at now, and for how long */
  function choose(m) { const r = rnd(), talk = S.t < talkEnd, st = step_(); let n = 'face', d = rr(.9, 2);
    if (m === 'hold') { n = r < .6 ? 'face' : 'child'; d = rr(.8, 1.6); }
    else if (m === 'show') { const was = LK.n; n = was === 'part' ? (r < .6 ? 'face' : 'child') : st && OWN[st] ? (r < .78 ? 'part' : 'child') : (r < .6 ? 'face' : 'child'); d = n === 'part' ? rr(.9, 1.6) : rr(.7, 1.3); }
    else if (m === 'watch') { const was = LK.n; n = was === 'hispart' ? (r < .55 ? 'child' : 'face') : r < .72 ? 'hispart' : r < .86 && window.W3 && W3.step === 'play' ? 'light' : 'face'; d = n === 'hispart' ? rr(.9, 1.9) : rr(.6, 1.3); }
    else if (m === 'dance') { n = r < .5 ? 'face' : r < .85 ? 'child' : 'light'; d = rr(.7, 1.6); }
    else if (m === 'gone') { n = r < .7 ? 'away' : 'face'; d = rr(.5, 1.1); AW[0] = (rnd() < .5 ? -1 : 1) * rr(.7, 1.4); AW[1] = rr(-.35, .15); }
    else if (talk) { n = r < .62 ? 'face' : r < .9 ? 'child' : 'away'; d = n === 'away' ? rr(.3, .55) : rr(.8, 1.7); }
    else { n = r < .48 ? 'face' : r < .82 ? 'child' : 'away'; d = n === 'away' ? rr(.45, .9) : rr(.9, 2.1); }
    if (n === 'away' && m !== 'gone') { AW[0] = (rnd() < .5 ? -1 : 1) * rr(.5, .95); AW[1] = rr(-.25, .2); } look(n, d); }

  /* ---------- blinks ---------- */
  const BL = { t: -9, n: 'normal', next: 1.6, no: 0, want: [] }, KIND = { normal: [.075, .03, .17, 1], fast: [.06, .015, .12, 1], slow: [.11, .07, .26, 1], half: [.06, .01, .13, .55] };
  function blinkAt(dt = 0, k = 'normal', quiet = 0) { const g = S.t + dt - BL.t; if (k === 'fast' ? g > 1.3 : g > .9 && (g > 2.2 || rnd() < .35)) { BL.want = [S.t + dt, k]; if (quiet) BL.no = S.t + dt + .2 + quiet; } }
  function lidNow(dt) { const t = S.t; if (BL.want.length && t >= BL.want[0]) { BL.t = t; BL.n = BL.want[1]; BL.off = rnd() < .4 ? .017 : 0; BL.want = []; note(S.blinks, [+t.toFixed(2), BL.n]); const m = S.mood, k = m === 'hold' ? 2.4 : m === 'watch' ? 1.5 : m === 'dance' ? 1.15 : t < talkEnd ? .85 : 1; BL.dbl = rnd() < .13; BL.next = t + (BL.dbl ? .32 : W.blink * k * (.5 + 1.25 * Math.pow(rnd(), 1.4) + .35 * rnd())); }
    else if (t > BL.next && t > BL.no) BL.want = [t, BL.dbl ? 'fast' : rnd() < .12 ? 'slow' : rnd() < .2 ? 'half' : 'normal'];
    const [a, h, o, z] = KIND[BL.n], f = u => u < 0 ? 0 : u < a ? ss(u / a) : u < a + h ? 1 : u < a + h + o ? Math.pow(1 - (u - a - h) / o, 1.7) : 0; return [f(t - BL.t) * z, f(t - BL.t - (BL.off || 0)) * z]; }

  /* ---------- one picture ---------- */
  const P = { ...ZERO }, late = {}, buf = {}; for (const k in LATE) { buf[k] = []; }
  function moodOf() { const n = (part.n || '').replace(/\d+$/, ''), fz = window.FZ && FZ.on ? FZ.phase : ''; if (fz === 'hold' || API.frozen) return 'hold'; if (pl.src === 'cam' && seen === false && goneT > 1.4) return 'gone'; if (fz === 'result' || over && /^(end|ask|done)$/.test(n) || n === 'done' || n === 'end') return 'proud'; if (n === 'show') return 'show'; if (n === 'watch' || n === 'try' || n === 'alone') return 'watch'; if (n === 'turn') return window.W3 && W3.ball === 'her' ? 'show' : 'watch'; if (n === 'dance' || n === 'jam' || n === 'hold') return 'dance'; if (S.t < talkEnd) return 'talk'; if (n === 'ask' || n === 'wait') return 'curious'; return 'wait'; }
  let wasTalk = false, voc = 0, headOff = 1, bt0 = -1;
  function step(dt) { S.t += dt; const t = S.t, talk = !!API.talking, m = moodOf(); if (rio) { const w = window.RUP; side = (Math.floor(t / 7) & 1); } else if (window.W3 && W3.on) side = W3.first === 1 ? 0 : 1; else side = Math.floor(t / 6) & 1;
    if (pl.src === 'cam') { if (pl.seen) { if (seen === false && goneT > 1.4) { act('joy', W.joy[0][0], W.joy[0][1], { k: .8, d: 1.3, pr: 3 }); look('child', 1.4, 1); } else if (seen === null) look('child', 1.5, 1); seen = true; goneT = 0; } else if (seen) { goneT += dt; if (goneT > 1.4) { seen = false; } } else goneT += dt; }
    if (!talk && wasTalk) { talkEnd = Math.min(talkEnd, t); if (rnd() < .7) blinkAt(.03); if (LK.n === 'away') look('face', 1, 1); } if (talk && !wasTalk && t > talkEnd) { talkEnd = t + 1; } if (talk) talkEnd = Math.max(talkEnd, t + .05); wasTalk = talk;
    /* the mood walks: another face of the same mood every two or three seconds; in the dance on the count of four */
    const L = W.mood[m], music = API.song && API.song(), bt = m === 'dance' && music ? Math.floor(API.beat() / 4) : -1; if (m !== S.mood || t > moodT && bt < 0 || bt >= 0 && bt !== bt0) { bt0 = bt; let i, n = 0; do i = Math.floor(rnd() * L.length); while (L.length > 1 && m === S.mood && i === lastMood && ++n < 9); if (m !== S.mood) { if (/^(show|watch)$/.test(m)) LK.hard = 0; plan = 0; } lastMood = i; S.mood = m; mood = { ...ZERO, ...L[i] }; const j = rr(.88, 1.12); for (const k of KEYS) mood[k] *= j; if (rnd() < .5 && !rio) mood.hz *= -1; moodT = t + rr(1.5, 3.1) / W.tempo * (m === 'hold' ? .6 : 1); }
    /* a small act of her own when nothing happens; not while the child must watch a part of the body, and not in the freeze */
    if (t > nextAct && !S.act && !talk && /^(wait|curious|talk|proud|watch|gone)$/.test(m) && !(m === 'watch' && rnd() < .5)) { const x = pick(W.small, lastSmall); lastSmall = x[0]; if (x[2]) { AW[0] = (rnd() < .5 ? -1 : 1) * .7; AW[1] = x[2] === 'up' ? .35 : -.05; look('away', .8, 1); } act('small', x[0], x[1], { d: rr(.8, 1.3), in: .2, out: .7, pr: 1, k: rr(.8, 1) }); } else if (t > nextAct) nextAct = t + .8;
    /* act on top of the mood */
    let w = 0; const A = S.act; if (A) { const u = t - A.t; w = u < A.d ? ss(u / A.in) : 1 - ss((u - A.d) / A.out); w = Math.max(w, u < .25 ? A.from * (1 - u / .25) : 0); A.w = w; if (u > A.d + A.out) S.act = null; } const pz = A && A.p2 && t - A.t > A.sw ? A.p2 : A && A.p;
    for (const k in kick) kick[k] *= Math.exp(-dt * 3.2);
    for (const k of KEYS) { let g = mood[k]; if (A) g = mix(g, pz[k] * (k === 'hx' || k === 'hy' || k === 'hz' ? 1 : A.k), w); if (buf[k]) { const b = buf[k]; b.push(t, g); while (b.length > 4 && b[2] < t - LATE[k]) b.splice(0, 2); g = b[1]; } late[k] = g; }
    /* a laugh shakes, joy settles: a held face keeps moving; and everything breathes a little */
    const li = calm ? .4 : 1, hold = m === 'hold'; late.sm += (.10 * nz(t * .9, 1) + kick.sm) * li; late.side += .16 * nz(t * .6, 2) * li; late.bL += (.13 * nz(t * 1.05, 3)) * li + kick.bL; late.bR += (.13 * nz(t * .95, 4)) * li + kick.bR; late.ck += .10 * nz(t * .8, 5) * li; late.wd += .05 * nz(t * 1.2, 6) * li; if (A && A.kind === 'joy' && w > .3 && late.open > .5) { late.open += .10 * w * Math.sin(t * 17) * Math.exp(-(t - A.t) * 1.1); late.hx += .012 * w * Math.sin(t * 17 + 1) * Math.exp(-(t - A.t) * 1.2); } if (m === 'dance' && music) { const b = ((API.beat() + .1) % 1 + 1) % 1, h = Math.exp(-b * 3.5); late.open *= .8 + .3 * h; late.bL += .12 * h; late.bR += .10 * h; } if (hold) late.puff += .12 * nz(t * 1.6, 8);
    for (const k of KEYS) { const up = late[k] > P[k]; P[k] = ez(P[k], late[k], RATE[k] * (up ? 1 : .62) * (A && w > .2 && up ? 1.5 : 1), dt); }

    /* ---- eyes ---- */
    if (t > LK.t + LK.d) { LK.hard = 0; choose(m); }
    B.Head.updateWorldMatrix(true, false); B.Head.getWorldQuaternion(q1); HP.copy(EYE).applyMatrix4(B.Head.matrixWorld); q2.copy(q1).multiply(RH).invert(); target(LK.n, TG); v1.copy(TG).sub(HP).normalize().applyQuaternion(q2); let ax = Math.atan2(v1.x, Math.max(.05, v1.z)), ay = Math.asin(cl(v1.y, -1, 1));
    if (t > E.nj) { E.nj = t + rr(.35, 1.3) * (hold ? .7 : 1); const s = (LK.n === 'face' || LK.n === 'child' ? .034 : .026) * (rnd() < .2 ? 1.9 : 1); E.jx = (rnd() - .5) * 2 * s; E.jy = (rnd() - .5) * 1.1 * s; if (rnd() < .25) E.jx = E.jy = 0; }   /* the look walks between his two eyes and his mouth */
    const LX = rio ? .34 : .33, UP = rio ? .10 : .16, DN = rio ? .25 : .30; ax = LX * Math.tanh((ax + E.jx) / LX); ay = ay + E.jy; ay = ay > 0 ? UP * Math.tanh(ay / UP) : DN * Math.tanh(ay / DN);
    const far = Math.hypot(ax - E.tx, ay - E.ty); if (far > .045 || E.jt > 8) { E.fx = E.x; E.fy = E.y; const s = Math.hypot(ax - E.x, ay - E.y); E.jd = .025 + s * .13; E.jt = 0; if (s > .22 && rnd() < .6) blinkAt(0, rnd() < .3 ? 'half' : 'normal'); } E.tx = ax; E.ty = ay; E.jt += dt; const u = ss(cl(E.jt / E.jd)); if (u < 1) { E.x = mix(E.fx, ax, u); E.y = mix(E.fy, ay, u); } else { E.x = ez(E.x, ax, 30, dt); E.y = ez(E.y, ay, 30, dt); }
    S.gaze = [E.x, E.y];

    /* ---- head: after the eyes, a part of the way; not in a freeze, little while the head itself is shown ---- */
    headOff = ez(headOff, hold ? 0 : /^(head)$/.test(step_()) && /^(show|watch|dance)$/.test(m) ? .15 : m === 'show' || m === 'dance' ? .65 : 1, 5, dt); { const want = S.t - LK.t > .09 ? 1 : 0, wx = want ? cl(ax * .34, -.14, .14) : HD.tx || 0, wy = want ? cl(ay * .30, -.10, .05) : HD.ty || 0; HD.tx = wx; HD.ty = wy; const k = 46, c = 11.5; for (let i = 0, n = Math.max(1, Math.ceil(dt / .012)), h = dt / n; i < n; i++) { HD.vx += ((wx - HD.x) * k - HD.vx * c) * h; HD.vy += ((wy - HD.y) * k - HD.vy * c) * h; HD.x += HD.vx * h; HD.y += HD.vy * h; } }
    const H = O.head * W.head * headOff * (calm ? .5 : 1); if (H > .01) { turn('Neck', (P.hx - HD.y) * .35 * H, (HD.x + P.hy) * .35 * H, P.hz * .35 * H); turn('Head', (P.hx - HD.y) * .65 * H, (HD.x + P.hy) * .65 * H, P.hz * .65 * H + .012 * nz(t * .7, 9) * H); /* shoulders: a little life, later than the head */ const sh = (.014 * nz(t * .55, 11) + .02 * w * (A && A.kind === 'joy' ? 1 : 0)) * H; if (!rio && m !== 'show' && m !== 'watch') { turn('LeftShoulder', 0, 0, sh); turn('RightShoulder', 0, 0, -.7 * sh + .008 * nz(t * .6, 12) * H); } }

    /* ---- put it on the face ---- */
    const [bl, br] = lidNow(dt); write(bl, br, talk, dt); }
  function turn(n, x, y, z) { const b = B[n]; if (!b) return; b.getWorldQuaternion(q1); b.parent.getWorldQuaternion(q2); q3.setFromEuler(e1.set(x, y, z, 'YXZ')); b.quaternion.copy(q2.invert().multiply(q3.multiply(q1))); b.updateMatrixWorld(true); }

  const VS = ['viseme_aa', 'viseme_E', 'viseme_O', 'viseme_U', 'viseme_I'].filter(has), KEEP = new Set(Object.keys(D0).filter(k => /^viseme|^jawOpen$|^tongue/.test(k)));
  let tk = 0; function write(bl, br, talk, dt) { const p = P; let v = 0; for (const k of VS) v = Math.max(v, get(k)); voc = Math.max(v, voc * Math.exp(-dt * 9)); tk = ez(tk, talk ? 1 : 0, talk ? 16 : 7, dt); const q = 1 - tk, O_ = get('viseme_O'), U_ = get('viseme_U'), round = cl(O_ + U_), jaw = get('jawOpen');
    for (const k in D0) if (!KEEP.has(k)) put(k, 0);
    const dn = cl(-E.y / .30), upk = cl(E.y / .16), sh = Math.max(bl, br);
    /* lips closed in silence: what is left of a sound goes at once */ if (!talk && tk < .5) for (const k of KEEP) put(k, get(k) * tk * 2);
    if (!rio) {
      const sm = cl(.22 * cl(p.sm * 5) + .84 * p.sm, 0, 1.12) * (1 - .45 * tk) * (1 - .7 * round), L = cl(sm * (1 + .35 * p.side), 0, 1.12), R = cl(sm * (1 - .35 * p.side), 0, 1.12); put('mouthDimpleLeft', L); put('mouthDimpleRight', R);
      const op = (p.open < .12 ? 0 : cl(.44 + .58 * p.open) * ss((p.open - .12) / .12)) * q   /* open or closed, never a strip of teeth */ * (1 - cl(p.wow)), w = cl(p.wow) * q; put('mouthOpen', op * .92); if (w > .01) { put('jawOpen', Math.max(jaw, .72 * w)); put('mouthFunnel', .66 * w); }
      put('cheekPuff', cl(p.puff, 0, 1.1) * q); const ck = cl(p.ck + .12 * voc * tk, 0, .9); put('cheekSquintLeft', ck * (1 - .35 * bl)); put('cheekSquintRight', ck * .93 * (1 - .35 * br));
      const acc = tk * .28 * voc; put('browOuterUpLeft', cl(p.bL * 1.25 + acc + .25 * upk - .12 * bl, -.45, 1.4)); put('browOuterUpRight', cl(p.bR * 1.25 + acc * .8 + .25 * upk - .12 * br, -.45, 1.4)); put('browInnerUp', cl(p.inr, 0, .4)); const fo = cl(p.foc) * .55; put('browDownLeft', fo); put('browDownRight', fo * .8);
      const wd = cl(p.wd + .35 * upk - .3 * dn, 0, 1) * (1 - sh); put('noseSneerLeft', wd); put('noseSneerRight', wd * .92); const ld = cl(.30 * dn + p.lid, 0, .5); put('eyeBlinkLeft', Math.max(bl, ld + bl * (1 - ld))); put('eyeBlinkRight', Math.max(br, ld + br * (1 - ld)));
      const G = 1 / .80, x = E.x * G, y = E.y * G - .05 * sh; put('eyeLookOutLeft', Math.max(0, x)); put('eyeLookInLeft', Math.max(0, -x)); put('eyeLookInRight', Math.max(0, x)); put('eyeLookOutRight', Math.max(0, -x)); for (const s of ['Left', 'Right']) { put('eyeLookUp' + s, Math.max(0, y)); put('eyeLookDown' + s, Math.max(0, -y)); }
    } else {
      const big = cl(p.grin + p.open + p.wow), sm = cl(p.sm, 0, 1.1) * (1 - big) * (1 - .4 * tk) * (1 - .7 * round), sd = p.side; put('mouthSmileLeft', cl(sm * (1 + .25 * sd) + tk * .1)); put('mouthSmileRight', cl(sm * (1 - .75 * sd)));
      const s_ = 1 / Math.max(1, p.grin + p.open + p.wow); put('smirk', cl(p.grin) * s_ * .8 * q); put('smile', cl(p.grin) * s_ * .15 * q); const o = cl(p.open) * s_ * q; if (has('laugh')) { put('laugh', o * .55); put('smileOpen', o * .45); } else put('smileOpen', o); const w = cl(p.wow) * s_ * q; if (w > .01) { if (has('wow')) put('wow', w); else { put('jawOpen', Math.max(jaw, .5 * w)); put('viseme_O', Math.max(O_, .55 * w)); } }
      put('cheekPuff', cl(p.puff) * q); const ck = cl(p.ck + .12 * voc * tk); put('cheekSquintLeft', ck * .6); put('cheekSquintRight', ck * .42); put('eyeLowerUpLeft', ck * .55 * (1 - .5 * bl)); put('eyeLowerUpRight', ck * .42 * (1 - .5 * br));
      const acc = tk * .30 * voc, bL = p.bL + acc, bR = p.bR + acc * .5; put('mouthFrownLeft', cl(bL + .2 * upk - .1 * bl, -.3, 1.15)); put('mouthFrownRight', cl(bR + .2 * upk - .1 * br, -.3, 1.15)); put('browInnerUp', -.62 + .5 * cl(p.inr)); const fo = cl(p.foc) * .7; put('browDownLeft', fo); put('browDownRight', fo * .8);
      const wd = cl(.55 + p.wd * .7 + .3 * upk - .35 * dn - p.lid * 2, 0, 1.1) * (1 - sh); put('eyeWideLeft', wd); put('eyeWideRight', wd * .95); const ld = cl(.26 * dn + p.lid, 0, .45); put('eyeBlinkLeft', ld + bl * (1 - ld)); put('eyeBlinkRight', ld + br * (1 - ld)); for (const u of [rio.U, window.RIOSTAR && RIOSTAR.U]) if (u && u.uGaze) { u.uGaze.value.set(E.x, E.y - .04 * sh, E.x, E.y - .04 * sh); if (u.uLid) u.uLid.value = ld * .25; } }
    if (S.face) { for (const k in D0) put(k, 0); for (const k in S.face) k === 'gaze' ? rio && [rio.U, window.RIOSTAR && RIOSTAR.U].forEach(u => u && u.uGaze.value.set(...S.face.gaze, ...S.face.gaze)) : put(k, S.face[k]); } }
  S.pose = p => { Object.assign(P, ZERO, p); E.x = p.ex || 0; E.y = p.ey || 0; tk = 0; write(p.blink || 0, p.blink || 0, false, .001); };   /* a still face for the sheet */
  S.actNow = act; S.joy = joy; S.cheer = cheer; S.look = look;
  return { after(dt) { if (API.started === false && !rio) { step(Math.min(dt, .1)); return; } step(Math.min(dt, .1)); } };
}
