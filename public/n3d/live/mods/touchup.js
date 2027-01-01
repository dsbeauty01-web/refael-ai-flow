/* TOUCHUP (1 Jan 2027, lane n68). Page json: "touchup" LAST in "mods" (and, when wanted, "touchup": { numbers below }). Address &touchup=0 = the page as it was.
   Same girl, same room, only finished better. Nothing here changes a form, a colour of her clothes, a move or a word.
   1. skin: the brown smudges under her eyes become a soft blush, the dark under the chin is lifted warm, a soft sheen;  2. hair: shine along the strands, the green dots in her hair tie are gone;
   3. eyes: one clean light and a small second one instead of a broken glitter, warm brown low in the iris, a soft lid shade;  4. the light of HER ring on her outline (rose low, lilac high);
   5. a darker, softer shadow where she stands;  6. the room picture finished by tools/n3d/touchup/plate.py (live/touchup/*.webp, 1 file a page), and no steps in the wall;  7. smoother edges on a phone that is fast enough.
   Works for the first Nova (materials p_*) and for Rio (materials rs_*). No new draw call, no new light. Weak phone: ?lite=1 = only the room picture; the engine's lowest step (level 4) = her first materials come back by themselves, softly. Address &touchup=1 = stay on, always (for pictures on a computer without a graphics card).
   Debug: window.TOUCHUP. Tools, numbers, pictures: tools/n3d/touchup/README.md */
const P = `vec3 tuV=normalize(vViewPosition),tuN=normalize(normal);float tuF=1.-clamp(dot(tuN,tuV),0.,1.);
 vec3 tuRing=mix(uTuA,uTuB,smoothstep(-.35,.75,tuN.y));`;
/* light of the ring behind her: only the outline, more at the sides than below */
const RIM = k => `outgoingLight+=uTu*tuRing*(${k})*pow(tuF,2.3)*(.35+.65*smoothstep(-.7,.5,tuN.y+abs(tuN.x)*.6));`;
const SHINE = `vec3 tuL=normalize((viewMatrix*vec4(-.34,.72,.62,0.)).xyz),tuH=normalize(tuL+tuV);`;
const NOVA = {
  skin: { c: `{vec3 d0=diffuseColor.rgb;
#ifdef USE_MAP
 vec3 tb=vec3(.533,.310,.224),tt=sampledDiffuseColor.rgb/tb;float bl=clamp((tt.r/max(tt.g,.01)-1.)*.85,0.,.55);diffuseColor.rgb*=mix(vec3(1.),vec3(.99,.975-.50*bl,.955-.46*bl)/max(tt,vec3(.05)),.80*uTu);
#endif
#ifdef USE_COLOR
 float lid=0.;
#ifdef USE_MAP
 lid=TULID*(1.-smoothstep(.55,1.15,min(length((vMapUv-vec2(.385,.345))/vec2(.085,.085)),length((vMapUv-vec2(.625,.335))/vec2(.085,.085)))));   /* her closed lids looked bruised */
#endif
 diffuseColor.rgb*=mix(vec3(1.),pow(max(vColor.rgb,vec3(.05)),mix(vec3(-.20,-.12,-.10),vec3(-.62,-.58,-.60),lid)),uTu);
#endif
}`, e: `{${P}${SHINE}float s=dot(outgoingLight,vec3(.3,.59,.11))/max(.001,dot(diffuseColor.rgb,vec3(.3,.59,.11)));
 outgoingLight+=uTu*diffuseColor.rgb*vec3(.17,.050,.030)*(1.-smoothstep(.25,.95,s));                                  /* light that went in comes out red in the shade */
 float nh=clamp(dot(tuN,tuH),0.,1.);outgoingLight+=uTu*vec3(1.,.88,.80)*(pow(nh,8.)*.050+pow(nh,40.)*.030);${RIM('mix(vec3(.30),diffuseColor.rgb,.55)*1.45')}}` },
  hair: { c: `if(diffuseColor.g>diffuseColor.r*1.02&&diffuseColor.g>diffuseColor.b*1.2)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.56,.30,.028),uTu);`, e: `{${P}${SHINE}float gold=step(diffuseColor.b*2.2,diffuseColor.g);
 vec3 T=uTuU-tuN*dot(uTuU,tuN);T=normalize(T+vec3(1e-4,0.,0.));float k=st-.5;float a=dot(normalize(T+tuN*(.10+k*.34)),tuH),b=dot(normalize(T+tuN*(-.16+k*.5)),tuH);
 float w=smoothstep(-.15,.5,dot(tuN,tuL));outgoingLight+=uTu*(1.-gold)*w*(vec3(1.,.74,.80)*pow(max(0.,1.-a*a),40.)*(.26+1.15*st*st)+vec3(1.,.42,.60)*pow(max(0.,1.-b*b),10.)*.20*(.3+st));
 outgoingLight*=mix(1.,.80+.26*smoothstep(.1,.9,st),uTu*(1.-gold));${RIM('mix(vec3(.42),diffuseColor.rgb*1.6,.5)*1.8')}}` },
  cloth: { e: `{${P}${RIM('mix(vec3(.22),diffuseColor.rgb*1.5,.62)*1.5')}}` },
  /* aTu = the place on her eye, counted from the middle of her iris (1 = its edge), worked out once from her own points: it moves with her look */
  eyes: { v: 1, e: `{float tl=dot(diffuseColor.rgb,vec3(.3,.59,.11));vec2 q=vTu;float r=length(q),px=fwidth(r)+.02,ir=1.-smoothstep(1.-px,1.+px*.5,r);vec3 c=outgoingLight;
 float wh=smoothstep(.30,.52,tl)*(1.-ir);c=mix(c,outgoingLight/max(tl,.05)*.80*mix(1.,.90,smoothstep(1.3,2.3,abs(q.x))),wh*.8);c*=mix(1.,mix(1.,.70,smoothstep(.45,1.45,q.y)),wh);   /* clean white, the lid throws a soft shade on it */
 float pu=smoothstep(.50-px,.56+px,r);vec3 i=mix(vec3(.012,.005,.005),mix(vec3(.040,.013,.010),vec3(.150,.052,.022),smoothstep(.35,-.85,q.y)),pu)*(1.-.45*smoothstep(.80,1.,r))*mix(1.,.45,smoothstep(.25,1.,q.y));   /* her dark brown, warm light low in it */
 float d1=length(q-vec2(-.33,.40)),d2=length(q-vec2(.34,-.36));i=mix(i,vec3(1.3,1.26,1.24),1.-smoothstep(.25-px,.25+px,d1));i=mix(i,vec3(1.,.80,.86),.50*(1.-smoothstep(.12-px,.12+px,d2)));
 c=mix(c,i,ir*step(0.,vTu2));outgoingLight=mix(outgoingLight,c,uTu);}` } };
