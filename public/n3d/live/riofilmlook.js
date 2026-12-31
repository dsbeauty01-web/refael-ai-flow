/* RIO STAR, the look (31 Dec 2026, lane n35). His form comes from the target picture (tools/n3d/riostar), this file is his light and paint: one small program for every kind of surface, own light, no lamps of the scene.
   skin (soft light that goes in, red in the thin parts, shade from rays baked in the points), eyes (worked out per pixel, lid shade, wet line), locks (strands in colour and in the relief, dark gaps, teal with dark roots, late swing in groups), loose hairs (never thinner than a dot, so they do not flicker), brows and lashes, mouth, cloth.
   dress(T, root, o) -> { U, mats, lod(dist, pixelsPerMetre) }. The uniforms have the names of riolook.js, so his acting (mods/rio.js, live/life.js) can turn them. */
/* where the eyeballs sit in the head bone, written by tools/n3d/riostar/build.mjs */
export const EYEBALL = {"L":[0.034008,0.082364,0.052939],"R":[-0.034008,0.082364,0.052939],"r":0.034203,"iris":0.3663};
export const K = { key: [-.60, .52, .62], keyC: [1.34, 1.14, .92], fill: [.85, .05, .52], fillC: [.050, .046, .085], sky: [.285, .260, .290], ground: [.215, .125, .09], rimC: [1.0, .80, .66], hairD: [.0030, .0017, .0014], hairL: [.0175, .0088, .0056], tealD: [.0015, .018, .025], tealL: [.007, .185, .232] };
const COMMON = `
uniform vec3 uKey,uKeyC,uFill,uFillC,uSky,uGround,uRimC,uHairD,uHairL,uTealD,uTealL;uniform float uIce,uBeat,uGold,uLid,uPupil,uIr;uniform vec4 uGaze;
vec3 vdir(vec3 w){return normalize((viewMatrix*vec4(w,0.)).xyz);}
vec3 shoulder(vec3 c){return mix(c,1.-exp(-(c-.62)/.38)*.38,step(.62,c));}
varying float vWy;
vec3 icy(vec3 c){c*=mix(vec3(.70,.665,.70),vec3(1.07,1.045,1.0),smoothstep(.04,1.02,vWy));   /* the lamp hangs above him: the light falls off towards the shoes */
 float l=dot(c,vec3(.3,.59,.11));c=mix(c,mix(c,l*vec3(.78,.95,1.22),.42),uIce);return c*(1.+uGold*vec3(.10,.07,.0));}
float hs1(float n){return fract(sin(n*91.17)*43758.5453);}
float ln1(float x,float y){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);float a=hs1(i),b=hs1(i+1.);return mix(a+.18*sin(y*3.+a*40.),b+.18*sin(y*3.+b*40.),f);}
float rimOf(vec3 N,vec3 V,float p){float f=1.-clamp(dot(N,V),0.,1.);return pow(f,p)*(.25+.75*smoothstep(-.3,.75,N.y+.6*abs(N.x)))*(.75+1.1*smoothstep(-.1,.8,dot(N,vdir(normalize(vec3(.75,.35,-.55))))));}  /* a warm lamp stands behind him on his left */
`;
const SKIN = `
 {vec3 A=mix(diffuseColor.rgb*(1.-.26*smoothstep(.45,.7,min(diffuseColor.r,diffuseColor.b))),vec3(.085,.018,.016),vCo.b),N=normal,V=normalize(vViewPosition),L=vdir(uKey);float ao=vCo.r,th=vCo.g,nl=dot(N,L),nv=clamp(dot(N,V),0.,1.),dark=smoothstep(.02,.10,A.g);
  vec3 wr=vec3(.52,.34,.26),df=clamp((nl+wr)/(1.+wr),0.,1.);df=mix(df,df*df*(3.-2.*df),vec3(.8));                       /* red light goes further round than blue: soft skin */
  vec3 ac=pow(vec3(max(ao,.02)),vec3(.95,1.25,1.4)),am=mix(uGround,uSky,N.y*.5+.5);
  vec3 c=A*(am*ac+uKeyC*df*mix(vec3(.50,.36,.30),vec3(1.),smoothstep(.10,.75,ao))+uFillC*clamp(dot(N,vdir(uFill))*.6+.4,0.,1.)*ac);
  c+=vec3(.46,.080,.024)*th*th*dark*(.30+.70*clamp(.5-.5*dot(N,L),0.,1.))*mix(.5,1.,ao);                     /* ears and nose wings: light from behind */
  vec3 H=normalize(L+V);float nh=clamp(dot(N,H),0.,1.);c+=vec3(1.,.86,.72)*(pow(nh,8.)*.026+pow(nh,40.)*.040*uGloss)*dark*smoothstep(-.1,.4,nl)*smoothstep(.3,.8,ao);
  c+=mix(uRimC,A*2.2,.5)*rimOf(N,V,2.6)*(1.0+.2*uBeat)*mix(.35,1.,dark)*smoothstep(.12,.55,ao)*vCo.a;outgoingLight=shoulder(icy(c));}`;
