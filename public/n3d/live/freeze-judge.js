/* THE HONEST FREEZE JUDGE (28 Dec 2026, lane n8). A rewrite, for MediaPipe points, of the judge of the owner's old Nova game
   (private repo dance-project: beta/freeze2/judges.js, beta/freeze2/hold.js, beta/freeze2/script.json, beta/lib/freeze-game.js). No code was copied; the rules and
   the numbers are the old game's, each one cited below as [old: file:line]. A number that had to change for this engine is marked [CLI-FILL] with the reason.
   Pure code: no page, no camera, no clock of its own. The game (mods/freeze.js) and the offline bench (tools/n3d/freeze/tune.cjs) use this same file.

   HOW IT DECIDES
   1. Which points: both shoulders, both elbows, both wrists, and ONE head point (the middle of nose, eyes and ears that are seen in both pictures).
      Nothing below the waist is ever judged, so a player seen from the waist up is judged like a standing one.            [old: judges.js:7, :19; kp.js:34]
   2. A point counts only when the tracker is sure of it and it lies inside the picture.                                    [old: judges.js:31 visMin .4 on MoveNet]
      [CLI-FILL] MediaPipe: visibility over .5 (the movement-tracking skill: ">= 0.5 MediaPipe") and 2% in from every edge (a point the tracker guesses
      outside the picture shakes: measured in this repo, tools/n3d/games/DETECT.md).
   3. Movement = how far the judged points moved since the last NEW camera picture, on average, divided by the shoulder width and by the time between
      the two pictures: "shoulder widths a second". Close or far, the same movement reads the same.                         [old: judges.js:35-55, :16-18]
      A jump of more than .8 shoulder widths in one picture is a tracker glitch and is left out; fewer than 3 points = no reading; an exact copy of the
      last picture is dropped (it would read as "perfectly still").                                                           [old: script.json:26; judges.js:46-53]
   3b. [CLI-FILL] The old game's tracker smoothed its own points (MoveNet with `enableSmoothing: true`, old: beta/lib/play.js:94). MediaPipe hands out raw points, and a
      camera at night makes them shake by a pixel or two in every picture. Read picture to picture, that shake alone looks like movement (points that shake by 2% of
      the shoulder width read .5 shoulder widths a second: over the gold line while standing like a stone). So each point is first smoothed over `posTau` (.08 s). Shake
      that is new in every picture shrinks to about a quarter; a real movement, which goes on for many pictures, passes whole. Measured: tools/n3d/freeze/holds.cjs with JIT=.
   4. Smoothing: energy = energy x .6 + new x .4, once a new picture.                                                         [old: judges.js:54]
      [CLI-FILL] The old game measured at 8 to 18 pictures a second; phones here give 10 to 30. So the same smoothing is written in seconds (`emaTau` .13 s =
      .6/.4 at 15 pictures a second): a slow phone and a fast one now read the same movement the same.
   5. The bar a player must stay under ("moved" above it) = 2 x his own standing-still level, measured in a 2 s window where nothing is scored,
      but never under `moveFloor` and never over `moveCeil`.                                                                  [old: judges.js:90; script.json:28-30: 2.0, 1.0, 1.1]
      The gold line (under it the whole hold = gold star; over it for a moment = "so close", silver) = `moveTight`.          [old: judges.js:91; script.json:20: .45]
      [CLI-FILL] The gold line also follows his own level a little: `tightK` x the calm quarter of his 2 s standing still, never under .45, never over `tightCeil` (.65).
      A player who stood still for the 2 s on a shaky camera is not told "so close" for ever. A player who moved through the 2 s (calm quarter over `calmMax`) gets the plain .45. The old repo's own note asks for exactly this check with a real player (old: script.json:19).
   6. Sustained only: the energy must stay over a line for `breakHoldS` in a row to count. One calmer picture starts the count again. [old: hold.js:21-34; script.json:54: .25 s]
   6b. [CLI-FILL] ONE part that keeps moving (a hand that waves while the body is still) hides in the average of seven points: the old judge gave it gold.
      Here each part also has its own slow reading (average over about `partS`); over `partTight` for `breakHoldS` = "so close" (silver), never gold, never "moved".
      Measured on this repo's films (tools/n3d/freeze/tune.cjs, holds.cjs): held shapes .1 to .5 a part, a small one-arm wave 1.0, a clear one 4 to 6.
   6c. [CLI-FILL] A player who keeps shifting his weight dips under the gold line every quarter second, so "sustained only" let him through now and then
      (1 gold star in 8 on the bench). Gold also needs the AVERAGE energy of the judged part of the hold under the gold line. Else: "so close".
      Measured here: held shapes .1 to .35 on average, shifting weight .6, standing and swaying .5.
   7. Grace: nothing is judged for `stopGraceS` after "Freeze!" (a child needs that long to stop).                           [old: hold.js:9; script.json:53: .6 s]
      [CLI-FILL] .9 s here, not .6: this 3D game's own measured grace (tools/n3d/games/DETECT.md: "judging began before a child has stopped"), and the bench's
      player who stops .6 s late must still be able to hold. With .6 that player is "moved" in 195 of 216 holds, with .9 in 0 (tools/n3d/freeze/holds.cjs).
      The gold line is armed only when the energy has come down under it, or `tightSettleS` after the grace at the latest.   [old: hold.js:26-29; script.json:25: .5 s]
   8. The answer of one hold (seen = the part of the hold's TIME with head and shoulders in the picture; the old game counted pictures):                                                                                                  [old: hold.js:38-45; freeze-game.js:123-140]
        noshow  seen in fewer than `seenMin` of the pictures: not judged, never counted against the player                    [old: freeze-game.js:34: .8]
        held    never over the bar, never over the gold line                                   -> a gold star
        almost  over the gold line for a moment, or a hand came into / left the picture, or over the bar only in the last 40% of the hold  -> silver, "so close"
        missed  over the bar before 60% of the hold                                            -> "next one's yours" (never a negative word)
   9. Stars and the medal: stars / judged holds >= .9 gold, >= .6 silver, else bronze; no star = no medal; skipped holds are not "judged". [old: kp.js:47-51]
   The old numbers were measured with another tracker (MoveNet) on adults. tools/n3d/freeze/tune.cjs measures the same things here on this repo's tracked films
   (MediaPipe); the numbers that moved are in TUNE below with what was measured. No real child has been measured, there or here. */

