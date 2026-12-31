/* THE LOOK OF RIO (31 Dec 2026, lane n33). Same road as the new Nova (realface.js, lane n32), own file, own numbers: his own light, no lamps of the scene, every material one small program made for a phone.
   skin (light goes a little into it, oil light on nose and cheeks), eyes (amber, worked out per pixel, they turn by uGaze), curls (strands, shine band, teal tips, they swing), brows and lashes (hair by hair, soft edge), mouth, cloth.
   dress(T, root) -> { U, mats }. U.uGaze = [x, y] per eye (radians), U.uSw = how far the curls lag behind, U.uLid = lid shade. */
export const K = { key: [-.50, .50, .70], keyC: [1.02, .93, .82], fill: [.80, .10, .58], fillC: [.30, .27, .38], sky: [.52, .48, .55], ground: [.42, .29, .24], rimC: [1.0, .84, .86], hairD: [.0032, .0018, .0016], hairL: [.0145, .0068, .0046], tealD: [.000, .040, .060], tealL: [.007, .215, .265] };
const COMMON = `
uniform vec3 uKey,uKeyC,uFill,uFillC,uSky,uGround,uRimC,uHairD,uHairL,uTealD,uTealL;uniform float uIce,uBeat,uGold,uLid;uniform vec4 uGaze;
vec3 vdir(vec3 w){return normalize((viewMatrix*vec4(w,0.)).xyz);}
vec3 shoulder(vec3 c){return mix(c,1.-exp(-(c-.66)/.34)*.34,step(.66,c));}
vec3 icy(vec3 c){float l=dot(c,vec3(.3,.59,.11));c=mix(c,mix(c,l*vec3(.78,.95,1.22),.42),uIce);return c*(1.+uGold*vec3(.10,.07,.0));}
float hs1(float n){return fract(sin(n*91.17)*43758.5453);}
float ln1(float x,float y){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);float a=hs1(i),b=hs1(i+1.);return mix(a+.18*sin(y*3.+a*40.),b+.18*sin(y*3.+b*40.),f);}
float rimOf(vec3 N,vec3 V,float p){float f=1.-clamp(dot(N,V),0.,1.);return pow(f,p)*(.25+.75*smoothstep(-.2,.75,N.y+.5*abs(N.x)));}
`;
const SKIN = `
 {vec3 A=diffuseColor.rgb,N=normal,V=normalize(vViewPosition),L=vdir(uKey);float nl=dot(N,L),w=smoothstep(0.,1.,clamp((nl+.36)/1.36,0.,1.));
  vec3 sh=pow(A,vec3(1.03,1.10,1.15))*vec3(.86,.72,.66);                                                     /* the shade of warm skin keeps its colour */
  vec3 c=sh*mix(uGround,uSky,N.y*.5+.5)*1.02+A*uKeyC*w*1.10+A*uFillC*clamp(dot(N,vdir(uFill))*.6+.4,0.,1.);
  float term=exp(-pow((nl+.02)/.24,2.));c+=A*vec3(.24,.075,.03)*term;                                       /* light that went through the skin */
  vec3 H=normalize(L+V),H2=normalize(vdir(uFill)+V);float nh=clamp(dot(N,H),0.,1.),fr=pow(1.-clamp(dot(N,V),0.,1.),4.);
  float dark=smoothstep(.03,.16,A.g);c+=vec3(1.,.90,.78)*(pow(nh,13.)*.062+pow(nh,58.)*.07*uGloss)*dark*smoothstep(-.1,.3,nl);c+=vec3(.72,.78,1.)*pow(clamp(dot(N,H2),0.,1.),22.)*.055*dark;
  c+=mix(uRimC,A*2.,.45)*rimOf(N,V,3.2)*(.62+.25*uBeat)*mix(.35,1.,dark);outgoingLight=shoulder(icy(c));}`;
