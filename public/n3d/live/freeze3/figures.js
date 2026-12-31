/* THE FIGURES OF FREEZE, on her 3D body (31 Dec 2026, lane n31). The poses are the ones of the owner's old clips (freeze-star, freezebear, flamingo_freeze, freezefrog), set by hand after the
   clips, in the engine's pose format. Each figure has its own way IN (u 0..1, lands on 1 exactly at the cut), a tiny life while it is held (hold, on the bones) and a funny way OUT (b = beats after the hold).
   Nothing here judges the player: he only has to be still. */
export function makeFigures(API) {
  const { pose, arm, body, hip, turn, putq, getq, blend, MV, clamp, ss, mix, T } = API, X = new T.Vector3(1, 0, 0), Y = new T.Vector3(0, 1, 0), Z = new T.Vector3(0, 0, 1), q = new T.Quaternion();
  const FL = 59, FR = 62, HY = 57, CL = 65, CR = 66, toe = (p, L, a) => putq(p, L ? 12 : 13, q.setFromAxisAngle(Y, L ? a : -a)), both = (p, u, f, tw = 0) => { arm(p, 1, u, f, tw); arm(p, 0, u, f, tw); }, sin = Math.sin, PI = Math.PI;
  const feet = (p, w, a = .25) => { p[FL] = w; p[FR] = -w; toe(p, 1, a); toe(p, 0, a); };
  const F = {
    star() { const p = pose(); both(p, [1, .20, .06], [1, .30, .06], -.25); feet(p, .245, .35); hip(p, 0, -.055); body(p, 0, -.05, 0, .1); p[CL] = p[CR] = -.05; return p; },
    bear() { const p = pose(); both(p, [.78, .66, .16], [.16, 1, .26], 1.2); feet(p, .125, .3); hip(p, 0, -.03); body(p, 0, -.10, 0, .1); turn(p, 5, X, -.10); turn(p, 8, X, -.4); turn(p, 11, X, -.4); p[CL] = p[CR] = .48; return p; },
    /* one foot at the other knee, that knee opens to the side, arms crossed before the chest with both hands spread like small wings */
    flamingo() { const p = pose(); feet(p, .10, .2); p[FR] = -.022; toe(p, 0, .12); p[FL] = .035; p[FL + 1] = .25; p[FL + 2] = .035; toe(p, 1, 1.35); turn(p, 12, X, .75); hip(p, -.030, -.006); arm(p, 1, [.42, -.42, .80], [-.86, .40, .32], .2); arm(p, 0, [.42, -.30, .86], [-.86, .52, .36], .2); body(p, -.05, .0, .10, 0); p[CL] = p[CR] = -.1; return p; },
    /* deep down, knees wide, hands hang between them, the chin is up */
    frog() { const p = pose(); feet(p, .175, .85); hip(p, 0, -.335, -.075); body(p, 0, .42, 0, .25); both(p, [.50, -.72, .48], [-.10, -.72, .55], .1); turn(p, 5, X, -.34); turn(p, 4, X, -.16); p[CL] = p[CR] = .25; return p; }
  };
  const lerp = (a, b, k) => { const o = pose(); return blend(o, a, b, k); }, air = (p, h) => { p[HY] += h; p[FL + 1] += h * .95; p[FR + 1] += h * .95; if (h > 0) { turn(p, 12, X, h * 2.4); turn(p, 13, X, h * 2.4); } return p; };
  const duck = d => { const p = MV.idle(0); feet(p, .13); hip(p, 0, -.17 * d, -.03 * d); body(p, 0, .34 * d, 0, .3); both(p, [.5, -.85, -.2 * d], [.3, -.8, .3], 0); return p; };
  const IN = {   /* from = the dance pose at the start */
    star: (u, from) => u < .34 ? lerp(from, duck(1), ss(u / .34)) : air(lerp(duck(1), F.star(), ss((u - .34) / .30)), .19 * sin(clamp((u - .36) / .58) * PI)),                                                   // sinks, jumps, lands wide
    bear: (u, from) => { const lowPaw = pose(); both(lowPaw, [.75, -.45, .5], [-.1, -.35, .9], .1); feet(lowPaw, .125, .3); hip(lowPaw, 0, -.09); body(lowPaw, .10 * sin(u * 9), .34, 0, .2); lowPaw[CL] = lowPaw[CR] = .8; return u < .45 ? lerp(from, lowPaw, ss(u / .45)) : lerp(lowPaw, F.bear(), ss((u - .45) / .5)); },   // rolls up small, then RAAH
    flamingo: (u, from) => { const wing = pose(), f = sin(u * PI * 3) * .35; both(wing, [1, -.15 + f, .1], [1, -.35 + f, .15], 0); feet(wing, .07); wing[FR] = -.03; wing[FL + 1] = .10; turn(wing, 12, X, .5); return u < .5 ? lerp(from, wing, ss(u / .5)) : lerp(wing, F.flamingo(), ss((u - .5) / .46)); },   // flaps twice, folds up
    frog: (u, from) => u < .4 ? air(lerp(from, duck(.4), ss(u / .4)), .10 * sin(clamp(u / .4) * PI)) : lerp(duck(.4), F.frog(), ss((u - .4) / .52))                                                               // a small hop, plop
  };
  const OUT = {   /* b beats after the hold; about 2.5 beats, then she dances on */
    star: b => { const k = clamp(b / .5), w = clamp(b - .4, 0, 2.2), p = lerp(F.star(), duck(.55), ss(k)); body(p, 0, 0, .34 * sin(w * PI * 4) * (1 - w / 2.3), .6); return p; },                                                                       // shakes the ice off like a wet dog
    bear: b => { const p = F.bear(), s = sin(b * PI * 2); body(p, .16 * s, .16, 0, .5); hip(p, .05 * s, -.04); const l = Math.max(0, s) * .10, r = Math.max(0, -s) * .10; p[FL + 1] = l; p[FR + 1] = r; both(p, [.85, .1, .45], [.1, .5, .85], 0); p[CL] = p[CR] = .8; return lerp(F.bear(), p, ss(clamp(b / .4))); },        // stomps off like a bear
    flamingo: b => { const w = sin(b * PI * 3) * (1 - clamp(b / 2.4)), p = pose(); arm(p, 1, [1, .1 + .7 * w, .1], [1, .2 + .8 * w, .1], 0); arm(p, 0, [1, .1 - .7 * w, .1], [1, .2 - .8 * w, .1], 0); feet(p, .09); const up = 1 - ss(clamp((b - 1.0) / .7)); p[FL + 1] = .2 * up; p[FL] = .09 + .03 * up; turn(p, 12, X, .6 * up); hip(p, -.02 * up, -.012); body(p, .20 * w, 0, 0, .3); return lerp(F.flamingo(), p, ss(clamp(b / .35))); },   // almost falls over, saves it
    frog: b => { const k = clamp(b / 1.4), j = sin(clamp((b - .3) / 1.0) * PI), p = lerp(F.frog(), MV.cheer(.3), ss(clamp((b - .25) / .5))); p[FL + 1] = p[FR + 1] = 0; void k; return air(p, .22 * j); },                                          // one big frog leap
    statue: b => { const p = MV.idle(0), w = clamp(b, 0, 2.4); body(p, 0, 0, .3 * sin(w * PI * 4) * (1 - w / 2.4), .6); both(p, [.7, -.6, .3], [.4, .2, .9], 0); return p; }
  };
  /* the life of a held figure: a breath, a tiny wobble that is about to win and never does. t = seconds in the hold. On the finished bones, so the pose itself stays exactly the picture on the card */
  const add = (n, ax, a) => { const b = API.B[n]; if (b) b.quaternion.multiply(q.setFromAxisAngle(ax, a)); };
  function live(name, t) { const br = sin(t * 2.6) * .012, g = clamp(t / .5), w = (sin(t * 7.1) * .6 + sin(t * 11.3) * .4) * g; add('Spine1', X, br); add('Spine2', X, br * .7); add('Head', Z, .012 * w);
    const k = { star: .008, bear: .012, flamingo: .020, frog: .008 }[name] || .006; add('Spine', Z, k * w * .7); add('LeftArm', X, k * w); add('RightArm', X, -k * w); if (name === 'flamingo') { add('LeftForeArm', Y, .02 * w); add('RightForeArm', Y, .02 * w); } }
  /* his copy, only looked at roughly, only for a small extra sparkle. k = the judge's named body, base = how he stood before, both in shoulder widths. Never a minus */
  function like(name, k, base) { if (!k || !k.lShoulder.ok || !k.rShoulder.ok) return false; const s = { x: (k.lShoulder.x + k.rShoulder.x) / 2, y: (k.lShoulder.y + k.rShoulder.y) / 2 }, w = base ? base.w : Math.max(.02, Math.hypot(k.lShoulder.x - k.rShoulder.x, k.lShoulder.y - k.rShoulder.y)), ok = (...n) => n.every(i => k[i] && k[i].ok), up = i => (s.y - k[i].y) / w, out = i => Math.abs(k[i].x - s.x) / w;
    if (name === 'star') return ok('lWrist', 'rWrist') && out('lWrist') > 1 && out('rWrist') > 1 && up('lWrist') > -.35 && up('rWrist') > -.35 && Math.sign(k.lWrist.x - s.x) !== Math.sign(k.rWrist.x - s.x);
    if (name === 'bear') return ok('lWrist', 'rWrist') && up('lWrist') > .45 && up('rWrist') > .45 && out('lWrist') < 1.35 && out('rWrist') < 1.35;
    if (name === 'flamingo') return ok('lKnee', 'rKnee') && Math.abs(k.lKnee.y - k.rKnee.y) / w > .38 || ok('lAnkle', 'rAnkle') && Math.abs(k.lAnkle.y - k.rAnkle.y) / w > .5;
    if (name === 'frog') return !!base && (s.y - base.y) / w > .28 || ['l', 'r'].every(i => ok(i + 'Hip', i + 'Knee') && (k[i + 'Knee'].y - k[i + 'Hip'].y) / w < .75); return false; }
  return { F, IN, OUT, live, like };
}
/* the dances that were filmed for the old games (Refael through Kling) and moved onto her body with tools/n3d/mocap/motion.py: 69 numbers a row, 16 rows a beat, the lift is on the beat */
export async function loadMoves(API) { const u = f => new URL(f, import.meta.url), [M, b] = await Promise.all([fetch(u('moves.json')).then(r => { if (!r.ok) throw 0; return r.json(); }), fetch(u('moves.bin')).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); })]), D = new Int16Array(b), { T, pose, putq, mix } = API, q1 = new T.Quaternion(), q2 = new T.Quaternion();
  return (n, beat, bounce = .03) => { const m = M[n], p = pose(), N = m.n, f = (((beat * m.spb) % N) + N) % N, i = Math.floor(f), k = f - i, A = m.o + i * 69, C = m.o + ((i + 1) % N) * 69;
    for (let j = 0; j < 14; j++) { q1.set(D[A + j * 4 + 1], D[A + j * 4 + 2], D[A + j * 4 + 3], D[A + j * 4]).normalize(); q2.set(D[C + j * 4 + 1], D[C + j * 4 + 2], D[C + j * 4 + 3], D[C + j * 4]).normalize(); putq(p, j, q1.slerp(q2, k)); }
    for (let j = 56; j < 69; j++) p[j] = mix(D[A + j], D[C + j], k) / 16000; p[57] -= bounce * (1 - Math.cos(beat * 2 * Math.PI)) / 2; return p; }; }
