/* THE LOOK OF NEW NOVA, STAR (31 Dec 2026, lane n36; grown from live/realface.js of lanes n32 and n34, which stays as it is). Used by mods/star.js, page key: "mods+": ["star"].
   New here: lids that never go through the eyeball (half blinks are clean), a pupil that answers (uPupil), light in the skin, hair.
   (n32) Her own light, made for a phone: no light from the scene, no reflections of the room, no shadow map on her. Every material is one small program:
   skin (warm key, soft terminator with blood colour, blush stays warm in the shade), eyes (iris worked out per pixel, so it is sharp at every size), hair (two shine bands along the strand), cloth (weave + folds).
   Lamps: a warm key from the front left, a soft lilac fill, a pink-white edge from behind. All numbers in K. Used by mods/real.js when the page json has "real": { "face": 1 }. */
export const K = { key: [-.56, .52, .64], keyC: [1.07, .96, .85], fill: [.75, .12, .65], fillC: [.30, .26, .36], sky: [.50, .46, .54], ground: [.40, .27, .25], rimC: [1.0, .80, .92], hairD: [.090, .005, .028], hairL: [.310, .018, .080], hairT: [.600, .085, .150], exp: 1 };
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
 {vec3 A=diffuseColor.rgb,N=normal,V=normalize(vViewPosition),L=vdir(uKey);float nl=dot(N,L),w=clamp((nl+.26)/1.26,0.,1.);w=smoothstep(0.,1.,w);
  vec3 sh=pow(A,vec3(1.05,1.20,1.26))*vec3(.76,.63,.65);                                            /* shade of skin = more colour, not grey */
  vec3 c=mix(sh*(uSky+.05),A*(uKeyC+uSky*.20),w);c+=A*A*uFillC*clamp(dot(N,vdir(uFill))*.6+.4,0.,1.)*.45;c+=A*vec3(.20,.035,.02)*exp(-pow((nl+.02)/.26,2.))*.42;   /* light that comes through the skin */
  c+=A*uGround*clamp(-N.y,0.,1.)*.28;vec3 H=normalize(L+V);float nh=clamp(dot(N,H),0.,1.);c+=vec3(1.,.93,.84)*(pow(nh,22.)*.050+pow(nh,80.)*.055)*uGloss*smoothstep(.03,.14,A.g);
  float r=rimOf(N,V,3.4);c+=mix(uRimC,A*1.5,.55)*r*.95*smoothstep(.03,.14,A.g);outgoingLight=shoulder(icy(c));}`;
const EYE = `
 {vec3 n=normalize(vNormal),A=normalize(vAx),Y=normalize(vUp-A*dot(vUp,A)),X=cross(Y,A),V=normalize(vViewPosition);vec2 q=vec2(dot(n,X),dot(n,Y))*(dot(n,A)>0.?1.:9.);
  vec2 v2=vec2(dot(V,X),dot(V,Y));float R=.440,r=length(q)/R;vec2 p=q-v2*.075*(1.-smoothstep(.6,1.02,r));float pu=.58*uPupil,f=length(p)/R,an=atan(p.y,p.x),px=fwidth(r)*1.1+.012;           /* the iris lies a little behind the clear front */
  float fib=sin(an*37.+sin(an*7.)*2.)*.5+sin(an*61.+2.)*.3+sin(an*23.+1.)*.4;float fk=clamp(1.-fwidth(an)*14.,0.,1.);fib*=fk;
  vec3 g=mix(vec3(.022,.115,.026),vec3(.150,.370,.060),clamp(.56-.62*p.y/R+.13*fib,0.,1.));g=mix(g,vec3(.52,.62,.16),exp(-pow((f-.67)/.10,2.))*(.26+.2*fib));                    /* deep on top, light below */
  g+=vec3(.10,.17,.03)*exp(-dot(p/R-vec2(-.15,-.62),p/R-vec2(-.15,-.62))/.10);g=mix(g,vec3(.010,.040,.022),smoothstep(.74,.97,f));g=mix(vec3(.006,.006,.009),g,smoothstep(pu-px,pu+px*1.6,f));
  float side=abs(n.x);vec3 w=mix(vec3(.90,.87,.88),vec3(.66,.50,.52),smoothstep(.42,.95,length(q)));vec3 c=mix(g,w,smoothstep(1.-px*1.3,1.+px*1.3,r));
  float top=dot(n,Y);c*=mix(vec3(1.),vec3(.40,.33,.42),smoothstep(.06,.46,top+.12*side));c*=mix(vec3(1.),vec3(.86,.74,.74),smoothstep(-.26,-.42,top));c*=1.06;
  vec2 h=(q-v2*.12)/R;float d1=length(h-vec2(.34,.36)),d2=length(h-vec2(-.36,-.40));c=mix(c,vec3(1.),1.-smoothstep(.185-px,.185+px,d1));c=mix(c,vec3(.95,1.,.92),.70*(1.-smoothstep(.075-px,.075+px,d2)));
  c+=vec3(.10,.10,.13)*smoothstep(.55,.0,length(h-vec2(-.1,.62))) ;outgoingLight=icy(c);}`;
const HAIR = `
 {vec3 N=normal,V=normalize(vViewPosition),L=vdir(uKey),T=normalize(vTan);vec2 q=vUv;float wv=.10*sin(q.y*2.1+q.x*3.)+.05*sin(q.y*5.3+q.x*9.),u=q.x+wv*.25,fw=fwidth(q.x)+1e-5;       /* fine strands along every lock: made here, so they stay sharp and never crumble */
  float n1=ln1(u*9.,q.y*.7),n2=ln1(u*27.+7.,q.y*1.1),n3=ln1(u*74.+3.,q.y*1.7),k2=clamp(1.5-fw*27.*1.4,0.,1.),k3=clamp(1.5-fw*74.*1.4,0.,1.),st=clamp(.5+(n1-.5)*(.34+.50*(1.-k2))+(ln1(u*17.+5.,q.y*.9)-.5)*.45*clamp(1.5-fw*17.*1.4,0.,1.)*(1.-.6*k2)+(n2-.5)*.52*k2+(n3-.5)*.60*k3,0.,1.);
  vec3 A=mix(uHairD,uHairL,smoothstep(.08,.92,st))*vShade;{float tp=smoothstep(.30,1.,vTip+(n1-.5)*.35);A=mix(A,mix(uHairL*1.15,uHairT,smoothstep(.15,.9,st))*(.45+.55*vShade),tp*.62);}   /* [n34] the ends are lighter, lock by lock */
  float w=smoothstep(0.,1.,clamp((dot(N,L)+.45)/1.45,0.,1.));
  vec3 c=A*(uSky*vec3(.95,.7,.9)*.8+uKeyC*1.05*w+uFillC*.8*clamp(dot(N,vdir(uFill)),0.,1.));vec3 T1=normalize(T+N*(st*.34-.23)),T2=normalize(T+N*(st*.42-.02)),H=normalize(L+vec3(0.,.25,0.)+V);
  float a=dot(T1,H),b=dot(T2,H),s1=pow(max(0.,1.-a*a),64.),s2=pow(max(0.,1.-b*b),9.),vis=smoothstep(-.1,.55,dot(N,L))*vShade;c+=vec3(1.,.42,.58)*s1*vis*(.05+.62*st);c+=vec3(.90,.14,.32)*s2*vis*.20;
  float r=rimOf(N,V,2.6);c+=mix(uRimC,vec3(.95,.22,.46),.80)*r*(.26+.2*uBeat)*smoothstep(.55,1.,vShade);
  {float e=abs(dot(normalize(N),V));diffuseColor.a=clamp(.18+smoothstep(-.02,.34,e+(n3-.5)*.34*k3+(n2-.5)*.30)*1.1,0.,1.);}   /* [n34] a soft edge made of strands (alpha to coverage: no sorting, no extra cost) */
  outgoingLight=shoulder(icy(c));}`;
const CLOTH = `
 {vec3 A=diffuseColor.rgb,N=normal,V=normalize(vViewPosition),L=vdir(uKey);float nl=dot(N,L),w=smoothstep(0.,1.,clamp((nl+.28)/1.28,0.,1.));
  vec2 q=vMapUv*uWeave;float fw=max(fwidth(q.x),fwidth(q.y)),k=clamp(1.3-fw*2.2,0.,1.);float tw=sin((q.x+q.y)*6.2832)*.5+sin((q.x-q.y)*3.1416)*.2;A*=1.+tw*.17*k;
  vec3 c=A*(mix(uGround,uSky,N.y*.5+.5)*1.12+uKeyC*1.22*w+uFillC*clamp(dot(N,vdir(uFill)),0.,1.));vec3 H=normalize(L+V);c+=A*pow(clamp(dot(N,H),0.,1.),9.)*.22;
  float f=1.-clamp(dot(N,V),0.,1.),lit=smoothstep(.004,.03,dot(diffuseColor.rgb,vec3(.33)));if(!gl_FrontFacing)gRim=0.;gRim*=1.-.6*uIce;c+=(A*1.5+.05*uRimC*lit)*pow(f,2.2)*.30*gRim;c+=mix(uRimC*lit,A*3.,.55)*rimOf(N,V,4.2)*.45*gRim;outgoingLight=shoulder(icy(c));}`;
const MOUTH = `
 {vec3 A=diffuseColor.rgb,N=normal,V=normalize(vViewPosition);float deep=smoothstep(.034,.070,vDeep),w=clamp(dot(N,vdir(uKey))*.5+.5,0.,1.);vec3 c=A*(.66+.52*w)*mix(vec3(.30,.075,.065),vec3(1.),deep);float nh=clamp(dot(N,normalize(vdir(uKey)+V)),0.,1.);c+=pow(nh,40.)*.16*deep*smoothstep(.2,.6,A.g);c*=mix(vec3(1.),mix(vec3(.66,.40,.36),vec3(1.),smoothstep(.0290,.0150,abs(vPx))),smoothstep(.3,.6,A.g));c*=1.-.12*smoothstep(.80,1.,abs(cos(3.1416*vPx/.0066)))*smoothstep(.45,.7,A.g);outgoingLight=shoulder(icy(c));}`;   /* teeth, tongue, lashes: darker the deeper they sit */
export function dress(T, root, SEC, O = {}) {
  const k = { ...K, ...O }, v = a => ({ value: new T.Vector3(...a) }), U = { uKey: v(k.key), uKeyC: v(k.keyC), uFill: v(k.fill), uFillC: v(k.fillC), uSky: v(k.sky), uGround: v(k.ground), uRimC: v(k.rimC), uHairD: v(k.hairD), uHairL: v(k.hairL), uHairT: v(k.hairT), uIce: { value: 0 }, uBeat: { value: 0 }, uPupil: { value: 1 }, uEL: v([0, 0, 0]), uER: v([0, 0, 0]), uFw: v([0, 0, 1]), uRad: { value: 0 }, uLid: { value: 0 } }; U.uKey.value.normalize(); U.uFill.value.normalize(); const mats = {};
  root.traverse(o => {
    if (!o.isMesh) return; const m0 = o.material, n = m0.name, kind = o.morphTargetDictionary && !/fc/.test(n) ? 'mouth' : /fc|hand/.test(n) ? 'skin' : /eye/.test(n) ? 'eye' : /lk/.test(n) ? 'hair' : 'cloth', sec = !!o.geometry.attributes._sec; o.receiveShadow = false; if (kind === 'eye') o.castShadow = false; const key = n + kind + sec;
    if (!mats[key]) {
      const m = mats[key] = new T.MeshLambertMaterial({ map: kind === 'eye' || kind === 'hair' ? null : m0.map, normalMap: kind === 'cloth' ? m0.normalMap : null, side: kind === 'cloth' || kind === 'mouth' || kind === 'hair' ? T.DoubleSide : T.FrontSide, toneMapped: false }); m.name = n; m.forceSinglePass = true; if (m.normalMap) { m.normalScale.copy(m0.normalScale); m.normalMap.anisotropy = 4; } if (m.map) { m.map.anisotropy = 8; m.map.needsUpdate = true; }
      if (kind === 'hair') { m.defines = { USE_UV: '' }; m.alphaToCoverage = true; }
      const cu = { ...U, uGloss: { value: /hand/.test(n) ? .5 : 1 }, uWeave: { value: /_A/.test(n) ? 300 : 260 } };
      m.onBeforeCompile = h => { Object.assign(h.uniforms, cu, sec ? SEC : {}); let V = h.vertexShader, F = h.fragmentShader; const pv = [], pf = [COMMON, 'uniform float uGloss,uWeave;'];
        if (kind === 'eye') { pv.push('varying vec3 vAx;varying vec3 vUp;'); pf.push('varying vec3 vAx;varying vec3 vUp;'); V = V.replace('#include <skinnormal_vertex>', `#include <skinnormal_vertex>
 {float sd=uv.x>.5?1.:-1.;vec3 ax=normalize(vec3(.135*sd,-.045,1.)),uy=vec3(0.,1.,0.);
 #ifdef USE_SKINNING
 ax=(skinMatrix*vec4(ax,0.)).xyz;uy=(skinMatrix*vec4(uy,0.)).xyz;
 #endif
 vAx=normalMatrix*ax;vUp=normalMatrix*uy;}`); }
        if (kind === 'hair') { pv.push('attribute vec3 _tan;varying vec3 vTan;varying float vShade;varying float vTip;attribute vec4 color;'); pf.push('varying vec3 vTan;varying float vShade;varying float vTip;'); V = V.replace('#include <skinnormal_vertex>', `#include <skinnormal_vertex>
 {vec3 tn=_tan;
 #ifdef USE_SKINNING
 tn=(skinMatrix*vec4(tn,0.)).xyz;
 #endif
 vTan=normalMatrix*tn;vShade=.35+.65*color.r;vTip=color.g;}`); }
        if (kind === 'mouth') { pv.push('varying float vDeep;varying float vPx;'); pf.push('varying float vDeep;varying float vPx;'); V = V.replace('#include <begin_vertex>', '#include <begin_vertex>\nvDeep=position.z;vPx=position.x;'); }
        if (kind === 'skin' && !/hand/.test(n) || kind === 'mouth') { pv.push('uniform vec3 uEL,uER,uFw;uniform float uRad;'); V = V.replace('#include <project_vertex>', `{vec4 wp=modelMatrix*vec4(transformed,1.);float R=uRad*${kind === 'mouth' ? '1.034' : '1.012'};for(int i=0;i<2;i++){vec3 c=i==0?uEL:uER,d=wp.xyz-c;float l=length(d);if(l<R&&dot(d,uFw)>uRad*.12)wp.xyz=c+d*(R/l);}transformed=(inverse(modelMatrix)*wp).xyz;}\n#include <project_vertex>`); }
        if (sec) { pv.push('attribute vec4 _sec;uniform vec3 uSc;uniform vec3 uHm;varying vec2 vMk;'); pf.push('varying vec2 vMk;'); V = V.replace('#include <project_vertex>', '#include <project_vertex>\nvMk=_sec.zw;{vec3 ws=uSc*_sec.x+uHm*_sec.y;mvPosition.xyz+=(viewMatrix*vec4(ws,0.)).xyz;gl_Position=projectionMatrix*mvPosition;}'); F = F.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.0999,0.0437,0.1714),vMk.x);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.018,.017,.04),vMk.y);gRim=1.-clamp(max(vMk.x,vMk.y)*1.5,0.,1.);'); }
        h.vertexShader = V.replace('#include <common>', '#include <common>\n' + pv.join('\n'));
        h.fragmentShader = F.replace('#include <common>', '#include <common>\n' + pf.join('\n')).replace('#include <lights_lambert_fragment>', '').replace('#include <lights_fragment_begin>', '').replace('#include <lights_fragment_maps>', '').replace('#include <lights_fragment_end>', '').replace('#include <opaque_fragment>', { skin: SKIN, eye: EYE, hair: HAIR, cloth: CLOTH, mouth: MOUTH }[kind] + '\n#include <opaque_fragment>'); };
      m.customProgramCacheKey = () => 'novastar-' + kind + sec;
    }
    o.material = mats[key];
  });
  return { U, mats };
}
