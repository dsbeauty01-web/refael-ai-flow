/* THE LIGHT DANCERS COPY THE CHILD (lane n58, 1 Jan 2027). Loaded by mods/place.js when the page json says "place": { "me": 1 }. Page: play.html?c=place-me
   In:  the body points of the engine's OWN tracker (API.pl.pts, 33 points in the picture). No second detector, no picture is read here, nothing is kept, nothing leaves the device.
   Out: sig.child for place-kit.js. Both light dancers do what the child did, half a beat and one beat ago.
   MIRROR: his right arm is on the right of the screen, as in a mirror. SIZE: 1.3 m, whoever stands there. Hips in the middle, feet on the floor, a jump stays a jump.
   TRUTH: a part that is not seen for sure keeps its last good place for .3 s, then it fades (arms and legs one by one; head or shoulders gone = the whole light dancer fades). It is never invented.
          Nobody there = no light dancers, no rings, the place breathes. Freeze = he really moved, and then he really stopped.
   SLOW TRACKER: every sample carries the time it was taken; between two samples the way is filled in. Because the dancers are late on purpose, 5 samples a second still look smooth.
   Debug: window.PME */
const SEE = .5, KEEP = .3, GONE = .7;
/* kit name <- points of the tracker. Mirrored: the kit's "l" is the right side of the screen = the child's RIGHT side */
const LIMB = { lShoulder: 12, lElbow: 14, lHand: 16, rShoulder: 11, rElbow: 13, rHand: 15, lHip: 24, lKnee: 26, lFoot: 28, rHip: 23, rKnee: 25, rFoot: 27 };
const ARM = [['lElbow', 'lHand'], ['rElbow', 'rHand']], LEG = ['lKnee', 'lFoot', 'rKnee', 'rFoot'], MOVE = ['lHand', 'rHand', 'lElbow', 'rElbow', 'head', 'lKnee', 'rKnee', 'hips'];
export async function makeMe(API, P, { still }) {
  const { T, pl, CFG } = API, { JOINTS } = await import('./place-kit.js'), V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), N = JOINTS.length, IX = Object.fromEntries(JOINTS.map((k, i) => [k, i]));
  const S = window.PME = { n: 0, here: 0, a: [0, 0], parts: [0, 0, 0], frozen: false, freezes: 0, held: 0, rate: 0, late: .27, log: [], m: 0 };
  const RING = 40, buf = Array.from({ length: RING }, () => ({ t: -9, j: JOINTS.map(() => V()), ok: [0, 0, 0], m: 0 })); let head = -1, count = 0, lastPts = null, lastT = -9, seenAt = -9, gap = .1;
  const good = {}, full = [], tor = [], flo = []; let sc = 0, fl = 0; const pct = (a, q) => { const b = a.map(x => x[1]).sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(b.length * q))]; }, trim = (a, t, s) => { while (a.length && a[0][0] < t - s) a.shift(); };
  const at = i => buf[(head - i + RING * 2) % RING];

  /* one new look of the tracker -> 16 points in metres */
  function sample(k, t) {
    const vid = API.vid, A = vid && vid.videoHeight ? vid.videoWidth / vid.videoHeight : 4 / 3, ok = i => k[i] && k[i].visibility > SEE && k[i].x > -.02 && k[i].x < 1.02 && k[i].y > -.02 && k[i].y < 1.02, X = i => (1 - k[i].x) * A, Y = i => k[i].y;
    if (!ok(11) || !ok(12) || !(ok(0) || ok(7) || ok(8))) return false;
    const sx = (X(11) + X(12)) / 2, sy = (Y(11) + Y(12)) / 2, hipOk = ok(23) && ok(24), hx = hipOk ? (X(23) + X(24)) / 2 : sx, sw = Math.hypot(X(11) - X(12), Y(11) - Y(12)), hy = hipOk ? (Y(23) + Y(24)) / 2 : sy + sw * 1.45, an = [27, 28].filter(ok), ank = an.length ? Math.max(...an.map(Y)) : null, ny = ok(0) ? Y(0) : Y(ok(7) ? 7 : 8);
    /* size: nose to ankle when both are seen (the tall moments of the last 4 s count, so a squat stays a squat), else shoulder to hip, else shoulder to shoulder */
    if (t - lastT > 2) { full.length = tor.length = flo.length = 0; sc = 0; }
    if (ank !== null) { full.push([t, ank - ny]); flo.push([t, ank]); } tor.push([t, hipOk ? 1.3 * .29 / Math.max(.02, hy - sy) : 1.3 * .215 / Math.max(.02, sw)]); trim(full, t, 4); trim(flo, t, 1.6); trim(tor, t, 4);
    const s1 = full.length > 2 ? 1.3 * .87 / Math.max(.05, pct(full, .8)) : pct(tor, .25), d = cl(t - lastT, .01, .5); sc = sc ? sc + (s1 - sc) * (1 - Math.exp(-d * 3)) : s1;
    /* the floor: his lowest foot of the last second and a half. No feet in the picture: his shoulders stand at .94 m */
    const f1 = ank !== null && flo.length > 2 ? pct(flo, .85) : sy + (.94 - .03) / sc; fl = t - lastT > 2 || !fl ? f1 : fl + (f1 - fl) * (1 - Math.exp(-d * (ank !== null ? 4 : 2)));
    const b = buf[head = (head + 1) % RING]; count = Math.min(RING, count + 1); b.t = t; const put = (n, x, y, z = 0) => b.j[IX[n]].set(cl((x - hx) * sc, -1.1, 1.1), cl((fl - y) * sc + .03, 0, 1.9), z);
    for (const n in LIMB) { const i = LIMB[n]; if (ok(i)) { put(n, X(i), Y(i)); const g = good[n] = good[n] || { p: V(), t: 0 }; g.p.copy(b.j[IX[n]]); g.t = t; } else { const g = good[n]; if (g && t - g.t < 1.2) b.j[IX[n]].copy(g.p); else if (/Hip$/.test(n)) put(n, hx + (n[0] === 'l' ? 1 : -1) * sw * .3, hy); else if (/Elbow|Hand/.test(n)) b.j[IX[n]].copy(b.j[IX[n[0] + 'Shoulder']]); else b.j[IX[n]].copy(b.j[IX[n[0] + 'Hip']]); } }
    /* an arm that points at the camera is short in the picture and would become a stub: the elbow goes out a little and the hand keeps a small distance, so the figure still has an arm to read */
    for (const [q, g] of [['l', 1], ['r', -1]]) { const a = b.j[IX[q + 'Shoulder']], e = b.j[IX[q + 'Elbow']], h = b.j[IX[q + 'Hand']]; if (!good[q + 'Elbow'] || t - good[q + 'Elbow'].t > KEEP) continue; const l = Math.hypot(e.x - a.x, e.y - a.y); if (l < .2) { e.x += g * (.2 - l) * .6; e.y -= (.2 - l) * .35; } const dx = h.x - e.x, dy = h.y - e.y, m = Math.hypot(dx, dy); if (m < .15) { const k = m > .03 ? (.15 - m) / m : 0; h.x += dx * k; h.y += m > .03 ? dy * k : .13; } }
    /* feet stand on the floor: the last few centimetres are the tracker's, not his */ for (const n of ['lFoot', 'rFoot']) { const p = b.j[IX[n]]; if (p.y < .075) p.y = .03; }
    put('hips', hx, hy); put('chest', sx * .68 + hx * .32, sy * .68 + hy * .32); const ears = ok(7) && ok(8), ex = ears ? (X(7) + X(8)) / 2 : ok(0) ? X(0) : X(ok(7) ? 7 : 8), ey = ears ? (Y(7) + Y(8)) / 2 : ny; put('neck', sx, sy); b.j[IX.neck].y += .035;
    /* the head of the light dancer is a big one: it sits on the neck in the direction of his own head */ { const h = b.j[IX.head], nk = b.j[IX.neck], dx = (ex - sx) * sc, dy = Math.max(.02, (sy - ey) * sc), l = Math.hypot(dx, dy) || 1; h.set(nk.x + dx / l * .13, nk.y + dy / l * .13 - .03, 0); }
    /* which parts are really there */ const fresh = n => good[n] && t - good[n].t < KEEP; b.ok[0] = ARM[0].every(fresh) ? 1 : 0; b.ok[1] = ARM[1].every(fresh) ? 1 : 0; b.ok[2] = LEG.every(fresh) ? 1 : 0;
    /* how much he moved in the last third of a second: middle of the parts that are seen */
    let c = null; for (let i = 1; i < count; i++) if (t - at(i).t >= .32) { c = at(i); break; } b.m = 0; b.mx = 0; if (c && t - c.t < .9) { let s = 0, m = 0, q = 0; for (const n of MOVE) { if (/Hand|Elbow|Knee|Foot/.test(n) && !fresh(n)) continue; const e = b.j[IX[n]].distanceTo(c.j[IX[n]]) * .35 / (t - c.t); s += e; m = Math.max(m, e); q++; } b.m = q ? s / q : 0; b.mx = m; } else b.m = b.mx = .06;
    return true;
  }
  /* the kit's own eyes look for hits and steps in the child's body */
  const J = Object.fromEntries(JOINTS.map(k => [k, V()])), look = (b, dt) => { const o = {}; for (const k of JOINTS) { const i = k[0] === 'l' ? 0 : 1; if (/Hand|Elbow/.test(k) && !b.ok[i]) continue; if (/Foot/.test(k) && !b.ok[2]) continue; o[k] = J[k].copy(b.j[IX[k]]); if (/Foot/.test(k)) o[k].z = b.j[IX[k]].y * .6; } P.read(o, dt); };
  /* he stands in front of the floor, where the viewer stands: his rings start there, roll under Nova and go on through the city */
  P.place = (p, kind) => at0.set(p.x * 1.1, 0, kind === 'step' ? 1.25 : 1.1); const at0 = V();

  /* where a light dancer is at time t: the way between two looks of the tracker, soft at both ends */
  const out = [0, 1].map(() => ({ j: JOINTS.map(() => V()), ok: [0, 0, 0] })), vis = [[0, 0, 0], [0, 0, 0]];
  function posture(s, t) { if (!count) return null; let n = 0; while (n < count - 1 && at(n).t > t) n++; const a = at(n), b = n ? at(n - 1) : a, o = out[s]; if (a.t < 0) return null; const k = b.t > a.t ? cl((t - a.t) / (b.t - a.t)) : 0, far = b.t - a.t > .8; const a0 = at(Math.min(count - 1, n + 1)), b1 = n > 1 ? at(n - 2) : b, sm = !far && a0.t > 0 && a.t - a0.t < .6 && b1.t - b.t < .6;
    for (let i = 0; i < N; i++) { const p = a.j[i], q = b.j[i]; if (sm && k > 0) { const k2 = k * k, k3 = k2 * k, h1 = k3 - 2 * k2 + k, h2 = k3 - k2, x0 = a0.j[i], x1 = b1.j[i]; o.j[i].set(0, 0, 0).addScaledVector(p, 2 * k3 - 3 * k2 + 1).addScaledVector(q, -2 * k3 + 3 * k2).addScaledVector(q, h1 * .5).addScaledVector(x0, -h1 * .5).addScaledVector(x1, h2 * .5).addScaledVector(p, -h2 * .5); } else o.j[i].copy(p).lerp(q, far ? (k > .5 ? 1 : 0) : k); } o.ok = b.ok; return o; }

  /* words of the page: one line, over her head; only what is true right now */
  const ui = page(API, P), due = [], tip = V(), ray = V(); let ice = 0, gold = 0, danced = 0, frozeAt = 0, told = 0, quiet = 0, duck = 1, mode = '', here = 0, hereT = 0;
  if (window.REAL && REAL.api && REAL.api.LISTS) REAL.api.LISTS.groove = ['hype', 'arms', 'base', 'hypeM', 'step2'];   /* she leads: her arms are up most of the time, and she stays in her own place, so she does not stand in front of the light dancers */
  let hold = null; const nova = n => { const R = window.REAL; if (!R || !R.api || mode === n) return; mode = n; if (n === 'rest') R.api.do('calm'); else if (n === 'hold') { const r = R.api.out.slice(); R.api.go(hold = { n: 'me-hold', still: 1, f: o => { o.set(r); return o; } }, .12); } /* she stops exactly where she is */ else R.api.do(n); };
  const volume = v => { if (Math.abs(v - duck) < .01) return; duck = v; API.songGain(v, .25); };
  API.on('start', () => { API.play(); S.src = pl.src; told = API.clock; ui.start(pl.src); nova(pl.src === 'cam' ? 'rest' : 'groove'); });
  /* his hit goes from his picture (now) to the first light dancer (half a beat) and to the second (a beat): he sees where it comes from */ const hit0 = P.hit; P.hit = (p, at) => { hit0(p, at); if (pl.src === 'cam' && S.here > .5) { const spb = 1 / ((CFG.song || {}).bps || 1.8); ui.flash(); due.push([API.clock + S.late, 0], [API.clock + Math.max(spb, S.late + spb * .4), 1]); } };
  API.on('camlost', () => ui.start('finger'));

  return { before(dt, sig) { const t = API.clock, cam = pl.src === 'cam', trip = API.tracker && API.tracker.trip ? cl(API.tracker.trip / 1000, 0, .6) : 0; sig.child = null;
    if (!API.started) { sig.song = false; return; } for (let i = due.length - 1; i >= 0; i--) if (t >= due[i][0]) { P.pulse[due[i][1]] = S.frozen ? 0 : 1; due.splice(i, 1); }
    if (cam) {
      if (pl.pts !== lastPts) { const was = lastPts; lastPts = pl.pts; if (pl.pts) { const ts = Math.max(lastT + .005, t - trip), d = ts - lastT; if (sample(pl.pts, ts)) { if (d < 1) { gap += (d - gap) * .2; look(at(0), Math.max(.016, d)); } else P.forget(); lastT = ts; seenAt = t; S.n++; } } }
      const seen = t - seenAt < Math.max(KEEP, gap * 1.8 + trip), spb = sig.spb; if (!seen && t - seenAt > GONE) { if (count) { P.forget(); } }
      here += ((seen ? 1 : 0) - here) * (1 - Math.exp(-dt * (seen ? 5 : 3.2))); hereT = seen ? hereT + dt : 0; S.here = here; S.rate = +(1 / Math.max(.02, gap)).toFixed(1);
      /* half a beat and a beat; a slow tracker gets the time it needs, so the dancer never waits for a picture that is not there yet */ const need = gap * 1.15 + trip + .03; S.late = Math.max(spb * .5, Math.min(need, spb * .95));
      if (count > 1 && here > .01) { const o = [posture(0, t - S.late), posture(1, t - Math.max(spb, S.late + spb * .4))]; for (const s of [0, 1]) { const fr = o[s] && t - at(count - 1).t > (s ? spb : spb * .5); S.a[s] += ((fr && seen ? 1 : 0) - S.a[s]) * (1 - Math.exp(-dt * (seen ? 5 : 3.2))); } for (const i of [0, 1, 2]) S.parts[i] += (at(0).ok[i] - S.parts[i]) * (1 - Math.exp(-dt * 7));
        sig.child = { at: s => o[s], a: S.a, parts: S.parts, hands: [null, null] }; } else S.a[0] = S.a[1] = 0;
      /* FREEZE: he danced, and now everything is still */
      const b = count ? at(0) : null, m = b && seen ? b.m : 0, mx = b && seen ? b.mx : 0; S.m = m; if (seen && m > .055) danced = Math.min(3, danced + dt * 1.6); else danced = Math.max(0, danced - dt * .35);
      const calm = seen && m < .028 && mx < .075; quiet = calm ? quiet + dt : 0;
      if (!S.frozen && danced > .8 && quiet > .3) { S.frozen = true; S.freezes++; frozeAt = t; S.log.push(['freeze', +t.toFixed(2)]); ui.say('freeze'); nova('hold'); } else if (S.frozen && seen && mx <= .13 && m <= .06 && t - frozeAt <= 6) { const R = window.REAL; if (R && R.api && hold && R.api.src !== hold) R.api.go(hold, .01); /* her own list of moves may not wake her */ } else if (S.frozen && (!seen || mx > .13 || m > .06 || t - frozeAt > 6)) { S.frozen = false; S.held = t - frozeAt; S.log.push(['go', +t.toFixed(2), +S.held.toFixed(2)]); danced = 0; if (seen && S.held > 1.5) { gold = 1; ui.say('held'); } else ui.say(''); }
      const there = here > .5; if (!S.frozen) nova(there ? innerWidth > innerHeight ? 'dance' : 'groove' : 'rest'); ui.state(seen, hereT, t, S); volume(S.frozen ? .12 : there ? 1 : .4); sig.song = sig.song && there;
    } else if (pl.src === 'finger') { const f = API.finger; if (f && !still) { ray.set(f[0], f[1], .5).unproject(API.cam).sub(API.cam.position); const k = (.75 - API.cam.position.z) / ray.z; tip.copy(API.cam.position).addScaledVector(ray, k); sig.finger = tip; } API.pmTick(); }
    ice += ((S.frozen ? 1 : 0) - ice) * (1 - Math.exp(-dt * (S.frozen ? 14 : 5))); gold = Math.max(0, gold - dt * .45); if (P.ice == null) sig.ice = ice; if (P.gold == null) sig.gold = Math.min(1, gold * 1.4); S.ice = ice; } };
}