const EYE = `
 {vec3 n=normalize(vNormal),A=normalize(vAx),Y=normalize(vUp-A*dot(vUp,A)),X=cross(Y,A),V=normalize(vViewPosition),F=normalize(vFw);vec2 q=vec2(dot(n,X),dot(n,Y))*(dot(n,A)>0.?1.:9.);
  vec2 v2=vec2(dot(V,X),dot(V,Y));float R=uIr,r=length(q)/R;vec2 p=q-v2*.085*(1.-smoothstep(.5,1.02,r));float f=length(p)/R,an=atan(p.y,p.x),px=fwidth(r)*1.1+.008;   /* the iris lies deeper than the clear front */
  float fk=clamp(1.-fwidth(an)*12.,0.,1.),fib=(sin(an*29.+sin(an*7.)*2.)*.5+sin(an*51.+2.)*.3+sin(an*17.+1.)*.45)*fk;
  float lo=clamp(.50-.80*p.y/R+.06*fib,0.,1.);vec3 g=mix(vec3(.080,.018,.001),vec3(.62,.180,.006),lo);
  g=mix(g,vec3(.98,.40,.030),exp(-pow((f-.70)/.11,2.))*(.03+.62*smoothstep(.1,-.75,p.y/R))*(1.+.12*fib));      /* light caught in the lower half */
  g*=mix(1.,.42,smoothstep(.70,.985,f));g=mix(g,vec3(.020,.006,.003),smoothstep(.80,1.,f)*.80);
  float far=smoothstep(.10,.34,px),pu=mix(.50,.40,far)*uPupil;g=mix(g,vec3(.78,.285,.018)*(.55+.9*lo),far*.75);g=mix(vec3(.0035,.0025,.0025),g,smoothstep(pu-px*1.5,pu+px*2.+.03,f));
  vec3 Fy=normalize(vUp-F*dot(vUp,F)),Fx=cross(Fy,F);vec2 e=vec2(dot(n,Fx),dot(n,Fy));
  vec3 w=mix(vec3(.90,.85,.79),vec3(.62,.44,.38),smoothstep(.40,.90,length(e)));w*=.80+.20*clamp(dot(n,vdir(uKey))*.5+.6,0.,1.);
  vec3 c=mix(g,w,smoothstep(.965-px*mix(1.6,.6,far),1.015+px*1.4,r));
  float top=e.y+uLid*.7;c*=mix(vec3(1.),vec3(.22,.14,.13),smoothstep(.02,.44,top));c*=mix(vec3(1.),vec3(.80,.62,.55),smoothstep(-.26,-.40,e.y));                    /* the lid throws a soft shadow */
  vec2 h=(e-vec2(uGaze.x,uGaze.y)*.55)/R;float d1=length((h-vec2(-.27,.34))*vec2(1.,1.08)),d2=length((h-vec2(.42,.26))*vec2(1.,1.1));
  c=mix(c,vec3(1.,.985,.96),(1.-smoothstep(.15-px,.23+px,d1))*mix(.96,.40,far));c=mix(c,vec3(1.,.93,.82),.42*(1.-far)*(1.-smoothstep(.05-px,.13+px,d2)));
  float wl=exp(-pow((e.y+.335-.10*e.x*e.x)/.022,2.));c+=vec3(.40,.34,.30)*wl*.55*smoothstep(.6,.2,abs(e.x));outgoingLight=icy(c);}`;
