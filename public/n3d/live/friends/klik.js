/* KLIK, the toy robot (lane n61). His dance: ISOLATION. One part moves, clicks into place and stops dead; everything else stands like a shop window doll. The part that moves is lit, his eyes go to it. Then one HIT through the whole body. Used by mods/friend.js. */
const Q = Math.PI / 2;
/* eight counts, two clicks a count. Every line changes ONE part only: [part that is lit, what changes]. hx head to the side, hy head turn, hr head tilt, bx body to the side, by body turn, L/R = [arm up from hanging, elbow], d = dial */
const DANCE = [['head', { hx: .075 }], ['head', { hx: -.075 }], ['head', { hx: 0 }], ['L', { L: [1.55, -1.5] }], ['L', { L: [1.5, 1.05] }], ['L', { L: [2.6, .05] }], ['R', { R: [1.55, -1.5] }], ['R', { R: [1.55, 0] }],
  ['tip', { tl: .2 }], ['tip', { tl: -.2 }], ['tip', { tl: 0 }], ['body', { by: .65 }], ['body', { by: -.65 }], ['body', { by: 0 }], ['all', { L: [.95, -.3], R: [.95, -.3], kn: .075 }], ['all', { kn: 0 }],
  ['fL', { st: 1, bx: -.06 }], ['fR', { st: -1, bx: .06 }], ['fR', { st: 0, bx: 0 }], ['R', { R: [2.6, .05] }], ['L', { L: [1.55, -1.5] }], ['L', { L: [1.55, 0] }], ['head', { hr: .36 }], ['head', { hr: -.36 }],
  ['head', { hr: 0 }], ['body', { kn: .085 }], ['body', { kn: 0 }], ['dial', { d: 1.3 }], ['R', { R: [1.5, 1.05] }], ['head', { hy: .8 }], ['all', { L: [1.15, -.6], R: [1.15, -.6], hy: 0, d: 0, kn: .075 }], ['all', { L: [.55, .1], R: [.55, .1], kn: 0 }]];
