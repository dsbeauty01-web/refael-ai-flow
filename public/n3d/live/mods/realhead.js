/* The key "realhead" (1 Jan 2027, lane n63, job REALHEAD): the paint of New Nova with the approved head (model nova-real-head-film.glb, made by tools/n3d/realhead). In the list of mods after "star" and "film", before "life". Part 1 = face, part 2 = hair (from mods/face3.js of lanes n56 and n57). Debug: window.REALHEAD, window.WRAP. */
/* The key "wrap" (1 Jan 2027, lane n56): the paint of New Nova's wrapped hair (model nova-wrap.glb, made by tools/n3d/novawrap/hair/apply.py). In the list of mods after "star" and "film", before "life".
   The hair is three whole levels (meshes Tail, TailMid, TailFar; material "nova_face3mane") with ONE painted picture. The old hair paint of live/novastar.js has no picture, so this add-on gives these meshes a small program of their own:
   picture colour, her lamps (the numbers of window.STAR.U, so the film light of mods/film.js and the ice of a freeze reach the hair too), a soft shine along the strand that breaks up in the painted strands, a pink edge from behind,
   and the late swing: tail tips follow STAR's uSw, loose strands at the face follow a small spring of their own behind the head. No scene lights, not tone mapped, one pass.
   Point colours (apply.py): r shade, g how late (0 fixed .. 1 tip), b 1 tail / .5 loose strand / .25 band / 0 cap and braid, a a number per lock.
   Levels: mods/film.js switches Tail / TailMid / TailFar by their names; when it does not run (?film0=1, a page without "film") the same rule runs here. Force a level: ?hair=0|1|2.
   Page json, optional: "wrap": { "shine": 1.6, "swing": 1, "rim": 1.2, "gain": 0.86 } (these are the defaults). Off (her hair then shows with the plain cloth paint): ?wrap0=1. Debug: window.WRAP (WRAP.mat, WRAP.level, WRAP.meshes). */
/* ---------- the face (lane n63, job REALHEAD). Her skin is the generated head itself with the approved picture on it (tools/n3d/realhead). That picture already holds the light of the drawing, so the page adds little: a soft warm key from the front, a soft shade, a thin edge. */
const SKIN = `vec2 gx=dFdx(vMapUv),gy=dFdy(vMapUv);for(int i=0;i<2;i++){vec4 q=i==0?uDim:uDim2;vec2 d=abs(vMapUv-q.xy)/uDimK.y;if(dot(d,d)<.84&&uDimK.x>.01){float w=uDimK.x*(1.-smoothstep(.55,.92,length(d)));A=mix(A,textureGrad(map,vMapUv-q.xy+q.zw,gx,gy).rgb,w);}}float w3=smoothstep(0.,1.,clamp((nl+.62)/1.42,0.,1.));vec3 kl=uKeyC/vec3(1.17,1.01,.86),sk=uSky/vec3(.49,.45,.57);
  vec3 c=A*mix(vec3(.70,.57,.57)*sk,vec3(1.045,1.035,1.03)*kl,w3);c+=A*uFillC*clamp(dot(N,vdir(uFill))*.6+.4,0.,1.)*.06;c+=A*vec3(.10,.018,.010)*exp(-pow((nl+.12)/.30,2.))*.5;
  vec3 H=normalize(L+V);float nh=clamp(dot(N,H),0.,1.);c+=vec3(1.,.93,.84)*pow(nh,26.)*.014*uGloss*smoothstep(.03,.14,A.g);float r=rimOf(N,V,3.6);c+=mix(uRimC,A*1.5,.75)*r*.16*smoothstep(.03,.14,A.g);outgoingLight=shoulder(icy(c));`;