const HAIR = `
 {vec3 N=normalize(normal),V=normalize(vViewPosition),L=vdir(uKey),T=normalize(vTan);float u=fract(vUv.x)*22.+floor(vUv.x)*17.,y=vUv.y,fw=fwidth(vUv.y)+length(fwidth(N))*.35+1e-5,k1=clamp(1.7-fw*5.,0.,1.),k2=clamp(1.5-fw*11.,0.,1.);
  float tw=u+y*1.5+.8*sin(y*2.+vHc.b*40.),n1=ln1(tw*.42,y*.35),n2=ln1(tw*1.35+7.,y*.45),n3=ln1(tw*4.6+3.,y*.6),nr=clamp(1.6-fw*3.2,.35,1.),st=clamp(.5+(n1-.5)*.50*nr+(n2-.5)*.46*k1+(n3-.5)*.44*k2,0.,1.);
  vec3 B=normalize(cross(N,T));N=normalize(N+B*((ln1(tw*1.2+7.4,y*.45)-n2)*.52*k1+(ln1(tw*.42+.3,y*.35)-n1)*.46));                       /* the strands bend the light, softly */
  float te=smoothstep(.16,.74,vHc.g+((n2-.5)*.40*k1+(n1-.5)*.40)*smoothstep(0.,.3,vHc.g)),sh=vHc.r,nv=clamp(dot(N,V),0.,1.),nl=dot(N,L);
  vec3 D=mix(uHairD,uTealD,te),G=mix(uHairL*(.70+.6*vHc.b),uTealL*(.60+.50*vHc.b),te),A=mix(D,G,smoothstep(.12,.95,st));
  float w=clamp((nl+.22)/1.22,0.,1.);w=pow(w,1.6)*smoothstep(.02,.62,sh);                                         /* every roll has a light and a dark side */
  float hole=mix(.34,1.,smoothstep(.0,.55,sh)),edge=mix(.42,1.,smoothstep(.04,.60,nv));
  vec3 c=A*(uSky*(.45+.55*N.y)*1.1*hole+uKeyC*3.3*w+uGround*.55*hole*clamp(-N.y,0.,1.)+uFillC*1.1*clamp(dot(N,vdir(uFill))*.6+.4,0.,1.)*hole)*edge;
  vec3 T1=normalize(T+N*(st*.40-.16)),T2=normalize(T+N*(st*.5+.10)),H=normalize(L+V);float a=dot(T1,H),b=dot(T2,H),s1=pow(max(0.,1.-a*a),34.),s2=pow(max(0.,1.-b*b),8.),vis=smoothstep(.05,.75,nl)*smoothstep(.10,.60,sh);
  c+=mix(vec3(.26,.140,.082),vec3(.22,.66,.70),te)*s1*vis*(.04+.34*st*st)*.8;c+=mix(vec3(.105,.052,.030),vec3(.010,.22,.27),te)*s2*vis*.40;
  float r=rimOf(N,V,2.4)*mix(.30,1.,smoothstep(.72,.96,sh))*smoothstep(.25,.8,sh);c+=mix(uRimC*vec3(.26,.150,.095),vec3(.14,.62,.70),te)*r*(.95+.2*uBeat)*(.5+.8*st);c+=mix(vec3(.0060,.0030,.0022),vec3(.0015,.0085,.0110),te)*(1.-smoothstep(.0,.35,sh));   /* the gaps are dark hair, not black holes */outgoingLight=shoulder(icy(c));}`;
const WISP = `
 {float te=vHc.g,v=vUv.y;vec3 c=mix(uRimC*vec3(.62,.38,.24),vec3(.05,.50,.58),te)*(.55+.75*v);diffuseColor.a=vTn*(1.-smoothstep(.35,1.,v))*(1.-smoothstep(.55,1.,abs(vUv.x)))*.72*mix(.35,1.,smoothstep(.75,.25,abs(dot(normalize(vTnN),normalize(vViewPosition)))));if(diffuseColor.a<.012)discard;outgoingLight=icy(c);}`;
