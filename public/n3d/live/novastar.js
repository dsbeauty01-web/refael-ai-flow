/* THE LOOK OF NEW NOVA, STAR (31 Dec 2026, lane n36; grown from live/realface.js of lanes n32 and n34, which stays as it is). Used by mods/star.js, page key: "mods+": ["star"].
   New here: lids that never go through the eyeball (half blinks are clean), a pupil that answers (uPupil), light in the skin, hair.
   (n32) Her own light, made for a phone: no light from the scene, no reflections of the room, no shadow map on her. Every material is one small program:
   skin (warm key, soft terminator with blood colour, blush stays warm in the shade), eyes (iris worked out per pixel, so it is sharp at every size), hair (two shine bands along the strand), cloth (weave + folds).
   Lamps: a warm key from the front left, a soft lilac fill, a pink-white edge from behind. All numbers in K. Used by mods/real.js when the page json has "real": { "face": 1 }. */
export const K = { key: [-.56, .52, .64], keyC: [1.07, .96, .85], fill: [.75, .12, .65], fillC: [.30, .26, .36], sky: [.50, .46, .54], ground: [.40, .27, .25], rimC: [1.0, .80, .92], hairD: [.052, .003, .020], hairL: [.345, .020, .088], hairT: [.660, .085, .190], exp: 1 };
const COMMON = `
uniform vec3 uHairD,uHairL,uHairT;uniform vec3 uKey,uKeyC,uFill,uFillC,uSky,uGround,uRimC;uniform float uIce,uBeat,uPupil;
float gRim=1.;   /* [n34] the hole under the arm and the inside of cloth get no bright edge */
vec3 vdir(vec3 w){return normalize((viewMatrix*vec4(w,0.)).xyz);}
vec3 shoulder(vec3 c){return mix(c,1.-exp(-(c-.62)/.38)*.38,step(.62,c));}
vec3 icy(vec3 c){float l=dot(c,vec3(.3,.59,.11));return mix(c,mix(c,l*vec3(.78,.95,1.22),.42),uIce);}
float hs1(float n){return fract(sin(n*91.17)*43758.5453);}float ln1(float x,float y){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);float a=hs1(i),b=hs1(i+1.);return mix(a+.18*sin(y*3.+a*40.),b+.18*sin(y*3.+b*40.),f);}
float rimOf(vec3 N,vec3 V,float p){float f=1.-clamp(dot(N,V),0.,1.);return pow(f,p)*(.30+.70*smoothstep(-.2,.75,N.y+.45*abs(N.x)));}
`;
const SKIN = `
 {vec3 A=diffuseColor.rgb,N=normal,V=normalize(vViewPosition),L=vdir(uKey);float nl=dot(N,L),w=clamp((nl+.20)/1.20,0.,1.);w=smoothstep(0.,1.,w);
  vec3 sh=pow(A,vec3(1.06,1.24,1.30))*vec3(.74,.60,.60);                                            /* shade of skin = more colour, not grey */
  vec3 c=mix(sh*(uSky*1.10+.09),A*(uKeyC+uSky*.20),w);c+=A*A*uFillC*clamp(dot(N,vdir(uFill))*.6+.4,0.,1.)*.45;c+=A*vec3(.20,.035,.02)*exp(-pow((nl+.02)/.26,2.))*.42;   /* light that comes through the skin */
  c+=A*uGround*clamp(-N.y,0.,1.)*.28;vec3 H=normalize(L+V);float nh=clamp(dot(N,H),0.,1.);c+=vec3(1.,.93,.84)*(pow(nh,22.)*.050+pow(nh,80.)*.055)*uGloss*smoothstep(.03,.14,A.g);
  float r=rimOf(N,V,3.4);c+=mix(uRimC,A*1.5,.60)*r*.46*smoothstep(.03,.14,A.g);outgoingLight=shoulder(icy(c));}`;
