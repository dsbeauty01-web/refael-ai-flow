// One friend's body: skeleton poses, lips, eyes, ears, small life signs. No brain in here.
import * as T from 'three';
const R = Math.PI / 180, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const AX = [new T.Vector3(1, 0, 0), new T.Vector3(0, 1, 0), new T.Vector3(0, 0, 1)], q = new T.Quaternion(), q2 = new T.Quaternion();
/* letters -> mouth shapes. Durations are in "letter beats"; the real speed is learned from the voice while it plays. */
const PAIRS = { th: 'TH', sh: 'CH', ch: 'CH', oo: 'U', ee: 'I', ea: 'I', ou: 'O', ow: 'O', ai: 'E', ay: 'E', wh: 'U', ph: 'FF', ck: 'kk', ng: 'nn', qu: 'U' };
const ONE = { a: 'aa', e: 'E', i: 'I', o: 'O', u: 'U', y: 'I', b: 'PP', p: 'PP', m: 'PP', f: 'FF', v: 'FF', t: 'DD', d: 'DD', n: 'nn', l: 'nn', s: 'SS', z: 'SS', c: 'kk', k: 'kk', g: 'kk', x: 'SS', j: 'CH', r: 'RR', w: 'U', h: 'aa',
  'א': 'aa', 'ב': 'PP', 'ג': 'kk', 'ד': 'DD', 'ה': 'aa', 'ו': 'O', 'ז': 'SS', 'ח': 'kk', 'ט': 'DD', 'י': 'I', 'כ': 'kk', 'ך': 'kk', 'ל': 'nn', 'מ': 'PP', 'ם': 'PP', 'נ': 'nn', 'ן': 'nn', 'ס': 'SS', 'ע': 'aa', 'פ': 'FF', 'ף': 'FF', 'צ': 'SS', 'ץ': 'SS', 'ק': 'kk', 'ר': 'RR', 'ש': 'CH', 'ת': 'DD' };