const BROW = `
 {vec3 V=normalize(vViewPosition);float u=vUv.x,v=vUv.y*2.-1.,al;vec3 c;
  if(u>1.5){u-=2.;v=vUv.y;float fu=clamp(1.5-fwidth(u)*46.,0.,1.),s=ln1(u*62.+v*3.,v),e=mix(.84,.80+.12*s,fu*.9);al=smoothstep(0.,.16,v)*(1.-smoothstep(e-.16,e+.06,v))*smoothstep(1.,.95,u);c=vec3(.0085,.0042,.0035)+vec3(.05,.03,.022)*pow(clamp(dot(normal,normalize(vdir(uKey)+V)),0.,1.),10.)*.25;}
  else{float fu=fwidth(u)+1e-5,k=clamp(1.6-fu*60.,0.,1.),lean=u*40.-v*mix(1.6,5.,u)-v*v*.8,h1=ln1(lean,v*1.2),h2=ln1(lean*2.3+9.,v*1.7),st=.5+(h1-.5)*.8*k+(h2-.5)*.5*k;
   float e=1.-abs(v),en=smoothstep(.0,.11,u-.045*v*v-.05*max(v,0.)+.05*(h1-.5))*smoothstep(1.,.95,u);al=smoothstep(.02,.34,e+(st-.5)*.22)*en;
   float w=clamp(dot(normal,vdir(uKey))*.5+.55,0.,1.);c=mix(vec3(.0060,.0032,.0024),vec3(.026,.0125,.0085),st)*(.55+.85*w);c+=vec3(.09,.05,.032)*pow(clamp(dot(normal,normalize(vdir(uKey)+V)),0.,1.),9.)*st*.40;}
  if(al<.02)discard;diffuseColor.a=al;outgoingLight=icy(c);}`;
const MOUTH = `
 {vec3 N=normal,V=normalize(vViewPosition);float w=clamp(dot(N,vdir(uKey))*.45+.6,0.,1.),nh=clamp(dot(N,normalize(vdir(uKey)+V)),0.,1.),te=step(.5,vCo.r),tg=step(.5,vCo.g);
  vec3 A=te>.5?vec3(.86,.785,.69):tg>.5?vec3(.52,.125,.105):vec3(.30,.060,.055);float deep=smoothstep(.084,.126,vPz.z),side=1.-.62*smoothstep(.016,.040,abs(vPz.x));
  vec3 c=A*(.42+.52*w)*mix(vec3(.22,.08,.07),vec3(1.),deep)*(te>.5?mix(vec3(.62,.42,.35),vec3(1.),side):vec3(side));c*=mix(vec3(.30,.15,.12),vec3(1.),smoothstep(.10,.62,vCo.a));if(vCo.b>.5&&te>.5)c*=vec3(.72,.62,.58);c+=vec3(1.)*pow(nh,30.)*(te>.5?.16:.10)*deep;outgoingLight=shoulder(icy(c));}`;
const CLOTH = `
 {vec3 A=diffuseColor.rgb*uTint;float wh=smoothstep(.55,.9,min(A.r,min(A.g,A.b)));A*=1.-.20*wh;vec3 N=normal,V=normalize(vViewPosition),L=vdir(uKey);float ao=vCo.r,nl=dot(N,L),w=smoothstep(0.,1.,clamp((nl+.12)/1.12,0.,1.));
  vec2 q=vMapUv*uWeave;float fw=max(fwidth(q.x),fwidth(q.y)),k=clamp(1.3-fw*2.2,0.,1.);A*=1.+(sin((q.x+q.y)*6.2832)*.5+sin((q.x-q.y)*3.1416)*.2)*.14*k;
  vec3 ac=pow(vec3(max(ao,.02)),vec3(.85,.95,1.));vec3 c=A*(mix(uGround,uSky,N.y*.5+.5)*1.05*ac*mix(.52,1.03,w)+uKeyC*vec3(1.36,1.30,1.22)*w*mix(.40,1.,smoothstep(.1,.7,ao))+uFillC*1.2*clamp(dot(N,vdir(uFill)),0.,1.)*ac);
  float f=1.-clamp(dot(N,V),0.,1.),lit=smoothstep(.004,.03,dot(A,vec3(.33)));c+=(A*1.5+.03*uRimC*lit)*pow(f,2.)*.30*ac;c+=mix(uRimC*lit,A*3.,.6)*rimOf(N,V,4.)*(.32+.22*uBeat)*ac;outgoingLight=shoulder(icy(c));}`;
