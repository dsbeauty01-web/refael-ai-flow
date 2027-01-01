/* The key "wrap" (1 Jan 2027, lane n56): the paint of New Nova's wrapped hair (model nova-wrap.glb, made by tools/n3d/novawrap/hair/apply.py). In the list of mods after "star" and "film", before "life".
   The hair is three whole levels (meshes Tail, TailMid, TailFar; materials "nova_wrapmane" and "nova_wrapmane_far") with a painted colour picture and a normal picture each. The old hair paint of live/novastar.js has no picture, so this add-on gives these meshes a small program of their own:
   picture colour, the normal picture (lock grooves and braid plaits, also on the reduced levels), her lamps (the numbers of window.STAR.U, so the film light of mods/film.js and the ice of a freeze reach the hair too), a soft shine along the strand that breaks up in the painted strands, a pink edge from behind,
   and the late swing: tail tips follow STAR's uSw, loose strands at the face follow a small spring of their own behind the head. No scene lights, not tone mapped, one pass.
   Point colours (apply.py): r shade, g how late (0 fixed .. 1 tip), b 1 tail / .5 loose strand / .25 band / 0 cap and braid, a a number per lock.
   Levels: mods/film.js switches Tail / TailMid / TailFar by their names; when it does not run (?film0=1, a page without "film") the same rule runs here. Force a level: ?hair=0|1|2.
   Page json, optional: "wrap": { "shine": 1.1, "swing": 1, "rim": 1.2, "gain": 1, "bump": 0.65, "back": 1.3, "strands": 1 } (these are the defaults; bump = strength of the normal picture, back = the soft lamp from behind). Off (her hair then shows with the plain cloth paint): ?wrap0=1. Debug: window.WRAP (WRAP.mat, WRAP.level, WRAP.meshes). */
