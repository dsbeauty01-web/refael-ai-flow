/* WORLD add-on (lane n55, 1 Jan 2027). A room BUILT IN 3D by hand, with no model file and no picture: floor, walls, a round window, light, things that answer the music.
   Page json: "mods+": ["world"], "world": { "room": "studio", "clean": 1, "lab": 0|1, "props": [{ "glb": "boombox", "at": [x, z], "h": metres, "ry": degrees }] }.
   Only pages that name this add-on get it (c=room-lab, c=world-lab). The live games are not touched: the engine still paints its room picture underneath, this room covers it.
   HOW IT STAYS CHEAP ON A PHONE: no new light at all. Every wall, floor and piece of furniture is painted once, at load, with its light already in its colours (function `lit`: the ring's glow,
   the lamp, the fairy lights, dark corners). Everything that never moves is ONE mesh. What moves is a few small meshes: sky, ring, bulbs, sound bars, floor disc, speaker cones, dust.
   IT ANSWERS THE GAME: it reads the engine's own room numbers (beat, gold, ice, party), so "the room turns gold", the Freeze cold and the win party work here without a new door.
   IT ANSWERS THE MUSIC: ring and floor disc pulse on the beat, sound bars jump, the fairy lights run, the speaker cones push, the town lights in the window blink.
   GENERATED PROPS: "props" (or c=world-lab: drop a file on the page) loads a reduced GLB (tools/n3d/world/reduce.sh), stands it on the floor, gives it a soft shadow and the room's light.
   prefers-reduced-motion or a slow phone (level 2 and up, ?lite=1): the room stands still in its calm light. Debug: window.WORLD (info, show(0|1), prop(url, opts)). */