const RIO = {
  skin: `{${P}float dark=smoothstep(.02,.10,outgoingLight.g);outgoingLight=mix(outgoingLight,pow(max(outgoingLight,vec3(0.)),vec3(.78,.83,.86))*vec3(.985,.96,.935),uTu*dark);outgoingLight+=uTu*dark*vec3(1.,.84,.74)*pow(clamp(dot(tuN,normalize(tuV+normalize((viewMatrix*vec4(-.5,.66,.56,0.)).xyz))),0.,1.),14.)*.035;outgoingLight+=uTu*dark*outgoingLight*vec3(.10,.02,.0)*(1.-smoothstep(.1,.5,outgoingLight.r));${RIM('mix(vec3(.20),outgoingLight,.6)*.75*dark')}}`,
  hair: `{${P}float l=dot(outgoingLight,vec3(.3,.59,.11));outgoingLight=mix(outgoingLight,outgoingLight/(1.+5.*max(0.,l-.018))+vec3(.0045,.0022,.0018),.62*uTu);${RIM('vec3(.085)*smoothstep(.0,.05,outgoingLight.r+outgoingLight.g)')}}`, cloth: `{${P}${RIM('mix(vec3(.12),outgoingLight,.55)*.8')}}`,
  eye: `{vec3 c=max(outgoingLight,vec3(0.));float am=smoothstep(1.8,4.,c.r/(c.b+.004))*smoothstep(.03,.12,c.r);c=mix(pow(c,vec3(.80))*1.04,c*vec3(1.42,1.36,1.5)+vec3(.02,.008,.002),am);outgoingLight=mix(outgoingLight,c,uTu);}` };

