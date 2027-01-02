/* The key "newroom" (2 Jan 2027, lane n84, job NEWNOVA): New Nova with the approved head, whole body, in the evening light of the treehouse. Only for c=new-nova-room. In the list of mods after "realhead", before "life".
   1. LIGHT: one clear sun side (right, from behind), a soft warm front, a violet darker side on the left, a strong edge on hair, shoulders, arms and legs. Laid over the paint of live/novastar.js and mods/realhead.js, which stay as they are.
   Page json: "newroom": { numbers below }. Address &newroom=0 = without it. Debug: window.NEWROOM. Notes: tools/n3d/newnova/README.md */
const LIT = `
vec3 nrV(vec3 w){return normalize((viewMatrix*vec4(w,0.)).xyz);}
vec3 nrLit(vec3 c,vec3 A,vec3 N,vec3 V,vec4 k){                       /* k: how strong the two sides, the sun, the edge, the violet */
 vec3 S=nrV(uSunD),F=nrV(uSideD),W=nrV(uVioD);float nv=clamp(dot(N,V),0.,1.),f=1.-nv,sd=dot(N,S),s=smoothstep(-.62,.70,dot(N,F));
 c*=mix(vec3(1.),mix(uDark,uWarm,s),k.x);
 c+=A*uSunC*smoothstep(-.05,.85,sd)*k.y;
 float e=pow(f,2.1)*smoothstep(-.10,.45,sd);c+=mix(uSunC*.34,A*uSunC*1.5,.62)*e*k.z;
 float v=pow(f,2.6)*smoothstep(-.05,.6,dot(N,W));c+=mix(uVioC*.20,A*uVioC*2.,.6)*v*k.w;return c;}
vec3 nrHair(vec3 c,vec3 A,vec3 N,vec3 V,vec4 k){                      /* hair: the sun turns it to warm rose, never to brown */
 vec3 S=nrV(uSunD),F=nrV(uSideD),W=nrV(uVioD);float f=1.-clamp(dot(N,V),0.,1.),sd=dot(N,S),s=smoothstep(-.62,.70,dot(N,F));c*=mix(vec3(1.),mix(uDark*vec3(1.0,.95,.95),uWarm,s),k.x);
 c+=A*uSunC*vec3(1.,.95,.90)*smoothstep(-.05,.85,sd)*k.y;float e=pow(f,2.1)*smoothstep(-.10,.45,sd);c+=(A*uSunC*2.4+vec3(.50,.13,.10)*smoothstep(.0,.12,A.r))*e*k.z*.62;
 float v=pow(f,2.6)*smoothstep(-.05,.6,dot(N,W));c+=(A*uVioC*2.2+vec3(.03,.012,.05))*v*k.w;return c;}
`, UN = 'uniform vec3 uSunD,uSideD,uVioD,uSunC,uVioC,uDark,uWarm;';
/* the strand cards (mesh "Strands", tools/n3d/newnova/hair.py): same swing as her own hair, colour from root to tip, shine along the strand, the sun shines through the thin ends */
const SV = `
#include <common>
#include <skinning_pars_vertex>
attribute vec3 _tan;attribute vec4 color;uniform vec3 uSw,uSwH;uniform float uTm,uAir;varying vec2 vUv;varying vec3 vN,vT,vV;varying vec4 vC;
void main(){vUv=uv;vC=color;vec3 objectNormal=normal,transformed=position,tn=_tan;
#include <skinbase_vertex>
#include <skinnormal_vertex>
#ifdef USE_SKINNING
tn=(skinMatrix*vec4(tn,0.)).xyz;
#endif
#include <skinning_vertex>
vN=normalize(normalMatrix*objectNormal);vT=normalMatrix*tn;vec4 mv=modelViewMatrix*vec4(transformed,1.);float g=color.g,tl=step(.75,color.b),st=step(.4,color.b)*(1.-tl),ph=color.a;
vec3 s=uSw*tl*g*g*(.65+.9*ph)+uSwH*st*g*g*(.8+.9*ph);s+=uAir*g*(.9*st+1.3*tl)*vec3(sin(uTm*1.9+ph*9.),.5*sin(uTm*1.3+ph*7.),cos(uTm*1.6+ph*8.));
mv.xyz+=(viewMatrix*vec4(s,0.)).xyz;vV=-mv.xyz;gl_Position=projectionMatrix*mv;}`;
const SF = `
uniform sampler2D map;uniform vec3 uKey,uKeyC,uFill,uFillC,uSky;uniform float uIce;varying vec2 vUv;varying vec3 vN,vT,vV;varying vec4 vC;
vec3 shoulder(vec3 c){return mix(c,1.-exp(-(c-.62)/.38)*.38,step(.62,c));}
vec3 icy(vec3 c){float l=dot(c,vec3(.3,.59,.11));return mix(c,mix(c,l*vec3(.78,.95,1.22),.42),uIce);}
${UN}${LIT}
void main(){vec4 t=texture2D(map,vUv);float a=smoothstep(.04,.62,t.g)*smoothstep(0.,.10,t.b);if(a<.02)discard;vec3 N=normalize(vN),V=normalize(vV);if(dot(N,V)<0.)N=-N;vec3 L=nrV(uKey),T=normalize(vT-N*dot(vT,N)+N*1e-4);float h=clamp(t.r,0.,1.),tip=vC.g;
 h=smoothstep(.12,.88,h);vec3 A=mix(vec3(.050,.0035,.016),vec3(.330,.024,.090),h);A=mix(A,mix(vec3(.11,.008,.032),vec3(.50,.055,.155),h),tip*tip*.6+.15*vC.a);A*=.35+.65*vC.r;A*=mix(.62,1.,smoothstep(0.,.16,t.b));
 float w=smoothstep(0.,1.,clamp((dot(N,L)+.55)/1.55,0.,1.));vec3 c=A*(mix(vec3(.60,.50,.60)*uSky/vec3(.49,.45,.57),vec3(1.10)*uKeyC/vec3(1.17,1.01,.86),w)+uFillC*.25*clamp(dot(N,nrV(uFill)),0.,1.));
 vec3 H=normalize(L+vec3(0.,.25,0.)+V);float q=dot(normalize(T+N*(h*.36-.22)),H),p=dot(normalize(T+N*(h*.40-.02)),H);c+=vec3(1.,.46,.60)*pow(max(0.,1.-q*q),40.)*(.03+.46*h*h)*vC.r;c+=vec3(.86,.14,.30)*pow(max(0.,1.-p*p),7.)*.13*(.3+.7*h);
 c=nrHair(c,A*1.25,N,V,vec4(1.,.30,1.5*vC.r,1.));float back=pow(clamp(dot(-V,nrV(uSunD))*.6+.5,0.,1.),2.);c+=A*uSunC*back*(1.-a*.7)*(.15+.85*tip)*.55*vC.r;      /* the low sun behind her comes through the thin hair */
 gl_FragColor=vec4(shoulder(icy(c)),a*(1.-smoothstep(.985,1.,t.b)));
 #include <colorspace_fragment>
}`;
/* lashes: one soft dark sweep that grows to the outer corner, its upper edge frays into fine hairs; below only a breath of it */
const LASHES = `{float u=vUv.x,v=vUv.y,lo=step(1.5,v);v-=2.*lo;float g=smoothstep(.02,.95,u),hp=mix(.30+.62*g*g,.20+.16*g,lo);
  float x=u*46.+v*v*(1.2+1.6*u),i=floor(x),r1=fract(sin(i*12.99)*4375.5),r2=fract(sin(i*78.2+3.)*9631.7),x2=u*83.+v*v*(2.+2.*u),j=floor(x2),r3=fract(sin(j*33.1)*7431.3);
  float fw=clamp(1.5-fwidth(x)*1.6,0.,1.),c1=abs(fract(x)-.5)*2.,c2=abs(fract(x2)-.5)*2.,fr=mix(.5,(c1*(.75+.5*r1)*.62+c2*(.7+.6*r3)*.38),fw),t=v/hp;
  float a=1.-smoothstep(.18+.40*(1.-fr),.62+.55*(1.-fr)*(.7+.5*r2),t);a*=mix(1.,.38,lo);float bd=mix(.13+.13*g,.06,lo);a=max(a,(1.-smoothstep(bd*.7,bd*1.5,v))*mix(1.,.55,lo));
  a*=smoothstep(0.,.10,u)*mix(smoothstep(1.,.985,u),1.,lo);if(a<.012)discard;vec3 c=mix(vec3(.0085,.0040,.0045),vec3(.050,.018,.018),clamp(t,0.,1.)*.6+lo*.35);c=mix(c,dot(c,vec3(.3,.59,.11))*vec3(.78,.95,1.22),uIce*.4);diffuseColor.a=a;outgoingLight=c;}`;