export async function make(API) {
  const { T, scene, bg, CFG, Q, lights } = API, O = Object.assign({ room: 'studio', clean: 0, lab: 0, props: [] }, CFG.world);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, PI = Math.PI, G = new T.Group(); G.name = 'world'; scene.add(G);
  const S = window.WORLD = { info: { room: O.room, tri: 0, calls: 0, ms: 0, props: [] }, on: true, t: 0, G };
  const col = h => new T.Color(h), V = (x, y, z) => new T.Vector3(x, y, z), rnd = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  /* ---- the room's sizes (metres; she stands at 0,0,0 and looks at +z, the camera is at z 3.95) ---- */
  const ZW = -2.25 /* back wall */, XB = 2.35, HW = 2.7, CY = 1.15 /* middle of the round window */, R = .72, SA = .3 /* the side walls open towards the camera by this angle */, LAMP = V(-1.95, 1.42, -1.9)
  /* Nothing above 2.1 m is ever in the picture (the engine's camera window), so everything worth seeing sits below that line. */, u = bg.uniforms;

  /* ---- light painted into the colours, once ---- */
  const gl0 = p => Math.exp(-Math.hypot(p.x, p.y - CY, p.z - ZW) * .45), c0 = new T.Color(), lit = (p, n, base, o = {}) => {
    let r = .22, g = .27, b = .42;                                                                      /* dusk: a violet room light */
    const ndl = Math.max(0, n.x * -.30 + n.y * .62 + n.z * .72), kf = o.form ? 1.55 : 1; r += .50 * ndl * kf; g += .45 * ndl * kf; b += .42 * ndl * kf;
    if (o.form) { const dn = Math.max(0, -n.y), bk = Math.max(0, -n.z * .6 + n.x * Math.sign(-p.x) * .5); r += .10 * dn - .07; g += .05 * dn - .07; b += .02 * dn - .05; r += .30 * bk * gl0(p); g += .10 * bk * gl0(p); b += .24 * bk * gl0(p); }   /* things: rounder. Warm light from the floor below, the ring's pink on the side that faces it */          /* the key light: warm, from the front and above */
    const dr = Math.hypot(Math.hypot(p.x, p.y - CY) - R, (p.z - ZW) * .8), gl = Math.exp(-dr * 2.5) * (o.ring ?? 1); r += .80 * gl; g += .52 * gl; b += .50 * gl;   /* the neon ring */
    const dl = p.distanceTo(LAMP), la = 1.15 / (1 + dl * dl * 2.2) * (o.lamp ?? 1); r += 1.0 * la; g += .72 * la; b += .40 * la;                                       /* the floor lamp: a warm pool */
    const fy = Math.exp(-((Math.hypot(p.x, p.y - CY) - R - .27) ** 2) / .03) * Math.exp(-Math.abs(p.z - ZW) * 2) * (p.y > CY ? .16 : 0); r += fy; g += fy * .78; b += fy * .45;                                /* fairy lights on the wall */
    let ao = 1; ao *= 1 - .42 * Math.exp(-Math.max(0, p.y) * 5) * Math.exp(-Math.max(0, p.z - ZW) * 5);                                                                /* dark where wall meets floor */
    ao *= 1 - .38 * Math.exp(-Math.max(0, XB - .1 - Math.abs(p.x)) * 3.2) * (n.z > .5 || n.y > .5 ? 1 : .4);                                                           /* dark in the two corners */
    ao *= 1 - .34 * T.MathUtils.smoothstep(Math.abs(p.x), 1.1, 3.0); ao *= 1 - .30 * T.MathUtils.smoothstep(p.y, 1.5, 2.6); if (o.dado && p.y < .62) ao *= .80;   /* the top of the wall goes into shadow; the lower part of the wall is a darker panel */                                                                                                   /* the sides fall away: she is the bright middle */
    if (n.y > .5 && !o.noPool) { const d2 = p.x * p.x + (p.z - .1) * (p.z - .1), k = .34 * Math.exp(-d2 / 1.5); r += k; g += k * .92; b += k * .8; }                 /* a pool of light on the floor where she dances */
    const e = o.glow || 0; return c0.setRGB(base.r * (r * ao * (1 - e) + e * 1.6), base.g * (g * ao * (1 - e) + e * 1.6), base.b * (b * ao * (1 - e) + e * 1.6));
  };
  /* ---- everything that never moves: one list of triangles ---- */
  const POS = [], COL = [], nm = new T.Matrix3(), vp = V(), vn = V();
  const put = (geo, m, hex, o) => { const g = geo.index ? geo.toNonIndexed() : geo, P = g.attributes.position, N = g.attributes.normal, base = col(hex); if (m) nm.getNormalMatrix(m);
    for (let i = 0; i < P.count; i++) { vp.fromBufferAttribute(P, i); vn.fromBufferAttribute(N, i); if (m) { vp.applyMatrix4(m); vn.applyMatrix3(nm).normalize(); } if (o && o.n) vn.copy(o.n); const c = lit(vp, vn, base, o); POS.push(vp.x, vp.y, vp.z); COL.push(c.r, c.g, c.b); } geo.dispose(); if (g !== geo) g.dispose(); };
  const M = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), V(sx, sy, sz));
  const box = (w, h, d, x, y, z, hex, ry = 0, o = { form: 1 }) => put(new T.BoxGeometry(w, h, d), M(x, y + h / 2, z, 0, ry), hex, o);
  const cyl = (r1, r2, h, x, y, z, hex, seg = 16, o = { form: 1 }) => put(new T.CylinderGeometry(r1, r2, h, seg), M(x, y + h / 2, z), hex, o);
  const star = (ro, ri, n = 5) => { const s = new T.Shape(); for (let i = 0; i < n * 2; i++) { const a = i * PI / n + PI / 2, r = i % 2 ? ri : ro; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); return new T.ShapeGeometry(s); };

  { /* back wall with the round window cut out: rings of points from the hole to the wall's edge, so the painted light is smooth */
    const NA = 72, NR = 11, p = [], ix = []; for (let j = 0; j <= NA; j++) { const a = j / NA * 2 * PI, cx = Math.cos(a), sy = Math.sin(a), tx = cx > 1e-6 ? XB / cx : cx < -1e-6 ? -XB / cx : 1e9, ty = sy > 1e-6 ? (HW - CY) / sy : sy < -1e-6 ? -CY / sy : 1e9, to = Math.min(tx, ty);
      for (let i = 0; i <= NR; i++) { const r = R + (to - R) * (i / NR) ** 1.5; p.push(cx * r, CY + sy * r, ZW); } }
    for (let j = 0; j < NA; j++) for (let i = 0; i < NR; i++) { const a = j * (NR + 1) + i, b = a + NR + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); put(g, null, 0x4f6ab4, { n: V(0, 0, 1), dado: 1 });
    const tube = new T.CylinderGeometry(R, R * .97, .34, 64, 2, true); tube.scale(1, 1, -1); put(tube, M(0, CY, ZW - .17, PI / 2), 0x9ab0e6, { ring: 1.5 });                      /* the thickness of the wall in the window: depth you can see */
  }
  { /* side walls, turned in a little so their lines run to the back */
    for (const s of [-1, 1]) { const g = new T.PlaneGeometry(5.2, HW, 14, 10); put(g, M(s * (XB + Math.sin(SA) * 2.6), HW / 2, ZW + Math.cos(SA) * 2.6, 0, -s * (PI / 2 - SA)), 0x4660a8, { dado: 1 }); box(XB - .76, .035, .03, s * (XB + .76) / 2, .62, ZW + .015, 0x9ab4ea, 0, {}); }
    box(2 * XB, .09, .035, 0, 0, ZW + .018, 0x7f9ad8, 0, {});                                                                   /* skirting board and a picture rail */
  }
  /* things in the room (all plain shapes, painted by `lit`) */
  box(.36, .80, .32, -1.08, 0, -1.85, 0x3c4a8e, .22); box(.46, .50, .36, 1.10, 0, -1.85, 0x3c4a8e, -.2); box(.30, .28, .26, 1.10, .50, -1.85, 0x465698, -.2);
  for (const [x, y, w, h, ry, d] of [[-1.08, .04, .30, .72, .22, .162], [1.10, .04, .40, .42, -.2, .182], [1.10, .53, .24, .22, -.2, .132]]) put(new T.BoxGeometry(w, h, .012), M(x + Math.sin(ry) * d, y + h / 2, -1.85 + Math.cos(ry) * d, 0, ry), 0x6f86c8, { form: 1 });   /* a lighter front plate on each box */                  /* speakers: one tall, a stack of two */
  const CONES = [[-1.08, .57, .095, .22, .165], [-1.08, .25, .125, .22, .165], [1.10, .25, .135, -.2, .185], [1.10, .64, .075, -.2, .135]];   /* x, y, radius, turn, how far the front is from the middle */
  for (const [x, y, r, ry, d] of CONES) put(new T.CylinderGeometry(r * 1.2, r * 1.2, .016, 24), M(x + Math.sin(ry) * d, y, -1.85 + Math.cos(ry) * d, PI / 2, ry), 0x2c2052);
  { /* shelves with books, a plant and a star lamp (right); a bean bag, a floor lamp (left); a ball */
    for (const y of [1.12, 1.66]) box(.9, .04, .22, 1.75, y, ZW + .12, 0xd9a878);
    const BK = [0xff9fb8, 0xffd23f, 0x8df5c8, 0x9ad0ff, 0xf3e6ff, 0xffb37a]; let x = 1.36; for (let i = 0; i < 9; i++) { const w = .035 + rnd() * .03, h = .2 + rnd() * .1; box(w, h, .16, x + w / 2, 1.16, ZW + .12, BK[i % 6], 0); x += w + .006; }
    cyl(.07, .055, .12, 2.02, 1.16, ZW + .13, 0xf3d9c8); for (let i = 0; i < 6; i++) put(new T.ConeGeometry(.035, .24, 6), M(2.02 + Math.cos(i * 1.05) * .05, 1.36, ZW + .13 + Math.sin(i * 1.05) * .03, Math.sin(i * 1.05) * .35, 0, -Math.cos(i * 1.05) * .4), 0x6fd8a8);
    put(star(.13, .06), M(1.52, 1.85, ZW + .14, 0, 0, .15), 0xfff1c0, { glow: .7 }); for (const [bx, bw, bh, c] of [[1.8, .12, .2, 0xffd23f], [1.94, .1, .15, 0x9ad0ff], [2.06, .09, .24, 0xff9fb8]]) cyl(bw / 2, bw / 2, bh, bx, 1.70, ZW + .12, c, 12);
    put(new T.LatheGeometry(new T.SplineCurve([[0, 0], [.30, .0], [.43, .10], [.42, .25], [.31, .41], [.16, .53], [.07, .60], [0, .62]].map(([a, b]) => new T.Vector2(a, b))).getPoints(22), 26), M(-1.78, 0, -1.15, .08, 0, -.06), 0xf3d596, { form: 1 }); put(star(.11, .05), M(-1.70, .30, -.74, -.5, .1, .1), 0xfff1c0, { n: V(0, .5, .86), ring: 0 });   /* bean bag */
    put(new T.SphereGeometry(.26, 20, 14), M(1.82, .26, -1.1), 0x6fc8c4, { form: 1 });                                                                                                      /* ball */
    cyl(.012, .012, 1.32, LAMP.x, 0, LAMP.z, 0xf3e6ff, 6); cyl(.13, .015, .02, LAMP.x, 0, LAMP.z, 0xf3e6ff, 12); put(new T.CylinderGeometry(.10, .19, .25, 18, 1, true), M(LAMP.x, LAMP.y, LAMP.z), 0xffdc9a, { glow: .55, lamp: 0 });
    /* on the wall: her jacket's own signs (star and lightning) as two big soft shapes, and a little flag line */
    put(star(.2, .09), M(-1.5, 1.66, ZW + .012, 0, 0, -.2), 0x7f96dc, { ring: .8 }); const bolt = new T.Shape(); [[0, .3], [.14, .3], [.04, .05], [.16, .05], [-.08, -.32], [-.02, -.04], [-.14, -.04]].forEach(([a, b], i) => bolt[i ? 'lineTo' : 'moveTo'](a, b)); put(new T.ShapeGeometry(bolt), M(1.2, 1.62, ZW + .012, 0, 0, -.12, .62), 0x7f96dc, { ring: .8 });
  }
  const mat0 = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), g0 = new T.BufferGeometry(); g0.setAttribute('position', new T.Float32BufferAttribute(POS, 3)); g0.setAttribute('color', new T.Float32BufferAttribute(COL, 3));
  const STATIC = new T.Mesh(g0, mat0); STATIC.frustumCulled = false; G.add(STATIC);

  /* ---- the floor: wooden boards whose lines run to the back wall (the strongest sign of depth), light painted in, a round rug ---- */
  const tex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
  { const t = tex(256, 256, (g, w, h) => { for (let i = 0; i < 4; i++) { for (let j = 0; j < 2; j++) { const v = 214 + Math.floor(rnd() * 34); g.fillStyle = `rgb(${v},${v},${v})`; const y0 = ((i * 97) % 128) + j * 128; g.fillRect(i * 64, y0 - 128, 64, 128); g.fillRect(i * 64, y0, 64, 128); g.fillRect(i * 64, y0 + 128, 64, 128); g.fillStyle = 'rgba(70,40,80,.22)'; g.fillRect(i * 64, y0, 64, 1); g.fillRect(i * 64, (y0 + 128) % 256, 64, 1); } g.fillStyle = 'rgba(70,40,80,.42)'; g.fillRect(i * 64, 0, 1.5, h); } });
    t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(9, 2.2); t.anisotropy = 4;
    const fg = new T.PlaneGeometry(7.4, 5.4, 30, 22); fg.rotateX(-PI / 2); fg.translate(0, -.004, ZW + 2.7); const P = fg.attributes.position, c = [], base = col(0xc2a090), up = V(0, 1, 0);
    for (let i = 0; i < P.count; i++) { vp.fromBufferAttribute(P, i); const k = lit(vp, up, base); c.push(k.r, k.g, k.b); } fg.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    const FLOOR = new T.Mesh(fg, new T.MeshBasicMaterial({ map: t, vertexColors: true, toneMapped: false })); FLOOR.frustumCulled = false; G.add(FLOOR);
    const rg = new T.CircleGeometry(1.0, 48, 0, 2 * PI); rg.rotateX(-PI / 2); rg.translate(0, -.002, .05); { const P = rg.attributes.position, c = [], b2 = col(0xb9c4ee), b3 = col(0x8fa2dc); for (let i = 0; i < P.count; i++) { vp.fromBufferAttribute(P, i); const k = lit(vp, up, Math.hypot(vp.x, vp.z - .05) > .9 ? b3 : b2); c.push(k.r, k.g, k.b); } rg.setAttribute('color', new T.Float32BufferAttribute(c, 3)); }
    G.add(new T.Mesh(rg, mat0)); }

  /* ---- soft dark patches where things stand on the floor or hang on the wall: shadows without a shadow map ---- */
  const blobT = tex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 1, 32, 32, 31); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.3, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  { const F = [[-1.74, -1.1, 1.5, 1.0], [1.82, -1.08, .95, .6], [-1.06, -1.78, .85, .7], [1.08, -1.78, 1.0, .75], [LAMP.x, LAMP.z + .03, .5, .36]], W = [[1.75, 1.05, 1.25, .26], [1.75, 1.59, 1.25, .26], [-1.12, .42, .8, 1.2], [1.14, .36, .95, .95], [0, CY, 0, 0]];
    const sh = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: blobT, color: 0x160c34, transparent: true, opacity: .62, depthWrite: false, toneMapped: false }), F.length + W.length - 1), qf = new T.Quaternion().setFromAxisAngle(V(1, 0, 0), -PI / 2), q0 = new T.Quaternion(), mm = new T.Matrix4();
    F.forEach(([x, z, w, d], i) => sh.setMatrixAt(i, mm.compose(V(x, -.0018, z), qf, V(w, d, 1)))); W.slice(0, 4).forEach(([x, y, w, h], i) => sh.setMatrixAt(F.length + i, mm.compose(V(x, y, ZW + .006), q0, V(w, h, 1)))); sh.frustumCulled = false; sh.renderOrder = -1; G.add(sh); }

  /* ---- the sky in the round window: dusk, a moon, stars, two lines of hills, a small town whose lights blink with the music ---- */
  const sky = new T.ShaderMaterial({ toneMapped: false, uniforms: { tm: { value: 0 }, beat: { value: 0 }, ice: { value: 0 }, party: { value: 0 }, gold: { value: 0 } }, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `
    varying vec2 v;uniform float tm,beat,ice,party,gold;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    void main(){vec2 p=v;float hz=-.36;float y=(p.y-hz)/(1.-hz);
      vec3 c=mix(vec3(1.,.62,.52),vec3(.50,.28,.68),smoothstep(0.,.26,y));c=mix(c,vec3(.14,.13,.42),smoothstep(.14,.62,y));c=mix(c,vec3(.06,.07,.25),smoothstep(.55,1.2,y));       /* dusk: peach at the hills, violet, deep blue above */
      c+=vec3(1.,.5,.35)*exp(-abs(p.y-hz)*7.)*.22;
      vec2 g=floor(p*26.),f=fract(p*26.)-.5;float s=h(g);vec2 o=vec2(h(g+3.1),h(g+7.7))-.5;float tw=.55+.45*sin(tm*(1.+s*3.)+s*40.);c+=step(.88,s)*smoothstep(.16,.0,length(f-o*.6))*tw*smoothstep(.12,.5,y)*(.35+.65*smoothstep(.22,.5,abs(p.x)))*vec3(1.,.96,.88);   /* stars */
      vec2 m=p-vec2(-.60,.62);float d=length(m);c=mix(c,vec3(.86,.84,.80),smoothstep(.125,.11,d));c-=smoothstep(.05,.03,length(m-vec2(.045,.03)))*.05+smoothstep(.03,.02,length(m-vec2(-.05,-.05)))*.04;c+=vec3(1.,.9,.75)*exp(-d*5.5)*(.18+.04*sin(tm*.7));   /* the moon breathes */
      float w=sin(p.x*3.1+tm*.25)*.05+sin(p.x*7.3-tm*.18)*.025;float band=exp(-pow((y-.42-w)*7.,2.));c+=mix(vec3(.45,1.,.8),vec3(1.,.6,.9),.5+.5*sin(p.x*2.+tm*.3))*band*(.10+.16*beat);            /* a ribbon of light that sways, brighter on the beat */
      float h1=hz+.10+.07*sin(p.x*2.3+1.)+.035*sin(p.x*6.1),h2=hz+.02+.05*sin(p.x*3.7+4.)+.02*sin(p.x*11.);
      c=mix(c,vec3(.16,.30,.50),smoothstep(.006,-.006,p.y-h1));c=mix(c,vec3(.06,.16,.30),smoothstep(.006,-.006,p.y-h2));                                                         /* far hills, near hills */
      vec2 q=vec2(floor(p.x*34.),floor((p.y-h2)*34.));float l=h(q);float on=step(.72,l)*step(p.y,h2-.012)*step(h2-.2,p.y)*smoothstep(.30,.48,abs(p.x));float bl=.55+.45*sin(tm*.8+l*30.)+beat*step(.9,l)*1.2;c+=on*smoothstep(.42,.1,length(fract(vec2(p.x,p.y-h2)*34.)-.5))*vec3(1.,.82,.5)*bl*.8;   /* the town */
      vec3 hue=.5+.5*cos(6.2832*(p.x*.6+p.y*.3+tm*.33+vec3(0.,.33,.67)));c=mix(c,c*(.7+.6*hue),party*.55);c=mix(c,vec3(dot(c,vec3(.3,.5,.2)))*vec3(.62,.86,1.25)+vec3(.0,.03,.08),ice*.8);c+=vec3(1.,.78,.3)*gold*.16;
      gl_FragColor=vec4(c,1.);}` });
  const SKY = new T.Mesh(new T.PlaneGeometry(2 * R + .1, 2 * R + .1), sky); SKY.position.set(0, CY, ZW - .33); G.add(SKY);

  /* ---- the neon ring round the window, its glow on the wall and its shine on the floor ---- */
  const ringA = new T.MeshBasicMaterial({ color: 0xffc9a8, toneMapped: false }), ringB = new T.MeshBasicMaterial({ color: 0xcfe0ff, toneMapped: false });
  const RA = new T.Mesh(new T.TorusGeometry(R + .035, .026, 8, 72), ringA), RB = new T.Mesh(new T.TorusGeometry(R + .125, .013, 6, 72), ringB); RA.position.set(0, CY, ZW + .05); RB.position.set(0, CY, ZW + .035); G.add(RA, RB); RB.matrixAutoUpdate = false; RB.updateMatrix();
  const haloT = tex(256, 256, (g, w) => { const k = w / 2, r0 = k * .70, gr = g.createRadialGradient(k, k, r0 * .62, k, k, k); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.42, 'rgba(255,255,255,.75)'); gr.addColorStop(.5, 'rgba(255,255,255,1)'); gr.addColorStop(.6, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
  const haloM = new T.MeshBasicMaterial({ map: haloT, color: 0xff9f90, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: .4 }), hs = (R + .08) / .70 * 2 * .985;
  const HALO = new T.Mesh(new T.PlaneGeometry(hs, hs), haloM); HALO.position.set(0, CY, ZW + .03); G.add(HALO);
  const shineM = haloM.clone(); shineM.opacity = .16; const SHINE = new T.Mesh(new T.PlaneGeometry(hs * 1.05, hs * 1.5), shineM); SHINE.rotation.x = -PI / 2; SHINE.position.set(0, -.0015, ZW + 1.32); G.add(SHINE);   /* the ring mirrored in a polished floor */

  /* ---- the dance disc under her feet: rings of light run outwards on every beat ---- */
  const disc = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, uniforms: { ph: { value: 0 }, k: { value: 0 }, c1: { value: col(0xffd8a0) }, c2: { value: col(0x7fb0ff) } }, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `
    varying vec2 v;uniform float ph,k;uniform vec3 c1,c2;void main(){float r=length(v);if(r>1.)discard;float a=0.;for(int i=0;i<3;i++){float q=fract(ph+float(i)/3.);a+=exp(-pow((r-q)*9.,2.))*(1.-q)*(1.-q);}
      float rim=exp(-pow((r-.93)*22.,2.))*.55+exp(-pow((r-.62)*30.,2.))*.18;gl_FragColor=vec4(mix(c2,c1,r)*(a*(.25+.75*k)+rim*(.5+.5*k)),1.);}` });
  const DISC = new T.Mesh(new T.PlaneGeometry(1.96, 1.96), disc); DISC.rotation.x = -PI / 2; DISC.position.set(0, .0008, .05); G.add(DISC);

  /* ---- fairy lights (three swags), three hanging lamps, the lamp's and the star's glow: one mesh of small balls, one mesh of soft glows ---- */
  const BP = [], BC = [], WIRE = [], A0 = .42, RA_ = R + .27, ex = Math.cos(A0) * RA_, ey = CY + Math.sin(A0) * RA_;   /* a garland: an arch over the round window, then one swag to each corner */
  for (let i = 0; i < 30; i++) { let x, y; if (i < 7) { const k = (i + .5) / 7; x = -XB + .06 + k * (XB - .06 - ex); y = 2.0 + (ey - 2.0) * k - .13 * Math.sin(k * PI); } else if (i < 23) { const a = PI - A0 - (i - 7 + .5) / 16 * (PI - 2 * A0); x = Math.cos(a) * RA_; y = CY + Math.sin(a) * RA_; } else { const k = (i - 23 + .5) / 7; x = ex + k * (XB - .06 - ex); y = ey + (2.0 - ey) * k - .13 * Math.sin(k * PI); }
    BP.push([x, y, ZW + .05, .026]); BC.push(col([0xfff0c0, 0xffd0e6, 0xd8f0ff][i % 3])); if (i) WIRE.push(BP[i - 1][0], BP[i - 1][1] + .02, ZW + .04, x, y + .02, ZW + .04); }
  const PEND = [[-.74, 1.68, -1.15, .07, 0xffd98a], [.78, 1.72, -.85, .06, 0xff9fd0], [1.62, 1.76, -1.5, .06, 0x8df5c8], [-1.42, 1.80, -1.6, .055, 0x9fd8ff]]; for (const [x, y, z, r, c] of PEND) { BP.push([x, y, z, r]); BC.push(col(c)); }
  const NB = BP.length, bulbs = new T.InstancedMesh(new T.SphereGeometry(1, 10, 8), new T.MeshBasicMaterial({ toneMapped: false }), NB);
  const GLOWS = [...BP.map((b, i) => [b[0], b[1], b[2] + .01, i < 30 ? .26 : b[3] * 6.5, BC[i]]), [LAMP.x, LAMP.y + .02, LAMP.z + .2, .85, col(0x9a6a30)], [1.52, 1.85, ZW + .15, .55, col(0x8a7440)]], NG = GLOWS.length;
  const glows = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: blobT, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }), NG), m4 = new T.Matrix4(), cc = new T.Color();
  BP.forEach((b, i) => { bulbs.setMatrixAt(i, m4.makeScale(b[3], b[3], b[3]).setPosition(b[0], b[1], b[2])); bulbs.setColorAt(i, BC[i]); }); GLOWS.forEach((g, i) => { glows.setMatrixAt(i, m4.makeScale(g[3], g[3], 1).setPosition(g[0], g[1], g[2])); glows.setColorAt(i, g[4]); });
  bulbs.frustumCulled = glows.frustumCulled = false; G.add(bulbs, glows);
  { const p = WIRE; for (const [x, y, z] of PEND) p.push(x, y, z, x, HW, z); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); G.add(new T.LineSegments(g, new T.LineBasicMaterial({ color: 0x3a2a66, toneMapped: false }))); }

  /* ---- sound bars along the back wall: they jump with the music ---- */
  const NE = 44, bars = new T.InstancedMesh(new T.BoxGeometry(.052, 1, .04).translate(0, .5, 0), new T.MeshBasicMaterial({ toneMapped: false }), NE), EH = new Float32Array(NE), EX = i => -2.16 + i * (4.32 / (NE - 1));
  for (let i = 0; i < NE; i++) { const k = i / (NE - 1); bars.setColorAt(i, cc.setHSL(.92 - k * .44, .8, .62)); } bars.frustumCulled = false; G.add(bars);
  /* ---- speaker cones that push on the beat ---- */
  const cones = new T.InstancedMesh(new T.SphereGeometry(1, 16, 8, 0, 2 * PI, 0, PI / 2).rotateX(PI / 2).scale(1, 1, .45), new T.MeshBasicMaterial({ color: 0x7890d0, toneMapped: false }), CONES.length); cones.frustumCulled = false; G.add(cones);
  { const g = cones.geometry, P = g.attributes.position, c = []; for (let i = 0; i < P.count; i++) { const z = P.getZ(i) / .45, k = .45 + .75 * z; c.push(k, k, k); } g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); cones.material.vertexColors = true; }
  /* ---- dust in the light ---- */
  const ND = 46, dp = new Float32Array(ND * 3), ds = []; for (let i = 0; i < ND; i++) { dp[i * 3] = (rnd() - .5) * 3.6; dp[i * 3 + 1] = .3 + rnd() * 1.7; dp[i * 3 + 2] = ZW + .3 + rnd() * 1.7; ds.push(rnd()); }
  const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(dp, 3)); const DUST = new T.Points(dg, new T.PointsMaterial({ map: blobT, size: .05, transparent: true, opacity: .5, color: 0xffe9c8, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); DUST.frustumCulled = false; G.add(DUST);

  /* ---- her own light: the room's colours on her, so she belongs to it (the engine's lights, no new one). Put back when the old room is shown ---- */
  const L0 = { sky: lights.hemi.color.clone(), gnd: lights.hemi.groundColor.clone(), fill: lights.fill.color.clone(), r2: lights.rim2.color.clone() };
  const light = on => { lights.hemi.color.copy(on ? col(0xd8ccff) : L0.sky); lights.hemi.groundColor.copy(on ? col(0xe0a888) : L0.gnd); lights.fill.color.copy(on ? col(0xe6dcff) : L0.fill); lights.rim2.color.copy(on ? col(0x9fc0ff) : L0.r2); };
  light(true); S.show = v => { S.on = !!v; G.visible = S.on; light(S.on); };
  let tri = 0, calls = 0; G.traverse(o => { const g = o.geometry; if (!g) return; calls++; tri += (g.index ? g.index.count : g.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); }); S.info.tri = Math.round(tri); S.info.calls = calls;

  /* ---- generated models as props ---- */
  let GL = null; const loader = async () => { if (!GL) { const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([import('three/addons/loaders/GLTFLoader.js'), import('three/addons/libs/meshopt_decoder.module.js')]); GL = new GLTFLoader(); GL.setMeshoptDecoder(MeshoptDecoder); } return GL; };
  const PROPS = [], shadowM = new T.MeshBasicMaterial({ map: blobT, color: 0x2a1238, transparent: true, opacity: .55, depthWrite: false, toneMapped: false });
  S.prop = async (url, o = {}) => { const gl = await loader(), g = await gl.loadAsync(url), m = g.scene, b = new T.Box3().setFromObject(m), sz = b.getSize(V()), k = (o.h || .4) / (sz.y || 1), P = new T.Group(); let tri = 0, tex = new Set();
    m.traverse(x => { if (!x.isMesh) return; const gg = x.geometry; tri += (gg.index ? gg.index.count : gg.attributes.position.count) / 3; for (const mt of [].concat(x.material)) { mt.envMapIntensity = 1; for (const n of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap']) if (mt[n]) tex.add(mt[n]); } });
    const c = b.getCenter(V()); m.position.set(-c.x, -b.min.y, -c.z); const H = new T.Group(); H.add(m); H.scale.setScalar(k); H.rotation.y = (o.ry || 0) * PI / 180; P.add(H);
    const sh = new T.Mesh(new T.PlaneGeometry(1, 1), shadowM); sh.rotation.x = -PI / 2; sh.position.y = .0012; sh.scale.set(Math.max(sz.x, sz.z) * k * 1.7, Math.max(sz.x, sz.z) * k * 1.3, 1); sh.renderOrder = 1; P.add(sh);
    P.position.set(o.at ? o.at[0] : -.62, 0, o.at ? o.at[1] : .55); G.add(P); const rec = { P, H, url, tri: Math.round(tri), tex: tex.size, texMax: Math.max(0, ...[...tex].map(t => t.image ? Math.max(t.image.width || 0, t.image.height || 0) : 0)), size: [sz.x * k, sz.y * k, sz.z * k].map(v => +v.toFixed(2)), bytes: o.bytes || 0, name: o.name || url.split('/').pop() };
    PROPS.push(rec); S.info.props = PROPS.map(({ name, tri, tex, texMax, size, bytes }) => ({ name, tri, tex, texMax, size, bytes })); return rec; };
  S._props = () => PROPS; S.clear = () => { for (const p of PROPS.splice(0)) { G.remove(p.P); p.P.traverse(x => { if (x.geometry && x.material !== shadowM) { x.geometry.dispose(); for (const mt of [].concat(x.material)) { for (const n in mt) if (mt[n] && mt[n].isTexture) mt[n].dispose(); mt.dispose(); } } }); } S.info.props = []; };
  const base = new URL('../world/', import.meta.url).href, safe = n => /^[a-z0-9][a-z0-9._-]{0,40}$/.test(n) && !n.includes('..');
  const get = async (n, o) => { const r = await fetch(base + n + '.glb'); if (!r.ok) throw Error(n + '.glb is not in live/world (' + r.status + ')'); const bl = await r.blob(), u2 = URL.createObjectURL(bl); try { return await S.prop(u2, { ...o, bytes: bl.size, name: n + '.glb' }); } finally { URL.revokeObjectURL(u2); } };   /* fetched once, so its size is known */
  const ask = Q.get('glb'); S.ready = (async () => { try { for (const p of O.props || []) if (safe(p.glb) && !(ask && O.lab)) await get(p.glb, p);
    if (O.lab && ask && safe(ask)) await get(ask, { h: +Q.get('h') || .4, ry: +Q.get('ry') || 0, at: Q.get('at') ? Q.get('at').split(',').map(Number) : null }); } catch (e) { S.info.error = String(e.message || e); banner('This model did not load: ' + S.info.error); } })();
  function banner(t) { let b = document.getElementById('wlerr'); if (!b) { b = document.createElement('div'); b.id = 'wlerr'; b.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:99;background:#d4183d;color:#fff;font:700 15px/1.3 system-ui,sans-serif;padding:10px 14px;text-align:center'; document.body.appendChild(b); } b.textContent = t; }

  if (O.clean || O.lab) (await import('../world/lab.js')).lab(API, S, O);   /* the small bar of the two test pages (old room / new room, music, a model's numbers) */

  /* ---- every picture ---- */
  let beatN = -1, kick = 0, tPrev = 0; const K = { gold: col(0xffd23f), ice: col(0x9fe0ff), ice2: col(0xbfe6ff) }, CQ = CONES.map(c => new T.Quaternion().setFromAxisAngle(V(0, 1, 0), c[3])), v1 = V(), v2 = V(); const ez = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
  return { before(dt) { if (!S.on) return; const t0 = performance.now(), slow = API.LITE || API.level >= 2 || still, song = API.song() && !still, bt = API.beat(), ph = bt % 1, n = Math.floor(bt), ice = u.ice.value, gold = u.gold.value, party = u.party ? u.party.value : 0;
    const weak = API.level >= 3; if (DUST.visible === weak) DUST.visible = SHINE.visible = glows.visible = !weak;   /* a phone that struggles: the soft glows and the dust go first */
    S.t += dt; if (song && n !== beatN) { beatN = n; kick = 1; } kick = song ? Math.exp(-ph * 4.5) : ez(kick, 0, 5, dt); const breathe = .5 + .5 * Math.sin(S.t * 1.1);
    sky.uniforms.tm.value = still ? 0 : S.t; sky.uniforms.beat.value = kick; sky.uniforms.ice.value = ice; sky.uniforms.party.value = party; sky.uniforms.gold.value = gold;
    /* ring: pink, gold when the game fills the room, ice blue in a freeze; it breathes without music and hits with it */
    const k = song ? .80 + .20 * kick : .82 + .12 * breathe; cc.setHex(0xffb89a).lerp(K.gold, Math.min(1, gold * 1.3)).lerp(K.ice, ice); if (party > .01) cc.offsetHSL(S.t * .35 % 1 * party, 0, 0); ringA.color.copy(cc).multiplyScalar(k + .15); haloM.color.copy(cc); haloM.opacity = .30 + .18 * (song ? kick : breathe * .5);   /* FLASH LAW: nothing in the room changes its brightness by more than about a fifth on a beat, and never to white */ shineM.color.copy(cc); shineM.opacity = .10 + .12 * (song ? kick : breathe * .3);
    const s = 1 + (song ? .012 * kick : 0); RA.scale.setScalar(s); HALO.scale.setScalar(1 + (song ? .03 * kick : 0));
    mat0.color.setRGB(1 + gold * .10 - ice * .28, 1 + gold * .04 - ice * .08, 1 - gold * .12 + ice * .22);                    /* the whole room warms to gold or cools to ice with the game */
    disc.uniforms.ph.value = song ? ph : (S.t * .18) % 1; disc.uniforms.k.value = song ? .55 + .45 * kick : .22; disc.uniforms.c1.value.setHex(0xffd8a0).lerp(K.gold, Math.min(1, gold * 1.3)).lerp(K.ice2, ice); disc.uniforms.c2.value.setHex(0x7fb0ff).lerp(K.ice, ice);
    if (slow && S.t - tPrev < .2) { S.info.ms = performance.now() - t0; return; } tPrev = S.t;
    for (let i = 0; i < NE; i++) { const want = song ? .06 + .24 * kick * (.35 + .65 * (.5 + .5 * Math.sin(i * 1.7 + n * 2.1))) + .05 * Math.sin(S.t * 6 + i) ** 2 : .06 + .05 * (.5 + .5 * Math.sin(S.t * 1.3 + i * .45)); EH[i] = ez(EH[i], want, want > EH[i] ? 30 : 7, slow ? .2 : dt); bars.setMatrixAt(i, m4.makeScale(1, EH[i], 1).setPosition(EX(i), 0, ZW + .07)); } bars.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < NB; i++) { const lamp = i >= 30, onb = song ? ((i + n) % 3 === 0 ? 1 : .25) * (.45 + .55 * kick) + .35 : .62 + .3 * Math.sin(S.t * (1 + (i % 5) * .3) + i * 2.4), v = lamp ? .85 + .3 * (song ? kick : breathe * .3) : Math.min(1.25, onb); cc.copy(BC[i]); if (party > .01) cc.offsetHSL((i * .13 + S.t * .4) % 1 * party, 0, 0); cc.lerp(K.ice2, ice * .7); bulbs.setColorAt(i, c0.copy(cc).multiplyScalar(.75 + .45 * v)); glows.setColorAt(i, c0.copy(cc).multiplyScalar(.28 + .5 * v)); }
    bulbs.instanceColor.needsUpdate = glows.instanceColor.needsUpdate = true;
    CONES.forEach(([x, y, r, ry, d0], i) => { const push = song ? kick * .03 : 0, d = d0 + .004 + push; cones.setMatrixAt(i, m4.compose(v1.set(x + Math.sin(ry) * d, y, -1.85 + Math.cos(ry) * d), CQ[i], v2.set(r * (1 + push * 2), r * (1 + push * 2), r))); }); cones.instanceMatrix.needsUpdate = true;
    if (!slow) { for (let i = 0; i < ND; i++) { dp[i * 3 + 1] += dt * (.02 + ds[i] * .03); dp[i * 3] += Math.sin(S.t * .4 + ds[i] * 20) * dt * .02; if (dp[i * 3 + 1] > 2.1) dp[i * 3 + 1] = .3; } dg.attributes.position.needsUpdate = true; DUST.material.opacity = .34 + .2 * kick; }
    S.info.ms = +(S.info.ms * .9 + (performance.now() - t0) * .1).toFixed(3); } };
}