const EYE = `
 {vec3 n=normalize(vNormal),A=normalize(vAx),Y=normalize(vUp-A*dot(vUp,A)),X=cross(Y,A),V=normalize(vViewPosition);vec2 q=vec2(dot(n,X),dot(n,Y))*(dot(n,A)>0.?1.:9.);
  vec2 v2=vec2(dot(V,X),dot(V,Y));float R=.462,r=length(q)/R;vec2 p=q-v2*.075*(1.-smoothstep(.6,1.02,r));float pu=.58*uPupil,f=length(p)/R,an=atan(p.y,p.x),px=fwidth(r)*1.1+.012;           /* the iris lies a little behind the clear front */
  float fib=sin(an*37.+sin(an*7.)*2.)*.5+sin(an*61.+2.)*.3+sin(an*23.+1.)*.4;float fk=clamp(1.-fwidth(an)*14.,0.,1.);fib*=fk;
  vec3 g=mix(vec3(.014,.080,.022),vec3(.120,.310,.055),clamp(.56-.62*p.y/R+.13*fib,0.,1.));g=mix(g,vec3(.52,.62,.16),exp(-pow((f-.67)/.10,2.))*(.26+.2*fib));                    /* deep on top, light below */
  g+=vec3(.10,.17,.03)*exp(-dot(p/R-vec2(-.15,-.62),p/R-vec2(-.15,-.62))/.10);g=mix(g,vec3(.010,.040,.022),smoothstep(.68,.95,f));g=mix(vec3(.006,.006,.009),g,smoothstep(pu-px,pu+px*1.6,f));
  float side=abs(n.x);vec3 w=mix(vec3(.90,.87,.88),vec3(.66,.50,.52),smoothstep(.42,.95,length(q)));vec3 c=mix(g,w,smoothstep(1.-px*1.3,1.+px*1.3,r));
  float top=dot(n,Y);c*=mix(vec3(1.),vec3(.40,.33,.42),smoothstep(.06,.46,top+.12*side));c*=mix(vec3(1.),vec3(.86,.74,.74),smoothstep(-.26,-.42,top));c*=1.06;
  vec2 h=(q-v2*.12)/R;float d1=length(h-vec2(.34,.36)),d2=length(h-vec2(-.36,-.40));c=mix(c,vec3(1.),1.-smoothstep(.185-px,.185+px,d1));c=mix(c,vec3(.95,1.,.92),.70*(1.-smoothstep(.075-px,.075+px,d2)));
  c+=vec3(.10,.10,.13)*smoothstep(.55,.0,length(h-vec2(-.1,.62))) ;outgoingLight=icy(c);}`;
const HAIR = `
 {vec3 N=normalize(normal),V=normalize(vViewPosition),L=vdir(uKey),T=normalize(vTan);bool fi=vFi.x>.001;vec2 q=vUv;float fw=fwidth(q.x)+1e-5;          /* fine strands along every lock, made here: sharp at every size, they fade out before they could flicker */
  float u=q.x+.06*sin(q.y*2.1+q.x*3.),n1=ln1(u*7.,q.y*.7),n2=ln1(u*21.+7.,q.y*1.1),n3=ln1(u*58.+3.,q.y*1.7),k1=clamp(1.5-fw*7.*1.3,0.,1.),k2=clamp(1.5-fw*21.*1.3,0.,1.),k3=clamp(1.5-fw*58.*1.3,0.,1.),st=fi?.75:clamp(.5+(n1-.5)*.42*k1+(n2-.5)*.55*k2+(n3-.5)*.50*k3+(vFi.y-.5)*.34,0.,1.);
  vec3 A=mix(uHairD,uHairL,smoothstep(.06,.95,st))*mix(vec3(.16,.10,.16),vec3(1.),vShade);float tp=smoothstep(.25,1.,vTip+(n1-.5)*.30+(vFi.y-.5)*.25);A=mix(A,mix(uHairL*1.1,uHairT,smoothstep(.1,.9,st))*(.35+.65*vShade),tp*.72);
  float nl=dot(N,L),w=smoothstep(0.,1.,clamp((nl+.55)/1.55,0.,1.));vec3 c=A*(uSky*vec3(.92,.66,.92)*.80+uKeyC*1.10*w+uFillC*.8*clamp(dot(N,vdir(uFill)),0.,1.));
  vec3 T1=normalize(T+N*(st*.40-.26)),T2=normalize(T+N*(st*.46-.04)),H=normalize(L+vec3(0.,.25,0.)+V);float a=dot(T1,H),b=dot(T2,H),s1=pow(max(0.,1.-a*a),44.),s2=pow(max(0.,1.-b*b),7.),vis=smoothstep(-.2,.6,nl)*vShade*vShade;
  c+=vec3(1.,.44,.60)*s1*vis*(.03+.46*st*st);c+=vec3(.86,.13,.30)*s2*vis*.20;                        /* the shine breaks up in the strands: a painted band, not wet clay */
  float r=gl_FrontFacing?rimOf(N,V,2.4):0.;c*=gl_FrontFacing?1.:.45;c+=mix(uRimC,vec3(1.,.26,.52),.72)*r*(.24+.22*uBeat)*smoothstep(.45,1.,vShade);
  if(fi){c=mix(uHairL*1.45,uHairT*1.12,.3+.7*vTip)*.86;diffuseColor.a=vFi.x*.85;}
  else{float e=abs(dot(N,V));diffuseColor.a=clamp(.55+smoothstep(-.02,.22,e+(n3-.5)*.30*k3+(n2-.5)*.26*k2)*1.0,0.,1.);}
  diffuseColor.a*=1.-.85*smoothstep(.90,1.,vTip);outgoingLight=shoulder(icy(c));}`;
