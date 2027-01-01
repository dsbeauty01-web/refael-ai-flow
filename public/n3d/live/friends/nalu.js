/* NALU, the wave (lane n61). A small sea creature that floats. Her dance: one wave runs from one hand through her body to the other hand, a light rides on it, then it falls down her two lower arms. Used by mods/friend.js. */
export default {
  fly: 1, size: .5, at: [.5, .45], y: .20, arc: .15, rimCol: '#4a38a8', shade: [.95, .62], rough: .52, env: .8, rim: .42, bulge: .015, glow: '#fff0a0', gain: 1.16, eyeKind: 0, eye: ['#1a0f1c', '#3a1830', '#b0508c', '#ffffff'], mouthH: .95, passSec: 1.05, passSound: 'move',
  acts: { ripple: 1.9, peek: 2.0, curl: 1.6, twirl: 2.6, reach: 2.2 },
  make(K, F) {
    const { cl, ss, mix, bell, ez, PI } = K, UP = ['upL', 'upR'], LO = ['loL', 'loR'], SG = .175, B = []; let hd = 0, roll = 0;
    const G = x => Math.exp(-x * x), sl = (S, k = 1) => { let v = 0; for (const b of B) { const x = (S - b.u) / SG; v += b.a * -2 * x / SG * G(x); } return v * k; }, ht = S => { let v = 0; for (const b of B) v += b.a * G((S - b.u) / SG); return v; };
    return { pose(s, o, dt) {
      const t = s.t, lv = s.lv, act = s.act && s.act.n, u = s.u, cu = s.cu, ch = s.ch; B.length = 0; let low = -9, lowA = 0, lk = 0, lu = -9, two = 0, dive = 0, rollB = 0, crest = 0, stop_ = 0;
      /* the waves that are on their way: from the dance (one in four beats, one in two when she gives all), from the child, from her own small play */
      if (lv > .03) { /* four phrases of four beats: across, back, a roll through the whole body with a dive, and a wave that STOPS in the middle and goes on */
        const P = lv > 2.5 ? 2 : 4, n = Math.floor(s.beat / P), f = s.beat / P - n, ph = ((n % 4) + 4) % 4, am = .40 * cl(.55 + lv * .3, 0, 1.1) * cl(lv * 1.6); lk = cl(lv * 1.4); lowA = cl(lv) * 1.1;
        if (ph === 2) { const q = -.1 + 1.25 * ss(f * .5) * 2, e = .06 + .62 * cl((f - .22) / .5); B.push({ u: .5 + e, a: am * .85 * ss((f - .15) * 5) }, { u: .5 - e, a: am * .85 * ss((f - .15) * 5) }); lu = .5 + e; two = ss((f - .12) * 5); low = (f - .36) / .46; dive = (-.15 * bell(f / .5) + .13 * bell((f - .42) / .58)) * cl(lv); rollB = Math.sin(cl(f / .9) * 2 * PI) * cl(lv); crest = bell(f / .3); }
        else { const g = ph === 3 ? (f < .36 ? f / .36 * .5 : f < .60 ? .5 : .5 + (f - .60) / .40 * .5) : Math.min(1, f * 1.18), q = -.27 + 1.54 * (ph === 3 ? g : g), d = ph === 1; stop_ = ph === 3 && f > .36 && f < .62 ? 1 : 0; B.push({ u: d ? 1 - q : q, a: am * (ph === 3 ? 1.12 : 1) }); lu = d ? 1 - q : q; low = ph === 3 ? (f - .62) / .36 : (f - .44) / .44; } }
      for (const p of s.passes) { const q = -.22 + 1.44 * p.t / p.d; B.push({ u: p.dir > 0 ? q : 1 - q, a: .22 + .14 * p.p }); lu = p.dir > 0 ? q : 1 - q; lk = .7 + .5 * p.p; }
      if (act === 'ripple') { const q = -.14 + 1.28 * u; B.push({ u: s.act.v > 0 ? q : 1 - q, a: .14 * bell(u) ** .4 }); lu = s.act.v > 0 ? q : 1 - q; lk = .35; }
      const wav = cl(B.length ? 1 : 0), up = F.up = ez(F.up || 0, wav ? 1 : 0, wav ? 7 : 2.2, dt), chk = ch ? ss(cu / .14) * (1 - ss((cu - .82) / .18)) : 0;
      /* the body rides the wave: up as it passes, and it leans down its slope */
      const mid = ht(.5), slope = sl(.5), jet = lv > .03 ? Math.pow(.5 + .5 * Math.cos(s.beat * 2 * PI), 2) * cl(lv) : .5 + .5 * Math.sin(t * 1.5);
      o.y = .032 * Math.sin(t * 1.27) + .012 * Math.sin(t * 2.3 + 1) + mid * .22 + .016 * jet * lv; o.y += dive; o.sy += -.10 * rollB; o.sx += .06 * rollB; o.x = .012 * Math.sin(t * .83) + .03 * cl(slope, -1, 1) * -.5; o.sy = 1 + .035 * (jet - .5) + mid * .16; o.sx = 1 - .03 * (jet - .5) - mid * .08;
      let r = .05 * Math.sin(t * .9) + cl(slope, -2, 2) * .13, hp = -.02 + .30 * rollB, hr = .05 * Math.sin(t * .71 + 2), hy = 0, yaw = cl(s.yaw * .45, -.42, .42), hi = 0, fl = 0;
      if (act === 'peek') { hr += .34 * s.act.v * bell(u) ** .6; o.y -= .03 * bell(u); } if (act === 'curl') { hy = .35 * Math.sin(u * 2 * PI * 2) * bell(u); o.happy = ss(u * 5) * (1 - ss((u - .7) * 4)) * .8; } if (act === 'twirl') { yaw += .75 * Math.sin(u * 2 * PI) * s.act.v; fl = bell(u) * .5; o.y += .06 * bell(u); } if (act === 'reach') { o.y += .05 * bell(u); hp -= .16 * bell(u); } if (act === 'nod') hp += .30 * Math.sin(u * PI * 3) * (1 - u) ** .6; if (act === 'hi') { hi = ss(u / .16) * (1 - ss((u - .84) / .16)); hr -= .14 * hi; o.open = .55 * hi; }
      if (ch) { const h = ch.size === 'small' ? 1 : 2, v = (cu * h) % 1; o.y += .17 * s.cp * 4 * v * (1 - v); o.sy += .10 * Math.cos(v * 2 * PI) * -.6; if (ch.size === 'party') yaw += 2 * PI * ss((cu - .18) / .34); else yaw += .30 * Math.sin(cu * PI * 4) * chk; hp -= .10 * chk; }
      if (s.sleep > .01) { o.y -= .05 * s.sleep; hp += .34 * s.sleep; }
      roll = r; o.yaw = yaw; o.roll = 0; if (lk > .3 && !two) hy += K.spring('ey', cl((lu - .5) * .9, -.4, .4) * cl(lk), 2.2, .9, dt); K.rot('root', 0, 0, 0); K.rot('head', s.pitch * -.55 + hp, cl(s.yaw * .42, -.4, .4) + hy, r + hr); K.wq.head.identity().copy(K.b.head.quaternion);
      /* two long arms: every piece points along the wave that runs through it, so the bend travels */
      for (let i = 0; i < 2; i++) { const sg = i ? -1 : 1, n = UP[i]; for (let j = 0; j < 5; j++) { const tt = (j + .5) / 5, S = .5 + sg * (.1 + .4 * tt), th = Math.atan(sl(S) * sg * .97) * (.55 + .45 * tt);
          const dr = .20 * Math.sin(t * 1.35 - j * .62 + i * 1.9) * (1 - .75 * up), idle = -.62 + .46 * j * .62 + dr, flat = .24 - .15 * j + (i ? .07 : -.05) + .13 * Math.sin(t * 1.9 - j * .85 + i * 2) * (.3 + .2 * j), a = mix(idle, flat + th, up); let x = sg * Math.cos(a), y = Math.sin(a), z = mix(-.18, .12 + .05 * j, up);
          if (chk) { const c = .95 + .32 * Math.sin(t * 17 - j * 1.05) * (.3 + .2 * j); x = mix(x, sg * Math.cos(c), chk); y = mix(y, Math.sin(c), chk); z = mix(z, .2, chk); }
          if (hi && i === 0) { const c = .55 + .18 * j + .42 * Math.sin(t * 9.5 - j * .75) * (j / 4); x = mix(x, sg * Math.cos(c), hi); y = mix(y, Math.sin(c), hi); z = mix(z, .25, hi); } if (fl) { x = mix(x, sg, fl); y = mix(y, .25, fl); }
          if (act === 'reach') { const e = bell(u) ** .7 * (i === (s.act.v > 0 ? 0 : 1) ? 1 : .2), c = 1.15; x = mix(x, sg * Math.cos(c), e); y = mix(y, Math.sin(c), e); } if (s.sleep > .01) { y = mix(y, -1, s.sleep * .7); }
          K.dir(n + j, x, y, z); K.b[n + j].scale.setScalar(j === 3 ? .88 : j === 4 ? .94 : 1); } }
      /* two lower arms: a jellyfish push on the beat, then the wave falls down them */
      for (let i = 0; i < 2; i++) { const sg = i ? -1 : 1, n = LO[i]; for (let j = 0; j < 5; j++) { const tt = (j + .5) / 5, x0 = (tt - low) / .24, w = lowA * -2.1 * x0 * G(x0) * .95, lag = .22 * Math.sin(t * 1.5 - j * .8 + i * .6), spread = .26 + .26 * (lv > .03 ? Math.pow(.5 + .5 * Math.cos(s.beat * 2 * PI - j * .55), 1.5) * cl(lv) : .4) + chk * .35; let x = sg * (spread + lag * .35 * (.4 + tt)) + w * .8 - r * .8 - o.x * 2, z = .16 + .22 * tt + .15 * Math.sin(t * 1.3 - j * .7) * tt;
          if (fl || (ch && ch.size !== 'small')) { const e = Math.max(fl, chk * .5); x += sg * e; } K.dir(n + j, x, -1, z); K.b[n + j].scale.setScalar(j === 3 ? .88 : j === 4 ? .94 : 1); } }
      const c0 = K.spring('c0', -(r + hr) * 1.0 + .10 * Math.sin(t * 1.1), 1.5, .28, dt), c1 = K.spring('c1', c0 * 1.3, 1.9, .25, dt); K.rot('curl0', K.spring('cp', o.y * -1.2, 1.7, .3, dt), 0, c0 * .6); K.rot('curl1', 0, 0, c1 * .9 + (act === 'curl' ? .5 * Math.sin(u * 2 * PI * 2) * bell(u) : 0));
      /* the light that rides on the wave */
      const a1 = cl(lk) * .95; K.glow(1, (lu - .6) / .4, a1 * 1.25, .15); K.glow(2, (.4 - (two ? 1 - lu : lu)) / .4, a1 * 1.25, .15); K.glow(0, (lu - .4) / .2, a1 * .34, .30); F.U.uSw.value.set((lu - .4) / .2, two ? 0 : .034 * cl(lk), .34);   /* the body itself swells where the wave is */ K.glow(3, low, lowA ? a1 * .8 : 0, .2); K.glow(4, low, lowA ? a1 * .8 : 0, .2); K.glow(5, .8, (crest * 1.1 + mid * 1.2 + .12 * (.5 + .5 * Math.sin(t * 2))) * cl(lk + .2), .5);
      const hold = lu < .5 ? -1 : 1; if (lk > .3 && !two && lu > -.1 && lu < 1.1) { o.gx = cl((lu - .5) * 2.4, -1, 1) * 1.1; o.gy = -.15; }   /* her eyes follow the light */
      if (stop_) { o.happy = 1; o.open = .5; } o.open = Math.max(o.open, lk > .3 ? .15 + mid * .9 : 0); } };
  },
  vol: { hi: 3.2, move: 3.4, cheer: 3.4, hit: 8 },   /* all friends equally loud, well under Nova's voice and the song (tools/n3d/friends/sounds.cjs) */
  sounds: {
    hi: Object.assign(q => { q.tone(0, .26, [392, 659, 587], { v: .42, a: .03 }); q.tone(.24, .42, [523, 784, 659], { v: .46, a: .03, fm: [5.5, 9] }); q.tone(0, .5, [784, 1319], { v: .07, a: .05 }); }, { sec: .6 }),
    move: Object.assign(q => { q.tone(0, 1.0, [262, 330, 440, 587, 440], { v: .30, a: .18, fm: [4.2, 5] }); q.tone(.05, .95, [524, 660, 880, 1174, 880], { v: .08, a: .25 }); q.noise(0, 1.05, [380, 1500, 500], { v: .20, a: .35, q: .9 }); }, { sec: .5, quiet: true }),
    cheer: Object.assign(q => { [523, 659, 784, 1047].forEach((f, i) => q.tone(i * .085, .22, [f * .78, f], { v: .40, a: .01, bend: .35 })); q.tone(.36, .5, [1047, 1319, 1175], { v: .26, a: .03, fm: [6, 14] }); }, { sec: .8 }),
    hit: Object.assign(q => { q.tone(0, .18, [880, 440], { v: .35 }); q.noise(0, .12, [1800, 600], { v: .12 }); }, { sec: .2, quiet: true }),
  },
};