const EYE = `
 {vec3 n=normalize(vNormal),A=normalize(vAx),Y=normalize(vUp-A*dot(vUp,A)),X=cross(Y,A),V=normalize(vViewPosition),F=normalize(vFw);vec2 q=vec2(dot(n,X),dot(n,Y))*(dot(n,A)>0.?1.:9.);
  vec2 v2=vec2(dot(V,X),dot(V,Y));float R=.505,r=length(q)/R;vec2 p=q-v2*.10*(1.-smoothstep(.55,1.02,r));float f=length(p)/R,an=atan(p.y,p.x),px=fwidth(r)*1.1+.010;  /* the iris lies behind the clear front */
  float fk=clamp(1.-fwidth(an)*12.,0.,1.),fib=(sin(an*31.+sin(an*7.)*2.)*.5+sin(an*53.+2.)*.3+sin(an*17.+1.)*.45)*fk;
  float lo=clamp(.54-.66*p.y/R+.12*fib,0.,1.);vec3 g=mix(vec3(.145,.040,.004),vec3(.60,.195,.010),lo);          /* amber: deep on top, honey below */
  g=mix(g,vec3(.98,.47,.06),exp(-pow((f-.63)/.09,2.))*(.17+.20*fib));g+=vec3(.34,.15,.012)*exp(-dot(p/R-vec2(.10,-.60),p/R-vec2(.10,-.60))/.11);
  g=mix(g,vec3(.050,.014,.004),smoothstep(.74,.98,f));g=mix(vec3(.006,.004,.004),g,smoothstep(.50-px,.50+px*1.8,f));
  vec3 w=mix(vec3(.93,.90,.87),vec3(.70,.50,.44),smoothstep(.52,1.0,length(q)));w*=.86+.14*clamp(dot(n,vdir(uKey))*.5+.6,0.,1.);
  vec3 c=mix(g,w,smoothstep(1.-px*1.4,1.+px*1.2,r));
  float top=dot(n,normalize(vUp-F*dot(vUp,F)))+uLid*.5;c*=mix(vec3(1.),vec3(.34,.25,.27),smoothstep(.05,.47,top));c*=mix(vec3(1.),vec3(.86,.70,.64),smoothstep(-.30,-.46,top)); /* soft shade under the lid */
  vec3 Rv=reflect(-V,n);vec2 h=vec2(dot(n,cross(normalize(vUp-F*dot(vUp,F)),F)),dot(n,normalize(vUp-F*dot(vUp,F))))/R-vec2(uGaze.x,uGaze.y)*.55/R;
  float d1=length((h-vec2(-.34,.36))*vec2(1.,1.08)),d2=length(h-vec2(.36,-.34));c=mix(c,vec3(1.,.99,.96),1.-smoothstep(.215-px,.215+px,d1));c=mix(c,vec3(1.,.93,.78),.62*(1.-smoothstep(.085-px,.085+px,d2)));
  outgoingLight=icy(c);}`;
const HAIR = `
 {vec3 N=normal,V=normalize(vViewPosition),L=vdir(uKey),T=normalize(vTan);float u=vUv.x,y=vUv.y,fw=fwidth(vUv.x)+1e-5,k1=clamp(1.6-fw*22.,0.,1.),k2=clamp(1.5-fw*60.,0.,1.);
  float n1=ln1(u*9.+y*.5,y*.8),n2=ln1(u*31.+y*.9+7.,y*1.2),n3=ln1(u*77.+3.,y*1.7),st=clamp(.5+(n1-.5)*.30+(n2-.5)*.60*k1+(n3-.5)*.60*k2,0.,1.);
  float te=smoothstep(.22,.62,vHc.g+(n2-.5)*.34*k1+(n1-.5)*.20);vec3 D=mix(uHairD,uTealD,te),G=mix(uHairL,uTealL,te)*(.82+.36*vHc.b);float sh=vHc.r;
  vec3 A=mix(D,G,smoothstep(.05,.98,st))*mix(.10,1.,sh);float nl=dot(N,L),w=smoothstep(0.,1.,clamp((nl+.45)/1.45,0.,1.));
  vec3 c=A*(uSky*.95+uKeyC*1.38*w+uFillC*1.0*clamp(dot(N,vdir(uFill))*.6+.4,0.,1.));
  vec3 T1=normalize(T+N*(st*.46-.26)),T2=normalize(T+N*(st*.5+.05)),H=normalize(L+vec3(0.,.22,0.)+V);float a=dot(T1,H),b=dot(T2,H),s1=pow(max(0.,1.-a*a),46.),s2=pow(max(0.,1.-b*b),8.),vis=smoothstep(-.15,.6,nl)*mix(.25,1.,sh);
  c+=mix(vec3(.50,.35,.27),vec3(.34,.80,.86),te)*s1*vis*(.03+.26*st);c+=mix(vec3(.20,.105,.065),vec3(.02,.36,.42),te)*s2*vis*.30;          /* the shine band across every lock */
  float r=rimOf(N,V,2.3);c+=mix(uRimC*vec3(.62,.44,.38),vec3(.20,.85,.95),te)*r*(.20+.22*uBeat)*mix(.2,1.,sh);outgoingLight=shoulder(icy(c));}`;