export function lipsOf(text) {
  const s = text.toLowerCase(), out = []; let t = 0;
  for (let i = 0; i < s.length; i++) {
    const two = PAIRS[s.slice(i, i + 2)], one = ONE[s[i]];
    if (two) { out.push([t, two]); t += 1.7; i++; } else if (one) { if (s[i] === 'e' && !/[a-z]/.test(s[i + 1] || '')) { t += .4; continue; } out.push([t, one]); t += /[aeiou]/.test(s[i]) ? 1.25 : .95; } else if (/[.!?,;:…]/.test(s[i])) { out.push([t, 'X']); t += /[,;:]/.test(s[i]) ? 3 : 5; } else if (s[i] === ' ') t += .55;
  }
  out.push([t, 'X']); return { m: out, len: t };
}
/* recorded lines carry exact mouth letters (Rhubarb A..H, X): each one is a mix of face shapes */
const CUE = { A: { PP: 1 }, B: { SS: .45, I: .55 }, C: { E: 1.05 }, D: { aa: 1.1 }, E: { O: .95 }, F: { U: 1 }, G: { FF: 1 }, H: { nn: .55, E: .4 }, X: {} };
const OPEN = { aa: .95, E: .85, I: .8, O: .9, U: .85, PP: 1, FF: .95, TH: .8, DD: .7, kk: .7, CH: .8, SS: .75, nn: .65, RR: .75 };
/* moves: t = seconds, returns turns in degrees [x, y, z] round the world axes of the T-pose. L/R arm: z minus/plus = down */
const both = (l, r) => ({ LeftArm: l, RightArm: r });
export const MOVES = {
  hello: { d: 2.2, f: (t, o) => ({ RightArm: [0, 0, o.palm ? 4 : -38], RightForeArm: [0, 0, (o.palm ? -40 : -52) + 24 * Math.sin(t * 11)], Head: [0, 0, -7], Spine1: [0, 0, -3] }), arms: 'R' },
  talk1: { d: 1.6, f: t => ({ LeftForeArm: [0, -70, 30], LeftHand: [-40, 0, 10 * Math.sin(t * 7)], Spine1: [0, -5, 0] }), arms: '' },
  talk2: { d: 1.6, f: t => ({ LeftForeArm: [0, -62, 34], RightForeArm: [0, 62, -34], LeftHand: [-35, 0, 8 * Math.sin(t * 6)], RightHand: [-35, 0, 0] }), arms: '' },
  point: { d: 1.5, f: t => ({ RightForeArm: [0, 74, -20 - 8 * Math.sin(t * 8)], Spine2: [0, 6, 0], Head: [4, 0, 4] }), arms: '' },
  shrug: { d: 1.5, f: t => ({ LeftShoulder: [0, 0, 16], RightShoulder: [0, 0, -16], LeftForeArm: [0, -50, 52], RightForeArm: [0, 50, -52], LeftHand: [-60, 0, 0], RightHand: [-60, 0, 0], Head: [0, 0, 10] }), arms: '' },
  think: { d: 2.0, f: t => ({ RightArm: [0, 30, 6], RightForeArm: [0, 40, -108], Head: [-6, 12, 8] }), arms: '' },
  laugh: { d: 1.8, f: t => ({ Spine1: [8 + 5 * Math.sin(t * 17), 0, 0], Head: [-8 + 5 * Math.sin(t * 17), 0, 0], LeftForeArm: [0, -80, 0], RightForeArm: [0, 80, 0] }), arms: '', bob: t => .012 * Math.abs(Math.sin(t * 8.5)) },
  nod: { d: 1.0, f: t => ({ Head: [10 * Math.sin(t * 12), 0, 0] }), arms: '' },
  hop: { d: 1.5, f: t => ({ ...both([0, 0, 40], [0, 0, -40]), LeftForeArm: [0, 0, 40], RightForeArm: [0, 0, -40], Head: [-6, 0, 0] }), arms: 'LR', jump: 2 },
  clap: { d: 1.8, f: t => { const k = 12 * Math.sin(t * 15); return { LeftArm: [0, -58, 26], RightArm: [0, 58, -26], LeftForeArm: [0, -38 - k, 6], RightForeArm: [0, 38 + k, -6] }; }, arms: '' },
  armwave: { d: 4.2, arms: 'T', f: t => { const c = -1.5 + (t < 2.1 ? t : 4.2 - t) / 2.1 * 10, o = {}, N = ['RightHand', 'RightForeArm', 'RightArm', 'RightShoulder', 'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand'], g = N.map((_, x) => -(x - c) / 1.1 * Math.exp(-(((x - c) / 1.35) ** 2)) * 78); let p = 0; [3, 2, 1, 0].forEach(i => { const a = g[i] * (i < 3 ? 1 : .3); o[N[i]] = [0, 0, a - p]; p = a; }); p = 0; [4, 5, 6, 7].forEach(i => { const a = g[i] * (i > 4 ? 1 : .3); o[N[i]] = [0, 0, a - p]; p = a; }); o.Head = [0, (c - 3.5) * 7, 0]; return o; } },
  pop: { d: 3.2, arms: 'T', f: t => { const b = t / .4, i = Math.floor(b) % 4, h = Math.exp(-(b % 1) * 5), P = [{ LeftForeArm: [0, 0, 88], RightForeArm: [0, 0, 88] }, { LeftForeArm: [0, 0, -88], RightForeArm: [0, 0, -88] }, { LeftArm: [0, 0, -50], RightArm: [0, 0, 50], LeftForeArm: [0, 0, 96], RightForeArm: [0, 0, -96] }, { LeftForeArm: [0, -88, 0], RightForeArm: [0, 88, 0] }][i]; return { ...P, Spine2: [-9 * h, 0, 0], Head: [6 * h, [14, -14, 0, 0][i], 0] }; }, snap: 1, bob: t => -.02 * Math.exp(-((t / .4) % 1) * 5) },
  dance: { d: 4.8, f: t => { const s = Math.sin(t * Math.PI / .5 / 1), k = Math.sin(t * Math.PI); return { Hips: [0, 10 * k, 6 * k], Spine1: [0, -8 * k, -8 * k], LeftArm: [0, 0, 30 + 26 * k], RightArm: [0, 0, -30 + 26 * k], LeftForeArm: [0, -50, 40], RightForeArm: [0, 50, -40], Head: [5 * s, 0, 5 * k] }; }, arms: '', bob: t => -.035 * Math.abs(Math.sin(t * Math.PI / .5 / 2)) }
};
export class Friend {
  constructor(root, o) {
    this.root = root; this.o = o; this.B = {}; this.faces = []; this.t = Math.random() * 9; this.play = null; this.look = null; this.mood = 'happy'; this.speaking = null; this.listening = false; this.lv = {}; this.eye = [0, 0]; this.hd = [0, 0]; this.blink = 1; this.next = 2; this.ear = [0, 0]; this.cps = o.cps || 15; this.amp = 0;
    root.updateMatrixWorld(true);
    root.traverse(m => {
      if (m.isBone) { const w = m.getWorldQuaternion(new T.Quaternion()); this.B[m.name] = { b: m, q: m.quaternion.clone(), w, wi: w.clone().invert(), p: m.position.clone() }; }
      if (m.isMesh) { m.frustumCulled = false; m.castShadow = !/tuft/.test(m.material.name); m.receiveShadow = true; if (m.morphTargetDictionary) this.faces.push(m); if (/eyes/.test(m.material.name)) m.material.roughness = .08; if (/curl/.test(m.material.name)) m.material.side = T.DoubleSide; }
    });
    const y = n => this.B[n].b.getWorldPosition(new T.Vector3()).y; this.leg = [y('LeftUpLeg') - y('LeftLeg'), y('LeftLeg') - y('LeftFoot')]; root.position.x = o.x; root.rotation.y = o.turn;
  }
  do(name) { const m = MOVES[name]; if (m) this.play = { m, t: 0, name }; return m ? m.d : 0; }
  /* cues: [[second, letter]], env: loudness 0..1, 30 a second. Without them the mouth reads the letters of the text */
  say(text, x = {}) { this.speaking = { l: lipsOf(text), ms: 0, at: this.now(), n: 0, run: false, gest: .5, cues: x.cues, env: x.env }; }
  now() { return this.clock ? this.clock() : performance.now(); }
  /* the voice has begun: the mouth starts at once and runs on its own clock; every position the voice reports only corrects it */
  go() { const s = this.speaking; if (s && !s.run) { s.run = true; s.ms = 0; s.at = this.now(); } }
  heard(ms) { const s = this.speaking; if (!s) return; const t = this.now(), mine = s.ms + t - s.at; s.ms = !s.run || Math.abs(ms - mine) > 220 ? ms : mine + (ms - mine) * .35; s.at = t; s.run = true; }
  hush(done) { const s = this.speaking; if (s && done && s.ms > 900) this.cps = clamp(this.cps * .5 + s.l.len / (s.ms / 1000) * .5, 9, 24); this.speaking = null; }
  headPos(v) { this.B.HeadTop ||= 1; return this.B.Head.b.getWorldPosition(v); }
  m(n, v) { for (const f of this.faces) { const i = f.morphTargetDictionary[n]; if (i !== undefined) f.morphTargetInfluences[i] = v; } }
  update(dt, cam) {
    const t = this.t += dt, P = {}, add = (n, a, k = 1) => { const p = P[n] ||= [0, 0, 0]; for (let i = 0; i < 3; i++) p[i] += a[i] * k; }, o = this.o; let drop = .004 + .003 * Math.sin(t * 1.9), up = 0;
    // resting body: arms hang, weight moves from leg to leg, breath
    const sw = Math.sin(t * .55 + o.x * 3), br = Math.sin(t * 1.9); let arms = 1, mv = null, k = 0;
    if (this.play) { const p = this.play; p.t += dt; const e = p.m.snap ? .1 : .28; k = Math.min(smooth(p.t / e), smooth((p.m.d - p.t) / .35)); mv = p; if (p.t >= p.m.d) this.play = null; }
    const am = mv ? mv.m.arms : ''; const down = s => am === 'T' || (am || '').includes(s) ? 1 - k : 1;
    add('LeftArm', [0, 0, -o.arm - 2 * br], down('L')); add('RightArm', [0, 0, o.arm + 2 * br], down('R')); add('LeftForeArm', [0, -18, 0], am === 'T' ? 1 - k : 1); add('RightForeArm', [0, 18, 0], am === 'T' ? 1 - k : 1);
    if (o.palm) { add('LeftHand', [-o.palm, 0, 0], 1); add('RightHand', [-o.palm, 0, 0], 1); }
    add('Hips', [0, 0, 1.6 * sw]); add('Spine', [0, 0, -1.8 * sw]); add('Spine1', [1.2 * br, 0, -.8 * sw]); add('Head', [1.2 * Math.sin(t * .83), 1.6 * Math.sin(t * .47), 1.4 * Math.sin(t * .61)]);
    if (mv) { const a = mv.m.f(mv.t, o); for (const n in a) add(n, a[n], k); if (mv.m.bob) drop -= mv.m.bob(mv.t) * k; if (mv.m.jump) { const u = mv.t / mv.m.d * mv.m.jump % 1; up = .16 * o.s * Math.max(0, Math.sin((u - .18) / .64 * Math.PI)) * (u > .18 && u < .82); drop += .05 * o.s * (Math.exp(-((u - .1) ** 2) / .006) + Math.exp(-((u - .9) ** 2) / .006)); } }
    // speaking: small hand beats, a lively head
    const s = this.speaking; let vis = 'X', open = 0, mix = null;
    if (s && s.run) { const now = s.ms + this.now() - s.at + 45, beat = now / 1000 * this.cps; if (s.cues) { let c = 'X'; for (const [a, v] of s.cues) if (a * 1000 <= now) c = v; const e = s.env ? s.env[Math.min(s.env.length - 1, Math.max(0, Math.round(now * .03)))] : 1; mix = {}; for (const v in CUE[c]) mix[v] = CUE[c][v] * (v === 'PP' || v === 'FF' ? 1 : .75 + .45 * e); } while (s.n < s.l.m.length - 1 && s.l.m[s.n + 1][0] <= beat) s.n++; vis = beat > s.l.len + 1 ? 'X' : s.l.m[s.n][1]; open = vis === 'X' ? 0 : 1; add('Head', [2.6 * Math.sin(now * .0052), 3 * Math.sin(now * .0019), 2.4 * Math.sin(now * .0031)]); s.gest -= dt; if (s.gest < 0 && !this.play) { this.do(Math.random() < .5 ? 'talk1' : 'talk2'); s.gest = 2.2 + Math.random() * 2.4; } }
    if (this.listening) { add('Head', [3, 0, 6 * Math.sin(t * .7 + o.x)]); add('Spine1', [3, 0, 0]); }
    // where he looks: at the viewer or at his friend
    const h = this.headPos(V1), g = this.look ? this.look.headPos(V2) : V2.copy(cam.position); let yaw = Math.atan2(g.x - h.x, g.z - h.z) - this.root.rotation.y, pit = Math.atan2(g.y - h.y, Math.hypot(g.x - h.x, g.z - h.z)); yaw = clamp(yaw, -1.15, 1.15); pit = clamp(pit, -.5, .5); const e = 1 - Math.exp(-dt * 5), e2 = 1 - Math.exp(-dt * 16); this.hd[0] += (yaw * .72 - this.hd[0]) * e; this.hd[1] += (pit * .6 - this.hd[1]) * e; this.eye[0] += (clamp((yaw - this.hd[0]) * 2.2, -1, 1) - this.eye[0]) * e2; this.eye[1] += (clamp((pit - this.hd[1]) * 2.4, -1, 1) - this.eye[1]) * e2;
    add('Spine2', [0, this.hd[0] / R * .22, 0]); add('Neck', [-this.hd[1] / R * .3, this.hd[0] / R * .28, 0]); add('Head', [-this.hd[1] / R * .7, this.hd[0] / R * .5, 0]);
    // soft knees
    const [u, l] = this.leg, b = Math.acos(clamp(1 - drop / (u + l), .5, 1)); for (const S of ['Left', 'Right']) { add(S + 'UpLeg', [-b / R, 0, 0]); add(S + 'Leg', [(b + Math.asin(clamp(Math.sin(b) * u / l, -1, 1))) / R, 0, 0]); add(S + 'Foot', [-Math.asin(clamp(Math.sin(b) * u / l, -1, 1)) / R, 0, 0]); }
    this.root.position.y = up;
    // ears follow late and lift with joy
    if (this.B.LeftEar1) { const tgt = (this.mood === 'excited' || this.play && this.play.m.jump ? 24 : this.mood === 'sad' ? -10 : this.listening ? 10 : 0) - (up - (this.up || 0)) / Math.max(dt, .001) * 26, a = (tgt - this.ear[0]) * 90 - this.ear[1] * 9; this.ear[1] += a * dt; this.ear[0] = clamp(this.ear[0] + this.ear[1] * dt, -40, 60); const w = 2.5 * Math.sin(t * 1.3); for (const i of [1, 2, 3]) { add('LeftEar' + i, [0, 0, this.ear[0] * .45 + w]); add('RightEar' + i, [0, 0, -this.ear[0] * .45 - w * .8]); } } this.up = up;
    for (const n in this.B) { const r = this.B[n]; if (!r.b) continue; const p = P[n]; r.b.quaternion.copy(r.q); if (p && (p[0] || p[1] || p[2])) { q.identity(); for (const i of [2, 1, 0]) if (p[i]) q.multiply(q2.setFromAxisAngle(AX[i], p[i] * R)); r.b.quaternion.multiply(q2.copy(r.wi).multiply(q).multiply(r.w)); } }
    const H = this.B.Hips; H.b.position.copy(H.p); V1.set(.012 * sw * o.s, -drop, 0).applyQuaternion(this.hq ||= H.b.parent.getWorldQuaternion(new T.Quaternion()).premultiply(new T.Quaternion().setFromAxisAngle(AX[1], -this.root.rotation.y)).invert()); H.b.position.addScaledVector(V1, 1 / this.root.scale.x);
    // face
    const talk = s && s.run; for (const v in OPEN) { const x = (mix ? mix[v] || 0 : open && v === vis ? OPEN[v] : 0) * o.mouth; this.lv[v] = (this.lv[v] || 0) + (x - (this.lv[v] || 0)) * (1 - Math.exp(-dt * 26)); this.m('viseme_' + v, this.lv[v]); }
    this.m('jawOpen', (.42 * (this.lv.aa || 0) + .28 * (this.lv.E || 0) + .20 * (this.lv.O || 0)) * (o.jaw || .5));
    const M = { happy: [.55, .15, 0], excited: [.9, .45, 0], curious: [.3, .6, .25], surprised: [.2, .9, 0], sad: [0, .6, 0], silly: [.8, .2, .3], proud: [.7, .1, 0], calm: [.35, .1, 0] }[this.mood] || [.5, .1, 0]; this.sm = (this.sm || 0) + (M[0] * (talk ? .4 : 1) - (this.sm || 0)) * e; this.br = (this.br || 0) + (M[1] - (this.br || 0)) * e; const big = clamp((this.sm - .62) * 2.6);
    this.m('smileSoft', clamp(this.sm * 1.25, 0, 1)); this.m('mouthOpen', big * .8 * (talk ? 0 : 1)); this.m('browInnerUp', this.br * .7); this.m('browOuterUpLeft', this.br * .5 + M[2]); this.m('browOuterUpRight', this.br * .5);
    this.next -= dt; if (this.next < 0) { this.blink = 0; this.next = Math.random() < .2 ? .3 : 1.6 + Math.random() * 3.2; } this.blink = Math.min(1, this.blink + dt / .17); const bl = Math.sin(this.blink * Math.PI); this.m('eyeBlinkLeft', bl); this.m('eyeBlinkRight', bl);
    const [ex, ey] = this.eye; for (const [S, d] of [['Left', 1], ['Right', -1]]) { this.m('eyeLookOut' + S, clamp(ex * d)); this.m('eyeLookIn' + S, clamp(-ex * d)); this.m('eyeLookUp' + S, clamp(ey)); this.m('eyeLookDown' + S, clamp(-ey)); }
  }
}
const V1 = new T.Vector3(), V2 = new T.Vector3();