/* teeth: single round teeth, darker to the corners, not one white strip */
const TOOTH = `float gp=min(min(abs(u),abs(u-.190)),min(min(abs(u-.355),abs(u-.525)),min(abs(u-.686),abs(u-.843)))),fw=fwidth(u),kk=1.-smoothstep(.03,.12,fw);te*=mix(.90,1.-.60*(1.-smoothstep(.002,.020+fw,gp))-.20*(1.-smoothstep(.0,.085,gp)),kk);te*=mix(1.,.55,smoothstep(.30,.95,u));te*=uOo;te*=mix(vec3(.80,.72,.66),vec3(1.),smoothstep(.70,.56,k));`;
function small(API, S) {
  const O_ = S.O, { T, root } = API, rep = (m, a, b, t, who) => { const f0 = m.onBeforeCompile, k0 = m.customProgramCacheKey(); m.onBeforeCompile = (h, r) => { f0.call(m, h, r); const s = h.fragmentShader, i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) return console.error('newroom: the paint of ' + who + ' has changed'); h.fragmentShader = s.slice(0, i) + t + s.slice(j + b.length); }; m.customProgramCacheKey = () => k0 + '|n84'; m.needsUpdate = true; };
  root.traverse(o => { if (o.isMesh && o.name === 'Lashes') rep(o.material, '{float u=vUv.x,v=vUv.y,lo', 'outgoingLight=c;}', LASHES, 'lashes'); if (o.isMesh && o.name === 'FaceParts') rep(o.material, 'float gp=', 'smoothstep(.02,.08,fw));', TOOTH, 'teeth'); });
  S.uOo = { value: 1 }; root.traverse(o => { if (o.isMesh && o.name === 'FaceParts') { const m = o.material, f0 = m.onBeforeCompile; m.onBeforeCompile = (h, r) => { f0.call(m, h, r); h.uniforms.uOo = S.uOo; h.fragmentShader = h.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uOo;'); }; } });
  /* the back of her mouth: a dark bowl behind lips and teeth, so nobody looks through the corner of an open mouth from the side */
  { const H = API.B.Head, g = new T.SphereGeometry(1, 20, 12), m = new T.MeshBasicMaterial({ color: new T.Color(.035, .005, .007), side: T.BackSide, toneMapped: false }), o = new T.Mesh(g, m); m.name = 'nova_mouthbowl'; root.updateMatrixWorld(true); const inv = S.headInv; o.name = 'MouthBowl'; o.scale.set(...O_.bowl.slice(3)); o.position.set(...O_.bowl.slice(0, 3)); const k = new T.Group(); k.matrixAutoUpdate = false; k.add(o); H.add(k); S.bowl = o; S.bowlRoot = k; }
  /* last word on the face, only for the picture that is drawn (mods/realhead.js puts the numbers of the page back after it): the eyes smile with the mouth, "oo" is a small round kiss */
  const H = []; root.traverse(o => { const d = o.isMesh && o.morphTargetDictionary; if (d && d.smileOpen !== undefined) H.push([o.morphTargetInfluences, d]); }); const b0 = API.scene.onBeforeRender, O = S.O;
  API.scene.onBeforeRender = function (...a) { const r = b0 && b0.apply(this, a); if (!(window.REALHEAD && REALHEAD.free && !S.test)) for (const [i, d] of H) { const g = n => i[d[n]] || 0, add = (n, v) => { const k = d[n]; if (k !== undefined) i[k] = Math.min(1, i[k] + v); }, sm = Math.min(1, g('smileOpen') + .35 * (g('mouthSmileLeft') + g('mouthSmileRight')) / 2), bl = Math.max(g('eyeBlinkLeft'), g('eyeBlinkRight')), hp = O.eyesmile * sm * (1 - bl); for (const n of ['eyeHappyLeft', 'eyeHappyRight']) { const k = d[n]; if (k !== undefined) i[k] = Math.min(O.eyemax, Math.max(i[k], hp)); } add('cheekSquintLeft', sm * .5); add('cheekSquintRight', sm * .5);
      const u = g('viseme_U'); S.uOo.value = 1 - .9 * Math.min(1, u + g('mouthPucker')); if (u > .01) { i[d.viseme_U] = u * O.oo[0]; add('mouthPucker', u * O.oo[1]); add('viseme_O', u * O.oo[2]); } } return r; };
}
function strands(API, U, S) {
  const { T, root } = API; let o = null; root.traverse(m => { if (m.isMesh && m.name === 'Strands') o = m; }); if (!o) return console.error('newroom: this model has no strand cards'); const map = o.material.map, W = window.WRAP && WRAP.U, X = window.STAR.U; if (!map) return console.error('newroom: the picture of the strands is missing');
  map.colorSpace = T.NoColorSpace; map.anisotropy = 8; map.needsUpdate = true; const m = S.strand = new T.ShaderMaterial({ name: 'nova_strands', uniforms: { ...U, map: { value: map }, uSwH: W ? W.uSwH : { value: new T.Vector3() } }, vertexShader: SV, fragmentShader: SF, side: T.DoubleSide, transparent: true, depthWrite: false, toneMapped: false }); for (const k of ['uKey', 'uKeyC', 'uFill', 'uFillC', 'uSky', 'uIce', 'uSw', 'uTm', 'uAir']) m.uniforms[k] = X[k]; m.forceSinglePass = true; o.material = m; o.renderOrder = 3; o.castShadow = o.receiveShadow = false; S.strandMesh = o;
}
export async function make(API) {
  const { T, B, CFG, Q, root } = API; if (!CFG.newroom || Q.get('newroom') === '0') return {};
  const O = Object.assign({ sun: [.80, .46, -.38], side: [.80, .30, .52], vio: [-.90, .25, -.30], sunC: [2.5, 1.30, .52], vioC: [.62, .40, 1.15], dark: [.60, .47, .62], warm: [1.16, 1.03, .88], eyesmile: .42, eyemax: .42, bowl: [0, .006, .052, .031, .026, .034], oo: [.40, .62, .05] }, CFG.newroom === 1 ? null : CFG.newroom), v = a => ({ value: new T.Vector3(...a) });
  const U = { uSunD: v(O.sun), uSideD: v(O.side), uVioD: v(O.vio), uSunC: v(O.sunC), uVioC: v(O.vioC), uDark: v(O.dark), uWarm: v(O.warm) }, S = window.NEWROOM = { O, U, mats: {} };
  /* kind: sides, sun, edge, violet */
  const KIND = { skin: [1, .09, .85, .5], hand: [1, .22, 1.1, .6], eye: [.35, 0, 0, 0], cloth: [1, .30, 1.25, .8], parts: [.5, 0, 0, 0], hair: [1, .42, 1.7, 1.0] };
  const wrap = (m, kind) => { const k = KIND[kind].map(x => x.toFixed(3)).join(','), f0 = m.onBeforeCompile, k0 = m.customProgramCacheKey ? m.customProgramCacheKey() : '', n = m.clone(); n.name = m.name; n.defines = m.defines; n.vertexColors = m.vertexColors; n.forceSinglePass = true; const OP = '#include <opaque_fragment>';
    n.onBeforeCompile = (h, r) => { if (f0) f0.call(m, h, r); if (!h.fragmentShader.includes(OP)) return console.error('newroom: no place for the light in ' + m.name); Object.assign(h.uniforms, U); h.fragmentShader = h.fragmentShader.replace('#include <common>', '#include <common>\n' + UN + LIT).replace(OP, `{vec4 nk=vec4(${k});\n#ifdef USE_COLOR\n nk.yzw*=smoothstep(.35,.9,vColor.r);\n#endif\n if(!gl_FrontFacing)nk.yzw*=0.;outgoingLight=nrLit(outgoingLight,diffuseColor.rgb,normalize(normal),normalize(vViewPosition),nk);}\n${OP}`); };
    n.customProgramCacheKey = () => k0 + '|room|' + kind; return n; };
  const done = new Map(); root.traverse(o => { if (!o.isMesh) return; const m = o.material, n = o.name; let kind = null; if (/^(Face|Neck)$/.test(n)) kind = 'skin'; else if (n === 'Hands') kind = 'hand'; else if (n === 'Eyes') kind = 'eye'; else if (/^(Jacket|Trousers)$/.test(n)) kind = 'cloth'; else if (n === 'FaceParts') kind = 'parts'; else if (/^Tail/.test(n) && m.isShaderMaterial) kind = 'hair'; if (!kind) return;
    if (kind === 'hair') { if (!m.__room) { m.__room = 1; Object.assign(m.uniforms, U); const a = 'gl_FragColor=vec4(shoulder(icy(c)),1.);'; if (!m.fragmentShader.includes(a)) console.error('newroom: the hair paint has changed'); m.fragmentShader = m.fragmentShader.replace('void main(){', UN + LIT + 'void main(){').replace(a, `if(vC.b>.9)c=vec3(.030,.0022,.010);else c=(vC.b>.2&&vC.b<.3?nrLit(c,A,N,V,vec4(1.,.25,.9,.6)):nrHair(c,A*1.15,N,V,vec4(${KIND.hair.map(x => x.toFixed(3)).join(',')})));` + a); m.needsUpdate = true; } S.mats.hair = m; return; }
    if (!done.has(m)) done.set(m, wrap(m, kind)); o.material = S.mats[n] = done.get(m); });
  strands(API, U, S); small(API, S);
  return {};
}