const BROW = `
 {vec3 V=normalize(vViewPosition);float u=vUv.x,v=vUv.y*2.-1.,al;vec3 c;
  if(u>1.5){u-=2.;al=smoothstep(1.02,.55,abs(vUv.y-.42)*1.7)*smoothstep(0.,.10,u);float s=.5+.5*sin(u*150.);al*=mix(1.,.45+.55*s,smoothstep(.55,1.,vUv.y)*clamp(1.4-fwidth(u)*70.,0.,1.));c=vec3(.012,.006,.005);}
  else{float fu=fwidth(u)+1e-5,k=clamp(1.6-fu*70.,0.,1.),lean=u*46.-v*mix(1.4,4.2,u)-v*v*.8,h1=ln1(lean,v*1.2),h2=ln1(lean*2.3+9.,v*1.7),st=.5+(h1-.5)*.8*k+(h2-.5)*.5*k;
   float e=1.-abs(v),en=smoothstep(.0,.13,u-.05*v*v-.035*max(v,0.)+.03*(h1-.5))*smoothstep(1.,.93,u);al=smoothstep(.02,.40,e+(st-.5)*.20)*en;al=mix(al,al*(.80+.35*st),.7);
   float w=clamp(dot(normal,vdir(uKey))*.5+.55,0.,1.);c=mix(vec3(.007,.004,.003),vec3(.030,.015,.011),st)*(.55+.85*w);c+=vec3(.16,.10,.075)*pow(clamp(dot(normal,normalize(vdir(uKey)+V)),0.,1.),12.)*st*.35;}
  if(al<.02)discard;diffuseColor.a=al;outgoingLight=icy(c);}`;
const MOUTH = `
 {vec3 N=normal*(gl_FrontFacing?1.:1.),V=normalize(vViewPosition);float w=clamp(dot(N,vdir(uKey))*.45+.6,0.,1.),nh=clamp(dot(N,normalize(vdir(uKey)+V)),0.,1.),te=step(.5,vMc.r),tg=step(.5,vMc.g);
  vec3 A=te>.5?vec3(.90,.86,.79):tg>.5?vec3(.62,.155,.135):vec3(.40,.085,.080);float deep=smoothstep(.082,.128,vDz),side=1.-.55*smoothstep(.014,.034,abs(vDx));
  vec3 c=A*(.50+.62*w)*mix(vec3(.34,.13,.11),vec3(1.),deep)*(te>.5?mix(vec3(.70,.46,.40),vec3(1.),side):vec3(side));if(vMc.b>.5&&te>.5)c*=vec3(.80,.72,.68);c+=vec3(1.)*pow(nh,34.)*(te>.5?.22:.14)*deep;outgoingLight=shoulder(icy(c));}`;
const CLOTH = `
 {vec3 A=diffuseColor.rgb*uTint;A*=1.-.22*smoothstep(.55,.9,min(A.r,min(A.g,A.b)));vec3 N=normal,V=normalize(vViewPosition),L=vdir(uKey);float nl=dot(N,L),w=smoothstep(0.,1.,clamp((nl+.26)/1.26,0.,1.));
  vec2 q=vMapUv*uWeave;float fw=max(fwidth(q.x),fwidth(q.y)),k=clamp(1.3-fw*2.2,0.,1.);A*=1.+(sin((q.x+q.y)*6.2832)*.5+sin((q.x-q.y)*3.1416)*.2)*.13*k;
  vec3 c=A*(mix(uGround,uSky,N.y*.5+.5)*1.02+uKeyC*1.20*w+uFillC*clamp(dot(N,vdir(uFill)),0.,1.));vec3 H=normalize(L+V);c+=(A*.6+.05)*pow(clamp(dot(N,H),0.,1.),14.)*.26;
  float f=1.-clamp(dot(N,V),0.,1.),lit=smoothstep(.004,.03,dot(A,vec3(.33)));c+=(A*1.4+.04*uRimC*lit)*pow(f,2.2)*.26;c+=mix(uRimC*lit,A*3.,.55)*rimOf(N,V,4.)*(.40+.25*uBeat);outgoingLight=shoulder(icy(c));}`;