const VS = `
#include <common>
#include <skinning_pars_vertex>
attribute vec3 _tan;attribute vec4 color;uniform vec3 uSw,uSwH;uniform float uTm,uAir,uSwing;varying vec2 vUv;varying vec3 vN,vT,vV,vP,vNr,vTr;varying vec4 vC;
void main(){vUv=uv;vC=color;vP=position;vNr=normal;vTr=_tan;vec3 objectNormal=normal,transformed=position,tn=_tan;
#include <skinbase_vertex>
#include <skinnormal_vertex>
#ifdef USE_SKINNING
tn=(skinMatrix*vec4(tn,0.)).xyz;
#endif
#include <skinning_vertex>
vN=normalize(normalMatrix*objectNormal);vT=normalMatrix*tn;vec4 mv=modelViewMatrix*vec4(transformed,1.);
float g=color.g,tl=step(.75,color.b),st=step(.4,color.b)*(1.-tl),ph=color.a;                                /* the ends come later than the rest: every lock a little differently */
vec3 s=uSw*tl*g*g*(.75+.5*ph)+uSwH*st*g*g*(.7+.6*ph);                                                 /* ph changes softly over the hair (the hair is one skin, not single locks): no fract() here, it would tear the surface */
s+=uAir*g*(.35*st+tl)*vec3(sin(uTm*1.9+ph*5.),.5*sin(uTm*1.3+ph*4.),cos(uTm*1.6+ph*4.5));
mv.xyz+=(viewMatrix*vec4(s*uSwing,0.)).xyz;vV=-mv.xyz;gl_Position=projectionMatrix*mv;}`;
const FS = `
uniform sampler2D map,nmap;uniform vec3 uKey,uKeyC,uFill,uFillC,uSky,uRimC;uniform float uIce,uBeat,uShine,uRim,uGain,uBump,uBack,uStr,uAA;varying vec2 vUv;varying vec3 vN,vT,vV,vP,vNr,vTr;varying vec4 vC;
float hs1(float n){return fract(sin(n*91.17)*43758.5453);}float ln1(float x,float y){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);float a=hs1(i),b=hs1(i+1.);return mix(a+.18*sin(y*3.+a*40.),b+.18*sin(y*3.+b*40.),f);}
vec3 vdir(vec3 w){return normalize((viewMatrix*vec4(w,0.)).xyz);}
vec3 shoulder(vec3 c){return mix(c,1.-exp(-(c-.62)/.38)*.38,step(.62,c));}
vec3 icy(vec3 c){float l=dot(c,vec3(.3,.59,.11));return mix(c,mix(c,l*vec3(.78,.95,1.22),.42),uIce);}
void main(){vec3 G=normalize(vN);bool ft=gl_FrontFacing;if(!ft)G=-G;vec3 V=normalize(vV),L=vdir(uKey),A=texture2D(map,vUv).rgb*uGain;
 /* the normal picture (lock grooves, braid plaits, baked from the full surface): its frame comes from the screen, so no tangents ride in the model and it follows every bend of the tail */
 vec3 P=-vV,p1=dFdx(P),p2=dFdy(P);vec2 u1=dFdx(vUv),u2=dFdy(vUv);vec3 a2=cross(p2,G),a1=cross(G,p1),Tt=a2*u1.x+a1*u2.x,Bt=a2*u1.y+a1*u2.y;float iv=inversesqrt(max(dot(Tt,Tt),dot(Bt,Bt))+1e-20);
 vec3 m=texture2D(nmap,vUv).xyz*2.-1.;m.xy*=uBump;vec3 N=normalize(Tt*iv*m.x+Bt*iv*m.y+G*max(m.z,.05));
 float hairK=vC.b>.2&&vC.b<.3?0.:1.;
 /* fine strands, made here like in today's hair paint: a coordinate ACROSS the flow (rest place of the point on the direction across the baked strand direction), three sizes of soft lines, each fading before it could flicker. They colour the hair, tilt the normal and so break up the shine: combed hair, not clay */
 vec3 Tr=normalize(vTr),Br=normalize(cross(normalize(vNr),Tr)+1e-5);float sy=dot(vP,Tr),sx=dot(vP,Br)+.012*sin(sy*11.+dot(vP,Br)*6.),fw=fwidth(sx)+1e-5,F0=15.;
 float n1=ln1(sx*F0,sy*2.),n2=ln1(sx*F0*3.1+7.,sy*3.),n3=ln1(sx*F0*8.3+3.,sy*5.),k1=clamp(1.5-fw*F0*1.3,0.,1.),k2=clamp(1.5-fw*F0*3.1*1.3,0.,1.),k3=clamp(1.5-fw*F0*8.3*1.3,0.,1.),sd=((n1-.5)*.46*k1+(n2-.5)*.55*k2+(n3-.5)*.50*k3)*uStr*hairK;
 A*=1.+sd*.95;{vec3 Bv=normalize(cross(N,normalize(vT)+N*1e-4));N=normalize(N+Bv*sd*1.5);}
 float lum=dot(A,vec3(.45,.35,.2)),nl=dot(N,L),w=smoothstep(0.,1.,clamp((nl+.42)/1.42,0.,1.));
 vec3 c=A*(uSky*vec3(.92,.70,.92)*(.50+.34*N.y)+uKeyC*1.22*w+uFillC*.8*clamp(dot(N,vdir(uFill)),0.,1.));
 vec3 Lb=vdir(vec3(-uKey.x*.5,.50,-abs(uKey.z)-.25));c+=A*uRimC*uBack*(.15+.85*clamp(dot(N,Lb),0.,1.))*(1.-w)*.95;                                   /* a soft lamp from behind and above: the back of her head is a shape, not a dark patch */
 vec3 T=normalize(vT-N*dot(vT,N)+N*1e-4),H=normalize(L+vec3(0.,.25,0.)+V);float st=clamp(lum*5.2,0.,1.),a=dot(normalize(T+N*(st*.40-.26)),H),b=dot(normalize(T+N*(st*.46-.04)),H),vis=smoothstep(-.2,.6,nl)*vC.r*vC.r*hairK*uShine;
 c+=vec3(1.,.44,.60)*pow(max(0.,1.-a*a),44.)*vis*(.03+.40*st*st);c+=vec3(.86,.13,.30)*pow(max(0.,1.-b*b),7.)*vis*.06*(.4+.6*st);       /* two bands along the strand; the painted strands and the grooves break them up */
 float f=1.-clamp(dot(G,V),0.,1.),r=ft?pow(f,2.4)*(.30+.70*smoothstep(-.2,.75,G.y+.45*abs(G.x))):0.;c*=ft?1.:.45;c*=.62+.38*vC.r;
 c+=mix(uRimC,mix(vec3(1.,.26,.52),A*6.,1.-hairK),.72)*r*(.24+.22*uBeat)*uRim*smoothstep(.45,1.,vC.r);
 /* soft ends: the tail's tip, the strand tips and the cut edge of the cap break up into strands (coverage when the page has smoothing, a ragged cut when not); the skirt under the edge is not drawn where the edge is soft */
 float al=1.-smoothstep(.86,1.,vC.g+(n2-.5)*.22*k2+(n1-.5)*.10);al*=smoothstep(.52,.80,vC.r+(n2-.5)*.26*k2+(n3-.5)*.22*k3);if(al<(uAA>.5?.04:.5))discard;
 gl_FragColor=vec4(shoulder(icy(c)),al);
 #include <colorspace_fragment>
}`;
export async function make(API) {
  const { T, Q, CFG, root } = API, O = Object.assign({ shine: 1.1, swing: 1, rim: 1.2, gain: 1, bump: .65, back: 1.3, strands: 1 }, CFG.wrap), W = window.WRAP = { meshes: {}, level: -1 }, V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const LV = []; root.traverse(o => { if (o.isMesh && /wrapmane/.test(o.material && o.material.name || '')) { W.meshes[o.name] = o; LV[/Far$/.test(o.name) ? 2 : /Mid$/.test(o.name) ? 1 : 0] = o; } });   /* full: Tail / TailMid / TailFar (film.js switches them too); hybrid: Crown / CrownMid / CrownFar beside her own tail, switched here after FILM.hairLevel */
  const list = Object.values(W.meshes); if (!list.length) { console.warn('wrap: this model has no wrapped hair (material nova_wrapmane), nothing to paint'); return {}; }
  /* levels: the same rule as mods/film.js, used only when film does not do it */
  const hv = V3(), ownLevel = () => { const f = +Q.get('hair'); if (Q.get('hair') !== null && f >= 0) return Math.min(2, f); const px = API.renderer.domElement.height * 1.3 / (2 * Math.tan(API.cam.fov * Math.PI / 360) * Math.max(.5, API.cam.position.distanceTo(API.B.Head.getWorldPosition(hv)))), lv = API.level || 0; return lv >= 3 || px < 520 ? 2 : lv >= 2 || px < 1150 ? 1 : 0; };
  const level = () => { const F = window.FILM, lv = F && F.hairLevel !== undefined ? F.hairLevel : ownLevel(); if (lv === W.level) return; W.level = lv; let any = false; LV.forEach((m, i) => { if (m) { m.visible = i === lv; any = any || m.visible; } }); if (!any) { const m = LV.find(Boolean); if (m) m.visible = true; } };
  if (LV.some(Boolean)) { W.level = -1; LV.forEach((m, i) => { if (m) m.visible = i === 1; }); if (!LV[1]) level(); }
  if (Q.get('wrap0')) { console.warn('wrap: paint switched off by ?wrap0=1'); return { after() { level(); } }; }
  const red = t => { const d = document.createElement('div'); d.textContent = t; d.setAttribute('role', 'alert'); d.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:99;background:#c81e1e;color:#fff;font:700 15px/1.3 system-ui,sans-serif;padding:10px 14px;text-align:center'; document.body.append(d); console.error(t); };
  if (!list.some(o => o.material.map)) { red('Her hair picture is missing in the model (nova_wrapmane has no picture).'); return { after() { level(); } }; }
  const flat = new T.DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1); flat.needsUpdate = true;   /* a model without the normal picture is drawn smooth, with a warning */
  /* her lamps: the very uniform objects of STAR, so every later change (film light, ice, beat, tail swing) arrives by itself. Without STAR: the same start numbers, a console warning, hair still drawn */
  const S = window.STAR && window.STAR.U, v = a => ({ value: V3(...a).normalize() }), c = a => ({ value: V3(...a) }); if (!S) console.warn('wrap: STAR is missing (mods/star.js must come before "wrap"): the hair is drawn with fixed lamps and without the swing of the tail tips');
  const U = W.U = { uKey: S ? S.uKey : v([-.36, .62, .66]), uKeyC: S ? S.uKeyC : c([1.17, 1.01, .86]), uFill: S ? S.uFill : v([.78, .10, .62]), uFillC: S ? S.uFillC : c([.29, .25, .36]), uSky: S ? S.uSky : c([.49, .45, .57]), uRimC: S ? S.uRimC : c([1, .8, .9]),
    uIce: S ? S.uIce : { value: 0 }, uBeat: S ? S.uBeat : { value: 0 }, uSw: S ? S.uSw : c([0, 0, 0]), uTm: S ? S.uTm : { value: 0 }, uAir: S && S.uAir ? S.uAir : { value: .0019 }, uSwH: c([0, 0, 0]), uShine: { value: O.shine }, uRim: { value: O.rim }, uGain: { value: O.gain }, uSwing: { value: O.swing }, uBump: { value: O.bump }, uBack: { value: O.back }, uStr: { value: O.strands }, uAA: S && S.uAA ? S.uAA : { value: 1 } };
  /* one program, one material for every picture pair (fine + middle level share theirs, the far level has two small ones) */
  const MATS = W.mats = new Map(); let warned = false;
  for (const o of list) { const m0 = o.material; if (!o.geometry.attributes._tan || !o.geometry.attributes.color || !m0.map) { console.warn('wrap: mesh ' + o.name + ' has no strand direction, point colours or picture: it keeps the plain paint'); continue; }
    let mat = MATS.get(m0); if (!mat) { try { m0.map.colorSpace = T.SRGBColorSpace; m0.map.anisotropy = 8; m0.map.needsUpdate = true; if (m0.normalMap) { m0.normalMap.anisotropy = 4; m0.normalMap.needsUpdate = true; } else if (!warned) { warned = true; console.warn('wrap: no normal picture in the model, the hair is drawn smooth'); }
        mat = new T.ShaderMaterial({ name: m0.name, uniforms: { ...U, map: { value: m0.map }, nmap: { value: m0.normalMap || flat } }, vertexShader: VS, fragmentShader: FS, side: T.DoubleSide, toneMapped: false }); mat.forceSinglePass = true; mat.alphaToCoverage = true; MATS.set(m0, mat); } catch (e) { console.warn('wrap: own hair paint failed, the plain paint stays', e); continue; } }
    o.userData.wrapOld = m0; o.material = mat; o.castShadow = false; o.receiveShadow = false; }
  W.mat = [...MATS.values()][0];
  /* loose strands at the face: a small weight on a spring behind the head (2.2 Hz, well damped): the strands arrive a little after the head, never more than 9 mm */
  const hp = V3(), g = V3(), vel = V3(), d = V3(), K = (2 * Math.PI * 2.2) ** 2, C = 2 * .45 * 2 * Math.PI * 2.2; let on = false;
  const strands = dt => { const H = API.B.Head; if (!H) return; hp.setFromMatrixPosition(H.matrixWorld); if (!on || g.distanceTo(hp) > .4) { g.copy(hp); vel.set(0, 0, 0); on = true; } const n = Math.max(1, Math.min(6, Math.round(dt / .008))), h = dt / n; for (let i = 0; i < n; i++) { vel.addScaledVector(d.copy(hp).sub(g), K * h).multiplyScalar(Math.exp(-C * h)); g.addScaledVector(vel, h); } const o = U.uSwH.value.copy(g).sub(hp).multiplyScalar(.6), l = o.length(); if (l > .009) o.multiplyScalar(.009 / l); };
  const still = () => API.frozen || !!(window.FZ && window.FZ.phase === 'hold');
  return { after(dt) { dt = Math.min(dt || 0, .1); level(); if (!still()) { strands(dt); if (!S) U.uTm.value += dt; } } };
}
