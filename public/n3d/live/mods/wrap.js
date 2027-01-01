/* The key "wrap" (1 Jan 2027, lane n56): the paint of New Nova's wrapped hair (model nova-wrap.glb, made by tools/n3d/novawrap/hair/apply.py). In the list of mods after "star" and "film", before "life".
   The hair is three whole levels (meshes Tail, TailMid, TailFar; material "nova_wrapmane") with ONE painted picture. The old hair paint of live/novastar.js has no picture, so this add-on gives these meshes a small program of their own:
   picture colour, her lamps (the numbers of window.STAR.U, so the film light of mods/film.js and the ice of a freeze reach the hair too), a soft shine along the strand that breaks up in the painted strands, a pink edge from behind,
   and the late swing: tail tips follow STAR's uSw, loose strands at the face follow a small spring of their own behind the head. No scene lights, not tone mapped, one pass.
   Point colours (apply.py): r shade, g how late (0 fixed .. 1 tip), b 1 tail / .5 loose strand / .25 band / 0 cap and braid, a a number per lock.
   Levels: mods/film.js switches Tail / TailMid / TailFar by their names; when it does not run (?film0=1, a page without "film") the same rule runs here. Force a level: ?hair=0|1|2.
   Page json, optional: "wrap": { "shine": 1.6, "swing": 1, "rim": 1.2, "gain": 0.86 } (these are the defaults). Off (her hair then shows with the plain cloth paint): ?wrap0=1. Debug: window.WRAP (WRAP.mat, WRAP.level, WRAP.meshes). */