export function dress(T, root, O = {}) {
  const k = { ...K, ...O }, v = a => ({ value: new T.Vector3(...a) }), f = x => ({ value: x }), U = { uKey: v(k.key), uKeyC: v(k.keyC), uFill: v(k.fill), uFillC: v(k.fillC), uSky: v(k.sky), uGround: v(k.ground), uRimC: v(k.rimC), uHairD: v(k.hairD), uHairL: v(k.hairL), uTealD: v(k.tealD), uTealL: v(k.tealL), uIce: f(0), uBeat: f(0), uGold: f(0), uLid: f(0), uGaze: { value: new T.Vector4(0, 0, 0, 0) }, uSw: v([0, 0, 0]) };
  U.uKey.value.normalize(); U.uFill.value.normalize(); const mats = {};
  root.traverse(o => {
    if (!o.isMesh) return; const m0 = o.material, n = m0.name, kind = /eye/.test(n) ? 'eye' : /hair/.test(n) ? 'hair' : /mouth/.test(n) ? 'mouth' : /brow/.test(n) ? 'brow' : /skin/.test(n) ? 'skin' : 'cloth', key = n + (o.name || ''); o.receiveShadow = false; o.castShadow = false;
    const m = mats[key] = new T.MeshLambertMaterial({ map: m0.map || null, normalMap: kind === 'cloth' ? m0.normalMap : null, side: kind === 'cloth' || kind === 'mouth' || kind === 'brow' ? T.DoubleSide : T.FrontSide, toneMapped: false, transparent: kind === 'brow', depthWrite: kind !== 'brow' }); m.name = 'rx_' + kind; m.forceSinglePass = true; if (m.normalMap) { m.normalScale.copy(m0.normalScale); m.normalMap.anisotropy = 4; } if (m.map) { m.map.anisotropy = 8; m.map.needsUpdate = true; }
    if (kind === 'brow') { o.renderOrder = 2; m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -1; }
    if (kind === 'hair' || kind === 'brow') m.defines = { USE_UV: '' };
    const cu = { ...U, uGloss: f(/Skin/.test(o.name) ? .35 : 1), uWeave: f(/_A/.test(n) ? 300 : 260), uTint: v(/_A/.test(n) ? [1.0, 1.06, 1.06] : [1.05, 1.02, .98]) };
    m.onBeforeCompile = h => { Object.assign(h.uniforms, cu); let V = h.vertexShader, F = h.fragmentShader; const pv = [], pf = [COMMON, 'uniform float uGloss,uWeave;uniform vec3 uTint;'];
      if (kind === 'eye') { pv.push('uniform vec4 uGaze;varying vec3 vAx;varying vec3 vUp;varying vec3 vFw;'); pf.push('varying vec3 vAx;varying vec3 vUp;varying vec3 vFw;'); V = V.replace('#include <uv_vertex>', '#include <uv_vertex>\nfloat eSd=uv.x>.5?1.:-1.;').replace('#include <skinnormal_vertex>', `#include <skinnormal_vertex>
 {vec2 gz=eSd>0.?uGaze.xy:uGaze.zw;gz.x+=.045*eSd;vec3 ax=normalize(vec3(tan(gz.x),tan(gz.y),1.)),uy=vec3(0.,1.,0.),fw=vec3(0.,0.,1.);
 #ifdef USE_SKINNING
 ax=(skinMatrix*vec4(ax,0.)).xyz;uy=(skinMatrix*vec4(uy,0.)).xyz;fw=(skinMatrix*vec4(fw,0.)).xyz;
 #endif
 vAx=normalMatrix*ax;vUp=normalMatrix*uy;vFw=normalMatrix*fw;}`); }
      if (kind === 'hair') { pv.push('attribute vec3 _tan;attribute vec4 color;varying vec3 vTan;varying vec4 vHc;uniform vec3 uSw;'); pf.push('varying vec3 vTan;varying vec4 vHc;'); V = V.replace('#include <skinnormal_vertex>', `#include <skinnormal_vertex>
 {vec3 tn=_tan;
 #ifdef USE_SKINNING
 tn=(skinMatrix*vec4(tn,0.)).xyz;
 #endif
 vTan=normalMatrix*tn;vHc=color;}`).replace('#include <project_vertex>', '#include <project_vertex>\n{float a=color.a*(.75+.5*fract(color.b*7.3));mvPosition.xyz+=(viewMatrix*vec4(uSw*a,0.)).xyz;gl_Position=projectionMatrix*mvPosition;}'); }
      if (kind === 'mouth') { pv.push('attribute vec4 color;varying vec4 vMc;varying float vDz;varying float vDx;'); pf.push('varying vec4 vMc;varying float vDz;varying float vDx;'); V = V.replace('#include <begin_vertex>', '#include <begin_vertex>\nvMc=color;vDz=position.z*uZk;vDx=position.x*uZk;'); pv.push('uniform float uZk;'); h.uniforms.uZk = { value: k.zk || 1 }; }
      h.vertexShader = V.replace('#include <common>', '#include <common>\n' + pv.join('\n'));
      h.fragmentShader = F.replace('#include <common>', '#include <common>\n' + pf.join('\n')).replace('#include <lights_lambert_fragment>', '').replace('#include <lights_fragment_begin>', '').replace('#include <lights_fragment_maps>', '').replace('#include <lights_fragment_end>', '').replace('#include <opaque_fragment>', { skin: SKIN, eye: EYE, hair: HAIR, cloth: CLOTH, mouth: MOUTH, brow: BROW }[kind] + '\n#include <opaque_fragment>'); };
    m.customProgramCacheKey = () => 'riolook-' + kind; o.material = m;
  });
  return { U, mats };
}