export const NAMES = { nose: 0, lEye: 2, rEye: 5, lEar: 7, rEar: 8, lShoulder: 11, rShoulder: 12, lElbow: 13, rElbow: 14, lWrist: 15, rWrist: 16, lHip: 23, rHip: 24, lKnee: 25, rKnee: 26, lAnkle: 27, rAnkle: 28 };
export const JOINTS = ['lShoulder', 'rShoulder', 'lElbow', 'rElbow', 'lWrist', 'rWrist'], HEAD = ['nose', 'lEye', 'rEye', 'lEar', 'rEar'], EDGES = ['lElbow', 'rElbow', 'lWrist', 'rWrist'];

export const TUNE = {
  vis: .5, edge: .02,                 // rule 2
  teleport: .8, minJoints: 3,         // rule 3. [n38] `teleT` (not set here: off): a tracker with 4 to 6 pictures a second has so much time between two pictures that a real big arm move is longer than .8: the limit grows with the time over teleT s
  posTau: .08,                        // rule 3b [CLI-FILL]
  emaTau: .13,                        // rule 4
  moveK: 2.0, moveFloor: 1.0, moveCeil: 1.1, stillDefault: .25,   // rule 5
  moveTight: .45, tightK: 1.6, tightCeil: .65, calmMax: .6,   // the gold line; its own-level part is [CLI-FILL]
  breakHoldS: .25, stopGraceS: .9, tightSettleS: .5,              // rules 6, 7
  partTight: .9, partS: .35,          // rule 6b [CLI-FILL]
                                      // rule 6c [CLI-FILL]: the average must stay under the gold line too
  almostFrom: .6, seenMin: .8,        // rule 8
  edgeOn: .45, edgeOff: .2, edgeFrames: 4,                         // a hand that comes or goes [old: script.json:22-24; judges.js:68-73]. Here: sure (vis > .5 and inside) for 4 pictures in a row, against the same 4 before
  holdS: 2.5, finalHoldS: 5.0, calibS: 2.0,                        // [old: freeze-game.js:31-32; music-engine.js:51]
  gold: .9, silver: .6                // rule 9
};

/* a named body from the tracker's list: {name: {x, y, ok}}; x is in picture heights (so x and y are the same ruler) */
export function body(pts, A = 4 / 3, T = TUNE) {
  if (!pts) return null; const k = {}, e = T.edge;
  for (const n in NAMES) { const p = pts[NAMES[n]]; k[n] = p ? { x: p.x * A, y: p.y, ok: (p.visibility ?? 1) > T.vis && p.x > e && p.x < 1 - e && p.y > e && p.y < 1 - e } : { x: 0, y: 0, ok: false }; }
  return k;
}
const sw = k => k && k.lShoulder.ok && k.rShoulder.ok ? Math.max(.02, Math.hypot(k.lShoulder.x - k.rShoulder.x, k.lShoulder.y - k.rShoulder.y)) : null;
const median = a => { if (!a.length) return null; const v = a.slice().sort((x, y) => x - y); return v[v.length >> 1]; };