const EYE = `px=min(px,.15);R=.520;r=length(q)/R;f=length(p)/R;float fk=clamp(1.-fwidth(an)*9.,0.,1.),fib=(sin(an*31.+sin(an*5.)*1.7)*.5+sin(an*57.+2.+f*4.)*.38+sin(an*19.+1.)*.35)*fk;float fa=smoothstep(.09,.30,fwidth(r));pu=(.535+.05*fa)*uPupil;
  vec3 g=mix(vec3(.014,.060,.026),vec3(.082,.205,.074),clamp(.52-.60*p.y/R+.42*fib*smoothstep(.5,.75,f),0.,1.));g=mix(g,vec3(.215,.180,.024),exp(-pow((f-.625)/.095,2.))*(.84+.30*fib));
  g+=vec3(.070,.135,.045)*exp(-dot(p/R-vec2(.04,-.70),p/R-vec2(.04,-.70))/.22);g=mix(g,vec3(.007,.024,.014),smoothstep(.78,.98,f)*.92);g=mix(vec3(.0032,.0032,.0045),g,smoothstep(pu-px*1.2,pu+px*1.8+.02,f));
  vec3 wh=mix(vec3(.72,.66,.635),vec3(.50,.40,.375),smoothstep(.50,1.05,length(q)));vec3 c=mix(g,wh,smoothstep(1.-px*1.5,1.+px*1.5,r));
  float top=dot(n,Y)+.03;c*=mix(vec3(1.),vec3(.16,.13,.13),smoothstep(.02,.50,top+.10*abs(n.x)));c*=mix(vec3(1.),vec3(.88,.80,.78),smoothstep(-.34,-.52,top));
  vec2 h=(q-v2*.12)/R;float ca=cos(.5),sa=sin(.5);vec2 hh=h-vec2(-.34,.33);hh=vec2(ca*hh.x+sa*hh.y,(ca*hh.y-sa*hh.x)*1.16);c=mix(c,vec3(.74,.76,.77)*(.86+.2*hh.y/.19),(.93-.15*fa)*(1.-smoothstep(.165-px*.7,.205+px*.9,length(hh))));c+=vec3(.009,.012,.018)*(1.-smoothstep(.1,.42,length(h-vec2(.20,.24))))*step(f,pu);
  outgoingLight=icy(c);}`;
const LASH = `{float u=vUv.x,v=vUv.y,lo=step(1.5,v);v-=2.*lo;float a=0.;
  for(int i=0;i<4;i++){float k=float(i),n=mix(23.+k*7.,19.+k*6.,lo),cu=(fract(k*.618)-.5)*1.5,x=u*n+k*.37+v*v*cu,id=floor(x),r1=fract(sin(id*12.99+k*7.1)*4375.5),r2=fract(sin(id*78.2+k*3.3)*9631.7),len=mix(.50+.50*r1,.40+.60*r1,lo),t=clamp(v/len,0.,1.),wd=mix(.30,.15,lo)*pow(1.-t,.75)*(.75+.5*r2),fw=fwidth(x)*.8+.001,d=abs(fract(x)-.5-(r2-.5)*.45*(1.-.5*t));
    float c=clamp((wd-d)/fw+.5,0.,1.)*step(v,len);c=mix(c,2.*wd*step(v,len),smoothstep(.45,1.1,fw));a=1.-(1.-a)*(1.-c*(.94-.35*t));}
  float bd=mix(.44,.24,lo)*(.62+.38*u),band=1.-smoothstep(bd*.15,bd*1.5,v);a=1.-(1.-a)*(1.-band*mix(.97,.72,lo));a*=mix(smoothstep(0.,.06,u),.88*smoothstep(0.,.12,u),lo)*mix(1.,smoothstep(1.,.985,u),lo);if(a<.015)discard;
  vec3 c=mix(vec3(.0095,.0045,.0045),vec3(.060,.024,.020),clamp(v*.7,0.,1.)*.7+lo*.30);c=mix(c,dot(c,vec3(.3,.59,.11))*vec3(.78,.95,1.22),uIce*.4);diffuseColor.a=a;outgoingLight=c;}`;
