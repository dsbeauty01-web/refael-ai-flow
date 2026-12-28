/* MOVE add-on (27 Dec 2026, body lane). Page json: "mods": [..., "move"] AND "move": { ...numbers below } (the key switches on the engine's pose hook).
   Her body between the dance moves: a living dancer, not a doll in the 3D default pose.
   A. Rest: arms hang by the body with soft elbows, the weight sits on ONE leg and changes every few seconds (hips lead, the chest answers
      the other way, the free knee is soft), small settles, breath. The legs follow by the engine's leg maths (feet: see E).
   B. Talk: one or two calm hand gestures for every spoken line, picked from its words, the stroke on a stressed sound, always back to rest,
      never the same gesture twice in a row. Also for live voice (no text): plain open-hand gestures while the mouth moves.
   C. Listen: while she waits for the child she leans in a little, the head tilts, the hands are quiet, the weight stays where it is.
   D. Joins: every change of move gets a small dip before and a settle after; forearms and hands follow a little late (drag and overlap).
   E. Legs (28 Dec 2026, "move": {"legs": 0..1}, address bar &legs=off): soft knees, the weight really over one foot, the free heel peels off the floor, and feet
      that LIFT, travel and settle: a foot on the floor stays exactly where it stands; when its place changes it takes a small step, never a slide.
      Only the hips' place and the two feet are touched, so the chest, the arms and the head of a lesson pose stay as they were.
   Quiet rule: while she SHOWS a part (the lesson) nothing of this moves. Between the events freeze and held nothing moves (the engine does
   not call the hook, and the timers here stand still). prefers-reduced-motion: the relaxed stance only, no motion from this file.
   How: MV.idle / MV.talk are replaced on this page (so every move built on idle starts from the new rest), and API.poseHook(p) shapes the
   finished pose BEFORE the engine's hand guard and hair. No new pictures, no draw calls. Address bar: &move=off = the page without it.
   Sizes are look choices judged on stills and clips (tools/n3d/move/shots.cjs); the owner asked for "about 20% softer with slower moves".
   Debug handle: window.MOVE (S = state, dbg(), test = {g:'open', L:1} holds one gesture). */