function eyePlace(T, g) { const p = g.attributes.position, c = g.attributes.color; if (!p || !c) return false; const ix = new Set(g.index.array), bx = [[9, 9, -9, -9], [9, 9, -9, -9]], iris = i => { const r = c.getX(i), q = c.getY(i); return r > .025 && r < .07 && q < r * .7 && p.getZ(i) > .07; };
  for (const i of ix) if (iris(i)) { const b = bx[p.getX(i) > 0 ? 1 : 0], x = p.getX(i), y = p.getY(i); b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); } if (bx.some(b => !(b[2] - b[0] > .01 && b[2] - b[0] < .05 && b[3] - b[1] > .01 && b[3] - b[1] < .05))) { console.warn('touchup: eyes not found', JSON.stringify(bx)); return false; }
  const A = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const b = bx[p.getX(i) > 0 ? 1 : 0]; A[i * 3] = (p.getX(i) - (b[0] + b[2]) / 2) / ((b[2] - b[0]) / 2); A[i * 3 + 1] = (p.getY(i) - (b[1] + b[3]) / 2) / ((b[3] - b[1]) / 2); A[i * 3 + 2] = iris(i) || p.getZ(i) > .07 && c.getX(i) > .3 ? 1 : -1; } g.setAttribute('aTu', new T.BufferAttribute(A, 3)); return true; }

