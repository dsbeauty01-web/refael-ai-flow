/* Up-pulse (?c=uppulse): Nova teaches the base of funk dance. Bend the knees, push the floor, RISE on the count.
   Five parts (knees, hips, ribs, shoulders, head), one at a time, then two, then all with music.
   Every step waits for the player. The script (tempo, sizes, steps, lines) is live/uppulse.json.
   Judging idea reused from the old Up Groove (dance-project beta/lib/groove-game.js): a vertical curve with the
   slow drift removed, a size floor so camera noise never counts, and "where is the turning point against the beat".
   Here the TOP must be on the count. Spec: tools/n3d/uppulse/SPEC.md */
import * as T from 'three';
import { makeNovaCues, drawYouCues, camPaint, band_ } from './cuekit.js';       // the cue language (tools/n3d/CUES.md); only used when the page json says "uppulse": {"cues": 2}

import { readWords } from './decide.js';
import { makeUpScript } from './upscript.js';                                     // the owner's script of 29 Dec (only with the page json key "uppulse": {"script": {...}})

const Q = new URLSearchParams(location.search), PI = Math.PI, TAU = 2 * PI;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ez = (a, b, k, d) => a + (b - a) * (1 - Math.exp(-k * d));
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

export const PARTS = ['knees', 'hips', 'ribs', 'shoulders', 'head'];
const GOLD = '#ffd23f', GREEN = '#5dff9a', INK = '#34205f';

/* nine curves: 0-4 = each part against the part below it, 5-7 = plain height of hips, shoulders, nose,
   8 = wrists against shoulders (never scored: only to notice "arms only") */
const REL = { knees: 0, hips: 1, ribs: 2, shoulders: 3, head: 4 };
const ABS = { knees: 5, hips: 5, ribs: 6, shoulders: 6, head: 7 };
/* sizes in shoulder widths. FLOOR = the smallest lift that can ever count; CAP = the most the player's own shake can raise it.
   Measured on the bench (tools/n3d/uppulse/DETECT.md): real tracker shake on a standing body against real small lifts. */
const FLOOR = [.022, .022, .011, .016, .011, .020, .020, .020, 1];
const CAP = [.07, .07, .03, .045, .03, .06, .06, .06, 1];
const USUAL = [.040, .040, .017, .030, .023, .032, .040, .037, 1];           // the usual shake level at 2.3 m (bench), used when the intro could not measure it
const RULE = { a0: .6, a1: 2.5, a2: 1.3, w2: 55, a3: 1.0, w3: 45 };            // sizes are times the player's own level; w = degrees of a count
const PUR = .5, COH = 80, ARMS = .45;      // how much of a count must be one clean rise and fall; most a lift may jump against the count before (degrees); "big arm swing"
const NG = 16;                              // a count is read on 16 even points (from where: U0 in makeUpPulse)
const dph = (a, b) => ((a - b + 540) % 360) - 180;

/* the lift: 0..1, its top exactly on every whole count */
export const lift = b => Math.pow(.5 + .5 * Math.cos(TAU * b), 1.5);

/* a simple person as the camera sees one: heights in shoulder widths, from five lifts (robots and tests) */
export function bodyY(l) {
  const hip = -1.5 + .22 * l.knees + .10 * l.hips, chest = hip + 1.5 + .09 * l.ribs;
  return { ank: -3.6, knee: (hip - 3.6) / 2, hip, sh: chest + .13 * l.shoulders, ear: chest + .85, nose: chest + .95 + .07 * l.head };
}
export function signals(y) {
  const leg = y.ank == null ? NaN : y.hip - y.ank;                       // no ankles in the picture: the count falls back to plain hip height
  return [leg, leg, y.sh - y.hip, y.sh - y.ear, y.nose - y.ear, y.hip, y.sh, y.nose, y.wr == null ? NaN : y.wr - y.sh];
}