export async function make(API) {
  const { T, part, on, CFG, Q, pose, arm, body, hip, turn, blend, getq, putq, MV } = API;
  if (Q.get('move') === 'off' || !CFG.move) return {};
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = x => { x = cl(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, PI = Math.PI, ez = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
  const O = Object.assign({
    rest: 1, talk: 1, listen: 1, join: 1, lag: 1, legs: 0,                // how much of each (0 = off)
    shift: [5, 9],                                                       // seconds on one leg
    quiet: ['show', 'watch'],                                            // lesson parts: her own teaching pose is left alone
    wait: ['wait', 'ask', 'watch', 'alone', 'listen', 'pick', 'turn'],   // she waits for the child here (when she is not talking)
    off: ['dance', 'jam', 'reply', 'follow', 'hold', 'low', 'swing', 'sky', 'end', 'five', 'reveal']   // no talking hands here
  }, CFG.move === true ? null : CFG.move);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LG = calm || Q.get('legs') === 'off' ? 0 : cl(+O.legs || 0);      // part E; a phone that asks for less motion keeps the old quiet legs
  const HIP = 56, CL = 65, CR = 66, SL = 67;                             // places in the engine's pose (engine.js, "one pose format")
  const X = new T.Vector3(1, 0, 0), Y = new T.Vector3(0, 1, 0), Z = new T.Vector3(0, 0, 1), a1 = new T.Vector3(), a2 = new T.Vector3(), a3 = new T.Vector3(), v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3();
  const q1 = new T.Quaternion(), q2 = new T.Quaternion(), qe = new T.Quaternion(), qi = new T.Quaternion(), G = new Float32Array(69);
  const S = { t: 0, frozen: false, w: .88, wv: 0, side: 1, hold: 4.5, micro: 0, microT: 2, ax: 0, kq: 0, L: 0, tiltS: -1, still: 0, g: 0, lagK: 0, fr: [0, 1], D: 0, dw: 0, dwAt: 0, per: .8, steps: 0, ra: [0, 0], top: [], cur: null, joinT: 9, joinA: 0, acts: [], lastG: '', hand: 1, free: 0, said: -9, shiftAt: -9, log: [] };
  const note = (...a) => { S.log.push([+API.clock.toFixed(2), ...a]); if (S.log.length > 80) S.log.shift(); };
  on('freeze', () => { S.frozen = true; }); on('held', () => { S.frozen = false; });

  /* ---------- A. the rest stance (one pose, read from the slow weight state) ---------- */
  function rest() {
    const p = pose(), W = S.w, A = O.rest, t = S.t, br = calm ? 0 : Math.sin(t * 1.75), s2 = calm ? 0 : Math.sin(t * .37 + 1), s3 = calm ? 0 : Math.sin(t * .23);
    hip(p, (.048 + .018 * LG) * W * A, -.004 - .010 * (1 - Math.min(1, W * W)) - .005 * LG, .004 * s2);    // hips over the standing leg; a little lower while the weight passes the middle
    turn(p, 0, Z, .085 * W * A); turn(p, 0, Y, -.05 * W * A);                    // the free hip drops and comes a little forward
    turn(p, 1, Z, .035 * W * A); turn(p, 2, Z, -.01 * W * A); turn(p, 3, Z, -.045 * W * A);   // the chest answers: shoulders tilt the other way
    turn(p, 2, Y, .015 * W * A + .012 * s3); turn(p, 3, Y, .03 * W * A + .02 * s3);
    turn(p, 2, X, .010 + .006 * br); turn(p, 3, X, .012 + .008 * br);
    for (const L of [1, 0]) { const sd = L ? 1 : -1, on_ = Math.max(0, W * sd), off = Math.max(0, -W * sd), sw = sd * S.ax;
      arm(p, L, [.15 + .06 * on_ + sw, -1, -.02 + .02 * off + .012 * s2 * sd], [.14 + .07 * on_ + sw * 1.4, -1, (L ? .30 : .24) + .04 * off + .012 * br], .32);
      p[L ? CL : CR] = L ? .50 : .42; p[SL + (L ? 0 : 1)] += .012 * br - .03 * on_ * A; }
    if (LG) for (const L of [1, 0]) { const k = S.fr[L ? 0 : 1] * LG * A, f = L ? 59 : 62, sd = L ? 1 : -1; p[f] += .018 * sd * k; p[f + 2] += .042 * k; turn(p, L ? 12 : 13, Y, .13 * sd * k); }   // the free foot rests a little out and in front, toes open
    return p;
  }
  const ORIG = {}; let depth = 0;
  function idle(t) { if (S.kq > .999 || !O.rest) return ORIG.idle.call(MV, t); const r = rest(); return S.kq < .001 ? r : blend(r, r, ORIG.idle.call(MV, t), ss(S.kq)); }
  for (const k of Object.keys(MV)) { const f = ORIG[k] = MV[k]; MV[k] = function (a, b) { if (!depth) S.top.push(k); depth++; try { return k === 'idle' ? idle(a) : k === 'talk' && O.talk ? idle(a) : f.call(MV, a, b); } finally { depth--; } }; }

  /* ---------- B. talking gestures ---------- */
  const limb = (p, j, s, d, tw) => { a1.set(s, 0, 0); a2.set(d[0] * s, d[1], d[2]).normalize(); q1.setFromUnitVectors(a1, a2); if (tw) q1.premultiply(q2.setFromAxisAngle(a2, tw * s)); putq(p, j, q1); };
  /* one arm: upper arm u, forearm f, hand twist (0 = palm as the arm hangs, -1.57 = thumb up, -2.5 = palm up), finger curl.
     The upper arm is turned so its elbow really bends towards the forearm (no candy-wrap at the shoulder). */
  function armG(p, L, u, f, twH, curl, twF = twH * .6, wr = null) {
    const s = L ? 1 : -1, j = L ? 6 : 9; a1.set(s, 0, 0); a2.set(u[0] * s, u[1], u[2]).normalize(); q1.setFromUnitVectors(a1, a2); a3.set(f[0] * s, f[1], f[2]).normalize();
    v1.set(0, 0, 1).applyQuaternion(q1); v2.copy(a3).addScaledVector(a2, -a3.dot(a2));
    if (v2.lengthSq() > .02) { v2.normalize(); const ang = cl(Math.atan2(v3.crossVectors(v1, v2).dot(a2), v1.dot(v2)), -1.4, 1.4) * .8; q1.premultiply(q2.setFromAxisAngle(a2, ang)); }
    putq(p, j, q1); limb(p, j + 1, s, f, twF); limb(p, j + 2, s, wr || f, twH); p[L ? CL : CR] = curl;
  }
  /* the library. g = pose to write the arm(s) into, L = 1 her left hand leads, u = seconds since the stroke, b = a small pulse on stressed sounds.
     Returns what the rest of her does: fwd / tw (chest), sh (shoulders up), head (tilt), two (both hands). All calm, hands below the chin. */
  const GS = {
    open(g, L, u, b) { armG(g, L, [.30, -.88, .30], [.55, .22 - .10 * b, .80], -2.3, .12); return { fwd: .02, tw: L ? -.05 : .05 }; },
    both(g, L, u, b) { for (const s of [1, 0]) armG(g, s, [.24, -.92, .24], [.48, .08 - .08 * b, .86], -2.2, .15); return { fwd: .025, two: 1 }; },
    self(g, L, u, b) { armG(g, L, [.35, -.80, .45], [-.85, .49 - .04 * b, .19], 1.4, .18, .5); return { fwd: -.01 }; },
    count(g, L, u, b) { armG(g, L, [.28, -.88, .38], [.10 + .05 * b, .95, .28 + .10 * b], -1.57, .05); return { fwd: .01 }; },
    come(g, L, u, b) { const w = u > 0 ? Math.sin(cl(u / 1.3) * PI * 2) ** 2 : 0; armG(g, L, [.26, -.90, .34], [.32 - .2 * w, .18 + .45 * w, .90 - .35 * w], -2.6, .10 + .5 * w); return { fwd: .03 }; },
    shrug(g, L, u, b) { for (const s of [1, 0]) armG(g, s, [.22, -.96, .14], [.52, -.12 - .05 * b, .80], -2.4, .08); return { sh: .20, head: L ? .07 : -.07, two: 1 }; },
    you(g, L, u, b) { armG(g, L, [.30, -.80, .50], [.34, .14 - .06 * b, .90], -1.9, .10); return { fwd: .04, tw: L ? -.07 : .07 }; },
    beat(g, L, u, b) { armG(g, L, [.24, -.93, .22], [.36, .02 - .14 * b, .90], -1.57, .35); return {}; },
    down(g, L, u, b) { const d = ss(u / .9); for (const s of [1, 0]) armG(g, s, [.26, -.92, .28], [.34, .04 - .22 * d, .92], -.15, .08); return { fwd: .02, two: 1, sink: .012 * d }; },
    up(g, L, u, b) { const d = ss(u / .8); armG(g, L, [.24, -.92, .30], [.40, -.10 + .70 * d, .88], -2.5, .10); return { fwd: -.015 * d }; },
    yes(g, L, u, b) { for (const s of [1, 0]) armG(g, s, [.18, -.96, .18], [.02, .50 + .10 * b, .85], -1.57, .95); return { sh: .06, fwd: -.01, two: 1 }; }
  };
  /* which gesture fits the words (first match wins); the rest take turns */
  const WORDS = [
    ['self', /\b(i'm|i am|i've|i can|i love|my|me|mine)\b/], ['count', /\b(one|two|three|four|first|second|then|next|times|count|again|once more)\b/],
    ['come', /\b(come on|ready|let's|lets|with me|together|try|your turn|join|follow)\b/], ['shrug', /\?|\b(what|which|maybe|hmm|or)\b/],
    ['up', /\b(up|tall|high|sky|float|lift|bigger|big|grow)\b/], ['down', /\b(down|soft|softly|slow|slowly|sink|low|calm|little|tiny|small|bend|gentle|easy|breathe)\b/],
    ['yes', /\b(yes+|whoa|boom|wow|got it|nice|did it|held|nailed|that's it)\b/], ['you', /\b(you|your|you're|yours)\b/], ['open', /\b(hi|hello|hey|yo|welcome|see|look|watch|this|here|okay|ok|now)\b/]
  ], TURNS = ['open', 'beat', 'both', 'you'];
  let turnI = 0;
  function choose(text) { let n = ''; for (const [k, re] of WORDS) if (re.test(text) && k !== S.lastG) { n = k; break; } while (!n || n === S.lastG) n = TURNS[turnI++ % TURNS.length]; S.lastG = n; return n; }
  const Tp = .5, Tr = .75;                                                // seconds to bring a hand up, and to let it fall back (slow on purpose)
  function endActs(now) { for (const a of S.acts) if (a.te > now) { a.te = Math.max(now, a.ts); if (a.ts > now) a.dead = true; } S.acts = S.acts.filter(a => !a.dead); }
  /* a recorded line: split the text at its commas and stops, place each piece on the clock by its letters, move the stroke to the nearest
     stressed sound. The cue file has mouth shapes, not loudness: the widest mouth (shape D, then C and E) right after a pause stands in for "loud". */
  function plan(n) {
    const l = API.LINES[n], now = API.clock; endActs(now); if (!l || !O.talk || calm) return; S.said = now;
    const d = l.d, m = l.m || [], text = (l.t || '').toLowerCase(), stress = [];
    for (let i = 0; i < m.length; i++) { const [t, s] = m[i]; if (s === 'X') continue; const first = i === 0 || m[i - 1][1] === 'X'; if (s === 'D' || first || ((s === 'C' || s === 'E') && (!stress.length || t - stress[stress.length - 1] > .5))) stress.push(t); }
    const many = d < 1.2 ? 0 : d < 3.6 ? 1 : d < 6.5 ? 2 : 3, pieces = []; let at = 0;
    for (const s of text.split(/(?<=[.!?,;:])\s+/)) { if (s.trim()) pieces.push({ s, t: d * at / Math.max(1, text.length) }); at += s.length + 1; }
    if (!many) { if (d > .7 && /\b(yes+|whoa|boom|wow)\b/.test(text) && S.lastG !== 'yes') { S.lastG = 'yes'; S.acts.push({ n: 'yes', L: 1, ts: now + .3, te: now + Math.max(.6, d - .1), sc: .6, beats: [] }); } return; }
    const picks = []; let lastT = -9;
    for (const pc of pieces) { if (picks.length >= many) break; let ts = Math.max(.34, pc.t + .12), best = 9; for (const t of stress) if (Math.abs(t - ts) < best && t >= .3 && Math.abs(t - (pc.t + .12)) < .45) { best = Math.abs(t - ts); ts = t; }
      if (ts - lastT < 1.7 || ts > d - .5) continue; lastT = ts; picks.push({ s: pc.s, ts }); }
    if (!picks.length) picks.push({ s: text, ts: Math.min(Math.max(.34, stress.find(t => t >= .3) || .4), Math.max(.34, d - .5)) });
    picks.forEach((pk, i) => { const nx = picks[i + 1], te = nx ? nx.ts - Tp * .7 : Math.max(pk.ts + .5, d - .35), name = choose(pk.s); S.hand = 1 - S.hand;
      S.acts.push({ n: name, L: S.hand, ts: now + pk.ts, te: now + te, sc: 1, beats: stress.filter(t => t > pk.ts + .25 && t < te).map(t => now + t) }); note('gest', n, name, +pk.ts.toFixed(2)); });
    if (now - S.shiftAt > 3.5 && Math.random() < .45) S.hold = Math.min(S.hold, Math.max(.05, picks[0].ts - .5));   // sometimes the weight changes as she starts to speak
  }
  on('say', d => plan(d.n));
  const bump = x => x <= 0 ? 0 : (x / .08) * Math.exp(1 - x / .08);        // a quick push that fades (stressed sound)
  function gestures(p, dt, gate) {
    const now = API.clock;
    /* live voice (the mouth moves, no line was announced): plain gestures, one after the other, while she speaks */
    if (API.talking && O.talk && !calm && now - S.said > .6 && !S.acts.some(a => a.te + Tr > now)) { S.free += dt; if (S.free > .35) { S.free = -1.2; S.hand = 1 - S.hand; const name = choose(''); S.acts.push({ n: name, L: S.hand, ts: now + Tp, te: now + Tp + 1.5, sc: .9, beats: [], live: true }); note('gest', 'live', name); } } else if (!API.talking) S.free = 0;
    for (const a of S.acts) { if (a.live && !API.talking && a.te > now) a.te = Math.max(a.ts, now);
      const e = now < a.te ? ss((now - (a.ts - Tp)) / Tp) : ss((a.te - (a.ts - Tp)) / Tp) * (1 - ss((now - a.te) / Tr)), k = e * gate * a.sc; if (now > a.te + Tr) a.dead = true; if (k < .002) continue;
      let b = 0; for (const t of a.beats) b += bump(now - t); b = Math.min(1.2, b) * (now < a.te ? 1 : 0);
      const fn = GS[a.n], u = Math.max(0, now - a.ts), r = fn(G, a.L, u, b);
      if (r.fwd || r.tw) body(p, 0, (r.fwd || 0) * k, (r.tw || 0) * k, .15); if (r.sink) hip(p, 0, -r.sink * k); G.set(p); fn(G, a.L, u, b);
      API.blendArms(p, G, k); if (r.sh) { p[SL] += r.sh * k; p[SL + 1] += r.sh * k; } if (r.head) { turn(p, 5, Z, r.head * k); turn(p, 4, Z, r.head * k * .4); }
    }
    S.acts = S.acts.filter(a => !a.dead);
  }

  /* ---------- D. forearms and hands follow late: a small spring on each (drag, overlap, a soft settle) ---------- */
  const LAG = [[7, 17, .62], [8, 13, .5], [10, 17, .62], [11, 13, .5]].map(([j, w, z]) => ({ j, k: w * w, c: 2 * z * w, q: new T.Quaternion(), v: new T.Vector3(), on: false }));
  function lag(p, dt, amt) {
    for (const s of LAG) { getq(p, s.j, q1); if (!s.on || s.q.angleTo(q1) > 1.3) { s.q.copy(q1); s.v.set(0, 0, 0); s.on = true; continue; }
      const n = Math.max(1, Math.ceil(dt / .017)), h = dt / n;
      for (let i = 0; i < n; i++) { qe.copy(q1).multiply(qi.copy(s.q).invert()); if (qe.w < 0) qe.set(-qe.x, -qe.y, -qe.z, -qe.w); const sn = Math.sqrt(Math.max(0, 1 - qe.w * qe.w)), ang = sn < 1e-5 ? 0 : 2 * Math.atan2(sn, qe.w) / sn;
        s.v.x += (s.k * qe.x * ang - s.c * s.v.x) * h; s.v.y += (s.k * qe.y * ang - s.c * s.v.y) * h; s.v.z += (s.k * qe.z * ang - s.c * s.v.z) * h; const sp = s.v.length(); if (sp > 1e-6) s.q.premultiply(q2.setFromAxisAngle(a1.copy(s.v).multiplyScalar(1 / sp), sp * h)); }
      if (amt > .001) { q1.slerp(s.q, amt); putq(p, s.j, q1); } }
  }
  const lesson = () => { const g = API.game, st = g && g.st; if (!st) return part.n === 'show' ? 1 : 0; if (st.amt) { let m = 0; for (const k in st.amt) m = Math.max(m, st.amt[k]); return cl(m * 2.5); } if (st.out) return cl(Math.max(st.out[0], st.out[1], st.act >= 0 ? 1 : 0) * 2.5); return part.n === 'show' ? 1 : 0; };
  /* how much ONE arm is part of the lesson right now (wave game: the arm she shows; up groove: all of her while a part is shown) */
  const lesArm = L => { const st = API.game && API.game.st; if (st && st.out && !st.amt) return cl(Math.max(st.out[L ? 1 : 0], st.bounce || 0) * 2.5); return lesson(); };
  const PROC = { idle: 1, talk: 1, wave: 1, five: 1, watch: 1, groove: 1, jam: 1, big: 1, low: 1, swing: 1, sky: 1, disco: 1, cross: 1, knees: 1, rolls: 1 };

  /* ---------- E. legs ---------- */
  /* one state per foot (0 = her left, 1 = her right). x, z, yaw = where it stands in the room; off = that place minus the place the pose asks for.
     On the floor `off` changes so the foot stays put. In the air (the pose lifts it, or a step of ours) `off` melts to nothing. */
  const FT = [0, 1].map(() => ({ on: false, x: 0, z: 0, yaw: 0, ox: 0, oz: 0, oy: 0, air: 0, u: -1, d: .3, h: .03, sx: 0, sz: 0, sy: 0, wait: 0, peel: 0 }));
  let BH = .037;                                                          // how much lower the ball is than the ankle
  const LEN = (() => { const a = API.B.LeftFoot, b = API.B.LeftToeBase; if (!a || !b) return .07; a.getWorldPosition(v1); b.getWorldPosition(v2); BH = cl(v1.y - v2.y, 0, .06); return cl(Math.hypot(v2.x - v1.x, v2.z - v1.z), .04, .13); })();   // ankle to ball of the foot, along the floor
  const yawOf = q => { a3.set(0, 0, 1).applyQuaternion(q); return Math.atan2(a3.x, a3.z); };
  let POSE = pose(); const REST = { idle: 1, talk: 1, wave: 1, five: 1, watch: 1 };   // standing moves: no dance legs under them, whatever the part is called
  function legs(p, dt, les) {
    if (!LG) return; POSE = p; const rt = API.root.position, ry = API.root.rotation.y, cy = Math.cos(ry), sy = Math.sin(ry), dancing = O.off.includes(part.n) && part.n !== 'hold' && part.n !== 'five' && !REST[S.cur] && les < .05;
    S.D = ez(S.D, dancing ? 1 : 0, dancing ? 3 : 5, dt); const own = p[60] > .02 && p[63] > .02;   /* both feet up = a jump of the pose: hands off */
    /* the weight. The dance poses sway over the middle of the feet; here the hips really arrive over the foot they sway to */
    const mid = (p[59] + p[62]) / 2, half = Math.max(.05, (p[59] - p[62]) / 2), w0 = (p[HIP] - mid) / half, w1 = .72 * Math.tanh(2.6 * w0) / Math.tanh(2.6), D = S.D * LG * (own ? 0 : 1);
    const wide = cl(1 - (half - .15) / .06), w = mix(w0, Math.abs(w1) > Math.abs(w0) ? w1 : w0, D * mix(.4, 1, wide) * (S.cur === '' ? .4 : 1)); p[HIP] = mid + w * half;
    if (Math.sign(w0) !== S.dw && Math.abs(w0) > .12) { S.per = mix(S.per, Math.min(2.5, API.clock - S.dwAt), .6); S.dwAt = API.clock; S.dw = Math.sign(w0); }
    p[HIP + 1] -= (.014 + .010 * (1 - Math.min(1, w * w * 2))) * D;                                 // soft knees, a little deeper while the weight crosses the middle
    const slow = ss((S.per - .95) / .3);                                                            // a slow sway has time for a step-touch; a quick one only peels the heel
    for (const i of [0, 1]) { const F = FT[i], f = i ? 62 : 59, sd = i ? -1 : 1, free = -w * sd, other = FT[1 - i], j = 12 + i, y0 = p[f + 1], up = y0 > .012;
      const gate = ss((free - .30) / .32); p[f] -= sd * .050 * gate * slow * D * wide;                // step-touch: the free foot comes in
      const tx = p[f], tz = p[f + 2], ty = yawOf(getq(p, j, q1)), wx = tx * cy + tz * sy + rt.x, wz = tz * cy - tx * sy + rt.z, wyaw = ty + ry;   // where the pose wants the foot, in the room (she may be turned or on her way)
      if (!F.on) { F.on = true; F.x = wx; F.z = wz; F.yaw = wyaw; }
      F.wait -= dt; let lift = 0, pitch = 0;
      if (up) { F.u = -1; const k = Math.exp(-14 * dt); F.ox *= k; F.oz *= k; F.oy *= k; F.x = wx + F.ox; F.z = wz + F.oz; F.yaw = wyaw + F.oy; F.wait = .08; }
      else {
        const dx = F.x - wx, dz = F.z - wz, dy = Math.atan2(Math.sin(F.yaw - wyaw), Math.cos(F.yaw - wyaw)), dist = Math.hypot(dx, dz) + Math.abs(dy) * .09;
        if (F.u < 0) { const near = S.D > .5 ? (S.cur === '' ? .060 : .034) : .020   /* a recorded dance (no name here) steps by itself: only its real drift gets a step of ours */, load = .5 - free / 2, must = dist > .13;
          if ((dist > near && F.wait <= 0 && load < .56 && other.u < 0 && !(p[(i ? 59 : 62) + 1] > .012)) || must) { F.u = 0; F.d = mix(.40, .29, S.D); F.h = mix(.020, .034, S.D) + .10 * Math.min(.12, dist); F.sx = dx; F.sz = dz; F.sy = dy; S.steps++; } }
        if (F.u >= 0) { F.u = Math.min(1, F.u + dt / F.d); const k = 1 - ss(cl((F.u - .10) / .80)); F.ox = F.sx * k; F.oz = F.sz * k; F.oy = F.sy * k; F.x = wx + F.ox; F.z = wz + F.oz; F.yaw = wyaw + F.oy;
          lift = F.h * Math.sin(PI * F.u) ** 1.2; pitch = .30 * Math.sin(PI * cl(F.u / .62)) * Math.min(1, F.h / .03); if (F.u >= 1) { F.u = -1; F.wait = S.D > .5 ? .16 : .3; } }
        else { F.ox = dx; F.oz = dz; F.oy = dy; } }
      /* the free heel peels: the ball of the foot stays on the floor, the knee comes forward */
      const pl = up || own ? 0 : Math.max(.50 * ss((free - .18) / .5) * D, .16 * S.fr[i] * ss((free - .25) / .4) * LG * (1 - S.D) * (1 - S.kq)); F.peel = ez(F.peel, pl, pl > F.peel ? 9 : 12, dt);
      const an = Math.max(F.peel, pitch), flat = (1 - ss(y0 / .02)) * (1 - les);
      /* some poses tip a standing foot (its toes sank 2 cm into the floor): a foot on the floor lies flat, only its direction is kept */
      if (flat > .01) { getq(p, j, q1); q1.slerp(q2.setFromAxisAngle(Y, ty), flat); putq(p, j, q1); }
      p[f] += F.ox * cy - F.oz * sy; p[f + 2] += F.oz * cy + F.ox * sy; if (!up) p[f + 1] = Math.max(y0, 0) + lift + LEN * Math.sin(an) - BH * (1 - Math.cos(an));
      if (Math.abs(F.oy) > 1e-4) turn(p, j, Y, F.oy);
      if (an > .002) { getq(p, j, q1); a2.set(1, 0, 0).applyQuaternion(q1); a2.y = 0; a2.normalize(); q1.premultiply(q2.setFromAxisAngle(a2, an)); putq(p, j, q1); const fw = LEN * (1 - Math.cos(an)) + BH * Math.sin(an), yw = ty + F.oy; p[f] += fw * Math.sin(yw); p[f + 2] += fw * Math.cos(yw); }   // turned around the ball, not around the ankle
      F.an = an * (F.u >= 0 ? 1 - F.u : 1); }
  }
  const TB = ['Left', 'Right'].map(s => { const b = API.B[s + 'ToeBase']; return b ? { b, q: b.quaternion.clone(), ax: null } : null; });

  /* ---------- the hook: called by the engine with the finished pose, every picture, never while she is frozen ---------- */
  API.poseHook = (p, dt) => {
    if (S.frozen) return;
    const pn = part.n, talk = API.talking, top = S.top[0] || '', les = lesson(), quietPart = O.quiet.includes(pn), restful = (top === 'idle' || top === 'talk' || top === '') && !O.off.includes(pn);
    S.still = talk ? 0 : S.still + dt;
    /* C. listening */
    const Lt = !talk && S.still > .35 && O.wait.includes(pn) && !calm ? 1 : 0; if (Lt && S.L < .02) S.tiltS = -S.side; S.L = ez(S.L, Lt, Lt ? 1.5 : 3.2, dt);
    const l = S.L * O.listen * (quietPart ? .6 : 1) * (1 - les);
    if (l > .002) { body(p, 0, .05 * l, 0, .25); hip(p, 0, -.004 * l, .010 * l); turn(p, 5, Z, .11 * l * S.tiltS); turn(p, 4, Z, .04 * l * S.tiltS); turn(p, 5, X, .02 * l);
      if (restful && !quietPart) for (const j of [7, 8, 10, 11]) turn(p, j, X, -.10 * l); }
    /* A2. the lesson's own stance holds the arms out; while she is NOT showing a part they hang relaxed like the rest of the time */
    let any = false; for (const L of [1, 0]) { S.ra[L] = ez(S.ra[L], quietPart ? 1 - lesArm(L) : top === 'watch' ? S.L : 0, 4, dt); if (S.ra[L] > .002) any = true; }
    if (any && O.rest) { const r = rest(); for (const L of [1, 0]) { const k = ss(S.ra[L]) * O.rest; if (k < .002) continue; for (let j = L ? 6 : 9, e = j + 3; j < e; j++) { getq(p, j, q1); q1.slerp(getq(r, j, q2), k); putq(p, j, q1); } const c = L ? CL : CR; p[c] = mix(p[c], r[c], k); } }
    /* B. talking hands */
    S.g = ez(S.g, restful && !calm ? O.talk * (1 - les) * (quietPart ? .85 : 1) : 0, 5, dt);
    if (window.MOVE.test) { if (!S.acts.length) S.acts.push({ n: window.MOVE.test.g, L: window.MOVE.test.L ?? 1, ts: API.clock - 5, te: API.clock + 1e9, sc: 1, beats: [] }); gestures(p, dt, 1); }
    else if (S.acts.length || talk) gestures(p, dt, S.g);
    /* D. joins: a small dip into every new move, a settle after it */
    if (top !== S.cur) { const a = S.cur, same = (a === 'idle' || a === 'talk') && (top === 'idle' || top === 'talk'); if (a !== null && !same && top !== 'cheer' && a !== 'cheer') { S.joinT = 0; S.joinA = top === '' || a === '' ? .6 : 1; note('join', a, top); } S.cur = top; }
    if (S.joinT < 1.6 && !calm) { const u = S.joinT += dt, A = S.joinA * O.join * (1 - les), sink = u < .3 ? Math.sin(PI * (u / .3) ** .7) : 0, set_ = u > .3 ? Math.exp(-5 * (u - .3)) * Math.sin(10 * (u - .3)) : 0;
      if (A > .01) { hip(p, 0, (-.011 * sink + .005 * set_) * A); body(p, 0, (.028 * sink - .016 * set_) * A, 0, .2); } }
    S.lagK = ez(S.lagK, !calm && O.lag && PROC[top] && !(quietPart && les > .05) ? O.lag * (1 - les) : 0, 6, dt);
    lag(p, dt, S.lagK);
    legs(p, dt, les);
  };

  window.MOVE = { S, O, GS, FT, les: lesson, test: null, dbg: () => ({ t: +S.t.toFixed(3), w: +S.w.toFixed(2), side: S.side, g: +S.g.toFixed(2), L: +S.L.toFixed(2), kq: +S.kq.toFixed(2), cur: S.cur, lag: +S.lagK.toFixed(2), acts: S.acts.map(a => a.n + (a.L ? 'L' : 'R')), last: S.lastG }) };
  return {
    before(dt) {
      S.top.length = 0; if (S.frozen) return; S.t += dt;
      S.kq = ez(S.kq, O.quiet.includes(part.n) ? 1 : 0, 5, dt);
      if (calm) { S.w = .88 * S.side; return; }
      S.hold -= dt * (S.L > .5 ? .35 : 1); if (S.hold <= 0) { S.side = -S.side; S.lead = LG ? .30 : 0; S.hold = mix(O.shift[0], O.shift[1], Math.random()); S.micro = 0; S.shiftAt = API.clock; note('shift', S.side); }
      S.microT -= dt; if (S.microT <= 0) { S.microT = 2.2 + Math.random() * 2.6; S.micro = (Math.random() - .5) * .22 * (S.L > .5 ? .4 : 1); }
      /* before the weight moves, the foot that will carry her steps under her (.3 s); the other one goes free only when the weight has left it */
      S.lead = Math.max(0, (S.lead || 0) - dt); const to = S.side > 0 ? 0 : 1; S.fr[to] = 0; if (S.w * S.side > .5) S.fr[1 - to] = 1;
      const tg = (S.lead > 0 ? -S.side : S.side) * (.88 + S.micro), n = Math.max(1, Math.ceil(dt / .034)), h = dt / n, w0 = 3.2, z = .8;
      for (let i = 0; i < n; i++) { S.wv += (w0 * w0 * (tg - S.w) - 2 * z * w0 * S.wv) * h; S.w += S.wv * h; }
      S.ax = ez(S.ax, -S.wv * .007, 3, dt);                               // the arms swing a little behind the hips
    },
    /* the toes stay flat on the floor while the heel is up (the bones are final here) */
    after() { if (!LG || S.frozen) return; for (const i of [0, 1]) { const t = TB[i], an = FT[i].an || 0; if (!t) continue; if (an < .004) { if (t.bent) { t.b.quaternion.copy(t.q); t.bent = 0; } continue; } t.bent = 1;
      /* the side axis of the foot, seen from the toe bone */ const foot = t.b.parent.getWorldQuaternion(q1); a1.set(1, 0, 0).applyQuaternion(getq(POSE, 12 + i, q2)); a1.applyQuaternion(foot.invert()); t.b.quaternion.setFromAxisAngle(a1, -an).multiply(t.q); t.b.updateMatrixWorld(true); } }
  };
}