const STATE = []; { let s = { hx: 0, hy: 0, hr: 0, bx: 0, by: 0, L: [.55, .1], R: [.55, .1], d: 0, tl: 0, st: 0, kn: 0 }; for (const [, c] of DANCE) { s = { ...s, ...c }; STATE.push(s); } }
const PART = { body: 1, head: 2, dial: 3, L: 4, R: 5, fL: 6, fR: 7 };
export default {
  size: .56, at: [.48, .5], shade: [.95, .6], rough: .42, env: 1, rim: .25, bulge: 0, glow: '#8ffff0', gain: 1.05, ownGlow: true, passSec: .55, passSound: 'hit', eye: ['#0c0e1e', '#232a52', '#bafff2', '#ffffff'],
  acts: { scan: 2.4, tune: 1.8, tick: 2.4, tilt: 1.5, look2: 2.0 },
  uniforms: (T, EX) => ({ uGl: { value: new T.Vector3(...EX.face.glass) }, uBar: { value: new T.Vector3(0, 0, 0) } }),
  fragHead: 'uniform vec3 uGl,uBar;float rbox(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}',
  paint: 'diffuseColor.rgb=mix(diffuseColor.rgb,min(diffuseColor.rgb*1.22,vec3(1.)),clamp(vG,0.,1.));fEmi+=diffuseColor.rgb*diffuseColor.rgb*.40*vG;',
  /* the glass: a dark plate over the painted face, and the face again as light: rings that look, blink and smile, a mouth of sound bars when he talks */
  face: `{vec3 fr=vR-uO;vec2 p=vec2(dot(fr,uX),dot(fr,uU));float fz=dot(fr,uF);if(fz>.085&&abs(p.x)<.2){float sd=rbox(p,uGl.xy,uGl.z),pw=max(length(fwidth(p))*.75,1e-5),in_=cov(sd-.001,pw);if(in_>0.){
    vec3 g=mix(uC[1],uC[0],smoothstep(-.09,.05,p.y+p.x*.25));g+=vec3(.05,.06,.12)*smoothstep(.012,-.0,abs(p.x*.5-p.y+.045)-.016)*.55;g*=.55+.45*smoothstep(0.,-.014,sd);float L=0.,H=0.;
    for(int i=0;i<2;i++){vec2 q=p-uE[i].xy-uGz*vec2(.016,.012);float r=uE[i].z,c=uLid[i].x,h=uLid[i].y;
      float sq=mix(1.,.10,c);vec2 e=vec2(q.x,q.y/sq);float d=abs(length(e)-r*.74)-r*.27;float shut=max(abs(q.x)-r*.85,abs(q.y+r*.1+q.x*q.x*9.)-r*.13);d=mix(d,shut,smoothstep(.45,.75,c));float ring=cov(d,pw);float dot_=cov(length(q-uGz*vec2(.006,.005)-vec2(0.,.002))-r*.20,pw)*(1.-smoothstep(.2,.6,c));
      vec2 a=q+vec2(0.,r*.55);float arc=max(abs(length(a)-r*.95)-r*.20,-(a.y-r*.10));float ha=cov(arc,pw);L=max(L,mix(max(ring,dot_*.0),ha,smoothstep(.35,.65,h)));H+=exp(-max(mix(d,arc,h),0.)*85.)*.20;}
    vec2 m=p-uMo.xy;float talk=uBar.x;float sm=max(abs(length(m-vec2(0.,uMo.z*.75))-uMo.z*1.05)-.0052,m.y+uMo.z*.02);float op=max(length(m*vec2(1.,1.15)+vec2(0.,.0))-uMo.z*(.75+.45*uOpen),m.y-.004);float mo=mix(cov(sm,pw),cov(op,pw),smoothstep(.25,.5,uOpen)*(1.-talk));
    float bar=0.;{float hh=.0035+.020*uOpen;vec2 bq=vec2(m.x,m.y+.006-m.x*m.x*6.);bar=cov(rbox(bq,vec2(.030-.006*uOpen,hh),min(hh,.012)),pw);}   /* one soft bar of light that opens with the sound */L=max(L,mix(mo,bar,talk));H+=exp(-max(sm,0.)*120.)*.10*(1.-talk);
    diffuseColor.rgb=mix(diffuseColor.rgb,g,in_);fEye=uC[2]*(L*.95+H*.55)*in_;fFlat=max(fFlat,in_);fGls=max(fGls,in_*.15);fEmi*=1.-in_;}}}`,
  make(K, F) {
    const { cl, ss, bell, PI } = K, SV = {}, RG = {}, AMP = { hx: .012, hy: .07, hr: .06, hp: .05, bx: .012, by: .06, d: .25, L0: .10, L1: .20, R0: .10, R1: .20, tl: .025, kn: .012 }; let hitT = 9, lastI = -1, kick = 0, swing = 0;
    /* a servo: runs at one speed to its place and stops dead. No slow-in, no slow-out: that is the whole idea of him */
    const servo = (k, want, sp, dt) => { let v = SV[k]; if (v === undefined) v = want; const d = want - v, s = sp * dt; if (Math.abs(d) <= s) { if (d) kick = Math.max(kick, Math.min(1, Math.abs(sp) * .06)); if (d) RG[k] = { t: 0, s: Math.sign(d) }; v = want; } else v += Math.sign(d) * s; SV[k] = v; const r = RG[k]; if (!r) return v; r.t += dt; if (r.t > .4) { delete RG[k]; return v; } return v + r.s * (AMP[k] || 0) * Math.exp(-r.t * 13) * Math.cos(r.t * 62); };   /* the hit: it stops, and rings for a tenth of a second */
    return { hold() { for (let i = 1; i < 9; i++) K.glow(i, 0, 0, 1, 0); }, face(s, o, f) { F.U.uBar.value.x = F.talk > 0 && !s.ch ? 1 : 0; }, pose(s, o, dt) {
      const t = s.t, act = s.act && s.act.n, u = s.u, ch = s.ch, cu = s.cu; let W = { hx: 0, hy: 0, hr: 0, hp: 0, bx: 0, by: 0, L: [.55, .1], R: [.55, .1], wL: 0, wR: 0, d: 0, tl: 0, st: 0, kn: 0 }, lit = null, k = 0, fast = 1;
      const st = (n, v) => Math.round(v * n) / n;   /* his small moves come in clicks too */
      if (s.lv > .05) { const h = s.beat * 2, i = Math.floor(h), N = s.lv < 1.4 ? 16 : 32, j = ((i % N) + N) % N, D = STATE[j]; W = { ...W, ...D, hp: 0 }; lit = DANCE[j][0]; k = Math.exp(-(h - i) * 2.6) * cl(s.lv * 1.5); fast = 1.7; if (i !== lastI) { lastI = i; if (lit === 'all' && DANCE[j][1].kn) hitT = 0; } }
      else { lastI = -1; if (!act && !ch) { const q = Math.floor(t * .55) % 6; W.bx = [0, .03, .03, 0, -.03, -.03][q]; W.hr = [0, 0, .10, 0, -.10, 0][q]; W.d = [0, 0, .4, .4, 0, 0][q]; } if (act === 'scan') { W.hy = [0, .6, .6, -.6, -.6, 0][Math.min(5, Math.floor(u * 6))]; lit = 'head'; } if (act === 'tune') { W.d = [0, .8, 1.6, .8, 0][Math.min(4, Math.floor(u * 5))]; W.R = [.9, 1.9]; lit = 'dial'; o.gy = -1; } if (act === 'tick') { W.L = [1.5, Math.floor(u * 8) % 2 ? -1.5 : -.9]; lit = 'L'; } if (act === 'tilt') { W.hr = u < .75 ? .32 * s.act.v : 0; lit = 'head'; if (u > .25 && u < .5 && F.wink <= 0) F.wink = .5; } if (act === 'look2') { W.by = u < .7 ? .35 * s.act.v : 0; lit = 'body'; } k = act && lit ? .55 * bell(u) ** .3 : 0; }
      if (act === 'nod') W.hp = Math.floor(u * 6) % 2 ? .28 : 0; if (act === 'hi') { W.R = [1.6, .9 + (Math.floor(u * 9) % 2 ? .55 : -.25)]; W.hr = -.16; lit = 'R'; k = .4; }
      for (const p of s.passes) if (!p.k) { p.k = 1; hitT = 0; }
      hitT += dt; const hit = Math.exp(-hitT * 11) * Math.cos(hitT * 60), hb = Math.exp(-hitT * 8);   /* the hit: everything locks at once and rings for a tenth of a second */
      const chk = ch ? ss(cu / .1) * (1 - ss((cu - .85) / .15)) : 0; let spin = 0; if (ch) { const h = ch.size === 'small' ? 1 : 2, v = (cu * h) % 1; o.y = .20 * s.cp * 4 * v * (1 - v); o.sy = 1 + (v < .12 || v > .9 ? -.07 : .03); W.L = W.R = [2.65, .15 + .35 * Math.sin(t * 20)]; spin = ch.size !== 'party' ? .35 * Math.sin(cu * 2 * PI * 3) * chk : 2 * PI * ss((cu - .10) / .26); fast = 3; }
      if (s.sleep > .2) { W.hp = .42; W.L = W.R = [.25, 0]; }
      const a = {}; a.hx = servo('hx', W.hx, 1.1 * fast, dt); a.hy = servo('hy', W.hy + (s.lv > .05 ? 0 : st(5, s.yaw * .55)), 5 * fast, dt); a.hr = servo('hr', W.hr, 3.6 * fast, dt); a.hp = servo('hp', W.hp + (s.lv > .05 ? -.05 : st(6, -s.pitch * .8)), 3.5 * fast, dt); a.bx = servo('bx', W.bx, 1.0 * fast, dt); a.by = servo('by', W.by + (s.lv > .05 ? s.yaw * .25 : st(4, s.yaw * .4)), 4.5 * fast, dt); a.d = servo('d', W.d, 9 * fast, dt);
      const A = { L: [servo('L0', W.L[0], 9 * fast, dt), servo('L1', W.L[1], 13 * fast, dt)], R: [servo('R0', W.R[0], 9 * fast, dt), servo('R1', W.R[1], 13 * fast, dt)] };
      o.yaw = 0; o.sx = 1 + .03 * hb; const br = s.lv > .05 ? 0 : .004 * Math.sin(t * 2.1);
      const tl = servo('tl', W.tl, 2.2 * fast, dt), sf = servo('st', W.st, 16 * fast, dt), jolt = kick * Math.cos(t * 70) * .012, pj = kick; K.rot('root', .05 * hb, 0, tl); K.shift('root', -tl * .05, Math.abs(tl) * .10, 0); K.rot('body', -.10 * hb - .07 * pj, a.by, jolt * 1.5 - tl * .45); K.shift('body', a.bx + jolt - tl * .22, br + .03 * hit - .028 * hb - .020 * pj - servo('kn', Math.max(W.kn, Math.abs(W.tl) * .22), 1.1 * fast, dt), .05 * hb + .034 * pj); K.rot('head', a.hp - .05 * hit + .07 * pj, a.hy + spin - (s.lv > .05 ? a.by : 0), a.hr); K.shift('head', a.hx, .012 * hb, 0); K.rot('dial', 0, 0, a.d);
      for (const k2 of ['L', 'R']) { const sg = k2 === 'L' ? 1 : -1, up = A[k2][0] + .16 * hb, el = up + A[k2][1]; K.dir('sh' + k2, sg * Math.sin(up), -Math.cos(up), .10); K.dir('el' + k2, sg * Math.sin(el), -Math.cos(el), .24); K.dir('ha' + k2, sg * Math.sin(el), -Math.cos(el), .24); }
      /* the spring on his head: the one loose thing, so you SEE how hard he stopped */
      const wob = K.spring('wob', -(a.hx * 7 + a.hr * 1.2 + a.bx * 6) - a.hy * .25, 4.2, .10, dt), wo2 = K.spring('wo2', o.y * -2 - hb * .5 - a.hp * .6, 4.6, .10, dt); K.rot('aer0', wo2 * .5, 0, cl(wob, -1.1, 1.1) * .55); K.rot('aer1', wo2 * .6, 0, cl(wob, -1.1, 1.1) * .8); kick *= Math.exp(-dt * 9);
      for (const [n, sg] of [['ftL', 1], ['ftR', -1]]) { const up = Math.max(0, sf * sg); K.rot(n, -.34 * up, 0, 0); K.shift(n, 0, .135 * up, .06 * up); }
      for (const n in PART) K.glow(PART[n], 0, 0, 1, Math.max(lit === n ? k : 0, hb * .8, chk * .25)); K.glow(6, 0, 0, 1, hb * .6); K.glow(7, 0, 0, 1, hb * .6); K.glow(8, 0, 0, 1, hb * .8 + (s.song ? .25 * Math.exp(-(s.beat % 1) * 4) : 0)); if (lit === 'L' || lit === 'R') { o.gx = lit === 'L' ? .9 : -.9; o.gy = (A[lit][0] + A[lit][1] > 2 ? .6 : -.5); } else if (lit === 'dial') { o.gy = -.9; } else if (lit === 'head' && s.lv > .05) { o.gx = a.hx * 9 + a.hy; }
      if (lit === 'all' && hb > .15) o.happy = 1; o.open = Math.max(o.open, hb * .9);
    } };
  },
  vol: { hi: 9, move: 13, cheer: 7, hit: 6 },   /* all friends equally loud, well under Nova's voice and the song (tools/n3d/friends/sounds.cjs) */
  sounds: {
    hi: Object.assign(q => { [[0, 659], [.11, 880], [.22, 784], [.36, 1175]].forEach(([t, f]) => q.tone(t, .09, f, { type: 'square', v: .13, a: .004, form: [['lowpass', 2600, .7]] })); q.noise(.36, .05, 3200, { v: .1 }); }, { sec: .55 }),
    move: Object.assign(q => { q.tone(0, .11, [190, 420], { type: 'sawtooth', v: .12, a: .01, form: [['bandpass', [700, 1500], 3]] }); q.noise(.11, .035, 2600, { v: .35, a: .002, q: 3 }); q.tone(.11, .05, 1320, { type: 'square', v: .07, a: .002 }); }, { sec: .2, quiet: true }),
    cheer: Object.assign(q => { [523, 659, 784, 1047, 1319].forEach((f, i) => q.tone(i * .07, .065, f, { type: 'square', v: .13, a: .003, form: [['lowpass', 3000, .7]] })); q.tone(.37, .3, [1319, 1568, 1319, 1568, 1319], { type: 'triangle', v: .22, step: true }); }, { sec: .7 }),
    hit: Object.assign(q => { q.tone(0, .14, [210, 62], { v: .8, a: .003 }); q.noise(0, .07, [3000, 900], { v: .35, a: .002 }); q.tone(.02, .10, 988, { type: 'square', v: .06, a: .003 }); }, { sec: .2, quiet: true }),
  },
};