export function makeJudge(T = TUNE) {
  const st = { energy: 0, raw: 0, n: 0, prev: null, prevT: 0, sample: null, still: null, thr: null, joint: {}, slow: {}, part: 0, partName: '', edge: {} };
  const setThr = (level, calm = level) => { st.still = level; const move = Math.min(T.moveCeil, Math.max(T.moveFloor, level * T.moveK)); st.thr = { move, tight: Math.min(move, calm > T.calmMax ? T.moveTight : Math.min(T.tightCeil, Math.max(T.moveTight, calm * T.tightK))) }; };
  setThr(T.stillDefault);
  const pct = (a, p) => { if (!a.length) return null; const v = a.slice().sort((x, y) => x - y); return v[Math.min(v.length - 1, Math.floor(v.length * p))]; };
  return {
    st, sw, present: k => sw(k) != null,
    reset() { st.energy = 0; st.prev = null; st.sm = null; st.joint = {}; st.slow = {}; st.part = 0; st.edge = {}; },
    /* one NEW camera picture. k = body(...) or null. t in seconds. Returns true when the energy was updated. */
    update(k, t) {
      if (!sw(k)) { st.prev = null; st.sm = null; return false; }
      /* rule 3b: every point follows its own soft average; a point that was not there starts at its place */
      { const o = st.sm, a = o ? 1 - Math.exp(-Math.max(.016, t - st.smT) / T.posTau) : 1, q = {}; for (const n in k) { const p = k[n], b = o && o[n]; q[n] = p.ok && b && b.ok && Math.hypot(p.x - b.x, p.y - b.y) < T.teleport * 2 * sw(k) ? { x: b.x + (p.x - b.x) * a, y: b.y + (p.y - b.y) * a, ok: true } : { x: p.x, y: p.y, ok: p.ok }; } st.sm = q; st.smT = t; k = q; }
      const w = sw(k);
      if (!st.prev) { st.prev = k; st.prevT = t; return false; }
      const dt = Math.max(.016, t - st.prevT), P = st.prev, tele = T.teleT ? T.teleport * Math.min(3, Math.max(1, dt / T.teleT)) : T.teleport; let s = 0, n = 0; const per = {};
      for (const j of JOINTS) if (k[j].ok && P[j].ok) { const d = Math.hypot(k[j].x - P[j].x, k[j].y - P[j].y) / w; if (d > tele) continue; s += d; n++; per[j] = d / dt; }
      { let ax = 0, ay = 0, bx = 0, by = 0, m = 0; for (const j of HEAD) if (k[j].ok && P[j].ok) { ax += k[j].x; ay += k[j].y; bx += P[j].x; by += P[j].y; m++; }
        if (m) { const d = Math.hypot(ax - bx, ay - by) / m / w; if (d <= tele) { s += d; n++; per.head = d / dt; } } }
      if (n >= T.minJoints && s === 0) return false;                       // the same picture twice
      st.prev = k; st.prevT = t; st.n = n;
      if (n < T.minJoints) return false;
      const al = 1 - Math.exp(-dt / T.emaTau); st.raw = (s / n) / dt; st.energy = st.energy * (1 - al) + st.raw * al;
      for (const j in per) { st.joint[j] = (st.joint[j] || 0) * (1 - al) + per[j] * al; const a = 1 - Math.exp(-dt / T.partS); st.slow[j] = (st.slow[j] || 0) * (1 - a) + per[j] * a; }   // each part by itself: quick (for the lights) and slow (rule 6b)
      for (const j in st.slow) if (!(j in per)) delete st.slow[j];
      st.part = 0; st.partName = ''; for (const j in st.slow) if (st.slow[j] > st.part) { st.part = st.slow[j]; st.partName = j; }
      if (st.sample) st.sample.push(st.energy);
      /* a hand or elbow that comes into or leaves the picture: steady for edgeFrames pictures, against the state before */
      for (const j of EDGES) { const e = st.edge[j] || (st.edge[j] = { on: null, run: 0, cand: null, flip: 0 }), v = k[j].ok; if (e.cand === v) e.run++; else { e.cand = v; e.run = 1; } if (e.run >= T.edgeFrames && e.on !== v) { if (e.on !== null) e.flip++; e.on = v; } }
      return true;
    },
    startSample() { st.sample = []; },
    finishCalibration() { const a = st.sample || [], m = median(a), q = pct(a, .25); st.sample = null; if (m == null) setThr(T.stillDefault); else setThr(m, q); return { still: st.still, calm: q, ...st.thr, n: a.length }; },
    edgeFlips() { let n = 0; for (const j in st.edge) n += st.edge[j].flip; return n; }, edgeZero() { for (const j in st.edge) st.edge[j].flip = 0; }
  };
}