export async function make(API) {
  const { T, CFG, Q, B, root, renderer, bg, scene, cam } = API; if (Q.get('touchup') === '0') return {};
  const O = { amount: 1, low: [1, .40, .74], high: [.66, .62, 1], shadow: 1, room: 1, sharp: 1, ...CFG.touchup }, rio = !!window.RIOSTAR, stay = Q.get('touchup') === '1'; let weak = 0;
  const U = { uTu: { value: O.amount }, uTuA: { value: new T.Vector3(...O.low) }, uTuB: { value: new T.Vector3(...O.high) }, uTuU: { value: new T.Vector3(0, 1, 0) } }, undo = [], S = window.TOUCHUP = { U, state: 'on', undo: () => { undo.forEach(f => f()); undo.length = 0; S.state = 'off'; } };
  if (API.LITE) { S.state = 'lite: room picture only'; }
  const head = 'uniform float uTu;uniform vec3 uTuA,uTuB,uTuU;\n', OP = '#include <opaque_fragment>', CO = '#include <roughnessmap_fragment>', done = new Set();
  if (!API.LITE) root.traverse(o => { const m = o.isMesh && o.material; if (!m || done.has(m)) return; done.add(m); const n = m.name || '';
    const kind = rio ? n.slice(0, 3) === 'rs_' && RIO[n.slice(3)] && { e: RIO[n.slice(3)] } : n === 'p_skin' || n === 'p_head' ? NOVA.skin : n === 'p_hair' ? NOVA.hair : n === 'p_cloth' ? NOVA.cloth : n === 'p_eyes' ? NOVA.eyes : null; if (!kind) return;
    if (kind.v && !eyePlace(T, o.geometry)) return;
    const f0 = m.onBeforeCompile, k0 = m.customProgramCacheKey, r0 = m.roughness, e0 = m.envMapIntensity, key = k0 ? k0.call(m) : '';
    m.onBeforeCompile = (h, r) => { if (f0) f0.call(m, h, r); if (!h.fragmentShader.includes(OP)) return; Object.assign(h.uniforms, U); h.fragmentShader = head + h.fragmentShader.replace(OP, kind.e + '\n' + OP); if (kind.v) { h.vertexShader = h.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aTu;varying vec2 vTu;varying float vTu2;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTu=aTu.xy;vTu2=aTu.z;'); h.fragmentShader = 'varying vec2 vTu;varying float vTu2;\n' + h.fragmentShader; } if (kind.c) h.fragmentShader = '#define TULID ' + (n === 'p_head' ? '1.' : '0.') + '\n' + h.fragmentShader; if (kind.c) h.fragmentShader = h.fragmentShader.replace(CO, kind.c + '\n' + CO); };
    m.customProgramCacheKey = () => key + '|touchup|' + n; if (n === 'p_eyes') { m.roughness = .5; m.envMapIntensity = .5; } m.needsUpdate = true;
    undo.push(() => { m.onBeforeCompile = f0; m.customProgramCacheKey = k0; m.roughness = r0; m.envMapIntensity = e0; m.needsUpdate = true; }); });
  /* a phone that cannot build these materials keeps the look it had; nobody sees a message for a touch-up */
  const d0 = renderer.debug.onShaderError; renderer.debug.onShaderError = (...a) => { if (S.state.slice(0, 3) !== 'off') { console.warn('touchup: back to the look before'); S.undo(); } else if (d0) d0(...a); };
  /* the room: the same picture, finished. Another room ("room" in the page json) stays as it is */
  let pic = null, old = null; if (O.room && !CFG.room) new T.TextureLoader().load(new URL('../touchup/' + (rio ? 'room-rio' : 'room') + '.webp', import.meta.url).href, t => { t.colorSpace = T.NoColorSpace; t.minFilter = T.LinearFilter; t.generateMipmaps = false; renderer.initTexture(t); pic = t; }, undefined, () => { S.room = 'did not load, the old picture stays'; });
  if (!API.LITE) { const f = bg.fragmentShader, a = 'gl_FragColor=vec4(c,1.)'; if (f.includes(a)) { bg.fragmentShader = f.replace(a, 'c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)*.0065;' + a); bg.needsUpdate = true; } }
  /* her shadow: the engine's own three soft pictures, a little deeper and wider (Rio has his own from riofilm.js) */
  const BL = rio ? [] : scene.children.filter(o => o.isMesh && o.renderOrder === 1 && o.geometry.type === 'PlaneGeometry' && o.material.isMeshBasicMaterial && o.material.map).slice(0, 3);
  /* the two friends in a CLOSE picture were cut by its edge. "pals": { rabbit: [x, y, height], monster: [...] } = where they stand when the camera is near (parts of her picture; outside 0..1 = they step out of it). In the wide picture they stand on the floor as always; between the two they slide with the camera */
  const near = []; if (O.pals && window.PALS) for (const p of window.PALS.pals) { const c = O.pals[p.kind]; if (c && p.conf.at && !p.conf.px) near.push({ p, c, at: p.conf.at, h: p.conf.size || ((CFG.pals || {}).size || .56) * (p.kind === 'monster' ? .72 : 1) }); } const A = new T.Vector3(), A2 = new T.Vector3();
  const friends = () => { const k = 1 - T.MathUtils.smoothstep(API.view.h, 500, 640); for (const n of near) { const f = n.p.conf; if (k < .002) { f.px = null; continue; } A.set(n.at[0], 0, n.at[1]).project(cam); A2.set(n.at[0], n.h, n.at[1]).project(cam); const q = [(A.x + 1) / 2, (1 - A.y) / 2, (A2.y - A.y) / 2], m = (a, b) => a + (b - a) * k; f.px = [m(q[0], n.c[0]), m(q[1], n.c[1]), m(q[2], n.c[2])]; f.z = m(n.at[1], 1.1); } };
  /* edges: 1.5 pixels a point on a phone shows steps. Only when the card has time to spare: 2. At the first sign of work it goes back, before the engine's own rule has to act */
  const dpr = Math.min(window.devicePixelRatio || 1, 2), sharp = O.sharp && !CFG.sharp && API.phone && !API.FILM && dpr > 1.55; let t = 0, good = 0, up = 0, base = 0, tries = 0; const HQ = new T.Quaternion(), AX = new T.Vector3(0, 1, 0);
  const dots = v => requestAnimationFrame(() => { if (API.level !== 0) return; renderer.setPixelRatio(v); window.step(1e-4); });   /* a canvas of a new size is empty: it is drawn in the same picture */
  return { before() { if (near.length && S.state.slice(0, 3) !== 'off') friends(); const u = bg.uniforms.t; if (pic && u.value !== pic) { old = u.value; u.value = pic; if (old && old.dispose) old.dispose(); } },
    after(dt) { t += dt;
      if (S.state === 'on') { if (weak || API.level >= 4 && !stay) { weak += dt; U.uTu.value = O.amount * Math.max(0, 1 - weak / .6); if (weak > .6) { S.undo(); S.state = 'off: weak phone'; } } B.Head.getWorldQuaternion(HQ); U.uTuU.value.copy(AX).applyQuaternion(HQ).transformDirection(cam.matrixWorldInverse); }
      for (let i = 0; i < BL.length; i++) { const m = BL[i]; if (i < 2) { m.scale.x *= 1.12; m.scale.y *= 1.10; m.material.opacity = Math.min(.9, m.material.opacity * 1.32 * O.shadow); } else { m.scale.x *= 1.12; m.scale.y *= 1.18; m.material.opacity *= 1.75 * O.shadow; } }
      if (sharp && t > 1) { const sl = window.__n ? window.__n.slow : .02, g = API.perf.gpu || 0; t = .5; if (!up && API.level === 0 && tries < 2) { good = API.started && sl < .0185 && g < 7 ? good + 1 : 0; if (good > 8) { base = renderer.getPixelRatio(); dots(dpr); up = 1; good = 0; tries++; } } else if (up && (sl > .0205 || g > 13) && API.level === 0) { dots(base); up = 0; good = -20; } else if (up && API.level > 0) up = 0; S.px = renderer.getPixelRatio(); } } };
}