function patch(m, name, f) { const n = m.clone(), f0 = m.onBeforeCompile; n.name = m.name; n.onBeforeCompile = h => { f0(h); f(h); }; n.customProgramCacheKey = () => 'realhead-' + name; n.forceSinglePass = true; return n; }
function face(API) {
  const { T, root, CFG } = API, ST = window.STAR, F3 = window.REALHEAD = {}; if (!ST || !ST.U) { console.error('realhead: mods/star.js must come before "realhead"'); return; } const U = ST.U;
  const cut = (h, a, b, t, who) => { const s = h.fragmentShader, i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) return console.error('realhead: the paint of ' + who + ' has changed in live/novastar.js'); h.fragmentShader = s.slice(0, i) + t + s.slice(j + b.length); };
  /* the irises sit as in the picture: a little to the nose and a little up in the opening */
  const D = CFG.realhead && CFG.realhead.dimple || [0, 0, 0, 0, 0, 0, 0, 0, 1], uDim = { value: new T.Vector4(D[0], D[1], D[2], D[3]) }, uDim2 = { value: new T.Vector4(D[4], D[5], D[6], D[7]) }, uDimK = F3.dimple = { value: new T.Vector2(D[0] ? 1 : 0, D[8]) };   /* the little shade at the corners of her smile: it lies apart in the corner of the skin picture, because it must go when the mouth gets round */
  const skin = h => { h.uniforms.uDim = uDim; h.uniforms.uDim2 = uDim2; h.uniforms.uDimK = uDimK; h.fragmentShader = h.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 uDim,uDim2;uniform vec2 uDimK;'); h.vertexShader = h.vertexShader.replace('/uRad))*.62;', '/uRad))*.15;'); cut(h, 'vec3 sh=pow(A', 'outgoingLight=shoulder(icy(c));', SKIN, 'skin'); }, eye = h => { h.vertexShader = h.vertexShader.replace('vec3(.030*sd,-.02,1.)', 'vec3(-.232*sd,.095,1.)'); cut(h, 'float fib=', 'outgoingLight=icy(c);}', EYE, 'eyes'); };
  const ball = 'uniform vec3 uEL,uER,uFw;uniform float uRad;', plain = s => s.replace('#include <lights_lambert_fragment>', '').replace('#include <lights_fragment_begin>', '').replace('#include <lights_fragment_maps>', '').replace('#include <lights_fragment_end>', '');
  root.traverse(o => { if (!o.isMesh) return; const n = o.name;
    if (n === 'Face' || n === 'Neck') { o.material = F3[n] = patch(o.material, n === 'Neck' ? 'neck' : 'skin', skin); o.material.vertexColors = false; }
    else if (n === 'Hands') { o.material = F3.hands = patch(o.material, 'hand', () => { }); o.material.color.setRGB(.82, .755, .86); /* the tone of her new face */ }
    else if (n === 'Eyes') o.material = F3.eye = patch(o.material, 'eye', eye);
    else if (n === 'Lashes') { const m = F3.lash = new T.MeshLambertMaterial({ side: T.DoubleSide, toneMapped: false, transparent: true, depthWrite: false }); m.name = 'nova_reallash'; m.defines = { USE_UV: '' }; m.forceSinglePass = true; o.castShadow = o.receiveShadow = false; o.renderOrder = 2;
      m.onBeforeCompile = h => { for (const k of ['uIce', 'uEL', 'uER', 'uFw', 'uRad']) h.uniforms[k] = U[k]; h.vertexShader = h.vertexShader.replace('#include <common>', '#include <common>\n' + ball).replace('#include <project_vertex>', `{vec4 wp=modelMatrix*vec4(transformed,1.);float R=uRad*1.035;for(int i=0;i<2;i++){vec3 c=i==0?uEL:uER,d=wp.xyz-c;float l=max(length(d),1e-5);if(l<R&&dot(d,uFw)>0.)wp.xyz=c+d*(R/l);}transformed=(inverse(modelMatrix)*wp).xyz;}
#include <project_vertex>
{vec4 b=projectionMatrix*(mvPosition+vec4(0.,0.,.0035,0.));gl_Position.z=b.z/b.w*gl_Position.w;}`);
        h.fragmentShader = plain(h.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uIce;')).replace('#include <opaque_fragment>', LASH + '\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'realhead-lash'; o.material = m; }
    else if (n === 'FaceParts') {   /* teeth, gums, tongue, cave in one mesh: uv.y says which */
      const m = F3.parts = new T.MeshLambertMaterial({ side: T.DoubleSide, toneMapped: false }); m.defines = { USE_UV: '' }; m.forceSinglePass = true; o.castShadow = false;
      m.onBeforeCompile = h => { for (const k of ['uIce', 'uKey']) h.uniforms[k] = U[k];
        h.fragmentShader = plain(h.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uIce;uniform vec3 uKey;')).replace('#include <opaque_fragment>', `{float k=vUv.y,u=vUv.x;vec3 N=normal,V=normalize(vViewPosition),L=normalize((viewMatrix*vec4(uKey,0.)).xyz);float w=clamp(dot(N,L)*.5+.5,0.,1.),nh=clamp(dot(N,normalize(L+V)),0.,1.);
 if(k<.4)outgoingLight=mix(vec3(.115,.014,.016),vec3(.030,.004,.006),smoothstep(.1,.75,u));
 else {float g=smoothstep(.52,.68,k)*(1.-step(.8,k));vec3 te=mix(vec3(.74,.685,.615),vec3(.42,.31,.26),smoothstep(.25,1.,u)),gu=vec3(.52,.16,.14);if(k<.8){float gp=min(min(abs(u),abs(u-.190)),min(min(abs(u-.355),abs(u-.525)),min(abs(u-.686),abs(u-.843)))),fw=fwidth(u);te*=1.-.26*(1.-smoothstep(.004,.016+fw,gp))*(1.-smoothstep(.02,.08,fw));}else{te=mix(vec3(.66,.20,.20),vec3(.20,.035,.04),smoothstep(.25,.95,u));g=0.;}
  vec3 A=mix(te,gu,g);outgoingLight=A*(.55+.50*w)+pow(nh,40.)*.10*(1.-g)*(1.-.7*step(.8,k));}
 outgoingLight=mix(outgoingLight,dot(outgoingLight,vec3(.3,.59,.11))*vec3(.78,.95,1.22),uIce*.4);}
#include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'realhead-parts'; o.material = m; } });
  /* the last word on her mouth, only for the picture that is drawn (the numbers of the page come back after it): her resting face already smiles with closed lips as in the approved picture, so standing still she shows no teeth; dancing, laughing and talking open the mouth */
  const O = F3.O = Object.assign({ rest: .40, open: .9 }, CFG.realhead), HER = []; root.traverse(o => { const i = o.isMesh && o.morphTargetInfluences, d = i && o.morphTargetDictionary; if (d && d.smileOpen !== undefined) HER.push([i, d, new Float32Array(i.length)]); });
  const s0 = API.scene.onBeforeRender, s1 = API.scene.onAfterRender; let calm = 1, last = 0;
  API.scene.onBeforeRender = function (...a) { const r = s0 && s0.apply(this, a), t = performance.now() / 1000, dt = Math.min(.1, t - last); last = t; if (!F3.free) { const want = API.talking || API.song() ? 0 : 1; calm += (want - calm) * (1 - Math.exp(-dt * 6)); for (const [i, d, k] of HER) { for (let j = 0; j < k.length; j++) k[j] = i[j]; const sm = n => { i[d[n]] *= O.rest + (1 - O.rest) * .45 * (1 - calm); }; sm('mouthSmileLeft'); sm('mouthSmileRight'); i[d.smileOpen] *= O.open * (1 - calm); } } dim(); return r; };
  /* called with the shapes as they are drawn */ const dim = () => { const h = HER[0]; if (!h) return; const g = n => h[0][h[1][n]] || 0; uDimK.value.x = CFG.realhead && CFG.realhead.dimple ? Math.max(0, 1 - 1.5 * (g('viseme_O') + g('viseme_U') + g('mouthPucker') + g('wow')) - .6 * (g('viseme_aa') + g('jawOpen') + g('viseme_RR') + g('viseme_CH'))) : 0; };
  API.scene.onAfterRender = function (...a) { if (!F3.free) for (const [i, , k] of HER) for (let j = 0; j < k.length; j++) i[j] = k[j]; return s1 && s1.apply(this, a); };
}
const VS = `
#include <common>
#include <skinning_pars_vertex>
attribute vec3 _tan;attribute vec4 color;uniform vec3 uSw,uSwH;uniform float uTm,uAir,uSwing;varying vec2 vUv;varying vec3 vN,vT,vV,vP,vQ;varying vec4 vC;uniform float uMm;
void main(){vUv=uv;vP=position*uMm;vQ=cross(normalize(_tan),normal);vC=color;vec3 objectNormal=normal,transformed=position,tn=_tan;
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
uniform sampler2D map;uniform vec3 uKey,uKeyC,uFill,uFillC,uSky,uRimC;uniform float uIce,uBeat,uShine,uRim,uGain;varying vec2 vUv;varying vec3 vN,vT,vV,vP,vQ;varying vec4 vC;
float h1(float n){return fract(sin(n*91.17)*43758.5453);}float n1(float x){float i=floor(x),f=x-i;f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
vec3 vdir(vec3 w){return normalize((viewMatrix*vec4(w,0.)).xyz);}
vec3 shoulder(vec3 c){return mix(c,1.-exp(-(c-.62)/.38)*.38,step(.62,c));}
vec3 icy(vec3 c){float l=dot(c,vec3(.3,.59,.11));return mix(c,mix(c,l*vec3(.78,.95,1.22),.42),uIce);}
void main(){vec3 N=normalize(vN);bool ft=gl_FrontFacing;if(!ft)N=-N;vec3 V=normalize(vV),L=vdir(uKey),A=texture2D(map,vUv).rgb*uGain;{float l0=dot(A,vec3(.45,.35,.2));if(vC.b>.4&&vC.b<.75){A=mix(A,vec3(.205,.0185,.062)*(.62+l0*2.6),.90);}l0=dot(A,vec3(.45,.35,.2));if(!(vC.b>.2&&vC.b<.3)){float sk=max(smoothstep(.13,.28,A.g/max(A.r,.001)),smoothstep(.52,.74,A.b/max(A.r,.001)))*smoothstep(.02,.06,A.r);A=mix(A,vec3(.190,.0165,.056)*(.75+.5*min(A.r,.5)),sk);l0=dot(A,vec3(.45,.35,.2));A*=mix(.50,1.22,smoothstep(.012,.105,l0));{float x=dot(vP,normalize(vQ)),fw=fwidth(x)+1e-4,k1=clamp(1.6-fw*1.5,0.,1.),k2=clamp(1.6-fw*3.6,0.,1.);if(k1>0.){float st=(n1(x*1.15)-.5)*.50*k1;if(k2>0.)st+=(n1(x*3.1+7.)-.5)*.62*k2;A=mix(A,A*(1.+st),.95)+vec3(.05,.004,.016)*max(st,0.)*k1;}}A=min(A,vec3(.56,A.r*.15+.003,A.r*.35+.005));}}A=mix(A,A*1.18+vec3(.025,.002,.010),vC.g*vC.g*step(.4,vC.b));
 float hairK=vC.b>.2&&vC.b<.3?0.:1.,lum=dot(A,vec3(.45,.35,.2)),nl=dot(N,L),w=smoothstep(0.,1.,clamp((nl+.55)/1.55,0.,1.));
 vec3 kl=uKeyC/vec3(1.17,1.01,.86),sk=uSky/vec3(.49,.45,.57),c=A*(mix(vec3(.56,.50,.56)*sk,vec3(1.05)*kl,w)+uFillC*.25*clamp(dot(N,vdir(uFill)),0.,1.));
 vec3 T=normalize(vT-N*dot(vT,N)+N*1e-4),H=normalize(L+vec3(0.,.25,0.)+V);float st=clamp(lum*5.2,0.,1.),a=dot(normalize(T+N*(st*.40-.26)),H),b=dot(normalize(T+N*(st*.46-.04)),H),vis=smoothstep(-.2,.6,nl)*vC.r*vC.r*hairK*uShine;
 c+=vec3(1.,.44,.60)*pow(max(0.,1.-a*a),44.)*vis*(.03+.40*st*st);c+=vec3(.86,.13,.30)*pow(max(0.,1.-b*b),7.)*vis*.16*(.4+.6*st);       /* two bands along the strand; the painted strands break them up */
 float f=1.-clamp(dot(N,V),0.,1.),r=ft?pow(f,2.4)*(.30+.70*smoothstep(-.2,.75,N.y+.45*abs(N.x))):0.;c*=ft?vec3(1.):vec3(.66,.42,.50);c*=.35+.65*vC.r;
 c+=mix(uRimC,mix(vec3(1.,.20,.46),A*6.,1.-hairK),.88)*r*(.24+.22*uBeat)*uRim*(1.+.9*step(.9,vC.b))*smoothstep(.45,1.,vC.r);
 gl_FragColor=vec4(shoulder(icy(c)),1.);
 #include <colorspace_fragment>
}`;
export async function make(API) {
  face(API);
  const { T, Q, CFG, root } = API, O = Object.assign({ shine: .30, swing: 1, rim: .75, gain: 1.1 }, CFG.wrap), W = window.WRAP = { meshes: {}, level: -1 }, V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const NAMES = ['Tail', 'TailMid', 'TailFar'], LV = []; root.traverse(o => { if (o.isMesh && /face3mane/.test(o.material && o.material.name || '')) { W.meshes[o.name] = o; const i = NAMES.indexOf(o.name); if (i >= 0) LV[i] = o; } });
  const list = Object.values(W.meshes); if (!list.length) { console.warn('realhead hair: this model has no wrapped hair (material nova_face3mane), nothing to paint'); return {}; }
  /* levels: the same rule as mods/film.js, used only when film does not do it */
  const hv = V3(), ownLevel = () => { const f = +Q.get('hair'); if (Q.get('hair') !== null && f >= 0) return Math.min(2, f); const px = API.renderer.domElement.height * 1.3 / (2 * Math.tan(API.cam.fov * Math.PI / 360) * Math.max(.5, API.cam.position.distanceTo(API.B.Head.getWorldPosition(hv)))), lv = API.level || 0; return lv >= 3 || px < 520 ? 2 : lv >= 2 || px < 1150 ? 1 : 0; };
  const level = () => { const F = window.FILM, lv = F && F.hairLevel !== undefined ? F.hairLevel : ownLevel(); if (lv === W.level) return; W.level = lv; let any = false; LV.forEach((m, i) => { if (m) { m.visible = i === lv; any = any || m.visible; } }); if (!any) { const m = LV.find(Boolean); if (m) m.visible = true; } };
  if (LV.some(Boolean)) { W.level = -1; LV.forEach((m, i) => { if (m) m.visible = i === 1; }); if (!LV[1]) level(); }
  if (Q.get('wrap0')) { console.warn('realhead hair: paint switched off by ?wrap0=1'); return { after() { level(); } }; }
  const map = list.map(o => o.material.map).find(Boolean); if (!map) { const d = document.createElement('div'); d.textContent = 'Her hair picture is missing in the model (nova_face3mane has no picture).'; d.setAttribute('role', 'alert'); d.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:99;background:#c81e1e;color:#fff;font:700 15px/1.3 system-ui,sans-serif;padding:10px 14px;text-align:center'; document.body.append(d); console.error(d.textContent); return { after() { level(); } }; }
  map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8; map.needsUpdate = true;
  /* her lamps: the very uniform objects of STAR, so every later change (film light, ice, beat, tail swing) arrives by itself. Without STAR: the same start numbers, a console warning, hair still drawn */
  const S = window.STAR && window.STAR.U, v = a => ({ value: V3(...a).normalize() }), c = a => ({ value: V3(...a) }); if (!S) console.warn('realhead hair: STAR is missing (mods/star.js must come before "wrap"): the hair is drawn with fixed lamps and without the swing of the tail tips');
  { const e = (list[0].skeleton && list[0].skeleton.boneInverses[0] || new T.Matrix4()).elements; W.mm = Math.hypot(e[0], e[1], e[2]) * 1000; }
  const U = W.U = { uMm: { value: W.mm || 200 }, map: { value: map }, uKey: S ? S.uKey : v([-.36, .62, .66]), uKeyC: S ? S.uKeyC : c([1.17, 1.01, .86]), uFill: S ? S.uFill : v([.78, .10, .62]), uFillC: S ? S.uFillC : c([.29, .25, .36]), uSky: S ? S.uSky : c([.49, .45, .57]), uRimC: S ? S.uRimC : c([1, .8, .9]),
    uIce: S ? S.uIce : { value: 0 }, uBeat: S ? S.uBeat : { value: 0 }, uSw: S ? S.uSw : c([0, 0, 0]), uTm: S ? S.uTm : { value: 0 }, uAir: S && S.uAir ? S.uAir : { value: .0019 }, uSwH: c([0, 0, 0]), uShine: { value: O.shine }, uRim: { value: O.rim }, uGain: { value: O.gain }, uSwing: { value: O.swing } };
  let mat; try { mat = W.mat = new T.ShaderMaterial({ name: 'nova_face3mane', uniforms: U, vertexShader: VS, fragmentShader: FS, side: T.DoubleSide, toneMapped: false }); mat.forceSinglePass = true; } catch (e) { console.warn('realhead hair: own hair paint failed, the plain paint stays', e); return { after() { level(); } }; }
  for (const o of list) { if (!o.geometry.attributes._tan || !o.geometry.attributes.color) { console.warn('realhead hair: mesh ' + o.name + ' has no strand direction or point colours, it keeps the plain paint'); continue; } o.userData.wrapOld = o.material; o.material = mat; o.castShadow = false; o.receiveShadow = false; }
  /* loose strands at the face: a small weight on a spring behind the head (2.2 Hz, well damped): the strands arrive a little after the head, never more than 9 mm */
  const hp = V3(), g = V3(), vel = V3(), d = V3(), K = (2 * Math.PI * 2.2) ** 2, C = 2 * .45 * 2 * Math.PI * 2.2; let on = false;
  const strands = dt => { const H = API.B.Head; if (!H) return; hp.setFromMatrixPosition(H.matrixWorld); if (!on || g.distanceTo(hp) > .4) { g.copy(hp); vel.set(0, 0, 0); on = true; } const n = Math.max(1, Math.min(6, Math.round(dt / .008))), h = dt / n; for (let i = 0; i < n; i++) { vel.addScaledVector(d.copy(hp).sub(g), K * h).multiplyScalar(Math.exp(-C * h)); g.addScaledVector(vel, h); } const o = U.uSwH.value.copy(g).sub(hp).multiplyScalar(.6), l = o.length(); if (l > .009) o.multiplyScalar(.009 / l); };
  const still = () => API.frozen || !!(window.FZ && window.FZ.phase === 'hold');
  return { after(dt) { dt = Math.min(dt || 0, .1); level(); if (!still()) { strands(dt); if (!S) U.uTm.value += dt; } } };
}