const VS = `
#include <common>
#include <skinning_pars_vertex>
attribute vec3 _tan;attribute vec4 color;uniform vec3 uSw,uSwH;uniform float uTm,uAir,uSwing;varying vec2 vUv;varying vec3 vN,vT,vV;varying vec4 vC;
void main(){vUv=uv;vC=color;vec3 objectNormal=normal,transformed=position,tn=_tan;
#include <skinbase_vertex>
#include <skinnormal_vertex>
#ifdef USE_SKINNING
tn=(skinMatrix*vec4(tn,0.)).xyz;
#endif
#include <skinning_vertex>
vN=normalize(normalMatrix*objectNormal);vT=normalMatrix*tn;vec4 mv=modelViewMatrix*vec4(transformed,1.);
float g=color.g,tl=step(.75,color.b),st=step(.4,color.b)*(1.-tl),ph=color.a;                                /* the ends come later than the rest: every lock a little differently */
vec3 s=uSw*tl*g*g*(.65+.7*ph)+uSwH*st*g*g*(.7+.6*ph);                                                 /* ph changes softly over the hair (the hair is one skin, not single locks): no fract() here, it would tear the surface */
s+=uAir*g*(.35*st+tl)*vec3(sin(uTm*1.9+ph*5.),.5*sin(uTm*1.3+ph*4.),cos(uTm*1.6+ph*4.5));
mv.xyz+=(viewMatrix*vec4(s*uSwing,0.)).xyz;vV=-mv.xyz;gl_Position=projectionMatrix*mv;}`;
const FS = `
uniform sampler2D map;uniform vec3 uKey,uKeyC,uFill,uFillC,uSky,uRimC;uniform float uIce,uBeat,uShine,uRim,uGain;varying vec2 vUv;varying vec3 vN,vT,vV;varying vec4 vC;
vec3 vdir(vec3 w){return normalize((viewMatrix*vec4(w,0.)).xyz);}
vec3 shoulder(vec3 c){return mix(c,1.-exp(-(c-.62)/.38)*.38,step(.62,c));}
vec3 icy(vec3 c){float l=dot(c,vec3(.3,.59,.11));return mix(c,mix(c,l*vec3(.78,.95,1.22),.42),uIce);}
void main(){vec3 N=normalize(vN);bool ft=gl_FrontFacing;if(!ft)N=-N;vec3 V=normalize(vV),L=vdir(uKey),A=texture2D(map,vUv).rgb*uGain;
 float hairK=vC.b>.2&&vC.b<.3?0.:1.,lum=dot(A,vec3(.45,.35,.2)),nl=dot(N,L),w=smoothstep(0.,1.,clamp((nl+.55)/1.55,0.,1.));
 vec3 c=A*(uSky*vec3(.92,.70,.92)*.80+uKeyC*1.10*w+uFillC*.8*clamp(dot(N,vdir(uFill)),0.,1.));
 vec3 T=normalize(vT-N*dot(vT,N)+N*1e-4),H=normalize(L+vec3(0.,.25,0.)+V);float st=clamp(lum*5.2,0.,1.),a=dot(normalize(T+N*(st*.40-.26)),H),b=dot(normalize(T+N*(st*.46-.04)),H),vis=smoothstep(-.2,.6,nl)*vC.r*vC.r*hairK*uShine;
 c+=vec3(1.,.44,.60)*pow(max(0.,1.-a*a),44.)*vis*(.03+.40*st*st);c+=vec3(.86,.13,.30)*pow(max(0.,1.-b*b),7.)*vis*.16*(.4+.6*st);       /* two bands along the strand; the painted strands break them up */
 float f=1.-clamp(dot(N,V),0.,1.),r=ft?pow(f,2.4)*(.30+.70*smoothstep(-.2,.75,N.y+.45*abs(N.x))):0.;c*=ft?1.:.45;c*=.35+.65*vC.r;
 c+=mix(uRimC,mix(vec3(1.,.26,.52),A*6.,1.-hairK),.72)*r*(.24+.22*uBeat)*uRim*smoothstep(.45,1.,vC.r);
 gl_FragColor=vec4(shoulder(icy(c)),1.);
 #include <colorspace_fragment>
}`;
export async function make(API) {
  const { T, Q, CFG, root } = API, O = Object.assign({ shine: 1.6, swing: 1, rim: 1.2, gain: .86 }, CFG.wrap), W = window.WRAP = { meshes: {}, level: -1 }, V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const NAMES = ['Tail', 'TailMid', 'TailFar'], LV = []; root.traverse(o => { if (o.isMesh && /wrapmane/.test(o.material && o.material.name || '')) { W.meshes[o.name] = o; const i = NAMES.indexOf(o.name); if (i >= 0) LV[i] = o; } });
  const list = Object.values(W.meshes); if (!list.length) { console.warn('wrap: this model has no wrapped hair (material nova_wrapmane), nothing to paint'); return {}; }
  /* levels: the same rule as mods/film.js, used only when film does not do it */
  const hv = V3(), ownLevel = () => { const f = +Q.get('hair'); if (Q.get('hair') !== null && f >= 0) return Math.min(2, f); const px = API.renderer.domElement.height * 1.3 / (2 * Math.tan(API.cam.fov * Math.PI / 360) * Math.max(.5, API.cam.position.distanceTo(API.B.Head.getWorldPosition(hv)))), lv = API.level || 0; return lv >= 3 || px < 520 ? 2 : lv >= 2 || px < 1150 ? 1 : 0; };
  const level = () => { const F = window.FILM, lv = F && F.hairLevel !== undefined ? F.hairLevel : ownLevel(); if (lv === W.level) return; W.level = lv; let any = false; LV.forEach((m, i) => { if (m) { m.visible = i === lv; any = any || m.visible; } }); if (!any) { const m = LV.find(Boolean); if (m) m.visible = true; } };
  if (LV.some(Boolean)) { W.level = -1; LV.forEach((m, i) => { if (m) m.visible = i === 1; }); if (!LV[1]) level(); }
  if (Q.get('wrap0')) { console.warn('wrap: paint switched off by ?wrap0=1'); return { after() { level(); } }; }
  const map = list.map(o => o.material.map).find(Boolean); if (!map) { const d = document.createElement('div'); d.textContent = 'Her hair picture is missing in the model (nova_wrapmane has no picture).'; d.setAttribute('role', 'alert'); d.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:99;background:#c81e1e;color:#fff;font:700 15px/1.3 system-ui,sans-serif;padding:10px 14px;text-align:center'; document.body.append(d); console.error(d.textContent); return { after() { level(); } }; }
  map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8; map.needsUpdate = true;
  /* her lamps: the very uniform objects of STAR, so every later change (film light, ice, beat, tail swing) arrives by itself. Without STAR: the same start numbers, a console warning, hair still drawn */
  const S = window.STAR && window.STAR.U, v = a => ({ value: V3(...a).normalize() }), c = a => ({ value: V3(...a) }); if (!S) console.warn('wrap: STAR is missing (mods/star.js must come before "wrap"): the hair is drawn with fixed lamps and without the swing of the tail tips');
  const U = W.U = { map: { value: map }, uKey: S ? S.uKey : v([-.36, .62, .66]), uKeyC: S ? S.uKeyC : c([1.17, 1.01, .86]), uFill: S ? S.uFill : v([.78, .10, .62]), uFillC: S ? S.uFillC : c([.29, .25, .36]), uSky: S ? S.uSky : c([.49, .45, .57]), uRimC: S ? S.uRimC : c([1, .8, .9]),
    uIce: S ? S.uIce : { value: 0 }, uBeat: S ? S.uBeat : { value: 0 }, uSw: S ? S.uSw : c([0, 0, 0]), uTm: S ? S.uTm : { value: 0 }, uAir: S && S.uAir ? S.uAir : { value: .0019 }, uSwH: c([0, 0, 0]), uShine: { value: O.shine }, uRim: { value: O.rim }, uGain: { value: O.gain }, uSwing: { value: O.swing } };
  let mat; try { mat = W.mat = new T.ShaderMaterial({ name: 'nova_wrapmane', uniforms: U, vertexShader: VS, fragmentShader: FS, side: T.DoubleSide, toneMapped: false }); mat.forceSinglePass = true; } catch (e) { console.warn('wrap: own hair paint failed, the plain paint stays', e); return { after() { level(); } }; }
  for (const o of list) { if (!o.geometry.attributes._tan || !o.geometry.attributes.color) { console.warn('wrap: mesh ' + o.name + ' has no strand direction or point colours, it keeps the plain paint'); continue; } o.userData.wrapOld = o.material; o.material = mat; o.castShadow = false; o.receiveShadow = false; }
  /* loose strands at the face: a small weight on a spring behind the head (2.2 Hz, well damped): the strands arrive a little after the head, never more than 9 mm */
  const hp = V3(), g = V3(), vel = V3(), d = V3(), K = (2 * Math.PI * 2.2) ** 2, C = 2 * .45 * 2 * Math.PI * 2.2; let on = false;
  const strands = dt => { const H = API.B.Head; if (!H) return; hp.setFromMatrixPosition(H.matrixWorld); if (!on || g.distanceTo(hp) > .4) { g.copy(hp); vel.set(0, 0, 0); on = true; } const n = Math.max(1, Math.min(6, Math.round(dt / .008))), h = dt / n; for (let i = 0; i < n; i++) { vel.addScaledVector(d.copy(hp).sub(g), K * h).multiplyScalar(Math.exp(-C * h)); g.addScaledVector(vel, h); } const o = U.uSwH.value.copy(g).sub(hp).multiplyScalar(.6), l = o.length(); if (l > .009) o.multiplyScalar(.009 / l); };
  const still = () => API.frozen || !!(window.FZ && window.FZ.phase === 'hold');
  return { after(dt) { dt = Math.min(dt || 0, .1); level(); if (!still()) { strands(dt); if (!S) U.uTm.value += dt; } } };
}