const KIND = { Face: ['skin', ''], Skin: ['skin', ''], Mouth: ['mouth', ''], Brows: ['brow', ''], Eyes: ['eye', ''], Hair: ['hair', ''], HairMid: ['hair', ''], HairFar: ['hair', ''], Wisps: ['wisp', ''], Top: ['cloth', '_A'], Legs: ['cloth', '_B'] };   /* by the name of the part: his old paint may already lie on it */
export function dress(T, root, O = {}) {
  const k = { ...K, ...O }, v = a => ({ value: new T.Vector3(...a) }), f = x => ({ value: x }), U = { uKey: v(k.key), uKeyC: v(k.keyC), uFill: v(k.fill), uFillC: v(k.fillC), uSky: v(k.sky), uGround: v(k.ground), uRimC: v(k.rimC), uHairD: v(k.hairD), uHairL: v(k.hairL), uTealD: v(k.tealD), uTealL: v(k.tealL), uIce: f(0), uBeat: f(0), uGold: f(0), uLid: f(0), uPupil: f(1), uIr: f(EYEBALL.iris * 1.22), uEyeL: v(EYEBALL.L), uEyeR: v(EYEBALL.R), uBall: f(EYEBALL.r), uGaze: { value: new T.Vector4(0, 0, 0, 0) }, uSw: v([0, 0, 0]), uSw2: v([0, 0, 0]), uJk: v([0, 0, 0]), uView: { value: new T.Vector2(1, 1) }, uTime: f(0) };
  U.uKey.value.normalize(); U.uFill.value.normalize(); const mats = {}, hair = {};
  root.traverse(o => {
    if (!o.isMesh || !(o.name in KIND)) return; const m0 = o.material, [kind, n] = KIND[o.name], key = n + (o.name || ''); o.receiveShadow = false; o.castShadow = false; if (kind === 'hair' || kind === 'wisp') hair[o.name] = o;
    const m = mats[key] = new T.MeshLambertMaterial({ map: m0.map || null, normalMap: kind === 'cloth' ? m0.normalMap : null, side: kind === 'cloth' || kind === 'mouth' || kind === 'brow' || kind === 'wisp' ? T.DoubleSide : T.FrontSide, toneMapped: false, transparent: kind === 'brow' || kind === 'wisp', depthWrite: kind !== 'brow' && kind !== 'wisp' }); m.name = 'rs_' + kind; m.forceSinglePass = true; if (m.normalMap) { m.normalScale.copy(m0.normalScale); m.normalMap.anisotropy = 4; } if (m.map) { m.map.anisotropy = 8; m.map.needsUpdate = true; }
    if (kind === 'brow') { o.renderOrder = 2; m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -1; } if (kind === 'wisp') o.renderOrder = 3;
    if (kind === 'hair' || kind === 'brow' || kind === 'wisp') m.defines = { USE_UV: '' };
    const cu = { ...U, uGloss: f(/Skin/.test(o.name) ? .35 : 1), uWeave: f(/_A/.test(n) ? 300 : 260), uTint: v(/_A/.test(n) ? [1.0, 1.04, 1.04] : [.90, .915, .93]), uZk: f(k.zk || 1) };
    m.onBeforeCompile = h => { Object.assign(h.uniforms, cu); let Vs = h.vertexShader, F = h.fragmentShader; const pv = [], pf = [COMMON, 'uniform float uGloss,uWeave;uniform vec3 uTint;'];
      if (kind === 'eye') { pv.push('uniform vec4 uGaze;varying vec3 vAx;varying vec3 vUp;varying vec3 vFw;'); pf.push('varying vec3 vAx;varying vec3 vUp;varying vec3 vFw;'); Vs = Vs.replace('#include <uv_vertex>', '#include <uv_vertex>\nfloat eSd=uv.x>.5?1.:-1.;').replace('#include <skinnormal_vertex>', `#include <skinnormal_vertex>
 {vec2 gz=eSd>0.?uGaze.xy:uGaze.zw;gz.x+=.036*eSd;vec3 ax=normalize(vec3(tan(gz.x),tan(gz.y),1.)),uy=vec3(0.,1.,0.),fw=vec3(0.,0.,1.);
 #ifdef USE_SKINNING
 ax=(skinMatrix*vec4(ax,0.)).xyz;uy=(skinMatrix*vec4(uy,0.)).xyz;fw=(skinMatrix*vec4(fw,0.)).xyz;
 #endif
 vAx=normalMatrix*ax;vUp=normalMatrix*uy;vFw=normalMatrix*fw;}`); }
      if (kind === 'skin' || kind === 'cloth' || kind === 'mouth') { pv.push('attribute vec4 color;varying vec4 vCo;varying vec3 vPz;uniform float uZk;'); pf.push('varying vec4 vCo;varying vec3 vPz;'); Vs = Vs.replace('#include <begin_vertex>', '#include <begin_vertex>\nvCo=color;vPz=position*uZk;'); }
      if (kind === 'skin' && o.morphTargetInfluences || kind === 'brow') { /* the lid slides over the ball, it never cuts through it */ const sk = o.skeleton, i = sk.bones.findIndex(b => b.name === 'Head'); h.uniforms.uHq = { value: sk.boneInverses[i].clone().multiply(o.bindMatrix) }; h.uniforms.uHi = { value: h.uniforms.uHq.value.clone().invert() };
        pv.push('uniform mat4 uHq,uHi;uniform vec3 uEyeL,uEyeR;uniform float uBall;'); Vs = Vs.replace('#include <skinning_vertex>', `{vec3 p=(uHq*vec4(transformed,1.)).xyz;for(int e=0;e<2;e++){vec3 c=e==0?uEyeL:uEyeR,d=p-c;float l=length(d),g=uBall*${kind === 'brow' ? '(uv.x>1.5?1.062:.0)' : '1.022'};if(l<g&&l>uBall*.45&&d.z>uBall*.12)p=c+d*(g/l);}transformed=(uHi*vec4(p,1.)).xyz;}\n#include <skinning_vertex>`); }
      if (kind === 'hair' || kind === 'wisp') { pv.push('attribute vec3 _tan;attribute vec4 color;varying vec3 vTan;varying vec4 vHc;varying float vTn;varying vec3 vTnN;uniform vec3 uSw,uSw2;uniform vec2 uView;uniform float uTime;'); pf.push('varying vec3 vTan;varying vec4 vHc;varying float vTn;varying vec3 vTnN;'); Vs = Vs.replace('#include <skinnormal_vertex>', `#include <skinnormal_vertex>
 {vec3 tn=_tan;
 #ifdef USE_SKINNING
 tn=(skinMatrix*vec4(tn,0.)).xyz;
 #endif
 vTan=normalMatrix*tn;vHc=color;vTnN=normalize(normalMatrix*objectNormal);}`).replace('#include <project_vertex>', `#include <project_vertex>
 {float gr=floor(color.b*5.)/5.,a=color.a*(.70+.6*fract(color.b*7.3));vec3 sw=mix(uSw,uSw2,gr)*a;mvPosition.xyz+=(viewMatrix*vec4(sw,0.)).xyz;gl_Position=projectionMatrix*mvPosition;vTn=1.;
 ${kind === 'wisp' ? `vec4 c2=projectionMatrix*(mvPosition+vec4(normalize(vTan)*.004,0.));vec2 dr=(c2.xy/c2.w-gl_Position.xy/gl_Position.w)*uView;dr=normalize(dr+vec2(1e-6,0.));float want=.00042*projectionMatrix[1][1]*uView.y*.5/gl_Position.w,wd=max(want,1.5);vTn=clamp(want/wd*1.25,0.,1.);gl_Position.xy+=vec2(-dr.y,dr.x)*uv.x*wd/uView*gl_Position.w;` : ''}}`); }
      if (kind === 'cloth') { pv.push('uniform vec3 uJk;'); h.uniforms.uJk = U.uJk; Vs = Vs.replace('#include <project_vertex>', '#include <project_vertex>\nif(color.b>.004){mvPosition.xyz+=(viewMatrix*vec4(uJk*color.b,0.)).xyz;gl_Position=projectionMatrix*mvPosition;}'); }   /* the jacket comes late */
      if (kind === 'brow') Vs = Vs.replace('#include <project_vertex>', '#include <project_vertex>\nif(uv.x>1.5){vec3 q=mvPosition.xyz;q*=1.-.0052/max(.05,length(q));gl_Position=projectionMatrix*vec4(q,1.);}');   /* the lash band lies in front of the fold of the lid */
      pv.push('varying float vWy;'); Vs = Vs.replace('#include <project_vertex>', '#include <project_vertex>\nvWy=(modelMatrix*vec4(transformed,1.)).y;');
      h.vertexShader = Vs.replace('#include <common>', '#include <common>\n' + pv.join('\n'));
      h.fragmentShader = F.replace('#include <common>', '#include <common>\n' + pf.join('\n')).replace('#include <lights_lambert_fragment>', '').replace('#include <lights_fragment_begin>', '').replace('#include <lights_fragment_maps>', '').replace('#include <lights_fragment_end>', '').replace('#include <opaque_fragment>', { skin: SKIN, eye: EYE, hair: HAIR, cloth: CLOTH, mouth: MOUTH, brow: BROW, wisp: WISP }[kind] + '\n#include <opaque_fragment>'); };
    m.customProgramCacheKey = () => 'riostar-' + kind; o.material = m;
  });
  /* three levels of the hair by how many dots he gets on the glass; loose hairs only when a dot can carry them */
  let L = -1; const lod = dots => { const w = dots > 300 ? 0 : dots > 120 ? 1 : 2; if (w === L) return L; L = w; const s = (n, x) => { if (hair[n]) hair[n].visible = x; }; s('Hair', w === 0); s('HairMid', w === 1); s('HairFar', w === 2); s('Wisps', w === 0); return L; }; lod(999);
  /* only the half of the locks that the camera can see is drawn: the triangles lie sorted round the head, twice, so every view is one piece of the list */
  const H = hair.Hair; let NT = 0, SE = null; if (H) { const g = H.geometry, I = g.index, P = g.attributes.position, n = I.count / 3, A = new Float32Array(n), S = 48, c = [0, 0]; const lo = [9e9, 9e9], hi = [-9e9, -9e9]; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); lo[0] = Math.min(lo[0], x); hi[0] = Math.max(hi[0], x); lo[1] = Math.min(lo[1], z); hi[1] = Math.max(hi[1], z); } c[0] = (lo[0] + hi[0]) / 2; c[1] = (lo[1] + hi[1]) / 2;
    const cnt = new Uint32Array(S + 1), at = new Uint8Array(n); for (let t = 0; t < n; t++) { let x = 0, z = 0; for (let k = 0; k < 3; k++) { const v = I.getX(t * 3 + k); x += P.getX(v); z += P.getZ(v); } at[t] = Math.min(S - 1, Math.floor((Math.atan2(x / 3 - c[0], z / 3 - c[1]) / (2 * Math.PI) + .5) * S)); cnt[at[t] + 1]++; } for (let s = 0; s < S; s++) cnt[s + 1] += cnt[s]; const pos = cnt.slice(), out = new (P.count > 65535 ? Uint32Array : Uint16Array)(n * 6); for (let t = 0; t < n; t++) { const p = pos[at[t]]++; for (let k = 0; k < 3; k++) out[p * 3 + k] = out[(p + n) * 3 + k] = I.getX(t * 3 + k); } g.setIndex(new T.BufferAttribute(out, 1)); g.setDrawRange(0, n * 3); NT = n; SE = cnt; }
  const seen = (az, half = 2.13) => { if (!H) return; const S = 48, a = Math.floor(((az - half) / (2 * Math.PI) + .5) * S), w = Math.ceil(half * 2 / (2 * Math.PI) * S) + 1; if (w >= S) { H.geometry.setDrawRange(0, NT * 3); return; } const s = ((a % S) + S) % S, e = s + w, p0 = SE[s], p1 = e <= S ? SE[e] : NT + SE[e - S]; H.geometry.setDrawRange(p0 * 3, (p1 - p0) * 3); };
  return { U, mats, lod, hair, seen };
}