const CLOTH = `
 {vec3 A=diffuseColor.rgb,N=normal,V=normalize(vViewPosition),L=vdir(uKey);float nl=dot(N,L),w=smoothstep(0.,1.,clamp((nl+.28)/1.28,0.,1.));
  vec2 q=vMapUv*uWeave;float fw=max(fwidth(q.x),fwidth(q.y)),k=clamp(1.3-fw*2.2,0.,1.);float tw=sin((q.x+q.y)*6.2832)*.5+sin((q.x-q.y)*3.1416)*.2;A*=1.+tw*.17*k;
  vec3 c=A*(mix(uGround,uSky,N.y*.5+.5)*1.12+uKeyC*1.22*w+uFillC*clamp(dot(N,vdir(uFill)),0.,1.));vec3 H=normalize(L+V);c+=A*pow(clamp(dot(N,H),0.,1.),9.)*.22;
  float f=1.-clamp(dot(N,V),0.,1.),lit=smoothstep(.004,.03,dot(diffuseColor.rgb,vec3(.33)));if(!gl_FrontFacing)gRim=0.;gRim*=1.-.6*uIce;c+=(A*1.5+.05*uRimC*lit)*pow(f,2.2)*.30*gRim;c+=mix(uRimC*lit,A*3.,.55)*rimOf(N,V,4.2)*.45*gRim;outgoingLight=shoulder(icy(c));}`;
const MOUTH = `
 {vec3 A=diffuseColor.rgb,N=normal,V=normalize(vViewPosition);float deep=smoothstep(.034,.070,vDeep),w=clamp(dot(N,vdir(uKey))*.5+.5,0.,1.);vec3 c=A*(.66+.52*w)*mix(vec3(.44,.13,.12),vec3(1.),deep);float nh=clamp(dot(N,normalize(vdir(uKey)+V)),0.,1.);c+=pow(nh,40.)*.16*deep*smoothstep(.2,.6,A.g);c*=mix(vec3(1.),mix(vec3(.66,.40,.36),vec3(1.),smoothstep(.0290,.0150,abs(vPx))),smoothstep(.3,.6,A.g));c*=1.-.12*smoothstep(.80,1.,abs(cos(3.1416*vPx/.0066)))*smoothstep(.45,.7,A.g);outgoingLight=shoulder(icy(c));}`;   /* teeth, tongue, lashes: darker the deeper they sit */