/* one hold. new Hold(judge, t0, seconds). frame(t, k) once a NEW camera picture (k = body or null). finish() -> 'held' | 'almost' | 'missed' | 'noshow' */
export class Hold {
  constructor(J, t0, dur, T = TUNE) { Object.assign(this, { J, t0, dur, T, graceEnd: t0 + T.stopGraceS, frames: 0, seen: 0, lastT: t0, totS: 0, seenS: 0, sumE: 0, sumT: 0, meanE: 0, maxE: 0, moveSince: null, brokeAt: null, tightSince: null, tightAt: null, partSince: null, partAt: null, partName: '', armed: false, armedP: false, edgeHit: null, edge0: false, result: null, why: '', trace: [] }); }
  frame(t, k) {
    if (this.result || t > this.t0 + this.dur) return; this.frames++; const st = this.J.st, d = Math.min(.25, Math.max(0, t - this.lastT)); this.lastT = t; const here = this.J.present(k), was = this.was ?? here; this.was = here; this.totS += d; if (was) this.seenS += d;   // seen = a part of the TIME (the time since the last picture belongs to what that picture showed), so a slow phone and a fast one count the same
    if (!here) { this.moveSince = this.tightSince = this.partSince = null; return; } this.seen++;
    if (t < this.graceEnd) return;
    if (!this.edge0) { this.edge0 = true; this.J.edgeZero(); }               // a hand that left while striking the pose does not count [old: hold.js:34]
    const e = st.energy; this.maxE = Math.max(this.maxE, e); if (this.trace.length < 80) this.trace.push([+(t - this.t0).toFixed(2), +e.toFixed(2)]);
    if (e > st.thr.move) { this.moveSince ??= t; if (!this.brokeAt && t - this.moveSince >= this.T.breakHoldS) this.brokeAt = this.moveSince; } else this.moveSince = null;
    if (!this.armed && (e <= st.thr.tight || t >= this.graceEnd + this.T.tightSettleS)) this.armed = true;
    if (this.armed) { this.sumE += e * d; this.sumT += d; this.meanE = this.sumT > 0 ? this.sumE / this.sumT : 0; }   // rule 6c
    if (this.armed) { if (e > st.thr.tight) { this.tightSince ??= t; if (this.tightAt == null && t - this.tightSince >= this.T.breakHoldS) this.tightAt = this.tightSince; } else this.tightSince = null; }
    if (!this.armedP && (st.part <= this.T.partTight || t >= this.graceEnd + this.T.tightSettleS + 2 * this.T.partS)) this.armedP = true;   // the slow reading needs longer to come down from the dance
    if (this.armedP) { if (st.part > this.T.partTight) { this.partSince ??= t; if (this.partAt == null && t - this.partSince >= this.T.breakHoldS) { this.partAt = this.partSince; this.partName = st.partName; } } else this.partSince = null; }
    if (this.edgeHit == null && this.J.edgeFlips() > 0) this.edgeHit = t;
  }
  get broke() { return this.brokeAt != null; }
  finish() {
    if (this.result) return this.result; const T = this.T;
    if (!this.frames || this.totS <= 0 || this.seenS / this.totS < T.seenMin) return (this.result = 'noshow');
    if (this.brokeAt == null) { if (this.tightAt != null) { this.why = 'over the gold line'; return (this.result = 'almost'); } if (this.partAt != null) { this.why = 'one part kept moving'; return (this.result = 'almost'); } if (this.sumT > .4 && this.meanE > this.J.st.thr.tight) { this.why = 'kept moving a little'; return (this.result = 'almost'); } if (this.edgeHit != null) { this.why = 'a hand came or went'; return (this.result = 'almost'); } return (this.result = 'held'); }
    const into = (this.brokeAt - this.t0) / this.dur; this.why = into >= T.almostFrom ? 'moved near the end' : 'moved'; return (this.result = into >= T.almostFrom ? 'almost' : 'missed');
  }
}
export function medal(stars, judged, T = TUNE) { if (!judged || !stars) return null; const r = stars / judged; return r >= T.gold ? 'gold' : r >= T.silver ? 'silver' : 'bronze'; }