export function makeUpPulse(X) {
  const { B: BONE, MV, hip, turn, scene, cam, pl, part, P, snd, burst, go, $, CFG, dance, blend, blendArms } = X; const say0 = (...a) => X.say(...a); /* [n67] asked at the moment she speaks, so an add-on (mods/playfix.js) can keep a line from coming twice; without it nothing changes */
  const W = CFG.uppulse, BOT = Q.get('wb') || 'good', KID = (W.mode || 'kid') === 'kid';
  const M = W[KID ? 'kid' : 'pro'], CT = 60 / M.tempo, SIZE = M.size;            // seconds per count, how big she moves
  const WIN = M.window * 360, DOWN = 110, LATB = (W.latency ?? .1) / CT;         // degrees of a count; camera lateness in counts
  const HELP = W.help || [20, 34], HELP2 = W.help2 || [12, 24];           // seconds into a round: she helps, then moves on kindly (shorter once two rounds went by without a lift)
  const LAG = W.lag || [-10, 55];                                         // how far the player's own steady lateness may shift the count (degrees): a slow phone, never a wrong lift
  const WAIT = W.wait || [8, 12, 16, 20];
  /* [n14 moves, 29 Dec 2026] THE SMALL PARTS ARE SAFE. A shoulder lift is about 8 pixels and a chin lift about 4 on a phone at 2.3 m; the tracker's own shake is 2. When nothing of it is
     seen in the first `see` seconds that are judged (`almost` seconds more when small rises were seen), or nothing new for `stall` seconds after a counted lift, she does not go on asking: she leads the part
     as a dance-along for `counts` counts (nothing judged, nothing praised, no lights on the player) and goes on with the next part. Seen lifts count exactly as before. "uppulse": {"tiny": false} = off.
     IDLE: a player who does nothing gets something new after this many seconds: her other words, a small show, the friends who wave (join in). */
  const TINY = W.tiny === false ? null : Object.assign({ parts: ['shoulders', 'head'], see: 7, almost: 4, stall: 7, max: 14, counts: 8 }, W.tiny), IDLE = W.idle ?? 7;
  /* cues 2 (27 Dec 2026): the same gold band on the same body part on her and on the player, one ring that lands on the click, honest signs. Off = everything as before. */
  const kit = W.cues === 2 ? makeNovaCues(X, W.cue) : null, C2 = !!kit, BLIND = W.blindAfter || 25;
  if (W.cues === 2 && !kit) console.warn('uppulse: cues 2 needs the standard skeleton, old lights are used');
  if (C2) CFG.fx = Object.assign({ pop: .3 }, CFG.fx);                    // the light-effects add-on keeps its sparks, its pop on the lifted part gets quiet: the band itself answers
  /* [cues-2 lane, 27 Dec late] THE SIGNS SPEAK: a six year old cannot read them, so every honest sign has her recorded line (voice-up, u_s*; made by tools/n3d/cues2/voice).
     One mouth: a sign line starts only when she is silent, and her next game line waits until it has ended (say() below). Said when the sign appears;
     the "I can't see you" kinds come again while she waits (14 s, then 18 s apart, three times at most), the others once a game (knees twice). Settings: "uppulse": {"signVoice": false} = text only, as before. */
  const SVO = { finger: 'u_sFinger', nobody: 'u_sNobody', dark: 'u_sDark', close: 'u_sClose', far: 'u_sFar', knees: 'u_sKnees', desk: 'u_sTop', blind: 'u_sAlong' };
  const SV = { on: C2 && W.signVoice !== false, until: -9, quiet: -9, last: -9, n: {}, at: {}, cur: '', defer: null, log: [] }; window.SIGNV = SV;
  const sLine = k => SV.on && SVO[k] && X.LINES[SVO[k]] ? SVO[k] : '';
  /* [fix lane] one mouth lives in the engine now: a game line waits for the line before it (a sign too) and say() gives back wait + length */
  const say = (n, pr) => { const d = say0(n, pr); SV.quiet = X.clock + d + .3; return d; };
  function signVoice(k) {
    if (!SV.on) return; const t = X.clock;
    const ln = k && SVO[k]; if (!ln) return;
    if (!X.LINES[ln]) { if (!SV.miss) { SV.miss = true; redBanner('Sign voice line missing: ' + ln + ' (the signs are text only)'); } return; }
    const n = SV.n[k] || 0, again = k === 'nobody' || k === 'dark' || k === 'close' ? n < 3 && t - SV.at[k] > 10 + 4 * n : k === 'knees' ? n < 2 && t - SV.at[k] > 30 : false;
    if (n && !again || SV.defer || X.talking || t < SV.quiet || t - SV.last < 6) return;
    const d = say0(ln, 1, { free: true, by: 'sign' }); if (!d) return; SV.n[k] = n + 1; SV.at[k] = SV.last = t; SV.cur = k; SV.until = t + d + .25; SV.log.push([+t.toFixed(2), k, ln]); note('says ' + k);
  }
  function redBanner(msg) { let b = document.getElementById('xerr'); if (!b) { b = document.createElement('div'); b.id = 'xerr'; b.setAttribute('role', 'alert'); b.style.cssText = 'position:fixed;left:8px;right:8px;top:8px;z-index:99;background:#c81e3a;color:#fff;font:700 14px/1.3 system-ui,sans-serif;padding:10px 14px;border-radius:12px;text-align:center'; document.body.appendChild(b); } b.textContent = msg; }
  /* her framing with cues 2: a little higher on a phone (the You box is bigger), to the left on a wide screen (the You box stands beside her), closer in desk play */
  const SH = CFG.shots, SW = CFG.shotsWide;
  if (C2 && SH && SH.teach) { SH.teachC = [SH.teach[0], SH.teach[1] + 250, SH.teach[2], SH.teach[3]]; SH.jamC = SH.jam || SH.teach; SH.deskC = SH.teachC; }
  if (C2 && SH && SH.teach && SW && SW.teach) { SW.teachC = W.shotC || [120, SW.teach[1], SW.teach[2]]; SW.deskC = W.shotDesk || [110, 610, 640]; SW.jamC = [120, (SW.jam || SW.teach)[1], (SW.jam || SW.teach)[2]]; }
  const shotOf = n => C2 && SH && SH[n + 'C'] ? n + 'C' : n === 'desk' ? 'teach' : n;

  const SCR = !!W.script && C2;                                             // [n17] the lesson word for word as the owner wrote it: live/upscript.js
  const st = {
    amt: Object.fromEntries(PARTS.map(p => [p, 0])), amtT: Object.fromEntries(PARTS.map(p => [p, 0])),
    done: {}, task: null, taskT: 0, n: 0, need: 4, total: 0, downs: 0, downRun: 0, flags: {}, flash: -9,
    skip: false, again: false, cnt: 0, click: false, calib: false, t0: 0, picks: [], away: 0, seen: [], jam: null, row: 0,
    off: 0, help: false, from: -1e9, grade: '', movedRow: 0, empty: 0, near: -9, cin: 0, blind: false, hit: null, nearP: null, why: ''
  };
  /* where a count is read: from .7 before the click to .3 after it (a child is often a little late), so the sure answer comes .3 of a count after the top.
     Cues 2 adds an EARLY look at the same count, from .9 before to .1 after: a lift that is already clear there is counted and shown at once
     (about .14 s after the click instead of .30 s); every other count waits for the sure answer as before. A count is never counted twice.
     Bench (tools/n3d/uppulse): the early look ALONE loses real children's late lifts, so it is only ever an addition. "uppulse": {"early": false} turns it off. */
  const grid = u0 => { const UG = Array.from({ length: NG }, (_, j) => u0 + (j + .5) / NG); return { U0: u0, UG, CG: UG.map(u => Math.cos(TAU * u)), SG: UG.map(u => Math.sin(TAU * u)), means: null, last: null }; };
  const GF = grid(W.judge ?? -.7), GE = C2 && W.early !== false ? grid(W.earlyAt ?? -.9) : null, U0 = GF.U0;
  const shrug = [0, 0], thr = USUAL.slice(), XA = V(1, 0, 0), ZA = V(0, 0, 1), vS = new Float32Array(33), okS = new Uint8Array(33);
  let hipT = 0, deskT = 0, shRef = null; let buf = [], lastK = -1, lastKE = -1, lastTick = -1, marks = [], seenY = null, swS = 0, lastF = null, ankOn = false, cal = [], phs = [], earlyK = -9, earlyV = null;

  /* ---------- the beat: her own clock while she teaches, the music's clock when it plays ---------- */
  const beatNow = () => X.song() ? X.beat() : (X.clock - st.t0) / CT;
  function restartBeat() { st.t0 = X.clock; lastK = lastKE = lastTick = -1; buf = []; marks = []; lastF = GF.means = null; if (GE) GE.means = GE.last = null; earlyK = -9; }

  /* ---------- Nova: each part moves alone, the rest of her stays quiet ---------- */
  function novaPose() {
    const b = beatNow(), a = st.amt, live = Math.max(...PARTS.map(k => a[k])), whole = Math.min(...PARTS.map(k => a[k]));
    const p = MV.idle(X.clock * .3), bar = Math.floor(((b % 16) + 16) % 16 / 4) % 2;      // his real groove, left and right taking turns
    const real = dance(bar ? 'baseM' : 'base', b, 1), was = dance(bar ? 'base' : 'baseM', b, 1), k4 = clamp((b % 4) * 1.5); blend(real, was, real, k4 * k4 * (3 - 2 * k4));
    /* a dancer's ready stance: soft knees, weight from foot to foot, arms bent and loose, everything a little late */
    const cm = calmK += ((st.calm ? (!st.iso && X.clock - hisT < 1.3 ? .35 : 1) /* [n23] the older lesson: his own counted lift wakes her for a moment */ : 0) - calmK) * .08, LF = st.env ? st.env.beat ? x => clamp(st.env.beat(x)) /* [n27 iso] her lifts by the count */ : x => clamp(st.env.f(X.clock - st.env.t0 + (x - b) * CT)) : lift, iq = isoK += ((st.iso ? 1 : 0) - isoK) * .12; /* [n27 iso] one part alone: no weight shift, no arms, no recording on top */   /* [n17] a slow move drawn from the words of a line; calm = his turn, she stands almost still */
    const w2 = Math.sin(b * PI / 2 - .4) * (1 - .85 * cm) * (1 - .95 * iq), late = LF(b - .16) * (1 - cm) * (1 - iq), up_ = late * (.5 + .5 * live), g = .55 + .45 * live;
    X.arm(p, 1, [.46 + .10 * up_, -.86, .10 + .06 * w2], [.16 + .16 * up_, -.42 + .34 * up_, .80], .35); X.arm(p, 0, [.50 + .10 * up_, -.84, .12 - .06 * w2], [.10 + .16 * up_, -.30 + .30 * up_, .84], .35);
    p[65] = .55; p[66] = .62; hip(p, .024 * w2 * g, -.022); X.body(p, -.05 * w2 * g, .035, .07 * w2 * g, -.7);
    blendArms(p, real, .22 * live * (1 - iq));                                       // and a little of the real recording on top
    if (whole > .01) blend(p, p, real, whole * .85);                      // the whole body: the recording leads, the lesson's lift goes on top
    /* the lift climbs through her: every part a little after the one below it, like a person */
    const at = d => LF(b - d), L = at(0), sink = (1 - L) * SIZE * (1 - .35 * whole);
        const GN = SCR ? { knees: 1.25, hips: 2, ribs: 2.9, shoulders: 2.2, head: 2.6 } : { knees: 1, hips: 1, ribs: 1, shoulders: 1, head: 1 };   /* [n17] bigger: every move must be clear on a phone at 2 m */
        hip(p, 0, -(.105 * a.knees * GN.knees * (1 + .4 * iq) + .045 * a.hips * GN.hips * (1 - iq)) * sink); if (iq > .01 && a.hips > .01) { /* [n27 iso] hips alone: one hip goes UP on the click, left and right in turn; knees, chest and head stay where they are */ const sd = Math.floor(b + .5) % 2 ? 1 : -1, h_ = a.hips * iq * L * SIZE; hip(p, .046 * sd * h_, .002 * h_); turn(p, 0, ZA, -.26 * sd * h_); turn(p, 1, ZA, .34 * sd * h_); turn(p, 2, ZA, .24 * sd * h_); turn(p, 3, ZA, .05 * sd * h_); }                 // soft between counts, tall on the count
    turn(p, 0, XA, -.22 * a.hips * (L - .45 * iq) * SIZE * (SCR ? 1.3 : 1) * (1 - .7 * iq)); turn(p, 1, XA, .14 * a.hips * (L - .45 * iq) * SIZE * (1 - .7 * iq));   // pelvis lifts, belly answers
    const Lr = at(.04), Ls = at(.06), Lh = at(.09);
    turn(p, 2, XA, (-.18 * Lr + (SCR ? .10 * (1 - Lr) : 0)) * a.ribs * SIZE); turn(p, 3, XA, (-.25 * Lr + (SCR ? .16 * (1 - Lr) : 0)) * a.ribs * SIZE); if (iq > .01 && a.ribs > .01) { /* [n27 iso] the chest alone: down and in between the clicks, up and open on them; hips stay, the head stays level */ const c_ = 1.5 * a.ribs * iq * SIZE, v_ = Lr - .45; turn(p, 1, XA, .16 * v_ * c_); turn(p, 2, XA, -.34 * v_ * c_); turn(p, 3, XA, -.42 * v_ * c_); turn(p, 4, XA, .38 * v_ * c_); turn(p, 5, XA, .34 * v_ * c_); }  // chest opens up
    const wide = .03 * Math.max(a.knees, a.hips); p[59] += wide; p[62] -= wide;          // feet a little apart
    shrug[0] = shrug[1] = (.72 * a.shoulders * GN.shoulders * (1 + .25 * iq) + .14 * a.ribs * GN.ribs) * Ls * SIZE * (1 - .4 * whole);
    api.head = .21 * a.head * GN.head * (1 - .15 * iq) * Lh * SIZE * (1 - .3 * whole);                                 // small, soft chin lift
    if (SCR && cm > .01) { X.body(p, 0, .05 * cm, innerWidth > innerHeight ? .30 * cm : 0, 0);   /* his turn: she turns to his half; at "your turn" her open hand goes to him for a moment */
      const g_ = X.clock - st.point, k = g_ > 0 && g_ < 1.7 ? Math.min(1, g_ / .3) * Math.min(1, (1.7 - g_) / .5) : 0; st.amt.hand = k;   /* the move add-on lets arms alone that belong to the lesson */ if (k > 0) { const q = p.slice(), e = k * k * (3 - 2 * k); X.arm(q, 0, [.42, -.55, .72], [.05, -.10, 1], .5); blend(p, p, q, e); } }
    return p;
  }
  let calmK = 0, isoK = 0, hisT = -9;
  function demo(parts) { for (const p of PARTS) st.amtT[p] = parts && (parts === 'all' || parts.includes(p)) ? 1 : 0; }

  /* ---------- the player: heights -> nine curves, kept with their beat position ---------- */
  function feed(y) {
    seenY = y;
    buf.push({ t: X.clock, b: beatNow() - LATB, v: signals(y) });
    while (buf.length && buf[0].t < X.clock - 6) buf.shift();
  }
  /* the phone camera (MediaPipe points). A point counts when the tracker has been sure of it for a moment (smoothed, at least .5):
     one unsure picture does not blink the player away, a hidden part is never guessed. */
  function camIn(k, sw) {
    swS = swS ? swS + (sw - swS) * .05 : sw;                            // a steady ruler: shoulder width, slow
    for (const i of [0, 7, 8, 11, 12, 15, 16, 23, 24, 25, 26, 27, 28]) {
      const v = k[i].visibility ?? 1, lim = i === 15 || i === 16 ? .6 : .5; vS[i] = vS[i] ? vS[i] + (v - vS[i]) * .3 : v;
      if (vS[i] >= lim + .05) okS[i] = 1; else if (vS[i] < lim - .05) okS[i] = 0;   // a part comes and goes slowly, not picture by picture
    }
    const ok = i => okS[i] === 1, mid = (i, j) => -(k[i].y + k[j].y) / 2 / swS;
    /* sitting close (a laptop): the hips are out of the picture. After 2 s of a sure head and shoulders she plays with the top half only:
       the hips become a slow, flat line (the chair), so knees and hips can never count, and chest, shoulders and head are judged as always. */
    const hipIn = ok(23) && ok(24) && k[23].y < 1.02 && k[24].y < 1.02, top = ok(0) && ok(11) && ok(12) && k[11].y < .97 && k[12].y < .97;
    if (hipIn) { hipT = X.clock; if (st.desk && X.clock - deskT > 1.5 && !(SCR && scr.sits())) { st.desk = false; shRef = null; } } else deskT = X.clock;
    if (!hipIn && top && W.desk !== false && (!SCR || scr.deskOk()) && X.clock - hipT > 2 && !st.desk) { st.desk = true; shRef = null; note('desk');
      /* [n9 robots, 28 Dec] desk play can begin in the MIDDLE of a legs step (the player sat down, or was found late). Proven by the robot at a laptop: she said "I can see your top half..."
         and then kept teaching the knees for 38 more seconds. The running round ends now, like NEXT, without a word cut and without praise; practice() leaves the step. */
      if (st.task && st.task.mode !== 'jam' && st.task.parts !== 'all' && st.task.parts.every(p => p === 'knees' || p === 'hips')) st.skip = true; }
    if (st.desk && !hipIn) {
      if (!top) { seenY = null; return; }
      const sh = mid(11, 12); shRef = shRef == null ? sh : shRef + (sh - shRef) * .012; ankOn = false;
      feed({ ank: null, knee: null, hip: shRef - 1.5, sh, ear: ok(7) && ok(8) ? mid(7, 8) : -k[0].y / swS - .1, nose: -k[0].y / swS, wr: ok(15) && ok(16) ? mid(15, 16) : null });
      return;
    }
    if (!ok(0) || !hipIn) { seenY = null; return; }
    ankOn = ok(27) && ok(28);
    feed({
      ank: ankOn ? -Math.max(k[27].y, k[28].y) / swS : null,            // the foot that stands (the lower one): marching in place is not a lift
      knee: ok(25) && ok(26) ? mid(25, 26) : null, hip: mid(23, 24), sh: mid(11, 12),
      ear: ok(7) && ok(8) ? mid(7, 8) : -k[0].y / swS - .1, nose: -k[0].y / swS, wr: ok(15) && ok(16) ? mid(15, 16) : null
    });
  }
  /* one count of every curve, read on an even grid (so 10 pictures a second or a few lost ones judge like 30):
     how big the rise is, where its top sits against the count (0 = on it, + = late, 180 = upside down),
     and how much of the movement is one clean rise and fall (shake and half or double speed are not). */
  function cycle(k, G = GF) {
    const { U0, UG, CG, SG } = G, means = G.means, a = k + U0, z = a + 1, S = buf.filter(s => s.b >= a - .3 && s.b <= z + .02); let n = 0, gap = 0, last = a;
    for (const s of S) if (s.b >= a) { n++; gap = Math.max(gap, s.b - last); last = s.b; }
    gap = Math.max(gap, z - last);
    if (n < 4 || gap > .42 || S[0].b > a + .2) return null;                  // too few pictures of this count to say anything
    const legs = !S.some(s => isNaN(s.v[0])), arms = !S.some(s => isNaN(s.v[8])), x = new Array(NG), mean = new Array(9);
    const prev = means && means.k === k - 1 ? means.m : null;
    const F = FLOOR.map((_, i) => {
      const src = i < 2 && !legs ? 5 : i; if (i === 8 && !arms) return { amp: 0, ph: 0, pur: 0 };
      let j = 0, m = 0;
      for (let g = 0; g < NG; g++) {                                    // even grid, straight lines between the pictures
        const b = k + UG[g]; while (j < S.length - 2 && S[j + 1].b < b) j++;
        const A = S[j], B = S[Math.min(S.length - 1, j + 1)], f = B.b > A.b ? clamp((b - A.b) / (B.b - A.b)) : 0;
        m += x[g] = A.v[src] + (B.v[src] - A.v[src]) * f;
      }
      m /= NG; mean[i] = m;
      /* slow drift out: this count's middle against the count before (a whole rise and fall cancels itself in both) */
      const slope = prev && prev[i] != null && (i > 1 || legs === means.legs) ? m - prev[i] : (x[NG - 1] + x[NG - 2] - x[0] - x[1]) / 2 / (1 - 2 / NG);
      let c = 0, s = 0, tot = 0;
      for (let g = 0; g < NG; g++) { x[g] -= m + slope * (UG[g] - U0 - .5); c += x[g] * CG[g]; s += x[g] * SG[g]; }
      c *= 2 / NG; s *= 2 / NG;
      for (let g = 0; g < NG; g++) { const r = x[g] - c * CG[g] - s * SG[g]; tot += r * r; }
      const pf = (c * c + s * s) / 2;
      return { amp: Math.hypot(c, s), ph: Math.atan2(s, c) * 180 / PI, pur: pf / (pf + tot / NG + 1e-12) };
    });
    G.means = { k, m: mean, legs }; F.k = k; F.legs = legs;
    return F;
  }
  /* did the asked parts rise on this count? One count alone is not enough to tell a small child's lift from a standing body on a shaky tracker
     (measured: both are about .03 to .06 shoulder widths at 2 to 3 m). So a lift counts when it is part of a PULSE: this count and the one or two
     before it rise together on the beat (added up as arrows, shake points every way and cancels; a real pulse adds up). A clearly big lift counts alone.
     Size is forgiving (the player's own shake sets it), timing is not. P0, P1 = the one and two counts before. */
  const cs = f => [f.amp * Math.cos(f.ph * PI / 180), f.amp * Math.sin(f.ph * PI / 180)], deg = (s, c) => Math.atan2(s, c) * 180 / PI;
  const easeUp = () => { const Y = X.trying, T_ = Y && Y.S.J.tries, l = T_ && T_[T_.length - 1]; return (X.tryEase || 1) < 1 && Y && (Y.now.state >= 4 || l && Y.S.J.asked && X.clock - l.t - l.dur < 1.2) ? X.tryEase : 1; };   /* [n22] easier after tries that did not count, only when the try judge has just seen this part move */
  function pulse(i, F, P0, P1, turn = 0) {                              // 0 = nothing, 1 = a small rise on the count (not yet a pulse), 2 = counts. turn 180 = the same test for "down on the count"
    const f = F[i], t = thr[i] * Math.min(st.help ? .8 : 1, easeUp()) * Math.max(1, X.tryEase || 1), o = st.off + turn;
    if (f.pur < PUR || f.amp < RULE.a0 * t || Math.abs(dph(f.ph, o)) > WIN) return 0;
    for (const Q of [P0, P1]) if (Q && Q[i].amp >= t && Q[i].pur >= PUR && Math.abs(dph(f.ph, Q[i].ph)) > COH) return 1;   // a clear lift just before sat somewhere else in the count: another tempo, or luck
    if (f.amp >= RULE.a1 * t) return 2;
    if (!P0) return 1;
    let [c, s] = cs(f); { const [c0, s0] = cs(P0[i]); c += c0; s += s0; }
    if (Math.hypot(c, s) / 2 >= RULE.a2 * t && Math.abs(dph(deg(s, c), o)) <= RULE.w2) return 2;
    if (!P1) return 1;
    { const [c1, s1] = cs(P1[i]); c += c1; s += s1; }
    return Math.hypot(c, s) / 3 >= RULE.a3 * t && Math.abs(dph(deg(s, c), o)) <= RULE.w3 ? 2 : 1;
  }
  function verdict(parts, F, P0, P1) {
    const lv = i => pulse(i, F, P0, P1), on = i => lv(i) === 2, off = i => pulse(i, F, P0, P1, 180) === 2;
    const armsOnly = F[8].amp >= ARMS && !on(5);                        // fists pump, the body stays: not a lift of the chest or the shoulders
    const r = { good: true, down: false, whole: false, soft: false, kneesOnly: false, near: false, amp: 0, ph: 0, i: 5, grade: 'ok' };
    if (parts === 'all') {                                              // whole body: hips and shoulders both rise
      if (st.desk) { r.good = on(6); r.down = !r.good && off(6); r.near = lv(6) > 0; r.i = 6; } else { r.good = on(5) && on(6); r.down = !r.good && (off(5) || off(6)); r.near = lv(5) > 0 && lv(6) > 0; }
      r.kneesOnly = !st.desk && r.good && F[2].amp < thr[2] && F[3].amp < thr[3];   // nothing extra in the chest
    } else {
      r.i = lv(REL[parts[0]]) >= lv(ABS[parts[0]]) ? REL[parts[0]] : ABS[parts[0]]; r.near = true;
      for (const p of parts) {
        const up = p === 'ribs' || p === 'shoulders', gate = armsOnly && up, rl = !gate && on(REL[p]), ab = !gate && on(ABS[p]), ok = rl || KID && ab;
        if (!ok) r.good = false;
        if (gate || !(lv(REL[p]) || KID && lv(ABS[p]))) r.near = false;
        if (!ok && (off(REL[p]) || off(ABS[p]))) r.down = true;
        if (!rl && ab && REL[p] > 1 && !(st.desk && p === 'ribs')) r.whole = true;                    // the part stayed, the whole body bounced
      }
      if (parts.includes('head') && F[4].amp > (W.headMax || .11)) r.soft = true;
    }
    r.amp = F[r.i].amp / thr[r.i]; r.ph = dph(F[r.i].ph, st.off); r.str = F[r.i].amp >= thr[r.i] && F[r.i].pur >= PUR;
    const d = Math.abs(r.ph); r.grade = d <= WIN * .36 ? 'perfect' : d <= WIN * .68 ? 'good' : 'ok';   // graded windows: at 76 a minute about .06 s, .12 s, .17 s each side
    return r;
  }
  /* the player's own steady lateness (a slow phone shows every lift late by the same bit): learnt from clear lifts only when they agree with each other,
     and only inside LAG, so "down on the count" or another tempo can never be shifted into a pass */
  function lag(F, i) {
    phs.push(F[i].ph); if (phs.length > 8) phs.shift(); if (phs.length < 4) return;
    let c = 0, s = 0; for (const p of phs) { c += Math.cos(p * PI / 180); s += Math.sin(p * PI / 180); }
    const R = Math.hypot(c, s) / phs.length, mean = Math.atan2(s, c) * 180 / PI;
    if (R >= .7 && mean > -60 && mean < 100) st.off += (clamp(mean, LAG[0], LAG[1]) - st.off) * .4;
  }
  /* the no-score window (her intro): how big is this player's own shake on every curve? (the middle value of the counts, times noiseK.)
     A player who already bounces on the beat in the intro tells nothing about shake: the usual values are kept. */
  function calibrate() {
    let c = 0, s = 0; for (const F of cal) { c += Math.cos(F[5].ph * PI / 180); s += Math.sin(F[5].ph * PI / 180); }
    const dancing = cal.length >= 6 && Math.hypot(c, s) / cal.length > .6, md = i => cal.map(F => F[i].amp).sort((a, b) => a - b)[cal.length >> 1];
    FLOOR.forEach((f, i) => { thr[i] = cal.length >= 4 && !dancing ? clamp(md(i) * (W.noiseK || 1.6), f, CAP[i]) : USUAL[i]; });
    window.CALIB = thr.slice(0, 8).map(x => +x.toFixed(3)); if (dancing) window.CALIB.push('usual'); cal = [];
  }
  /* a lift is counted: the row, the sound, the flash, the events (once for a count, from the early look or from the sure one) */
  function credit(v, part) {
    st.n++; st.total++; st.downRun = 0; st.empty = 0; st.flash = X.clock; st.tGood = X.clock; st.grade = v.grade; if (!(window.ISO && ISO.on) /* [n27 iso] there his lift plays its instrument */) snd('win', v.grade === 'perfect' ? .3 : v.grade === 'good' ? .22 : .15);
    for (const f of ['whole', 'soft', 'kneesOnly']) if (v[f]) st.flags[f] = (st.flags[f] || 0) + 1;
    st.row++; hisT = X.clock; X.fire('lift', { part, grade: v.grade, n: st.n }); X.fire('streak', { n: st.row });   // events for add-ons (live/mods/README.md)
    st.hit = { t: X.clock, part: st.jam || st.task.parts === 'all' || st.task.parts.length > 1 ? 'all' : part, grade: v.grade, amp: v.amp };
  }
  function onEarly(k) {
    const F = cycle(k, GE), P0 = GE.last && GE.last.k === k - 1 ? GE.last : null, P1 = P0 && P0.p && P0.p.k === k - 2 ? P0.p : null; if (!F) return; F.p = P0; if (P0) P0.p = null; GE.last = F;
    if (st.calib || !st.task || !pl.seen || !seenY || k < st.from || st.n >= st.need && !st.jam) return;
    const v = verdict(st.task.parts, F, P0, P1), m = marks[marks.length - 1];
    if (!v.good || v.grade === 'ok' || !(m && m.b === k - 1 && m.good)) return;   // the early look never starts a row and never takes loose timing: it only carries a pulse the sure look has just confirmed
    earlyK = k; earlyV = v; credit(v, st.task.parts === 'all' ? 'hips' : st.task.parts[0]);
  }
  function onCount(k) {
    const F = cycle(k), P0 = lastF && lastF.k === k - 1 ? lastF : null, P1 = P0 && P0.p && P0.p.k === k - 2 ? P0.p : null; if (!F) return; F.p = P0; if (P0) P0.p = null; lastF = F;
    if (window.DETLOG) window.DETLOG.push([k, st.calib ? 'calib' : st.task ? (st.task.parts === 'all' ? 'all' : st.task.parts.join('+')) + (st.help ? '!' : '') : '-', F.legs ? 1 : 0, ...F.flatMap(f => [+f.amp.toFixed(4), Math.round(f.ph), +f.pur.toFixed(2)])]);
    if (st.calib) { cal.push(F); return; }
    if (!st.task || !pl.seen || !seenY || k < st.from) return;
    const did = earlyK === k, v0 = verdict(st.task.parts, F, P0, P1), v = did && !v0.good ? earlyV : v0, part = st.task.parts === 'all' ? 'hips' : st.task.parts[0];
    if (v0.str) lag(F, v0.i);
    marks.push({ b: k, good: v.good, down: v.down, near: v.near }); if (marks.length > 12) marks.shift();
    (window.COUNTS = window.COUNTS || []).push((v.good ? did ? 'E' : 'G' : v.down ? 'D' : v.near ? ',' : '.') + (v.whole ? 'w' : ''));
    if (st.jam) jamCount(v);
    st.seen.push([v.good, v.amp, v.ph]);
    if (v.good) { const pm = marks[marks.length - 2]; if (SCR && !st.jam && pm && pm.b === k - 1 && pm.near && !pm.good && !pm.cr && k - 1 >= st.from && st.n < st.need - 1) { pm.cr = true; credit({ ...v, grade: 'ok' }, part); }   /* [n17] the count before was a small rise, and this one proves it was the start of the pulse: he sees both dots (four lifts, four dots) */
      if (!did) credit(v, part); }
    else {
      if (st.row) X.fire('streak', { n: 0 }); st.row = 0; if (v.near && !(X.trying && X.trying.idle) /* [n22] tracker shake of a child who stands still is no "almost" */) { st.near = X.clock; if (!v.down) { st.nearP = { t: X.clock, part }; X.fire('near', { part }); } }
      if (v.down) { st.downRun++; st.downs++; X.fire('miss', { part, why: 'down' }); } else st.downRun = Math.max(0, st.downRun - 1);
      if (++st.empty % 3 === 0 && !SCR && st.n > 0 && st.n < st.need) st.n--;   // only a living pulse fills the row: after three counts with no lift one light goes out again (nothing is said)
      if (st.empty === 3 && !st.jam) X.fire('still', { part });           // the player stopped (three counts with no lift): add-ons may show her attention
    }
  }

  /* ---------- robots for the tests: good, reversed (down on the count), whole (only bounces), slow, still, next ---------- */
  function robotY() {
    const l = Object.fromEntries(PARTS.map(p => [p, 0])), t = st.task, wait = BOT === 'slow' ? 5 : .5;
    if (t && BOT !== 'still' && BOT !== 'next' && X.clock - st.taskT > wait) {
      const v = lift(beatNow() - LATB + (BOT === 'reversed' ? .5 : 0));
      if (BOT === 'whole') l.knees = v; else for (const p of PARTS) if (t.parts === 'all' || t.parts.includes(p)) l[p] = v;
    }
    if (!pick.hidden && BOT !== 'still' && BOT !== 'next' && X.clock - st.taskT > 1.2) st.picks = (W.botPick || ['ribs', 'shoulders']).slice();
    if (BOT === 'next' && !ui.hidden && X.clock - (robotY.tap || 0) > 1.6) { robotY.tap = X.clock; st.skip = true; X.shh(); }
    const y = bodyY(l), j = () => (Math.random() - .5) * .012;
    for (const k in y) y[k] += j();
    return y;
  }
  function botIn() {
    pl.seen = true; pl.arms = [[[.25, -1], [.15, -1]], [[.25, -1], [.15, -1]]]; pl.x = pl.y = pl.lean = pl.duck = pl.swing = 0; pl.bx = null;
    feed(robotY());
  }

  /* ---------- steps: every one waits for the player ---------- */
  /* [n14] never the same line twice in a row, none more than three times in a game: when nothing is left to say she stays silent and the light leads */
  const told = {}; let lastLn = ''; X.on('say', d => { if (d && d.n && d.by !== 'chat') { lastLn = d.n; told[d.n] = (told[d.n] || 0) + 1; } });
  const turnOf = {}, next = (k, L) => { let i = (turnOf[k] ?? Math.floor(Math.random() * L.length) - 1) + 1; for (let q = 0; q < L.length; q++, i++) { const n = L[i % L.length]; if (n !== lastLn && (told[n] || 0) < 3) { turnOf[k] = i; return n; } } return ''; };
  /* [n14] the player does nothing: the friends wave, two words on the screen. An invitation, never a praise */
  let invN = 0; const invite = () => { invN++; note('invite'); if (X.cheer) X.cheer(invN % 2 ? 'wave' : 'small'); big(invN % 2 ? 'JOIN IN!' : 'BOUNCE WITH US!', GOLD, 1.6); };
  /* [n14] she leads a small part that the camera does not see: no task = nothing is judged, nothing can be praised */
  function* lead(o) {
    st.task = null; st.help = false; st.lead = true; note('lead ' + o.parts.join('+')); demo(o.parts); P('show'); const d = say(next(o.id + ' lead', (o.again || []).filter(n => n !== 'u_rush' && n !== 'u_click'))); big('DANCE ALONG!', GOLD, 1.6); if (X.cheer) X.cheer('wave');
    const k1 = Math.ceil(beatNow() + d * .4 / CT) + TINY.counts; let half = false; while (beatNow() < k1 && !st.skip) { if (!half && beatNow() > k1 - TINY.counts / 2) { half = true; if (!told.u_with) say('u_with', 0); if (X.cheer) X.cheer('small'); } yield .04; }
    st.lead = false;
  }
  const along = () => C2 && (pl.src === 'finger' || st.blind);          // she cannot see the player: the lesson goes on as a dance-along, nothing is judged, nothing is praised
  const here = () => pl.src === 'finger' || st.blind || pl.seen && !!seenY;
  function* gone() {                                                    // out of the picture: she waits and asks now and then
    let t = X.clock, gap = 1.2, n = 0; const t0 = X.clock;
    while (!here() && !st.skip) {
      if (C2 && X.clock - t0 > BLIND) { st.blind = true; note('blind'); return; }                         // nobody is left waiting for ever: she goes on, honestly ("I can't see you, dance along")
      if (X.clock - t > gap) { if (!C2 || st.why !== 'dark' && !sLine(st.why || 'nobody')) say('u_back'); t = X.clock; gap = Math.min(20, 9 + n++ * 4); } st.away += .05; yield .05; }
  }
  const big = (t, c, d) => { X.big(t, c, d); if (t.length > 6) $('big').style.fontSize = 'clamp(26px,9vw,72px)'; };
  const log = (...a) => (window.STEPS = window.STEPS || []).push(a);
  const said = {}, note = k => (window.NOTES = window.NOTES || []).push(k);

  /* one round of one step. 'with': she does it with the player. 'alone': she watches. It ends on enough lifts, on NEXT,
     or by itself: nobody is left stuck. After HELP[0] seconds she helps (does it with the player, a little more forgiving on size, never on timing);
     after HELP[1] she moves on with a kind word. A round she moved on from gives no light and no praise. */
  function* round(o, mode, i) {
    const T0 = X.clock, [tHelp, tMove] = st.movedRow >= 2 ? HELP2 : HELP; let tLine = X.clock, shows = 0, showEnd = 0, fixes = 0, helped = false, tInv = -9, got = false, led = false; const tiny = TINY && o.parts !== 'all' && o.parts.some(p => TINY.parts.includes(p));
    st.task = { parts: o.parts, mode }; st.taskT = X.clock; st.n = 0; st.need = o.tries; st.downRun = 0; st.tGood = X.clock; st.flags = {}; st.help = false; st.empty = 0; st.from = 1e9;
    st.seen = []; st.skip = st.again = false; st.click = true; ui.hidden = false; P(mode === 'with' ? 'show' : 'watch', i);
    demo(mode === 'with' ? o.parts : null);
    const d = say(mode === 'with' ? o.say : next('alone', W.alone)); yield d * .6;
    /* count-in on the beat: READY, SET, then the first count that is judged */
    const k0 = Math.ceil(beatNow() + d * .4 / CT + .15) + 2; let ci = 0;
    while (beatNow() < k0 - .35 && !st.skip) { const left = k0 - beatNow(); if (ci < 1 && left <= 2.1) { ci = 1; big(o.parts === 'all' ? 'WHOLE BODY' : o.parts.join(' + ').toUpperCase(), '#ffffff', CT * .85); } if (ci < 2 && left <= 1.1) { ci = 2; if (!C2) big('READY', GOLD, CT * .8); } st.cin = ci; yield .02; }
    if (!st.skip) { big('UP!', GREEN, CT * .45); st.cin = 3; X.fire('cue', { part: o.parts === 'all' ? 'hips' : o.parts[0], parts: o.parts, at: k0, mode }); }
    st.from = k0; st.n = 0; st.seen = []; st.empty = 0; st.tGood = tLine = X.clock; let tJ = X.clock;
    while (st.n < st.need && !st.skip) {
      if (!here()) { const t = X.clock; yield* gone(); tLine = st.tGood = X.clock; tJ += X.clock - t; if (st.blind) break; }
      const quiet = X.clock - Math.max(tLine, st.tGood), t = X.clock - tJ;
      if (t > tMove) break;
      if (st.n) got = true; if (tiny && (got ? X.clock - st.tGood > TINY.stall || t > TINY.max : t > TINY.see + (st.near > tJ ? TINY.almost : 0))) { led = true; break; }
      if (IDLE && !st.n && X.clock - Math.max(tLine, tInv, st.tGood) > IDLE && (shows || helped) && !X.talking) { tInv = X.clock; invite(); if (mode === 'alone' && !helped) { demo(o.parts); showEnd = beatNow() + 4; P('show', i); } }
      if (!helped && t > tHelp) {                                       // she helps: does it with the player, on the click
        helped = st.help = true; st.again = false; tLine = X.clock; showEnd = 0; note('help'); say(next(o.id, o.again)); demo(o.parts); P('show', i);
      }
      if (!helped && (st.again || quiet > Math.min(WAIT[0], IDLE || 99) && !shows)) {         // one reminder: she shows it again, with other words
        st.again = false; shows++; tLine = X.clock; say(next(o.id, o.again));
        if (mode === 'alone') { demo(o.parts); showEnd = beatNow() + 4; P('show', i); }
      }
      if (showEnd && beatNow() > showEnd) { showEnd = 0; demo(null); P('watch', i); }
      if (st.downRun >= 3 && !fixes) {                                  // down on the count, three times: the kind fix, once in a round
        tLine = X.clock; st.downRun = 0; fixes++; say(next('down', W.fix.down)); note('down');
        if (mode === 'alone' && !helped) { demo(o.parts); showEnd = beatNow() + 4; P('show', i); }
      }
      yield .03;
    }
    if (led) { if (mode === 'with' || !o.first) yield* lead(o); st.n = 0; }   /* the first round was counted: he did it, she does not ask on */
    const ok = st.n >= st.need, how = ok ? helped ? 'helped' : 'done' : st.skip ? 'next' : st.blind || led ? 'along' : 'moved'; st.cin = 0;
    st.movedRow = how === 'moved' ? st.movedRow + 1 : ok ? 0 : st.movedRow;
    log(o.id, mode, how, +(X.clock - T0).toFixed(1), st.n, Object.keys(st.flags).join('+'));
    const flags = st.flags, facts = read(fixes); st.task = null; st.help = false; ui.hidden = true; st.skip = false; demo(null);
    if (how === 'moved' && !said.moved) { said.moved = true; note('moved'); yield say(next('moved', ['u_rush'])) + .1; }   // kind, once; later she simply goes on
    return { ok, how, flags, facts, led };
  }
  /* what really happened in this round, from the measured counts (never invented) */
  function read(fixes) {
    const G = st.seen.filter(x => x[0]), av = i => G.reduce((a, x) => a + x[i], 0) / (G.length || 1);
    return { fixes, row: G.length >= 4 && G.length === st.seen.length, amp: av(1), ph: av(2), n: G.length };
  }
  /* she picks ONE thing to say: the most special true thing first, and never the same line twice in a row */
  function react(o, R) {
    const last = R[R.length - 1].facts, first = R[0].facts, once = k => !said[k] && (said[k] = true);
    if (R.some(r => r.facts.fixes) && once('flip')) return 'u_flip';
    if (R.length > 1 && last.amp > first.amp * 1.4 && once('bigger')) return 'u_bigger';
    if (R.every(r => r.facts.row) && o.id !== 'knees' && once('row')) return 'u_row';
    return next('praise ' + (o.praise || o.id), W.praise[o.praise || o.id]);
  }
  /* one small timing tip, only when the lifts were good but clearly to one side of the click */
  const timing = f => f.n >= 4 && Math.abs(f.ph) > 38 ? f.ph > 0 ? 'late' : 'early' : null;
  /* kind tips, each said once in a session */
  function* tips(flags) {
    for (const [f, line] of [['whole', W.fix.whole], ['soft', W.fix.soft], ['kneesOnly', W.fix.chest]]) {
      if (flags[f] >= 2 && !said[f]) { said[f] = true; note(f); yield say(line) + .2; }
    }
  }
  /* no camera, or she cannot see the player: she shows the part for eight counts, the player dances along. No judging, no praise (truth gate). */
  function* follow(o) {
    const T0 = X.clock; st.task = null; st.click = true; demo(o.parts); P('show'); ui.hidden = false; st.skip = false;
    const d = say(o.say); yield d * .7; const k1 = Math.ceil(beatNow()) + 8; while (beatNow() < k1 && !st.skip && along()) yield .05;
    demo(null); ui.hidden = true; st.skip = false; log(o.id, 'with', 'along', +(X.clock - T0).toFixed(1), 0, ''); yield .2;
  }
  function* practice(o) {
    if (along()) { yield* follow(o); return; }
    let all = true; const flags = {}, R = [];
    const legs = o.parts !== 'all' && o.parts.every(p => p === 'knees' || p === 'hips');
    for (let i = 0; i < o.rounds.length; i++) {
      if (st.desk && legs) { all = false; log(o.id, 'cut', 'desk', 0, 0, ''); break; }   // [n9] top half only from now on: no (further) round of a legs part
      const r = yield* round({ ...o, first: i > 0 && all }, o.rounds[i], i); if (TINY && r.led && i && all) break; /* [n14] a small part that was counted in the first round is done, also when the second round was not seen */ R.push(r); all = all && r.ok; Object.assign(flags, r.flags);
      if (st.desk && legs) { all = false; log(o.id, 'cut', 'desk', 0, 0, ''); break; }
      if (r.how === 'moved' || r.how === 'along') break;                // she moved on: no second round of the same part
      if (r.ok && i < o.rounds.length - 1) yield .3;
    }
    if (all) {
      (o.parts === 'all' ? PARTS : o.parts).forEach(p => st.done[p] = true);
      X.gold = Math.max(X.gold, .5); X.smile = 1; snd('win', .5); X.fire('stepdone', { id: o.id });
      const line = react(o, R); note(line); yield say(line) + .25; yield* tips(flags);
      const t = timing(R[R.length - 1].facts); if (t && !said[t] && !flags.whole) { said[t] = true; note(t); yield say(W.fix[t]) + .2; }
    } else yield .2;
  }
  /* stage 2: the player chooses any two parts */
  function* choose(o) {
    if (along()) { log(o.id, 'pick', 'along', 0, 0, ''); return; }
    st.picks = []; st.skip = false; st.taskT = X.clock; pick.hidden = false; ui.hidden = false; st.click = false; $('you').classList.add('uhide'); P('pick');
    let t = X.clock, n = 0; const T0 = X.clock; say(o.say);
    while (st.picks.length < 2 && !st.skip) {
      if (X.clock - T0 > HELP[0]) { for (const p of W.botPick || ['ribs', 'shoulders']) if (st.picks.length < 2 && !st.picks.includes(p)) st.picks.push(p); note('picked'); break; }   // nobody chose: she chooses, kindly
      if (X.clock - t > (IDLE || WAIT[Math.min(3, n)])) { t = X.clock; n++; if (n > 1) invite(); else say(next(o.id, o.again)); }
      paint(); yield .05;
    }
    paint(); yield st.skip ? 0 : .6; pick.hidden = true; ui.hidden = true; $('you').classList.remove('uhide');
    if (st.picks.length < 2) { st.skip = false; log(o.id, 'pick', 'next', 0, 0, ''); return; }
    const parts = PARTS.filter(p => st.picks.includes(p)); window.PICK = parts;
    yield say(o.go) + .2;
    yield* practice({ ...o, praise: 'two', id: o.id + ' ' + parts.join('+'), parts, say: o.together, again: parts.map(p => (W.steps.find(x => x.do === 'part' && x.parts.length === 1 && x.parts[0] === p) || o).again[0]).concat('u_click') /* [n14] the words of the parts he chose; before she said "Tap any two" again in the middle of the round */ });
  }
  function* all(o) {
    yield say(o.say) + .2; X.play(); restartBeat(); X.smile = .9;
    yield* practice({ ...o, praise: 'all', parts: 'all', say: o.together });
    X.halt(); restartBeat();
  }
  /* the reward: a real dance together. Nothing to pass. She dances his recorded dance; the camera counts the pulse and how big you go */
  function jamCount(v) { const j = st.jam; j.counts++; if (v.good) { j.hits++; j.run++; j.best = Math.max(j.best, j.run); } else j.run = 0; j.big = Math.max(j.big, v.amp); }
  const PART = { hype: 12, hypeM: 12, base: 4, baseM: 4 };
  function jamMove(b) {                                                 // the recordings one after the other, melted for one count
    const L = W.jam.moves, total = L.reduce((a, n) => a + PART[n], 0); let x = ((b % total) + total) % total, i = 0; while (x >= PART[L[i]]) x -= PART[L[i++]];
    const p = dance(L[i], x), prev = L[(i + L.length - 1) % L.length]; if (x < 1 && b > 1) { const o = dance(prev, x), k = x * x * (3 - 2 * x); blend(p, o, p, k); } return p;
  }
  function* jam(o) {
    ui.hidden = false; st.skip = false; st.click = false; st.cnt = 0; X.shot = shotOf('jam'); [X.nX, X.nZ] = [0, 0]; X.smile = 1;
    X.useSong(CFG.song2); go(X.mover('wave'), .3); yield say(o.say) * .8; X.play(); restartBeat(); P('dance'); const b0 = Math.ceil(beatNow() + .6); go(() => jamMove(beatNow() - b0), .5);
    st.task = { parts: 'all', mode: 'jam' }; st.taskT = X.clock; st.n = 0; st.need = 0; st.from = -1e9; st.help = false; st.seen = []; st.downRun = 0; st.jam = { counts: 0, hits: 0, run: 0, best: 0, big: 0 };
    let i = 0, seen = 0, quietT = X.clock; const T0 = X.clock;
    while (beatNow() - b0 < o.counts && !st.skip) {
      const b = beatNow() - b0, j = st.jam;
      if (i < o.shout.length && b > o.shout[i][0]) { const k = o.shout[i++][1]; if (k !== 'u_jam1' && k !== 'u_jam2' || j.hits > 2) say(k); }
      if (j.run >= 4 && j.run % 4 === 0 && j.run !== seen) { seen = j.run; big(j.run + ' IN A ROW', GREEN, .8); X.gold = Math.max(X.gold, .4); burst(14, 0, 1.0, .3, 1.2); }
      if (j.run) quietT = X.clock; if (IDLE && X.clock - Math.max(quietT, SV.quiet) > IDLE - 1.5) { quietT = X.clock; invite(); }   /* [n14] he stands still in the dance */
      if (!j.run) seen = 0; yield .03;
    }
    const j = st.jam; st.jam = null; st.task = null; ui.hidden = true; const skip = st.skip; st.skip = false; X.halt(); X.useSong(null); restartBeat();
    log(o.id, 'jam', skip ? 'next' : 'done', +(X.clock - T0).toFixed(1), j.hits + '/' + j.counts, 'best ' + j.best); window.JAM = j;
    if (j.hits > 2) { const line = j.hits / Math.max(1, j.counts) > .6 ? 'u_jamBeat' : j.big > 4 ? 'u_jamBig' : 'u_jamSoft'; note(line); X.gold = 1; burst(60, 0, 1.0, .3, 1.5); snd('win', .8); go(X.mover('cheer'), .3); yield 1.3; go(X.mover('talk'), .35); yield say(line) + .2; }
  }
  /* she shows the whole thing; the player just stands, and the camera learns how still "still" is */
  function* intro() {
    restartBeat(); st.click = true; st.calib = true; X.shot = shotOf('teach'); [X.nX, X.nZ] = X.HALF ? W.novaHalf || [0, 0] : C2 && innerWidth < innerHeight ? W.novaTall || [0, -.9] : W.nova || [0, 0]; $('you').classList.add('ubig'); go(novaPose, .5); demo('all'); P('show');
    yield say('u_what') + .3; yield (8 - (beatNow() % 1)) * CT;
    st.calib = false; demo(null); calibrate();
  }
  function* finish() {
    P('ask'); st.click = false; st.cnt = 0; demo(null); ui.hidden = true; X.shot = X.HALF && X.HALF.on ? shotOf('jam') : 'alive';   /* [n14] half screen: the goodbye keeps the dance's framing. The closer one put her face up under her words */
    const earned = PARTS.some(p => st.done[p]) || !!(window.JAM && window.JAM.best >= 4);   // a finished step, or a real row in the dance (a stray count is not a win)
    if (earned) {                                                       // earned: gold light and the number of clean lifts
      X.fire('win', {}); X.gold = 1; burst(80, 0, 1.0, .2, 1.7); snd('win', window.ISO ? .6 : .9); snd('fin', window.ISO ? .55 : .8); big(st.total + ' LIFTS!', GOLD, 2);
      go(X.mover('cheer'), .3); X.smile = 1; yield 1.94; go(X.mover('talk'), .35); yield say('u_end') + .3;
    } else { snd('fin', .6); go(X.mover('talk'), .4); X.smile = .9; yield .4; yield say('u_end0') + .4; }
    $('you').classList.remove('ubig'); later.hidden = false; go(X.mover('wave'), .35); yield 2; go(X.mover('idle'), .5); P('done');
    window.UP = { lifts: st.total, downs: st.downs, parts: PARTS.filter(p => st.done[p]).length, away: +st.away.toFixed(1), jam: window.JAM };
  }
  X.on('resume', () => { if (st.task && st.task.mode !== 'jam') st.again = true; });   /* [fix lane] back from a hidden tab: she shows the step again, and the count starts clean */
  const DO = { part: practice, choose, all, jam, locked: function* () { } };
  function* step() {
    if (SCR) { yield* scr.run(); return; }
    yield* intro();
    for (let i = 0; i < W.steps.length; i++) {
      const o = W.steps[i];
      if (st.movedRow >= 3 && o.do !== 'jam' && o.do !== 'locked') { log(o.id, 'skip', 'moved', 0, 0, ''); continue; }   // three rounds in a row without a lift: no more lessons, straight to the dance
      if (st.desk && (o.do === 'all' || o.do === 'part' && o.parts.every(p => p === 'knees' || p === 'hips'))) { log(o.id, 'skip', 'desk', 0, 0, ''); continue; }
      X.fire('step', { id: o.id, i, of: W.steps.length }); yield* DO[o.do]({ ...o });
    }
    yield* finish();
  }

  /* ---------- screen: buttons, counts, the part chooser ---------- */
  const css = document.createElement('style'); css.textContent = `
#you.ubig{left:50%;right:auto;transform:translateX(-50%);width:min(38vw,190px,22.5vh);bottom:max(40px,calc(env(safe-area-inset-bottom) + 34px))}
#you.uhide{visibility:hidden}#you.ubig b{display:none}#you{transition:opacity .4s,box-shadow .4s}#cr{max-width:96vw}
#uui{position:fixed;left:0;right:0;bottom:max(70px,calc(env(safe-area-inset-bottom) + 64px));display:flex;justify-content:space-between;padding:0 12px;pointer-events:none;z-index:3}
#uui[hidden],#upick[hidden],#ulater[hidden],#udesk[hidden]{display:none}
@media (min-aspect-ratio:1/1){#you.ubig{left:auto;right:max(3vw,24px);transform:none;width:min(26vw,calc(50vh*.75));bottom:max(150px,20vh)}
#uct{bottom:max(18px,2.5vh)!important}#ulater{top:auto!important;bottom:max(18px,3vh)!important}#big{top:3%!important;font-size:min(13vh,96px)!important}#upick{left:auto;right:max(3vw,24px);transform:none;bottom:max(150px,22vh);width:min(22vw,220px)}}
#udesk{position:fixed;left:12px;top:max(12px,env(safe-area-inset-top));max-width:min(62vw,300px);z-index:3;font:700 13px/1.25 system-ui,sans-serif;color:#2a1b52;background:#ffffffe6;border-radius:12px;padding:7px 10px}
#uui button{pointer-events:auto;width:clamp(66px,18.5vw,92px);aspect-ratio:1;border:0;border-radius:50%;font-family:inherit;font-weight:800;font-size:clamp(13px,3.7vw,17px);line-height:1.1;background:#ffffffe8;color:${INK};box-shadow:0 4px 0 #34205f55;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px}
#uui button.n{background:${GOLD}}#uui svg{width:42%;height:auto}#uui button:focus-visible,#upick button:focus-visible{outline:4px solid ${INK}}
#uct{position:fixed;left:0;right:0;bottom:calc(max(40px,env(safe-area-inset-bottom) + 34px) + min(50.7vw,253px,30vh) + 9px);display:flex;justify-content:center;gap:clamp(5px,1.8vw,10px);opacity:0;pointer-events:none;z-index:2}
#uct i{font-style:normal;font-weight:800;font-size:clamp(14px,4vw,19px);line-height:1.55em;width:1.55em;text-align:center;border-radius:50%;background:#34205f99;color:#fff}
#uct i.on{background:${GOLD};color:${INK};transform:scale(1.25)}
#upick{position:fixed;left:50%;transform:translateX(-50%);bottom:max(30px,calc(env(safe-area-inset-bottom) + 24px));display:flex;flex-direction:column;gap:6px;width:min(46vw,220px);z-index:3}
#upick button{font-family:inherit;font-weight:800;font-size:clamp(16px,4.6vw,20px);line-height:1;border:3px solid transparent;border-radius:999px;padding:8px 8px;background:#ffffffee;color:${INK}}
#upick button.on{background:${GOLD}}#upick button.hint{border-color:${GOLD};border-style:dashed}
#ulater{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(max(40px,env(safe-area-inset-bottom) + 34px) + min(50.7vw,253px,30vh) + 9px);white-space:nowrap;font-weight:800;font-size:clamp(13px,3.8vw,16px);padding:9px 16px;border-radius:999px;background:#34205fcc;color:#fff;z-index:3}`;
  document.head.append(css);
  const el = (tag, id, hidden = true) => { const e = document.createElement(tag); e.id = id; e.hidden = hidden; document.body.append(e); return e; };
  const ui = el('div', 'uui');
  [['AGAIN', '', 'M12 5V1L6 6l6 5V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8z', 'again'], ['NEXT', 'n', 'M4 4l10 8L4 20zM16 4h4v16h-4z', 'skip']].forEach(([t, c, d, k]) => {
    const b = document.createElement('button'); b.className = c; b.onclick = () => { X.fire('tap', { k }); st[k] = true; X.shh(); };   /* [fix lane] a button ends the line that is sounding (short fade): fast presses never stack lines */
    b.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>${t}`; ui.append(b);
  });
  const ct = el('div', 'uct', false); ct.setAttribute('aria-hidden', 'true');
  for (let i = 1; i <= 8; i++) { const x = document.createElement('i'); x.textContent = i; ct.append(x); }
  const dk = el('div', 'udesk'); dk.textContent = 'DESK PLAY · I see your top half. Stand 2 m back for the full game.';
  const pick = el('div', 'upick'), pb = {};
  PARTS.slice().reverse().forEach(p => {                                 // head on top, knees at the bottom, like the body
    const b = pb[p] = document.createElement('button'); b.textContent = SCR && p === 'ribs' ? 'CHEST' : p.toUpperCase(); pick.append(b);
    b.onclick = () => { const i = st.picks.indexOf(p); if (i >= 0) st.picks.splice(i, 1); else if (st.picks.length < 2) st.picks.push(p); };
  });
  function paint() { pb.knees.style.display = pb.hips.style.display = st.desk ? 'none' : '';                                                    // chosen = gold; the neighbours of one chosen part are hinted
    const one = st.picks.length === 1 ? PARTS.indexOf(st.picks[0]) : -9;
    PARTS.forEach((p, i) => { pb[p].className = st.picks.includes(p) ? 'on' : Math.abs(i - one) === 1 ? 'hint' : ''; });
  }
  const later = el('div', 'ulater'); later.textContent = W.later || 'PRO WAVE: next level, coming later';
  let ctK = -1;
  function counts() {
    if (st.cnt === ctK) return; ctK = st.cnt; ct.style.opacity = st.cnt ? 1 : 0;
    [...ct.children].forEach((x, i) => x.className = i + 1 === st.cnt ? 'on' : '');
  }

  const scr = SCR ? makeUpScript({ X, W, st, CT, PARTS, TINY, beatNow, restartBeat, demo, say, go, novaPose, jamMove, here, gone, along, log, note, calibrate, shotOf, pick, ui, paint, risen, seeing }) : null;

  /* ---------- lights on her body: where the pulse is now ---------- */
  const tex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 2, 64, 64, 63);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.3, 'rgba(255,255,255,.75)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c);
  })();
  const SPOT = [['knees', 'LeftLeg', 0], ['knees', 'RightLeg', 0], ['hips', 'Hips', 0], ['ribs', 'Spine2', .02],
    ['shoulders', 'LeftArm', .02], ['shoulders', 'RightArm', .02], ['head', 'Head', X.CFG.fit ? X.CFG.fit.top : .33]];
  const dots = new T.InstancedMesh(new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }), SPOT.length);
  dots.frustumCulled = false; dots.renderOrder = 6; if (!C2) scene.add(dots);
  const m4 = new T.Matrix4(), cq = new T.Quaternion(), col = new T.Color(), wp = V(), s3 = V();
  /* a ring closes on every lit part and lands on it a moment before the count: WHEN to be tall */
  const ringTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    g.strokeStyle = '#fff'; g.lineWidth = 9; g.beginPath(); g.arc(64, 64, 56, 0, 7); g.stroke(); return new T.CanvasTexture(c);
  })();
  const rings = new T.InstancedMesh(new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({ map: ringTex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending }), SPOT.length);
  rings.frustumCulled = false; rings.renderOrder = 7; if (!C2) scene.add(rings);
  const LAND = .07;                                                     // the ring is closed this much of a count before the click
  const closing = b => { const f = b - Math.floor(b), left = 1 - f; return left > .8 || left < 0 ? -1 : clamp((left - LAND) / (.8 - LAND)); };   // 1 = far, 0 = landed
  function lights() {
    cam.getWorldQuaternion(cq); const b = beatNow(), L = lift(b), cl = closing(b), cue = !!st.task && !st.jam;
    SPOT.forEach(([p, bone, up], i) => {
      wp.setFromMatrixPosition(BONE[bone].matrixWorld); wp.y += up; wp.addScaledVector(s3.copy(cam.position).sub(wp).normalize(), .12);
      const a = st.jam ? 0 : st.amt[p], size = a > .02 ? a * (.10 + .12 * L) : st.done[p] && part.n !== 'alive' && part.n !== 'dance' && part.n !== 'ask' && part.n !== 'done' ? .045 : 0;
      dots.setMatrixAt(i, m4.compose(wp, cq, s3.setScalar(size))); dots.setColorAt(i, col.set(a > .02 ? GOLD : GREEN));
      const whole = st.task && st.task.parts === 'all', on = cue && a > .5 && cl >= 0 && (!whole || i === 2);   // whole body: one ring, on the hips (five rings at once are too many)
      rings.setMatrixAt(i, m4.compose(wp, cq, s3.setScalar(on ? (whole ? 1.5 : 1) * (.15 + .30 * cl) : 0))); rings.setColorAt(i, col.set(GOLD).multiplyScalar(on ? 1 - .55 * cl : 0));
    });
    dots.instanceMatrix.needsUpdate = true; dots.instanceColor.needsUpdate = true; rings.instanceMatrix.needsUpdate = true; rings.instanceColor.needsUpdate = true;
  }

  /* ---------- the player's picture: the body, a light on each part, and the live curve against the beat ---------- */
  const SHOWCURVE = Q.get('curve') || W.curve;                          // the live curve against the beat marks: for grown-ups and tests (?curve=1)
  const WORD = { perfect: ['PERFECT!', GOLD], good: ['GREAT!', GREEN], ok: ['GOOD!', '#ffffff'] }, zm = { s: 1, u: .5, v: .5 };
  function drawYou(g, vid) {
    if (C2 && pl.src !== 'bot') return drawYou2(g, vid);
    const w = 240, h = 320, e = $('you'); g.fillStyle = '#2a1b52'; g.fillRect(0, 0, w, h); let pt = null, zs = 1;
    if (pl.src === 'cam' && vid) {                                      // the camera, mirrored, and moved in on the player: a small child far away still fills the picture
      const vw = vid.videoWidth, vh = vid.videoHeight, cw = vh * .75, k = pl.pts, see = k && pl.seen;
      const f = (i, j = i) => [(((1 - (k[i].x + k[j].x) / 2) * vw - (vw - cw) / 2) / cw) * w, (k[i].y + k[j].y) / 2 * h];
      let ts = 1, tu = .5, tv = .5;
      if (see) {
        let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
        for (const i of [0, 11, 12, 23, 24, 25, 26, 27, 28]) if (i < 25 || vS[i] > .3) { const [x, y] = f(i); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
        y0 -= (y1 - y0) * .16; ts = clamp(Math.min(.62 * h / (y1 - y0), .9 * w / (x1 - x0 + 1)), 1, 2.6); tu = (x0 + x1) / 2 / w; tv = (y0 + y1) / 2 / h - .07 / ts;   // the body sits under the word line
      }
      zm.s += (ts - zm.s) * .06; zm.u += (tu - zm.u) * .06; zm.v += (tv - zm.v) * .06; zs = zm.s;
      const u = clamp(zm.u, .5 / zs, 1 - .5 / zs), v = clamp(zm.v, .5 / zs, 1 - .5 / zs);
      g.save(); g.translate(w / 2, h / 2); g.scale(zs, zs); g.translate(-u * w, -v * h);
      g.save(); g.translate(w, 0); g.scale(-1, 1); g.drawImage(vid, (vw - cw) / 2, 0, cw, vh, 0, 0, w, h); g.restore();
      if (see) pt = { knees: f(25, 26), hips: f(23, 24), shoulders: f(11, 12), head: f(0) };
    } else { g.save(); if (seenY) pt = person(g, seenY); }
    if (pt) {
      pt.ribs = [(pt.shoulders[0] * 2 + pt.hips[0]) / 3, (pt.shoulders[1] * 2 + pt.hips[1]) / 3];
      const act = st.task ? st.task.parts === 'all' ? PARTS : st.task.parts : [], fl = clamp(1 - (X.clock - st.flash) / .45), nr = clamp(1 - (X.clock - st.near) / .3);
      const cl = st.task && !st.jam ? closing(beatNow()) : -1, z = 1 / zs;
      for (const p of PARTS) {                                          // done = green light; asked now = gold with the closing ring; it jumps green on a counted lift
        const on = act.includes(p); if (!on && !st.done[p]) continue;
        const r = (on ? 9 + 9 * fl + 3 * nr : 7) * z; g.fillStyle = on ? fl > 0 ? GREEN : GOLD : GREEN;
        g.globalAlpha = .35; g.beginPath(); g.arc(pt[p][0], pt[p][1], r * 1.9, 0, 7); g.fill();
        g.globalAlpha = 1; g.beginPath(); g.arc(pt[p][0], pt[p][1], r, 0, 7); g.fill(); g.lineWidth = 2 * z; g.strokeStyle = INK; g.stroke();
        if (on && cl >= 0 && act.length < 5) { g.globalAlpha = 1 - .6 * cl; g.strokeStyle = GOLD; g.lineWidth = 3.5 * z; g.beginPath(); g.arc(pt[p][0], pt[p][1], (13 + 30 * cl) * z, 0, 7); g.stroke(); g.globalAlpha = 1; }
      }
    }
    g.restore();
    if (!pt && part.n !== 'wait' && part.n !== 'alive') {
      g.fillStyle = '#ffffffd0'; g.font = '800 19px "Baloo 2",system-ui,sans-serif'; g.textAlign = 'center'; g.fillText('Step back a little', w / 2, h * .45);
    }
    if (SHOWCURVE) curve(g, w, h);
    /* this round: one light per lift, the asked part by name, a small word for each counted lift; the frame glows more with every clean lift of the session */
    if (st.jam) { const j = st.jam; g.fillStyle = '#1b1238d0'; g.beginPath(); g.roundRect(w - 84, 8, 76, 40, 12); g.fill(); g.fillStyle = GOLD; g.font = '800 27px system-ui,sans-serif'; g.textAlign = 'center'; g.fillText(j.hits, w - 46, 38); }
    if (st.task && !st.jam) for (let i = 0; i < st.need; i++) {
      g.fillStyle = i < st.n ? GREEN : '#ffffff55'; g.beginPath(); g.roundRect(10 + i * (220 / st.need), 8, 220 / st.need - 5, 11, 5); g.fill();
    }
    { const t = 'YOU' + (st.task && !st.jam ? ' \u00b7 ' + (st.task.parts === 'all' ? 'WHOLE BODY' : st.task.parts.join('+').toUpperCase()) : '');
      g.font = `800 ${t.length > 16 ? 13 : 16}px "Baloo 2",system-ui,sans-serif`; g.textAlign = 'left'; const tw = g.measureText(t).width;
      g.fillStyle = '#1b1238d8'; g.beginPath(); g.roundRect(8, 25, tw + 18, 25, 12); g.fill(); g.fillStyle = st.task && !st.jam ? GOLD : '#fff'; g.fillText(t, 17, 43); }
    const age = X.clock - st.flash;
    if (st.task && age < .75 && WORD[st.grade]) {
      const [t, c] = WORD[st.grade], k = 1 + .25 * clamp(1 - age / .15); g.save(); g.translate(w / 2, 84); g.scale(k, k); g.globalAlpha = clamp((.75 - age) / .2);
      g.font = '800 31px "Baloo 2",system-ui,sans-serif'; g.textAlign = 'center'; g.lineWidth = 6; g.lineJoin = 'round'; g.strokeStyle = INK; g.strokeText(t, 0, 0); g.fillStyle = c; g.fillText(t, 0, 0); g.restore();
    }
    const glow = clamp(st.total / (W.glowFull || 40));
    e.style.boxShadow = glow > 0 ? `0 0 ${(8 + 34 * glow).toFixed(0)}px ${(2 + 8 * glow).toFixed(0)}px rgba(255,210,63,${(.35 + .55 * glow).toFixed(2)})` : '';
  }
  /* a drawn person for the robot runs */
  function person(g, y) {
    const Y = v => 122 - v * 38, bend = clamp((-1.18 - y.hip) * 60 + 10, 4, 22);
    g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#4b3a8f'; g.lineWidth = 17;
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(120 + s * 14, Y(y.hip)); g.lineTo(120 + s * (14 + bend), Y(y.knee)); g.lineTo(120 + s * 16, Y(y.ank)); g.stroke(); }
    g.strokeStyle = '#f3c9a5'; g.lineWidth = 13;
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(120 + s * 24, Y(y.sh) + 4); g.lineTo(120 + s * 32, Y(y.sh) + 40); g.lineTo(120 + s * 30, Y(y.sh) + 74); g.stroke(); }
    g.fillStyle = '#7d63c9'; g.beginPath(); g.roundRect(120 - 23, Y(y.sh) - 4, 46, Y(y.hip) - Y(y.sh) + 10, 12); g.fill();
    g.fillStyle = '#f3c9a5'; g.beginPath(); g.arc(120, Y(y.ear) - 2, 17, 0, 7); g.fill();
    g.fillStyle = '#4a2f1f'; g.beginPath(); g.arc(120, Y(y.ear) - 6, 17.5, PI, TAU); g.fill();
    g.fillStyle = INK; g.beginPath(); g.arc(120, Y(y.nose) + 2, 2.6, 0, 7); g.fill();
    return { knees: [120, Y(y.knee)], hips: [120, Y(y.hip)], shoulders: [120, Y(y.sh)], head: [120, Y(y.nose)] };
  }
  /* the live curve of the asked part, 4 counts wide; the white lines are the counts: the tops should sit on them */
  function curve(g, w, h) {
    if (!st.task || buf.length < 4) return;
    const p0 = st.task.parts === 'all' ? 'hips' : st.task.parts[0], rel = REL[p0], ab = ABS[p0], t = thr[rel] * RULE.a0;
    let i = lastF && lastF[rel].amp >= t ? rel : ab; if (i < 2 && lastF && !lastF.legs) i = 5;
    const y0 = h - 25, H = 16, now = beatNow() - LATB, x = b => w - 16 - (now - b) * 52;
    g.fillStyle = '#1b1238d0'; g.fillRect(0, h - 50, w, 50);
    g.strokeStyle = '#ffffffaa'; g.lineWidth = 2;
    for (let b = Math.ceil(now - 4.2); b <= now + .2; b++) { g.beginPath(); g.moveTo(x(b), h - 46); g.lineTo(x(b), h - 5); g.stroke(); }
    const S = buf.filter(s => s.b > now - 4.3 && !isNaN(s.v[i])); let lo = 1e9, hi = -1e9;
    for (const s of S) { lo = Math.min(lo, s.v[i]); hi = Math.max(hi, s.v[i]); }
    const mid = (lo + hi) / 2, sc = H / Math.max(thr[i] * 2.2, (hi - lo) / 2);
    g.strokeStyle = GOLD; g.lineWidth = 4; g.lineJoin = 'round'; g.beginPath();
    S.forEach((s, j) => g[j ? 'lineTo' : 'moveTo'](x(s.b), y0 - clamp((s.v[i] - mid) * sc, -H - 3, H + 3))); g.stroke();
    for (const m of marks) if (m.b > now - 4.2 && (m.good || m.near)) {                             // a counted lift = a green dot on its count; nothing is drawn for a miss
      g.fillStyle = m.good ? GREEN : '#ffffff88'; g.beginPath(); g.arc(x(m.b), h - 43, m.good ? 6 : 3.5, 0, 7); g.fill();
    }
  }


  /* ---------- cues 2: the state for the cue kit, the count-in dots, the honest signs, the You box ---------- */
  const CS = { t: 0, b: 0, parts: [], rings: [], done: st.done, cue: false, hit: null, near: null, dim: 0, hide: false }, YS = { rise: {} };
  const sweep = b => { const f = b - Math.floor(b); return PARTS[f < .5 ? 0 : Math.min(4, Math.floor((f - .5) / .1))]; };                                    // [n17] whole body: one light, it climbs from the knees and reaches the head on the click
  function cueState() {
    const t = st.task, jam = !!st.jam, talk = part.n === 'alive' || part.n === 'dance' || part.n === 'ask' || part.n === 'done' || part.n === 'pick';
    CS.t = X.clock; CS.b = beatNow(); CS.done = st.done; CS.hide = talk;
    CS.parts = jam || talk ? [] : t ? (t.parts === 'all' ? PARTS : t.parts) : PARTS.filter(p => st.amtT[p] > 0);   // asked now; in her intro: what she shows
    if (st.desk) CS.parts = CS.parts.filter(p => p !== 'knees' && p !== 'hips');
    if (SCR) { CS.done = {}; if (t && t.mode === 'alone' && !PARTS.some(p => st.amtT[p] > 0)) CS.parts = [];   /* his turn: the light is on him only */ if (!t && st.lead && st.leadParts) CS.parts = st.leadParts === 'all' ? PARTS : st.leadParts; }
    CS.rings = t && t.parts === 'all' ? ['hips'] : CS.parts; if (SCR && CS.parts.length > 3) { CS.parts = [sweep(CS.b)]; CS.rings = ['head']; } CS.cue = !!t && !jam || !!st.lead;                               // whole body: one ring (five at once are too many)
    CS.dim = t && t.mode === 'alone' && st.amt[CS.parts[0] || 'knees'] < .5 ? 1 : 0; const mine = SCR && t && !jam && !CS.parts.length; CS.hit = mine ? null : st.hit; CS.near = mine ? null : st.nearP;
    return CS;
  }
  /* count-in without words: three dots fill on the clicks, the third is the first click that counts */
  const cinE = C2 ? el('div', 'ucin', false) : null; if (cinE) { cinE.setAttribute('aria-hidden', 'true'); cinE.innerHTML = '<i></i><i></i><i>\u25B2</i>'; } let cinK = -1;
  function cin() { if (st.cin === cinK) return; cinK = st.cin; cinE.style.opacity = st.cin ? 1 : 0; [...cinE.children].forEach((x, i) => x.className = i < st.cin ? (i === 2 ? 'on go' : 'on') : ''); }
  /* the honest sign: what she cannot see, in a few kind words (a marked text bubble: there is no recorded line for these) */
  const SIGN = {
    finger: 'No camera, so I can\u2019t see you. Dance along with me!', nobody: 'I can\u2019t see you. Step into the picture!', dark: 'It\u2019s too dark for me to see you. Can you turn on a light?',
    close: 'You\u2019re too close. Take a small step back!', far: 'You\u2019re far away. Come a little closer!', knees: 'I can\u2019t see your knees. Take a small step back!',
    desk: 'I can see your top half. Let\u2019s play with your chest, shoulders, and head!',   /* [fix lane] the same words as her spoken line u_sTop */ blind: 'I can\u2019t see you, so just dance along with me!'
  };
  const sgE = C2 ? el('div', 'usign') : null; if (sgE) sgE.setAttribute('aria-live', 'polite');
  let luma = 128, lumaT = -9, lumaC = null, whyT = 0, whyC = '', shown = '', kneeT = 0;
  function whyNow() {
    if (pl.src === 'finger') return window.ISO && ISO.on ? '' /* [n27 iso] his half of the screen says it already, with the button */ : 'finger'; if (pl.src !== 'cam') return '';
    const v = X.vid; if (v && X.clock - lumaT > 1.5) { lumaT = X.clock; try { lumaC = lumaC || Object.assign(document.createElement('canvas'), { width: 8, height: 6 }).getContext('2d', { willReadFrequently: true }); lumaC.drawImage(v, 0, 0, 8, 6); const d = lumaC.getImageData(0, 0, 8, 6).data; let a = 0; for (let i = 0; i < d.length; i += 4) a += d[i] * .3 + d[i + 1] * .6 + d[i + 2] * .1; luma = a / 48; } catch (e) { luma = 128; } }
    if (st.blind) return 'blind';
    if (!pl.seen || !pl.pts) return luma < (W.darkBelow || 42) ? 'dark' : 'nobody';
    if (!seenY) return luma < (W.darkBelow || 42) ? 'dark' : 'close';
    if (swS && swS < (W.farBelow || .046)) return 'far';                    // the engine's ruler stops at .04 of the picture height
    if (st.desk) { const dT = X.clock - (api.deskT || (api.deskT = X.clock)); return dT < (W.deskSign || 7) || sLine('desk') && dT < 20 && (!SV.n.desk || SV.cur === 'desk' && X.clock < SV.until) ? 'desk' : ''; }   /* [cues-2] it stays until its line was spoken (at most 20 s) */   // said once, then it goes: it must not sit on the player's chest
    const t = st.task; if (t && !st.jam && t.parts !== 'all' && t.parts.includes('knees') && !(okS[25] && okS[26] && pl.pts[25].y < 1 && pl.pts[26].y < 1)) return 'knees';
    return '';
  }
  function sign() {
    let w = part.n === 'wait' || part.n === 'alive' || part.n === 'done' || part.n === 'pick' || part.n === 'ask' || !X.started ? '' : whyNow(); if (w && scr && scr.own(w)) w = '';   /* [n18] the start add-on has its own card for these */
    if (w !== whyC) { whyC = w; whyT = X.clock; }
    const hold = w === 'desk' || w === 'finger' || w === 'blind' ? .2 : 1.2;                                      // a blink of the tracker is not a sign
    const now = X.clock - whyT >= (w ? hold : .4) ? w : shown;
    signVoice(shown); if (now === shown) return; const was = shown; shown = st.why = now || '';
    sgE.hidden = !shown; sgE.textContent = SIGN[shown] || ''; sgE.className = shown === 'desk' ? 'calm' : '';
    const pt = k => k === 'knees' ? 'knees' : 'body';
    const hard = k => !!k && k !== 'desk' && k !== 'far'; if (hard(was) && !(hard(shown) && pt(was) === pt(shown))) X.fire('found', { part: pt(was) }); if (hard(shown) && !(hard(was) && pt(was) === pt(shown))) X.fire('lost', { part: pt(shown), why: shown }); if (shown) note('sign ' + shown);
  }
  /* the You box: the camera picture follows the player (any camera shape, any place in the picture), the body fills it under a band for the word,
     and the cue kit draws the same bands as on her. A part that is not surely seen gets no band. */
  const fr = { x: .5, y: .5, h: 1, t: 0, on: false }, KS = {}, KN = { nose: 0, earL: 7, earR: 8, shL: 11, shR: 12, hipL: 23, hipR: 24, knL: 25, knR: 26 }, HEAD = .23;
  function rise(p) {                                                    // how far the asked part is up right now, against its own last count (0..1): the band answers at once, before any verdict
    let i = REL[p]; if (i < 2 && !ankOn) i = 5; const n = buf.length; if (n < 3) return 0; const last = buf[n - 1]; let lo = last.v[i];
    for (let j = n - 2; j >= 0 && buf[j].b > last.b - 1; j--) if (buf[j].v[i] < lo) lo = buf[j].v[i];
    return isNaN(lo) ? 0 : clamp((last.v[i] - lo) / (thr[i] * 4));
  }
  /* [n18 start] what she can see of him for a move of the legs: 'ok' = down to the knees, 'desk' = the top half only, and that is agreed, 'along' = nothing is judged; anything else = why not */
  function seeing() { if (pl.src === 'bot') return 'ok'; const w = whyNow(); if (w === 'finger' || w === 'blind') return 'along'; if (w === 'dark' || w === 'nobody' || w === 'close') return w; if (st.desk) return 'desk'; return seenY && okS[25] && okS[26] && pl.pts && pl.pts[25].y < 1 && pl.pts[26].y < 1 ? 'ok' : 'knees'; }
  /* [n18 start] ONE rise, seen by itself (the counts need a pulse of two or three; here he does one, together with her): the hips over the feet go from low to high by a clear bit inside 1.6 s, and the shoulders
     go with them (a slip of the tracker moves one point, a person moves all). Size: .09 shoulder widths, or twice his own shake. Three pictures are put together, so one odd picture is nothing. */
  function risen(since) { const leg = !buf.some(b => b.t >= since && isNaN(b.v[0])), i = leg ? 0 : 5, S = buf.filter(b => b.t >= since), need = Math.max(.09, 2 * thr[0]); if (S.length < 6) return 0; const m = (a, j) => (S[a - 1].v[j] + S[a].v[j] + S[a + 1].v[j]) / 3;
    for (let a = 1; a < S.length - 1; a++) for (let b = a + 1; b < S.length - 1 && S[b].t - S[a].t <= 1.6; b++) if (S[b].t - S[a].t > .12 && m(b, i) - m(a, i) >= need && m(b, 6) - m(a, 6) >= need * .5) return S[b].t; return 0; }
  function drawYou2(g, vid) {
    const w = 240, h = 320, e = $('you'), t = st.task, jam = !!st.jam; g.fillStyle = '#231546'; g.fillRect(0, 0, w, h); let K = null;
    if (pl.src === 'cam' && vid && vid.videoWidth) {
      const vw = vid.videoWidth, vh = vid.videoHeight, k = pl.pts, see = k && pl.seen, dt = clamp(X.clock - fr.t, 0, .2); fr.t = X.clock;
      const inP = i => okS[i] === 1 && k[i].y < 1 && k[i].y > 0 && k[i].x > 0 && k[i].x < 1;
      let tx = .5, ty = .5, th = Math.min(1, vw / .75 / vh);
      if (see && inP(11) && inP(12)) {
        const swp = Math.hypot((k[11].x - k[12].x) * vw, (k[11].y - k[12].y) * vh); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, feet = false;
        for (const i of [0, 7, 8, 11, 12, 23, 24, 25, 26, 27, 28]) if (inP(i)) { const x = k[i].x * vw, y = k[i].y * vh; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); if (i >= 27) feet = true; }
        y0 -= (inP(0) ? .66 : 1.3) * swp; y1 = feet ? y1 + .3 * swp : Math.min(vh, y1 + 1.2 * swp); x0 -= .42 * swp; x1 += .42 * swp;   // the head above the nose, a little floor under the feet (or as far down as the picture goes), room for the arms
        const H = Math.max((y1 - y0) / (1 - HEAD - .02), (x1 - x0) / .75, vh * .3), Wn = H * .75 / vw;
        th = H / vh; tx = Wn >= 1 ? .5 : clamp((x0 + x1) / 2 / vw, Wn / 2, 1 - Wn / 2); ty = Math.min((y0 - HEAD * H + H / 2) / vh, 1 - th / 2);                 // left and right never beyond the camera picture; above it: a dark band for the word
      }
      if (!fr.on) { fr.x = tx; fr.y = ty; fr.h = th; fr.on = true; } else { const a = 1 - Math.exp(-dt * 1.4); fr.x += (tx - fr.x) * a; fr.y += (ty - fr.y) * a; fr.h += (th - fr.h) * a * .7; }
      const Hp = fr.h * vh, Wp = Hp * .75, sx = fr.x * vw - Wp / 2, sy = fr.y * vh - Hp / 2; camPaint(g, vid, sx, sy, Wp, Hp, w, h);
      if (see) { K = {}; for (const n in KN) { const i = KN[n]; if (!inP(i)) { K[n] = KS[n] = null; continue; } const x = w - (k[i].x * vw - sx) / Wp * w, y = (k[i].y * vh - sy) / Hp * h, o = KS[n]; K[n] = KS[n] = o ? [o[0] + (x - o[0]) * .65, o[1] + (y - o[1]) * .65] : [x, y]; } }
      if (st.desk && K) K.hipL = K.hipR = K.knL = K.knR = null;
      YS.maxY = Math.min(h, (vh - sy) / Hp * h);                         // where the camera picture ends in the box
    }
    if (K && K.shL && K.shR) {
      const act = jam ? [window.ISO && ISO.keep ? (st.desk ? PARTS.slice(2) : PARTS)[Math.floor(beatNow() / 4) % (st.desk ? 3 : 5)] /* [n27 iso] in the dance the light climbs his body, a new part every four counts */ : K.hipL && K.hipR ? 'hips' : 'ribs'] : t ? t.parts === 'all' ? PARTS : t.parts : [];
      YS.t = X.clock; YS.b = beatNow(); YS.parts = act; YS.rings = t && t.parts === 'all' ? ['hips'] : act; YS.cue = !!t && !jam; YS.done = jam || SCR ? {} : st.done; if (SCR && t && !jam && t.parts === 'all') { YS.parts = [sweep(YS.b)]; YS.rings = ['head']; } YS.hit = st.hit; YS.near = st.nearP;
      for (const p of PARTS) YS.rise[p] = act.includes(p) && !jam ? rise(p) : 0;
      drawYouCues(g, K, YS, { min: 9, maxY: YS.maxY });
    } else if (window.CUE) window.CUE.you = {};
    if (SHOWCURVE) curve(g, w, h);
    /* the top band: one light per lift, the word for a counted lift, the asked part by name */
    { const gr = g.createLinearGradient(0, 0, 0, 74); gr.addColorStop(0, '#1b1238e6'); gr.addColorStop(.7, '#1b123855'); gr.addColorStop(1, '#1b123800'); g.fillStyle = gr; band_(g, w, 74); }
    const age = X.clock - st.flash;
    if (jam && !SCR) { const j = st.jam; g.fillStyle = '#1b1238d0'; g.beginPath(); g.roundRect(w - 84, 8, 76, 40, 12); g.fill(); g.fillStyle = GOLD; g.font = '800 27px system-ui,sans-serif'; g.textAlign = 'center'; g.fillText(j.hits, w - 46, 38); }
    if (t && !jam && !SCR) for (let i = 0; i < st.need; i++) {
      const on = i < st.n, pop = on && i === st.n - 1 ? 1 + .5 * clamp(1 - age / .25) : 1, bw = 220 / st.need - 6, x = 10 + i * (220 / st.need) + bw / 2;
      g.fillStyle = on ? GREEN : '#ffffff66'; g.beginPath(); g.roundRect(x - bw / 2 * (on ? 1 : .96), 22 - 5.5 * pop, bw * (on ? 1 : .96), 11 * pop, 5.5 * pop); g.fill(); if (on) { g.strokeStyle = INK; g.lineWidth = 1.5; g.stroke(); }
    }
    { const tx = (jam ? 'YOU' : t ? t.parts === 'all' ? 'WHOLE BODY' : t.parts.join(' + ').toUpperCase() : 'YOU') ; /* [fix lane] no "TOP HALF" tag: the spoken sign says it once, and only the parts she can see get a band */
      g.font = '800 13px "Baloo 2",system-ui,sans-serif'; g.textAlign = 'left'; const tw = g.measureText(tx).width;
      const ly = st.desk ? 33 : g.__m ? h + g.__m.y - g.__m.tag : h - 26, lx = g.__m ? 7 - g.__m.x : 7;   /* half screen: at the edge, above the AGAIN button */ if (!SCR && !(st.desk && t && age < .75)) { g.fillStyle = '#1b1238d8'; g.beginPath(); g.roundRect(lx, ly, tw + 14, 19, 9.5); g.fill(); g.fillStyle = t && !jam ? GOLD : '#fff'; g.fillText(tx, lx + 7, ly + 14); } }   // at a desk the chest is at the bottom of the box: the name goes up
    if (SCR) { /* [n17] the dots are the answer (upscript.js): no second word on top of him */ } else if (t && !jam && age < .75 && WORD[st.grade]) {
      const [tx, c] = WORD[st.grade], k = 1 + .28 * clamp(1 - age / .14); g.save(); g.translate(w / 2, 56 - 5 * clamp(age / .3)); g.rotate(st.grade === 'perfect' ? -.07 : 0); g.scale(k, k); g.globalAlpha = clamp((.75 - age) / .2);
      g.font = '800 29px "Baloo 2",system-ui,sans-serif'; g.textAlign = 'center'; g.lineWidth = 6; g.lineJoin = 'round'; g.strokeStyle = INK; g.strokeText(tx, 0, 0); g.fillStyle = c; g.fillText(tx, 0, 0); g.restore();
    } else if (t && !jam && st.nearP && X.clock - st.nearP.t < .6 && X.clock - st.nearP.t >= 0) {                  // almost: small, soft, never a verdict
      const a = X.clock - st.nearP.t; g.save(); g.globalAlpha = clamp((.6 - a) / .2) * .95; g.font = '800 19px "Baloo 2",system-ui,sans-serif'; g.textAlign = 'center'; g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = INK; g.strokeText('ALMOST', w / 2, 54); g.fillStyle = '#fff3d6'; g.fillText('ALMOST', w / 2, 54); g.restore();
    }
    const glow = clamp(st.total / (W.glowFull || 40));
    e.style.boxShadow = glow > 0 ? `0 0 ${(8 + 34 * glow).toFixed(0)}px ${(2 + 8 * glow).toFixed(0)}px rgba(255,210,63,${(.35 + .55 * glow).toFixed(2)})` : '';
  }
  if (C2) {
    document.body.classList.add('uc2'); const c2 = document.createElement('style'); c2.textContent = `
body.uc2{--yw:min(56vw,240px,25.6vh);--yb:max(30px,calc(env(safe-area-inset-bottom) + 24px))}
body.uc2 #you.ubig{width:var(--yw);bottom:var(--yb)}body.uc2 #uct{display:none}body.uc2 #uui button{width:clamp(54px,15vw,84px);font-size:clamp(11px,3.1vw,16px)}body.uc2 #uui{padding:0 9px}body.uc2 #big{top:4%}
#ucin{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(var(--yb) + var(--yw)*1.3333 - 9px);display:flex;gap:12px;align-items:center;opacity:0;pointer-events:none;z-index:3}
#ucin i{font-style:normal;width:26px;height:26px;border-radius:50%;background:#34205fb0;border:3px solid #ffffffd0;font-size:0;line-height:26px;text-align:center;font-weight:800}
#ucin i.on{background:${GOLD};border-color:#fff;transform:scale(1.18)}#ucin i.go{background:${GREEN};color:${INK};font-size:15px;line-height:20px;transform:scale(1.45)}
#usign{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(var(--yb) + 7px);width:calc(var(--yw) - 14px);z-index:4;font:800 clamp(12px,3.4vw,15px)/1.2 "Baloo 2","Nunito",system-ui,sans-serif;color:#2a1b52;background:#fffffff2;border-radius:11px;padding:6px 8px;text-align:center;box-shadow:0 2px 0 #34205f44;pointer-events:none}
#usign.calm{font-weight:700;font-size:clamp(11px,3vw,13px);background:#ffffffd8}#usign[hidden],#ucin[hidden]{display:none}
@media (min-aspect-ratio:1/1){body.uc2{--yw:min(30vw,calc(72vh*.75));--yb:max(22px,11vh);--yr:max(4vw,30px)}
body.uc2 #you.ubig{right:var(--yr);left:auto;transform:none}
#ucin{left:auto;right:calc(var(--yr) + var(--yw)/2);transform:translateX(50%);bottom:calc(var(--yb) + var(--yw)*1.3333 + 16px)}#ucin i{width:30px;height:30px;line-height:30px}#ucin i.go{line-height:24px;font-size:17px}
#usign{left:auto;right:calc(var(--yr) + 9px);transform:none;width:calc(var(--yw) - 18px);bottom:calc(var(--yb) + 9px);font-size:clamp(13px,1.25vw,17px)}#usign.calm{font-size:clamp(12px,1.05vw,14px)}
body.uc2 #uui{justify-content:flex-start;gap:14px;bottom:max(18px,3vh)}body.uc2 #big{right:38%!important}body.uc2 #upick{right:calc(var(--yr) + var(--yw)/2);transform:translateX(50%)}}`;
    document.head.append(c2);
  }

  /* ---------- what the engine calls ---------- */
  const api = {
    shrug, head: 0, hold: 0, st, step, drawYou, cam: camIn, robotY, lift, get clock() { return X.clock; }, get beat() { return beatNow(); },
    next() { st.skip = true; X.shh(); }, more() { st.again = true; X.shh(); },
    reset() {
      Object.assign(st, { lead: false, done: {}, task: null, n: 0, total: 0, downs: 0, downRun: 0, flags: {}, skip: false, again: false, cnt: 0, click: false, calib: false, picks: [], away: 0, seen: [], jam: null, row: 0, off: 0, help: false, from: -1e9, grade: '', movedRow: 0, empty: 0, near: -9, cin: 0, blind: false, hit: null, nearP: null, why: '' });
      X.useSong(null); demo(null); restartBeat(); USUAL.forEach((f, i) => thr[i] = f); seenY = lastF = GF.means = null; if (GE) GE.means = GE.last = null; earlyK = -9; cal = []; phs = []; vS.fill(0); okS.fill(0); swS = 0; ankOn = false;
      ui.hidden = pick.hidden = later.hidden = true; $('you').classList.remove('ubig', 'uhide'); $('you').style.boxShadow = '';
      api.deskShot = undefined; api.backT = 0; api.deskT = 0; fr.on = false; for (const k in KS) delete KS[k];
      window.STEPS = []; window.NOTES = []; delete window.JAM; window.COUNTS = []; delete window.UP;
      if (scr) scr.reset(); for (const k in turnOf) delete turnOf[k]; for (const k in said) delete said[k]; for (const k in told) delete told[k]; lastLn = ''; invN = 0; Object.assign(SV, { until: -9, quiet: -9, last: -9, n: {}, at: {}, cur: '', defer: null, log: [], miss: false });
    },
    input() { if (pl.src === 'bot') botIn(); },
    before(dt) {
      dk.hidden = C2 || !st.desk || part.n === 'done'; for (const p of PARTS) st.amt[p] = ez(st.amt[p], st.amtT[p], st.fast ? 15 : 7, dt);
      const b = beatNow(), kt = Math.floor(b + .02), kc = Math.floor(b - LATB - 1 - U0);
      if (kt !== lastTick) { lastTick = kt; if (st.click) { st.cnt = ((kt % 8) + 8) % 8 + 1; snd('tick', X.song() ? .3 : .5); } else st.cnt = 0; }
      if (GE) { const ke = Math.floor(b - LATB - 1 - GE.U0); if (ke !== lastKE) { lastKE = ke; onEarly(ke); } }
      if (kc !== lastK) { lastK = kc; onCount(kc); }
      if (C2) {
        if (st.cin === 3 && b > st.from + .7) st.cin = 0;
        if (st.blind && pl.seen && seenY) { if (X.clock - (api.backT || (api.backT = X.clock)) > 2) { st.blind = false; api.backT = 0; note('seen'); } } else api.backT = 0;   // she sees the player again: judging comes back with the next step
        if (st.task && !st.jam && st.desk !== api.deskShot && part.n !== 'dance') { api.deskShot = st.desk; X.shot = shotOf(st.desk ? 'desk' : 'teach'); }
      }
    },
    after() { if (C2) { kit.update(cueState()); cin(); sign(); if (scr) scr.tick(); } else lights(); counts(); }
  };
  /* [n27 iso] in the short lesson a word, a typed line and a chat button do the same thing at once */
  if (scr && scr.iso) { const on = () => window.ISO && ISO.on; Object.defineProperties(api, { act: { get: () => on() ? k => { if (k === 'tired') return false; const now = X.clock, l = api.lastAct || ['', -9]; if (l[0] === k && now - l[1] < 1.2) return 'twice'; api.lastAct = [k, now]; return scr.iso.wish(k); } : undefined },
    read: { get: () => on() ? t => { const i = readWords(t, false); return i && /^(again|slow|skip|play|tired)$/.test(i) ? { intent: i, label: { again: 'AGAIN', slow: 'SLOWER', skip: 'NEXT', play: 'MUSIC', tired: 'STOP' }[i] } : null; } : undefined } }); }
  return api;
}
