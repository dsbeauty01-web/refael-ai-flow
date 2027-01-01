/* TOBI, the old tortoise (lane n61). His dance: SLOW MOTION. He glides over the floor as if on ice while his feet walk the other way, and lifts one paw as slowly as a yawn, holds it, and sets it down. Nobody holds a freeze like him.
   The gold spiral on his shell glows while the child is slow or still (friend.js: calm). Used by mods/friend.js. */
export default {
  size: .44, at: [.5, .55], shade: [1.25, .62], rough: .82, env: .75, rim: .40, bulge: 0, glow: '#ffd060', gain: 1.18, bump: .8, ownGlow: true, passSec: 1.5, blink: .46, passSound: 'move', faceZ: .05, eyeKind: 1, iris: .66, eye: ['#140c0a', '#6a3a1e', '#0a0606', '#f6f2ec'], mouthH: .62,
  acts: { yawn: 3.4, hat: 1.8, tuck: 3.0, far: 3.2, paw: 3.4 },
  uniforms: (T, EX) => ({ uSp: { value: EX.spiral.map(p => new T.Vector3(...p)) }, uSg: { value: new T.Vector3(0, 0, 0) } }),
  fragHead: 'uniform vec3 uSp[2],uSg;',
  /* the gold paint of the shell lights up; the light runs slowly out of the middle of the spiral */
  paint: `{float shl=step(abs(vF.y*16.-1.),.3);vec3 cc=diffuseColor.rgb;float gd=smoothstep(.16,.34,cc.r-cc.b)*smoothstep(1.5,.9,cc.g/max(cc.r,.01))*shl;float r=min(length(vR-uSp[0]),length(vR-uSp[1]));float w=.62+.38*sin(r*44.-uSg.y);float k=gd*uSg.x*w;diffuseColor.rgb*=1.-.55*k;fEmi+=vec3(1.,.66,.20)*k*1.25+uGc*gd*uSg.z*.5;}`,
  make(K, F) {
    const { cl, ss, mix, bell, PI } = K, LEG = ['lfL', 'lfR', 'lbL', 'lbR']; let glow = .15, run = 0, sx = 0;
    const light = (s, dt, more) => { const w = cl(.10 + .95 * s.calm + more); glow += (w - glow) * (1 - Math.exp(-dt * 1.6)); run += dt * (1.5 + 2 * glow); F.U.uSg.value.set(glow * 1.05, run, 0); };
    return { hold(s, o, dt) { light(s, dt, .5); }, pose(s, o, dt) {
      const t = s.t, lv = s.lv, act = s.act && s.act.n, u = s.u, ch = s.ch, cu = s.cu, side = F.at.x >= 0 ? 1 : -1; light(s, dt, lv * .12 + (ch ? .6 : 0));
      const leg = [0, 0, 0, 0], lift = [0, 0, 0, 0]; let stepF = 0, nx = .012 * Math.sin(t * .6), ny = .006 * Math.sin(t * 1.5), nz = 0, hy = 0, hp = 0, hr = .05 * Math.sin(t * .43), pitch = 0, yaw = .58 * side + .04 * Math.sin(t * .31), paw = 0, pout = 0, by = .007 * Math.sin(t * 1.5), roll = 0; o.lids = .17 + .03 * Math.sin(t * .5);
      if (lv > .02) { const k = cl(lv * 1.3), g = cl(.62 + lv * .25, 0, 1.15), B = s.beat / 16, f = (B - Math.floor(B)) * 16;   /* sixteen beats, all in slow motion: glide out, the high paw, glide home, the great neck circle */
        const sl = f < 4 ? f / 4 : f < 8 ? 1 : f < 12 ? 1 - (f - 8) / 4 : 0, e = ss(sl), gl = f < 4 ? bell(f / 4) ** .3 : f >= 8 && f < 12 ? bell((f - 8) / 4) ** .3 : 0, dir = f < 8 ? 1 : -1;
        sx = (e - .5) * .36 * k * g; o.x = sx * Math.sin(yaw) * 1.35; o.z = sx * Math.cos(yaw) * .8; for (let i = 0; i < 4; i++) { const p = f * PI / 2 + (i === 0 || i === 3 ? 0 : PI), w0 = Math.sin(p), c = Math.sign(w0) * Math.sqrt(Math.abs(w0)) * dir, lf = Math.max(0, Math.cos(p)); leg[i] += .40 * c * k * gl; lift[i] += .036 * lf * lf * k * gl; }   /* the feet walk, the body slides the other way */
        nx += .09 * Math.sin(f * PI / 2) * k * gl; nz -= .03 * dir * k * gl; hr -= .10 * Math.sin(f * PI / 2) * k * gl; ny -= .015 * k * gl;
        if (f >= 4 && f < 8) { const q = f - 4, up = ss(q / 1.5) * (1 - ss((q - 2.7) / 1.2)); paw = Math.max(paw, up * 1.35 * k); pout = up; pitch -= .24 * up * k; roll -= .09 * up * side * k; by += .03 * up * k; ny += .065 * up * k; nx += .05 * up * side * k; hr += .16 * up * side * k; o.open = Math.max(o.open, .75 * ss((q - .9) / 1.2) * (1 - ss((q - 2.7) / .9))); o.lids = mix(o.lids, .0, up); }   /* lean back, reach as high as an old tortoise can, hold it, and breathe out */
        if (f >= 12) { const q = (f - 12) / 4, a = ss(q) * 2 * PI, en = bell(q) ** .45 * k; nx += .135 * Math.sin(a) * en; ny += (-.10 + .15 * (.5 - .5 * Math.cos(a))) * en * 1.05; nz += .05 * en; pitch += .13 * Math.cos(a) * en; roll += -.10 * Math.sin(a) * en; by -= .012 * en; hr -= .30 * Math.sin(a) * en; o.lids = mix(o.lids, .55, en * (.5 + .5 * Math.cos(a))); if (q > .35 && q < .8) o.happy = .9; } }
      if (act === 'yawn') { const e = bell(u) ** .8; o.open = Math.max(0, bell((u - .15) / .7)) ** .7; o.lids = mix(o.lids, 1, e); hp -= .30 * e; ny += .03 * e; } if (act === 'hat') { const e = bell(u) ** .5; hr += .16 * Math.sin(u * PI * 5) * e; } if (act === 'tuck') { const e = bell(u) ** .6; ny -= .085 * e; nz -= .05 * e; o.lids = mix(o.lids, .55, e); } if (act === 'far') { const e = bell(u) ** .6; ny += .035 * e; hy += .5 * s.act.v * e; } if (act === 'paw') paw = Math.max(paw, bell(u) ** .6 * .8); if (act === 'nod') hp += .24 * Math.sin(u * PI * 2); let wv = 0;
      if (act === 'hi') { const e = ss(u / .25) * (1 - ss((u - .78) / .22)); paw = Math.max(paw, e); wv = Math.sin(u * PI * 7) * e; hr += .12 * e; o.open = .4 * e; }
      if (ch) { const e = ss(cu / .22) * (1 - ss((cu - .72) / .28)), big = ch.size !== 'small'; pitch -= (big ? .30 : .16) * e; by += .045 * e; leg[0] -= .9 * e; leg[1] -= .9 * e; lift[0] += .05 * e; lift[1] += .05 * e; wv += Math.sin(t * 9) * .6 * e; ny += .004 * e; hp -= .12 * e; o.y += .02 * e; if (ch.size === 'party') yaw += 2 * PI * ss((cu - .2) / .5) * side; else if (big) yaw += .35 * Math.sin(cu * 2 * PI * 2) * e; o.lids = 0; }
      for (const p of s.passes) { const q = cl(p.t / p.d), e = bell(q); pitch += .05 * Math.sin(q * 2 * PI) * p.p; nx += .09 * Math.sin(q * 2 * PI) * p.dir * p.p; ny += .03 * e; }
      if (s.sleep > .01) { ny -= .11 * s.sleep; nz -= .04 * s.sleep; hp += .25 * s.sleep; }
      o.yaw = yaw; K.rot('root', 0, 0, 0); K.rot('body', pitch, 0, roll); K.shift('body', 0, by, 0);
      /* the long neck carries the head from side to side: the head itself stays level and keeps looking at you */
      const back = .645, look = s.yaw - yaw + back + hy, lk = cl(look, -1.2, 1.5); K.rot('neck0', nz * 2 - pitch * .5 + .02, lk * .16, -nx * 1.6); K.rot('neck1', -ny * .8, lk * .22, -nx * 1.2); K.rot('neck2', 0, lk * .26, nx * .8); K.shift('neck1', nx * .30, ny * .45, 0); K.shift('neck2', nx * .35, ny * .55, nz); K.rot('head', hp - s.pitch * .6 - pitch * .6, lk * .36, hr - .10 + nx * 1.4);
      o.gy -= .05; if (pout > .3) { o.gx = .55; o.gy = -.5; }
      const wob = K.spring('h', nx * 6 + hr * 1.2 + lk * .25, 1.5, .16, dt), w2 = K.spring('h2', by * 8 + hp * .9 + ny * 3, 1.8, .18, dt); K.rot('hat0', (w2 - hp * .9) * .16, 0, (wob - (nx * 6 + hr * 1.2 + lk * .25)) * -.22); K.rot('hat1', (w2 - hp * .9) * .5, 0, (wob - (nx * 6 + hr * 1.2 + lk * .25)) * -.9 + (act === 'hat' ? Math.sin(u * PI * 8) * .35 * bell(u) : 0));
      const fr = side > 0 ? 0 : 1;   /* the paw nearer to you */ leg[fr] -= 1.15 * paw + .42 * stepF; lift[fr] += .085 * paw; for (let i = 0; i < 4; i++) { const n = LEG[i], sg = i % 2 ? -1 : 1, me = i === fr; K.rot(n, leg[i] - pitch * (i < 2 && ch ? 0 : 1), 0, me ? (paw * .38 + wv * .30) * sg : wv && ch && i < 2 ? wv * .3 * sg : 0); K.shift(n, 0, lift[i] - by * (i > 1 || !ch ? 1 : 0), me ? .03 * paw : 0); }
      K.rot('tail', .08 * Math.sin(t * 1.1), .25 * Math.sin(t * 1.3 + 1) + (ch ? .5 * Math.sin(t * 12) : 0), 0); } };
  },
  vol: { hi: 3.8, move: 3.2, cheer: 2.5, hit: 6 },   /* all friends equally loud, well under Nova's voice and the song (tools/n3d/friends/sounds.cjs) */
  sounds: {
    hi: Object.assign(q => { q.tone(0, .6, [147, 196, 165], { type: 'triangle', v: .55, a: .06, fm: [4.5, 3] }); q.tone(.1, .5, [294, 392, 330], { v: .16, a: .1 }); q.tone(.62, .5, [330, 329], { v: .30, a: .004 }); }, { sec: .9 }),
    move: Object.assign(q => { [196, 262, 330, 392].forEach((f, i) => { q.tone(i * .30, .75, f, { v: .34, a: .006 }); q.tone(i * .30, .16, f * 4, { v: .06, a: .003 }); }); q.noise(0, 1.3, [260, 700, 240], { v: .10, a: .5, q: .7 }); }, { sec: .5, quiet: true }),
    cheer: Object.assign(q => { [392, 523, 659, 784].forEach((f, i) => { q.tone(i * .12, .6, f, { v: .36, a: .005 }); q.tone(i * .12, .12, f * 4, { v: .07, a: .003 }); }); q.tone(.1, .7, [165, 220, 196], { type: 'triangle', v: .40, a: .08, fm: [5, 4] }); }, { sec: 1.0 }),
    hit: Object.assign(q => { q.tone(0, .30, [165, 110], { v: .7, a: .004 }); q.tone(0, .08, 880, { v: .08, a: .002 }); }, { sec: .25, quiet: true }),
  },
};