export function dress(T, root, SEC, O = {}) {
  const k = { ...K, ...O }, v = a => ({ value: new T.Vector3(...a) }), U = { uKey: v(k.key), uKeyC: v(k.keyC), uFill: v(k.fill), uFillC: v(k.fillC), uSky: v(k.sky), uGround: v(k.ground), uRimC: v(k.rimC), uHairD: v(k.hairD), uHairL: v(k.hairL), uHairT: v(k.hairT), uIce: { value: 0 }, uBeat: { value: 0 }, uPupil: { value: 1 }, uEL: v([0, 0, 0]), uER: v([0, 0, 0]), uFw: v([0, 0, 1]), uRad: { value: 0 }, uLid: { value: 0 }, uSw: v([0, 0, 0]), uAA: { value: 1 }, uAir: { value: .0019 }, uTm: { value: 0 }, uRes: { value: new T.Vector2(800, 1400) } }; U.uKey.value.normalize(); U.uFill.value.normalize(); const mats = {};
  root.traverse(o => {
    if (!o.isMesh) return; const m0 = o.material, n = m0.name, kind = o.morphTargetDictionary && !/fc/.test(n) ? 'mouth' : /fc|hand/.test(n) ? 'skin' : /eye/.test(n) ? 'eye' : /lk/.test(n) ? 'hair' : 'cloth', sec = !!o.geometry.attributes._sec; o.receiveShadow = false; if (kind === 'eye') o.castShadow = false; const key = n + kind + sec;
    if (!mats[key]) {
      const m = mats[key] = new T.MeshLambertMaterial({ map: kind === 'eye' || kind === 'hair' ? null : m0.map, normalMap: kind === 'cloth' ? m0.normalMap : null, side: kind === 'cloth' || kind === 'mouth' || kind === 'hair' ? T.DoubleSide : T.FrontSide, toneMapped: false }); m.name = n; m.forceSinglePass = true; if (m.normalMap) { m.normalScale.copy(m0.normalScale); m.normalMap.anisotropy = 4; } if (m.map) { m.map.anisotropy = 8; m.map.needsUpdate = true; }
      if (kind === 'hair') { m.defines = { USE_UV: '' }; m.alphaToCoverage = true; }
      const cu = { ...U, uGloss: { value: /hand/.test(n) ? .5 : 1 }, uWeave: { value: /_A/.test(n) ? 300 : 260 } };
      m.onBeforeCompile = h => { Object.assign(h.uniforms, cu, sec ? SEC : {}); let V = h.vertexShader, F = h.fragmentShader; const pv = [], pf = [COMMON, 'uniform float uGloss,uWeave;'];
        if (kind === 'eye') { pv.push('varying vec3 vAx;varying vec3 vUp;'); pf.push('varying vec3 vAx;varying vec3 vUp;'); V = V.replace('#include <skinnormal_vertex>', `#include <skinnormal_vertex>
 {float sd=uv.x>.5?1.:-1.;vec3 ax=normalize(vec3(.030*sd,-.02,1.)),uy=vec3(0.,1.,0.);
 #ifdef USE_SKINNING
 ax=(skinMatrix*vec4(ax,0.)).xyz;uy=(skinMatrix*vec4(uy,0.)).xyz;
 #endif
 vAx=normalMatrix*ax;vUp=normalMatrix*uy;}`); }
        if (kind === 'hair') { pv.push('attribute vec3 _tan;varying vec3 vTan;varying float vShade;varying float vTip;attribute vec4 color;varying vec2 vFi;uniform vec2 uRes;uniform vec3 uSw;uniform float uAir,uTm,uAA;'); pf.push('varying vec3 vTan;varying float vShade;varying float vTip;varying vec2 vFi;'); V = V.replace('#include <skinnormal_vertex>', `#include <skinnormal_vertex>
 {vec3 tn=_tan;
 #ifdef USE_SKINNING
 tn=(skinMatrix*vec4(tn,0.)).xyz;
 #endif
 vTan=normalMatrix*tn;vShade=.10+.90*color.r;vTip=color.g;vFi=vec2(0.,color.a);}`).replace('#include <project_vertex>','#include <project_vertex>\n{float tl=(color.b>.9||(color.b>.2&&color.b<.4))?1.:0.;float a=tl*color.g*color.g*(.55+.9*fract(color.a*7.31));vec3 s=uSw*a+uAir*color.g*(.35+.65*tl)*vec3(sin(uTm*1.9+color.a*21.),.5*sin(uTm*1.3+color.a*13.),cos(uTm*1.6+color.a*17.));vec4 sv=viewMatrix*vec4(s,0.);mvPosition.xyz+=sv.xyz;gl_Position+=projectionMatrix*sv;}').replace('#include <project_vertex>', `#include <project_vertex>
 if(color.b>.5){vec3 tw=normalize(vTan);vec4 a=gl_Position,b=projectionMatrix*(mvPosition+vec4(tw*.004,0.));vec2 d=(b.xy/b.w-a.xy/a.w)*uRes;d=length(d)>1e-5?normalize(d):vec2(0.,1.);float w=uv.y*.001*projectionMatrix[1][1]*uRes.y*.5/a.w,wm=max(w,.62);gl_Position.xy+=vec2(-d.y,d.x)*(uv.x>.5?1.:-1.)*wm/uRes*2.*a.w;vFi.x=.002+.998*smoothstep(.12,.75,w/wm);if(uAA<.5&&w/wm<.80||w/wm<.16)gl_Position=vec4(2.,2.,2.,1.);}  /* a card that cannot draw a half seen hair does not draw it */`); }
        if (kind === 'mouth') { pv.push('varying float vDeep;varying float vPx;'); pf.push('varying float vDeep;varying float vPx;'); V = V.replace('#include <begin_vertex>', '#include <begin_vertex>\nvDeep=position.z;vPx=position.x;'); }
        if (kind === 'skin' && !/hand/.test(n) || kind === 'mouth') { pv.push('uniform vec3 uEL,uER,uFw;uniform float uRad;'); V = V.replace('#include <project_vertex>', `{vec4 wp=modelMatrix*vec4(transformed,1.);float R=uRad*${kind === 'mouth' ? '1.105' : '1.010'};for(int i=0;i<2;i++){vec3 c=i==0?uEL:uER,d=wp.xyz-c;float l=length(d);float k=smoothstep(.05,.45,dot(d,uFw)/uRad),h=max(.16-abs(l-R)/uRad,0.)/.16;l=max(l,1e-5);float m=max(l,R)+h*h*uRad*.04;wp.xyz=c+d*(mix(l,m,k)/l);${kind === 'skin' ? 'float nr=k*(1.-smoothstep(.02,.13,abs(m-R)/uRad))*.62;vNormal=normalize(mix(normalize(vNormal),normalize((viewMatrix*vec4(d,0.)).xyz),nr));' : ''}}transformed=(inverse(modelMatrix)*wp).xyz;}\n#include <project_vertex>${kind === 'mouth' ? '\n{vec3 w=(modelMatrix*vec4(transformed,1.)).xyz;float ne=min(length(w-uEL),length(w-uER));if(ne<uRad*1.9){vec4 b=projectionMatrix*(mvPosition+vec4(0.,0.,.0065,0.));gl_Position.z=b.z/b.w*gl_Position.w;}}' : ''}`); }
        if (sec) { pv.push('attribute vec4 _sec;uniform vec3 uSc;uniform vec3 uHm;varying vec2 vMk;'); pf.push('varying vec2 vMk;'); V = V.replace('#include <project_vertex>', '#include <project_vertex>\nvMk=_sec.zw;{vec3 ws=uSc*_sec.x+uHm*_sec.y;mvPosition.xyz+=(viewMatrix*vec4(ws,0.)).xyz;gl_Position=projectionMatrix*mvPosition;}'); F = F.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.0999,0.0437,0.1714),vMk.x);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.018,.017,.04),vMk.y);gRim=1.-clamp(max(vMk.x,vMk.y)*1.5,0.,1.);'); }
        h.vertexShader = V.replace('#include <common>', '#include <common>\n' + pv.join('\n'));
        h.fragmentShader = F.replace('#include <common>', '#include <common>\n' + pf.join('\n')).replace('#include <lights_lambert_fragment>', '').replace('#include <lights_fragment_begin>', '').replace('#include <lights_fragment_maps>', '').replace('#include <lights_fragment_end>', '').replace('#include <opaque_fragment>', { skin: SKIN, eye: EYE, hair: HAIR, cloth: CLOTH, mouth: MOUTH }[kind] + '\n#include <opaque_fragment>'); };
      m.customProgramCacheKey = () => 'novastar-' + kind + sec;
    }
    o.material = mats[key];
  });
  return { U, mats };
}