/* ---------- the page round it: one line of words, his small mirror at the bottom, no other buttons ---------- */
const cl01 = x => Math.min(1, Math.max(0, x));
function page(API, P) {
  const st = document.createElement('style'); st.textContent = `
  #rb,#rt,#rn,#ab,#old,#say{display:none!important}
  #pml{position:fixed;left:50%;top:calc(max(8px,env(safe-area-inset-top)) + 42px);transform:translateX(-50%);z-index:20;max-width:calc(100vw - 24px);width:max-content;box-sizing:border-box;padding:10px 18px;border-radius:20px;background:#fff;color:#34205f;font:800 clamp(18px,5vw,24px)/1.15 "Baloo 2","Nunito",system-ui,sans-serif;text-align:center;opacity:0;transition:opacity .3s;pointer-events:none}#pml.on{opacity:1}
  #you{right:auto!important;left:50%!important;transform:translateX(-50%);bottom:max(41px,env(safe-area-inset-bottom))!important;width:min(28vw,15.500vh,160px)!important;border-width:3px;border-color:#38e8ff;box-shadow:0 0 calc(4px + 16px*var(--e,0)) calc(6px*var(--e,0)) #38e8ff;z-index:6;pointer-events:none}#you b{display:none}
  body.pmgo #cr{left:8px;right:8px;margin:auto;width:max-content;max-width:calc(100vw - 16px);top:max(8px,env(safe-area-inset-top));bottom:auto;text-align:center;font-size:12px;line-height:1.2;opacity:1;color:#d9d2ff;background:#120b3480;border-radius:8px;padding:3px 7px;z-index:5}
  @media (min-aspect-ratio:1/1){#you{left:auto!important;right:16px!important;transform:none;width:min(15vw,26vh,210px)!important}}`; document.head.append(st);
  const e = document.createElement('div'); e.id = 'pml'; e.setAttribute('aria-live', 'polite'); document.body.append(e); { const c = API.$('cr'); if (c) document.body.append(c); } /* the credit line stays in sight (her own test buttons, which carried it, are hidden here) */ let cur = '', till = 0, since = -9, src = '', shown = new Set(), last = '';
  const put = (t, sec = 0) => { if (t !== cur) { cur = t; if (t) e.textContent = t; e.classList.toggle('on', !!t); } till = sec ? API.clock + sec : 0; since = API.clock; };
  const W = { wait: 'Nova is opening her eyes…', none: 'Come and dance! Stand where I can see you', you: 'The light dancers copy YOU', try: 'Now stop, like a statue!', freeze: 'You stopped the world!', held: 'And it dances again!', finger: 'Paint with your finger' };
  API.pmTick = () => { if (till && API.clock > till) put(''); };   /* the game's clock: a slow phone keeps a line as long as a fast one */
  const busy = () => cur && till && API.clock - since < 2;   /* nothing is taken away before it can be read */
  /* the frame of his picture is the colour of the first light dancer and lights up with his own moves */ const you = API.$('you'); let fe = 0, fl = -1; const frame = S => { const e = S.here > .3 && !S.frozen ? cl01((S.m - .05) / .2) : 0; fe += (e - fe) * .25; const q = Math.round(fe * 10) / 10; if (q !== fl) { fl = q; you.style.setProperty('--e', q); } };
  /* his own picture comes closer until his body fills it: a small child far away still sees himself */ const yc = API.$('yc'), zo = { k: 1, x: .5, y: .5 }; yc.style.transformOrigin = '0 0';
  const zoom = () => { const k = API.pl.pts, v = API.vid; if (!k || !API.pl.seen || !v || !v.videoHeight) return; const A = v.videoWidth / v.videoHeight; let a = 9, b = -9, l = 9, r = -9; for (const i of [0, 7, 8, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28]) { const p = k[i]; if (p.visibility < .5) continue; a = Math.min(a, p.y); b = Math.max(b, p.y); const x = ((1 - p.x) * A - (A - .75) / 2) / .75; l = Math.min(l, x); r = Math.max(r, x); } if (b < a) return; const h = (b - a) * 1.3, K = Math.min(2.2, Math.max(1, .86 / Math.max(h, (r - l) * .75, .1))), e = .04, lim = (c, z) => Math.min(1 - .5 / z, Math.max(.5 / z, c)); zo.k += (K - zo.k) * e; zo.x += (lim((l + r) / 2, zo.k) - zo.x) * e; zo.y += (lim((a + b) / 2 - (b - a) * .05, zo.k) - zo.y) * e; zo.x = lim(zo.x, zo.k); zo.y = lim(zo.y, zo.k); yc.style.transform = `scale(${zo.k.toFixed(3)}) translate(${(-(zo.x - .5 / zo.k) * 100).toFixed(2)}%,${(-(zo.y - .5 / zo.k) * 100).toFixed(2)}%)`; };
  return { flash() { fe = 1.6; }, start(s) { src = s; document.body.classList.add('pmgo'); if (s === 'finger') put(W.finger, 6); else if (s === 'cam') put(W.wait); },
    say(k) { if (k === 'freeze') { put(W.freeze); last = k; } else if (k === 'held') { put(W.held, 2.4); last = k; } else if (!busy()) put(''); },
    state(seen, sec, t, S) { API.pmTick(); frame(S); zoom(); if (S.frozen || busy()) return; if (!seen) { if (t - (this.t0 ?? t) > .8 || this.t0 === undefined) { if (this.t0 === undefined) this.t0 = t; else put(W.none); } return; } this.t0 = t; if (cur === W.none || cur === W.wait) { put(''); } if (!shown.has('you') && S.a[1] > .9) { shown.add('you'); put(W.you, 5); } else if (!shown.has('try') && sec > 13 && !S.freezes && S.m > .05) { shown.add('try'); put(W.try, 5); } } };
}
