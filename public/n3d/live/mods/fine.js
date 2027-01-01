/* FINE (lane n65, 1 Jan 2027): a better picture for the games that stand in a living place. Page json: "fine" at the END of the list of add-ons ("mods" or "mods+"). ?fine=0 = the picture without it, always.
   WHAT IT DOES, without touching a rule, a move, a sound or her face, hair and clothes:
   1 PLACE    three rows of a city (or clouds, or a hall) painted beforehand in Blender, with haze between them, a planet that turns slowly, a soft sky. Light and its glow are their own picture, so windows and signs still answer beat, hits, freeze and win. One draw.
   2 FLOOR    the same glass tiles with small differences in height, gloss and wear; the lights of the place, the planet and the people lie in it as soft reflections; light runs out from the feet.
   3 LIGHT    the lights on everybody take the colours of the place (rim left and right, warm front), one small lamp follows the light of the game.
   4 CHILD    (Wave) light wrap at his edge, soft form light in the place's colours, his own reflection. His face, shape and skin stay his.
   5 CREW     (Energy) dancers of light with volume, hair and hands, drawn by the graphics card in one small sheet (the page's own script hands over the 8 moves: SIG.fine).
   6 EFFECTS  (Wave) soft cores and tails in place of flat stars (TG.fine).
   LEVELS 0 all, 1 no reflections of people, 2 calm floor without reflections, 3 = the picture of before. It falls by itself with the engine's level and the place's own speed watch. Debug: window.FINE. How the pictures are made: tools/n3d/fine/README.md */
const PI = Math.PI, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ez = (a, b, r, d) => a + (b - a) * (1 - Math.exp(-r * d));
export const SETS = {   /* c1 c2 = the two lights of the place, key = front light, sun = [x, y, radius] of the planet in the view */
  night: { lo: [.46, .17, .62], mid: [.17, .10, .42], hi: [.035, .035, .16], c1: [.22, .86, 1], c2: [1, .30, .76], warm: [1, .77, .42], tile: [.085, .075, .24], haze: [.34, .15, .52], planet: [0, .172, .122], sunny: 0, key: 0xffe6cc, keyK: 2.55, fill: 0xcfc4ff, rimA: 0xff62c6, rimB: 0x4fdcff, rimK: 1.5, hemi: 0xaeb2ff, gnd: 0x8a4fff },
  dusk: { lo: [1, .62, .42], mid: [.80, .40, .52], hi: [.25, .22, .54], c1: [1, .76, .40], c2: [1, .42, .58], warm: [1, .88, .62], tile: [.30, .17, .30], haze: [.95, .55, .46], planet: [0, .150, .105], sunny: 1, key: 0xffe2c0, keyK: 2.5, fill: 0xffd0d8, rimA: 0xffa04c, rimB: 0xffb870, rimK: 1.55, hemi: 0xffd2cc, gnd: 0xd07a90 },
  cloud: { lo: [1, .76, .82], mid: [.68, .56, .92], hi: [.26, .28, .74], c1: [1, .80, .62], c2: [.66, .72, 1], warm: [1, .92, .76], tile: [.44, .36, .68], haze: [.94, .74, .86], planet: [0, .178, .104], sunny: .7, key: 0xfff0e2, keyK: 2.55, fill: 0xe0dcff, rimA: 0xffb49c, rimB: 0xa8b4ff, rimK: 1.3, hemi: 0xe6dcff, gnd: 0xd8a8d8 },
  hall: { lo: [.06, .22, .34], mid: [.06, .10, .28], hi: [.02, .03, .12], c1: [.36, 1, .80], c2: [.62, .44, 1], warm: [1, .83, .36], tile: [.055, .10, .24], haze: [.10, .22, .38], planet: [0, .150, .095], sunny: 0, key: 0xffeedc, keyK: 2.5, fill: 0xcfe0ff, rimA: 0xa27cff, rimB: 0x66ffd0, rimK: 1.4, hemi: 0xbfe0ff, gnd: 0x3f9ab0 },
};
const FOR = { sky: 'night', dawn: 'dusk', hall: 'hall' };
const ROWS = [['far', 36], ['mid', 18], ['near', 9.5]], EYE = [.12, .95, 3.95], BX = [-.5, -.18, 1, .5625];   /* the camera stood here in Blender; the picture covers this part of the view */
export async function make(API) {
  const { T, scene, Q, CFG, lights, B } = API, ask = Q.get('fine'), O = typeof CFG.fine === 'object' && CFG.fine || {}, OFF = { name: 'fine' };
  if (ask === '0' || API.LITE || !window.PLACE) return OFF;
  const P = window.PLACE, L0 = (P.info && P.info.look) || 'sky', NAME = SETS[ask] ? ask : (O.as && O.as[L0]) || FOR[L0] || 'night', K = SETS[NAME], calm = matchMedia('(prefers-reduced-motion: reduce)').matches, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), wide = innerWidth > innerHeight;
  const S = window.FINE = { name: NAME, level: 0, on: false, err: '', K }, DIR = new URL('../fine/', import.meta.url).href;
  /* ---------- the pictures. A phone never sees the sides: it keeps only the middle, half the memory ---------- */
  const crop = wide ? 1 : .56, tex = (n, rep, mip) => new Promise((ok, no) => { const i = new Image(); i.onload = () => { let src = i; if (!rep && crop < 1) { const c = document.createElement('canvas'); c.width = Math.round(i.width * crop); c.height = i.height; c.getContext('2d').drawImage(i, -Math.round(i.width * (1 - crop) / 2), 0); src = c; } const t = new T.Texture(src); t.colorSpace = T.NoColorSpace; t.wrapS = rep ? T.RepeatWrapping : T.ClampToEdgeWrapping; t.wrapT = rep === 2 ? T.RepeatWrapping : T.ClampToEdgeWrapping; t.generateMipmaps = !!mip; t.minFilter = mip ? T.LinearMipmapLinearFilter : T.LinearFilter; t.magFilter = T.LinearFilter; t.needsUpdate = true; try { API.renderer.initTexture(t); } catch (e) { } ok(t); }; i.onerror = () => no(new Error('picture missing: ' + n)); i.src = DIR + n + '.webp'; });
  let TX; try { const names = [...ROWS.flatMap(([r]) => ['b', 'l', 'm'].map(k => `${NAME}-${r}-${k}`))], a = await Promise.all([...names.map(n => tex(n, 0, /-l$/.test(n))), tex('planet-' + NAME, 1, 0), tex('noise', 2, 1)]); TX = Object.fromEntries([...names, 'planet', 'noise'].map((n, i) => [n.replace(NAME + '-', '').replace('-', '_'), a[i]])); } catch (e) { S.err = e.message; console.error('[FINE] ' + e.message + ': the picture of before stays'); API.fire('log', { k: 'fine.err', text: e.message }); return OFF; }

  /* ---------- find the parts of the place that are replaced ---------- */
  let far = null; if (API.phone || devicePixelRatio >= 2 || P.q >= 3) P.far({ getDrawingBufferSize: v => v.set(8, 8), getRenderTarget: () => null, setRenderTarget() { }, render: s => { far = s; }, autoClear: true }, API.cam);   /* the kit's half size scene: asked for through its own door */
  let SKY = null, TI = null, BLOB = null; for (const r of [P.G, far]) r && r.traverse(o => { const g = o.geometry && o.geometry.parameters; if (!g) return; if (o.isInstancedMesh && g.radialSegments === 6) TI = o; else if (g.width === 34 && g.height === 19) SKY = o; else if (g.width === 1.1 && g.height === .8) BLOB = o; }); if (!SKY || !TI) { S.err = 'place parts not found'; console.error('[FINE] ' + S.err); return OFF; }
  const v3 = a => new T.Vector3(...a), U = { ...P.U, t_n: { value: TX.noise }, lo: { value: v3(K.lo) }, mid: { value: v3(K.mid) }, hi: { value: v3(K.hi) }, c1: { value: v3(K.c1) }, c2: { value: v3(K.c2) }, warm: { value: v3(K.warm) }, tile: { value: v3(K.tile) }, haze: { value: v3(K.haze) }, pl: { value: v3(K.planet) }, sunny: { value: K.sunny }, t_p: { value: TX.planet }, rt: { value: 0 }, bt: { value: 0 }, lamp: { value: new T.Vector4(0, 0, 0, 0) }, lampC: { value: new T.Vector3(1, .8, .4) }, nj: { value: Array.from({ length: 9 }, () => V(0, -9, 0)) }, nz: { value: 0 }, pb: { value: [new T.Vector4(0, 0, -9, 0), new T.Vector4(0, 0, -9, 0)] }, lev: { value: 0 }, dark: { value: 0 } };
  for (const k of ['far_b', 'far_l', 'far_m', 'mid_b', 'mid_l', 'mid_m', 'near_b', 'near_l', 'near_m']) U['t_' + k] = { value: TX[k] };
  const HEAD = `uniform float tm,kick,lvl,ice,gold,rt,bt,sunny,nz,lev,dark;uniform vec4 w[6],lamp,pb[2];uniform vec3 lo,mid,hi,c1,c2,warm,tile,haze,pl,lampC,feet[2],nj[9];uniform sampler2D t_n;
   float h1(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
   vec3 mood(vec3 c){c=mix(c,c*vec3(1.22,1.04,.74)+warm*.05,gold*.8);return mix(c,vec3(dot(c,vec3(.3,.55,.15)))*vec3(.74,1.05,1.40)+vec3(.02,.05,.1),ice*.72);}
   float waves(vec2 p,float sp,float wd){float s=0.;for(int i=0;i<6;i++){float a=w[i].z,d=length(p-w[i].xy);s+=w[i].w*exp(-pow((d-a*sp)/wd,2.))*exp(-a*1.5);}return s;}
   vec2 tc(vec2 a){vec2 q=(a-vec2(${BX[0].toFixed(3)},${BX[1].toFixed(3)}))/vec2(${BX[2].toFixed(3)},${BX[3].toFixed(4)});return vec2((q.x-.5)/${crop.toFixed(3)}+.5,clamp(q.y,0.,.999));}`;
  const sh = (vs, fs, o = {}) => new T.ShaderMaterial({ uniforms: U, vertexShader: HEAD + vs, fragmentShader: HEAD + fs, toneMapped: false, ...o });

  /* ---------- 1 · sky, planet and the three rows: one sheet ---------- */
  const row = (r, D) => `{vec2 a=d+off/${(D).toFixed(1)},q=tc(a);vec4 m=texture2D(t_${r}_m,q);float cv=m.r,sg=m.g;vec3 li=texture2D(t_${r}_l,q).rgb;
     float cx=floor(a.x*${r === 'near' ? '13' : r === 'mid' ? '24' : '36'}.+${D.toFixed(1)}),lv=.10+.62*lvl*(.4+.6*abs(sin(cx*2.37+floor(bt)*1.7)))+.16*kick,up=(a.y+.09)*${r === 'near' ? '3.4' : '5.0'};   /* every house is one bar of the music */
     float f=mix(mix(.62,1.18,smoothstep(lv+.10,lv-.06,up)),.84+.30*sin(tm*1.3+cx)+.42*kick,sg);f*=1.-.55*dark*(1.-sg*.5);vec3 b=texture2D(t_${r}_b,q).rgb;
     float wv=waves(vec2(a.x*${D.toFixed(1)},${(EYE[2] - D).toFixed(1)}),8.,.9);li*=f*(1.+1.5*wv);li+=mix(c1,vec3(1.),.3)*wv*cv*.16;c=c*(1.-cv)+b*(1.-.28*dark);c=1.-(1.-min(c,1.))*(1.-min(li,1.));${r !== 'near' ? `c=mix(c,haze,.10*smoothstep(.06,-.10,a.y));` : ''}}`;
  const skyFS = `varying vec3 wp;uniform sampler2D t_p,t_far_b,t_far_l,t_far_m,t_mid_b,t_mid_l,t_mid_m,t_near_b,t_near_l,t_near_m;
   void main(){vec3 e=wp-cameraPosition;vec2 d=e.xy/-e.z,off=(cameraPosition.xy-vec2(${EYE[0]},${EYE[1]}));
    float y=d.y;vec3 c=mix(lo,mid,smoothstep(-.02,.13,y));c=mix(c,hi,smoothstep(.09,.36,y));
    vec2 nq=vec2(d.x*1.5+rt*.004,d.y*2.2);float cl_=texture2D(t_n,nq).r*.65+texture2D(t_n,nq*2.3+vec2(-rt*.006,.3)).r*.35;vec3 neb=mix(c2,c1,smoothstep(-.25,.25,d.x+cl_*.3-.15));
    c+=neb*smoothstep(.48,.92,cl_)*mix(.34,.20,sunny)*smoothstep(-.02,.16,y);                                                          /* soft clouds of light */
    vec2 g=floor(d*74.),fr=fract(d*74.)-.5;float s=h1(g);vec2 o=(vec2(h1(g+3.1),h1(g+7.7))-.5)*.6;c+=vec3(.9,.92,1.)*step(.80,s)*smoothstep(.10+.10*fract(s*31.),.0,length(fr-o))*(.5+.5*sin(tm*(.6+s*2.)+s*40.))*smoothstep(.05,.22,y)*(1.-sunny*.75);
    /* the planet: a real ball that turns, light from the upper left, its own air, a ring */
    vec2 q=(d-pl.xy)/pl.z;float r2=dot(q,q),r=sqrt(r2);float aa=.012;float ring=0.,rb=0.;{vec2 k=vec2(q.x*.955+q.y*.296,-q.x*.296+q.y*.955);k.y*=4.6;float R=length(k);rb=smoothstep(1.36,1.42,R)*smoothstep(2.02,1.94,R)*(.45+.55*smoothstep(.2,.8,texture2D(t_n,vec2(R*.9,.37)).r))*(1.-.8*smoothstep(.035,.0,abs(R-1.72)));ring=rb*mix(smoothstep(.98,1.03,r),1.,step(k.y,0.));}
    float air=exp(-max(r-1.,0.)*(4.6-1.1*kick))*(.46+.22*kick)+exp(-max(r-1.,0.)*1.5)*.20;c+=mix(c1,c2,smoothstep(-.9,.9,q.x-q.y*.5))*air*(1.-.35*sunny);
    if(r<1.007){float z=sqrt(max(0.,1.-r2));vec3 n=vec3(q,z);vec2 tl=vec2(q.x*.955+q.y*.296,-q.x*.296+q.y*.955);vec2 uv=vec2(atan(tl.x,z)/6.28318+rt*.0045,.5+asin(clamp(tl.y,-1.,1.))/3.14159);vec3 t=texture2D(t_p,uv).rgb;
      float li=clamp(dot(n,normalize(vec3(-.55,.62,.42)))*.9+.22,0.,1.);li=mix(li,.80+.2*z,sunny);float f=pow(1.-z,2.6);vec3 p=t*mix(vec3(.10,.07,.26),vec3(1.06),li)*(1.-.18*dark);p+=mix(c1,c2,smoothstep(-.7,.7,q.x-q.y*.4))*f*(.72+.5*kick)*(.45+.55*li+.25*sunny);
      p*=1.-.42*rb*(1.-step(tl.y*4.6,0.));c=mix(c,p,smoothstep(1.006,1.006-aa,r));}
    c=mix(c,mix(c2,warm,.45)*(.78+.25*kick),ring*(.52+.10*sunny));
    for(int i=0;i<6;i++){float ag=w[i].z;c+=mix(c1,c2,.4)*w[i].w*exp(-pow((r-1.-ag*3.2)*3.6,2.))*exp(-ag*2.6)*.34;}
    ${row('far', 36)}
    ${row('mid', 18)}
    /* quiet traffic of light between the rows: three lanes */
    for(int i=0;i<3;i++){float fi=float(i),dr=i==1?-1.:1.,yy=i==0?.028:i==1?.062:-.030,x=d.x*(3.2+fi)+dr*tm*-(.10+.03*fi)+fi*.37,id=floor(x),f=fract(x);f=dr>0.?1.-f:f;float on=step(.52,h1(vec2(id,fi+2.))),w_=(d.y-yy-d.x*.03*dr)*(330.-60.*fi);c+=(i==1?c2:i==0?warm:c1)*on*exp(-w_*w_)*pow(max(0.,1.-f*3.4),2.)*1.15*(1.-ice*.6);}
    ${row('near', 9.5)}
    c*=1.-.20*smoothstep(.17,.52,abs(d.x))-.16*smoothstep(.20,.40,d.y);gl_FragColor=vec4(mood(c)+(h1(gl_FragCoord.xy)-.5)*.010,1.);}`;
  const SHEET = new T.Mesh(new T.PlaneGeometry(40, 26), sh('varying vec3 wp;void main(){vec4 a=modelMatrix*vec4(position,1.);wp=a.xyz;gl_Position=projectionMatrix*viewMatrix*a;}', skyFS)); SHEET.position.copy(SKY.position); SHEET.renderOrder = 3; SHEET.frustumCulled = false; SHEET.visible = false;

  /* ---------- 2 · the floor ---------- */
  /* what lies in the glass at a point: the near row, the middle row, the planet, her body, the two small friends */
  const MIR = `uniform sampler2D t_mid_l,t_near_l,t_near_b;
   float cap(vec2 p,vec2 a,vec2 b){vec2 q=p-a,e=b-a;float h=clamp(dot(q,e)/max(dot(e,e),1e-5),0.,1.);return length(q-e*h);}
   vec3 mirror(vec3 wp,float gl,float rgh,out float oc){vec3 cm=cameraPosition;float dz=cm.z-wp.z;vec2 k=vec2((wp.x-cm.x)/dz,cm.y/dz);   /* where the mirrored look goes: x, y for one metre of depth */
     vec2 d=vec2(k.x,k.y)+(cm.xy*vec2(1.,-1.)-vec2(${EYE[0]},-${EYE[1]}))*.06;d.y=k.y-.205;d.x+=rgh*.018;d.y+=rgh*.03;float bl=2.6+2.2*(1.-gl);
     vec3 c=texture2D(t_near_l,tc(d),bl).rgb*.85+texture2D(t_near_l,tc(d+vec2(0.,.045)),bl+1.).rgb*.55+texture2D(t_near_b,tc(d)).rgb*.34+texture2D(t_mid_l,tc(d*.9+vec2(0.,.012)),bl).rgb*.5;c*=.75+.5*kick;
     vec2 q=(vec2(k.x,k.y-.10)-pl.xy)/pl.z;c+=mix(c1,c2,.5+.5*sin(k.x*9.))*exp(-dot(q,q)*.85)*(.26+.16*kick);
     oc=1.;if(lev<.5){float z=nz;if(wp.z>z-.02){float s=(cm.z-z)/dz;vec2 p=vec2(cm.x+(wp.x-cm.x)*s,cm.y/dz*(wp.z-z));p.x+=rgh*.05*p.y;float bw=.030+p.y*.13;
        float lg=min(min(cap(p,nj[2].xy,nj[3].xy),cap(p,nj[3].xy,nj[4].xy)),min(cap(p,nj[2].xy,nj[5].xy),cap(p,nj[5].xy,nj[6].xy))),sho=min(length(p-nj[4].xy-vec2(0.,.01)),length(p-nj[6].xy-vec2(0.,.01))),bd=cap(p,nj[2].xy,nj[1].xy),hd=length(p-nj[0].xy);
        float a=smoothstep(.07+bw,.05-bw*.5,lg),b=smoothstep(.13+bw,.08-bw*.4,bd),h=smoothstep(.20+bw,.10-bw*.4,hd),so=smoothstep(.075+bw*.4,.03,sho),fa=exp(-p.y*1.35);float al=max(max(a,b),h)*fa;oc-=al*.80;c=mix(c,a*vec3(.16,.18,.36)+b*vec3(.40,.20,.48)+h*vec3(.66,.20,.36)+so*vec3(.55,.48,.56),al*.85);}
      for(int i=0;i<2;i++){float z2=pb[i].y;if(pb[i].z<0.||wp.z<z2)continue;float s=(cm.z-z2)/dz;vec2 p=vec2(cm.x+(wp.x-cm.x)*s-pb[i].x,cm.y/dz*(wp.z-z2));float al=smoothstep(.17+p.y*.1,.08,length(p-vec2(0.,.13)))*exp(-p.y*1.6);c=mix(c,(i==0?vec3(.72,.66,.62):vec3(.26,.62,.24)),al*.55);oc-=al*.5;}}
     return c;}`;
  const tm0 = TI.material, r0 = .15, tm1 = sh(`varying vec3 wp,lp,nn;varying float e,ft,id,ho;void main(){vec3 o=instanceMatrix[3].xyz;lp=position;nn=normal;id=h1(o.xz*3.1+.7);
      e=waves(o.xz,2.5,.20);ft=0.;for(int i=0;i<2;i++){float d=length(o.xz-feet[i].xz);ft+=exp(-d*d*22.)*smoothstep(.22,.05,feet[i].y);}
      float rr=length(o.xz);vec3 p=position+o;ho=(id-.5)*.022*smoothstep(.55,1.1,rr);p.y+=ho+e*.055*smoothstep(.28,.6,rr)-.02*smoothstep(1.5,2.05,rr)*(1.+sin(rt*1.1+id*20.));p.xz=o.xz+(p.xz-o.xz)*1.022;wp=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`, MIR + `varying vec3 wp,lp,nn;varying float e,ft,id,ho;
    void main(){vec2 p=lp.xz;float hd=max(abs(p.x),max(abs(dot(p,vec2(.5,.866))),abs(dot(p,vec2(.5,-.866)))))/${(r0 * .866).toFixed(4)};vec3 vd=normalize(cameraPosition-wp);float dist=length(cameraPosition-wp),fr=.16+.84*pow(1.-max(vd.y,0.),4.),rr=length(wp.xz);
      vec4 n=texture2D(t_n,wp.xz*.55+id*.13);float fine_=texture2D(t_n,wp.xz*2.1).b,gl=clamp(.25+.55*n.g+.35*(id-.5),0.,1.),oc;                 /* wet and worn places, each tile a little different */
      vec3 c=tile*(.66+.40*id)*(.82+.36*n.r);c=mix(c,haze*.5,.10+.18*smoothstep(3.2,6.2,dist));vec3 m=mirror(wp,gl,(n.r-.5)+(id-.5)*.9,oc);c*=mix(.55,1.,oc);c+=m*(.20+fr)*(.75+1.25*gl)*(lev>1.5?0.:1.);c+=(fine_-.25)*.035*gl;
      float ew=.045+.012*dist,ed=smoothstep(1.-ew*2.4,1.-ew*.5,hd),nr=smoothstep(5.6,3.4,dist);vec3 ec=mix(c1,c2,.5+.5*sin(rr*2.2-tm*.8));
      c*=1.-.42*ed*nr;float bv=smoothstep(.80,.93,hd)*(1.-ed);c+=mix(haze,vec3(1.),.35)*bv*(.05+.13*gl)*nr*(.6+.8*smoothstep(0.,-.1,p.y));                                /* a cut edge that catches light, a dark joint */
      c+=ec*ed*nr*(.10+.34*kick*exp(-rr*1.1)+1.1*e);c+=mix(ec,vec3(1.),.25)*e*(.34+.5*gl);c+=mix(c1,vec3(1.),.35)*ft*(.20+.34*ed+.22*gl);
      float run=exp(-pow((rr-fract(bt*.5)*2.6)*3.4,2.))*exp(-rr*.9)*(1.-fract(bt*.5));c+=mix(c2,c1,.5+.5*sin(atan(wp.x,wp.z)*3.))*run*(.10+.5*ed*nr)*step(.02,lvl);                       /* light that leaves the feet with the beat */
      {vec2 q=(wp.xz-lamp.xz)*vec2(1.,.8);float q2=dot(q,q);vec2 k=vec2(wp.x-lamp.x,(wp.z-lamp.z)-.25);c+=lampC*lamp.w*(exp(-q2*3.4)*.30+exp(-k.x*k.x*26.-k.y*k.y*1.7)*gl*.55);}c+=warm*gold*.10*ed;
      if(nn.y<.5)c=mix(tile*.30,ec,smoothstep(-.03,-.005,lp.y)*.45)*(.6+e);c=mix(c,haze*.72,.55*smoothstep(1.35,2.05,rr)*smoothstep(.4,-1.,wp.z));c*=1.-.30*smoothstep(.55,1.5,abs(wp.x))*(1.-.6*sunny)-.34*dark;gl_FragColor=vec4(mood(c),1.);}`);
  /* the square behind the tiles, up to the low wall of the near row */
  const PLAZA = new T.Mesh(new T.PlaneGeometry(15, 3.9).rotateX(-PI / 2), sh('varying vec3 wp;void main(){vec4 a=modelMatrix*vec4(position,1.);wp=a.xyz;gl_Position=projectionMatrix*viewMatrix*a;}', MIR + `varying vec3 wp;void main(){vec4 n=texture2D(t_n,wp.xz*.33);float gl=.35+.6*n.g,oc;vec3 m=mirror(wp,gl,n.r-.5,oc);float q=length(vec2(wp.x*.72,wp.z)),ln=smoothstep(.05,.0,abs(fract(q*1.6)-.5))*.5;vec3 c=mix(tile*(.7+.4*n.r),haze*.62,.30+.45*smoothstep(-1.6,-4.4,wp.z))+m*(.30+.5*gl)*(lev>1.5?0.:1.)+mix(c1,c2,.5+.5*sin(wp.x))*ln*(.10+.22*kick);c+=mix(c1,vec3(1.),.3)*waves(wp.xz,2.5,.3)*.4;c*=1.-.30*smoothstep(.8,2.6,abs(wp.x))*(1.-.6*sunny)-.34*dark;gl_FragColor=vec4(mood(c),1.);}`)); PLAZA.position.set(0, -.10, -2.75); PLAZA.renderOrder = 1; PLAZA.frustumCulled = false; PLAZA.visible = false; P.G.add(PLAZA);

  /* ---------- 3 · light on everybody ---------- */
  const keep = {}; for (const k in lights) keep[k] = { c: lights[k].color.clone(), i: lights[k].intensity, g: lights[k].groundColor && lights[k].groundColor.clone() };
  const LAMP = new T.PointLight(0xffc860, 0, 1.5, 1.6); scene.add(LAMP); S.lamp = LAMP;   /* the one new light: it stands in the light of the game */
  const light = on => { const s = (l, c, k) => { if (!l) return; l.color.setHex(c, T.SRGBColorSpace); if (k) l.intensity = k; }; if (on) { s(lights.key, K.key, K.keyK); s(lights.fill, K.fill, .62); s(lights.rim, K.rimA); s(lights.rim2, K.rimB, keep.rim2.i * K.rimK); s(lights.hemi, K.hemi, .50); lights.hemi.groundColor.setHex(K.gnd); } else for (const k in keep) { lights[k].color.copy(keep[k].c); lights[k].intensity = keep[k].i; if (keep[k].g) lights[k].groundColor.copy(keep[k].g); } };

  /* ---------- 4 · the child in the place (Wave) ---------- */
  let CH = null; const child = () => { const C = window.TG && TG.cut; if (!C || !C.mesh || CH) return; const m = C.mesh.material, f0 = m.fragmentShader; CH = { C, m, f0 };
    Object.assign(m.uniforms, { fk: { value: 1 }, fl1: { value: v3(K.c1) }, fl2: { value: v3(K.c2) }, fh: { value: v3(K.haze) }, fw: { value: v3(K.warm) }, fb: { value: new T.Vector4(.5, .5, 0, 0) }, hdc: { value: V(.5, .8, .1) } });
    const A = ' float wide=0.;', Z = ' w=mix(raw,w,smoothstep(0.,.8,melt));'; if (!f0.includes(A) || !f0.includes(Z)) { console.error('[FINE] cut-out changed: his light stays as before'); CH.f1 = f0; return; }
    CH.f1 = f0.replace('uniform vec3 c1,c2,tint;', 'uniform vec3 c1,c2,tint,fl1,fl2,fh,fw;uniform float fk;uniform vec4 fb;uniform vec3 hdc;').replace('*.25)*.9,0.,1.)', '*.25)*.55,0.,1.)').replace(Z, `
 {/* form: a wide look at his shape gives soft roundness; the two lights of the place come round him from behind, a warm light stays in front */vec2 nn=vec2(0.);for(int i=0;i<14;i++){float q=float(i)*2.39996,rr=sqrt((float(i)+.6)/14.);vec2 v=vec2(cos(q),sin(q));nn-=v*M(u+v*rr*px*19.)*(.5+rr);}nn*=.17;vec2 hq=(u-hdc.xy)/max(hdc.z,.01);float fc=smoothstep(1.5,.85,length(hq*vec2(A,.8)));float fe=smoothstep(.05,.95,length(nn))*(1.-.62*fc);float L=dot(w,vec3(.3,.59,.11));
  vec3 side=mix(fl1,fl2,smoothstep(-.5,.5,nn.x));w*=mix(vec3(1.),vec3(1.05,1.01,.95),.6*(1.-fe));w*=1.-.24*fe;w+=side*fe*fe*(.10+.30*L)*(.8+.4*glow);                       /* darker round the side, then the coloured light */
  w*=mix(mix(vec3(1.),fh*1.25,.34),vec3(1.),smoothstep(fy>0.?fy:0.,(fy>0.?fy:0.)+.42,u.y));                                                                          /* towards the floor he takes the colour of the place */
  float ew=clamp((1.-wide)*1.35,0.,1.);w=mix(w,mix(w,fh,.55)+side*.16,ew*ew*.62*al);                                                                                   /* light wrap: the place shines over his edge */
  vec2 bq=(u-fb.xy)*vec2(A,1.);float bd=dot(bq,bq);w+=vec3(1.,.74,.34)*fb.z*(exp(-bd*34.)*.55+exp(-bd*7.)*.16)*(.35+L);w=w/(1.+max(vec3(0.),w-.86)*.7);}
` + Z); m.fragmentShader = CH.f1; m.needsUpdate = true;
    const R = CH.R = new T.Mesh(C.mesh.geometry, new T.ShaderMaterial({ uniforms: { ...m.uniforms, ra: { value: .5 } }, transparent: true, depthWrite: false, depthTest: false, toneMapped: false, vertexShader: 'varying vec2 u;varying float yy;void main(){u=uv;yy=-(modelMatrix*vec4(position,1.)).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u;varying float yy;uniform sampler2D t,m;uniform vec2 px;uniform vec3 fh,fl1;uniform float a,ra,gain;float M(vec2 p){return texture2D(m,vec2(1.-p.x,p.y)).r;}
     void main(){if(yy<-.02)discard;vec2 b=px*(2.+yy*22.);float k=0.;vec3 c=vec3(0.);for(int i=0;i<6;i++){float q=float(i)*1.0472+.4;vec2 o=u+vec2(cos(q),sin(q)*1.4)*b;float s=smoothstep(.3,.7,M(o));k+=s;c+=texture2D(t,vec2(1.-o.x,o.y)).rgb*s;}c=c/max(k,.01)*gain;k/=6.;float al=k*a*ra*exp(-max(yy,0.)*2.1);gl_FragColor=vec4(mix(c*.72,fh,.30)*al,al*.9);}`, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, side: T.DoubleSide })); R.renderOrder = 1.5; R.frustumCulled = false; R.visible = false; scene.add(R); };

  /* ---------- levels and switching ---------- */
  const want = () => { const f = Q.get('fq'); if (f !== null) return +f; const e = API.level || 0, p = P.speed ? P.speed.own : 0; return Math.max(e >= 3 ? 3 : e, p >= 4 ? 3 : p >= 3 ? 2 : p); };
  const use = on => { if (S.on === on) return; S.on = on; TI.material = on ? tm1 : tm0; SHEET.visible = PLAZA.visible = on; P.on.sky = P.on.city = on ? 0 : 1; light(on); if (CH) { CH.m.fragmentShader = on ? CH.f1 : CH.f0; CH.m.needsUpdate = true; } for (const f of S.sw) f(on); }; S.sw = [];
  const NJ = ['Head', 'Spine2', 'Hips', 'LeftLeg', 'LeftToeBase', 'RightLeg', 'RightToeBase', 'LeftHand', 'RightHand'], tmp = V(); let lk = 0, lx = V(0, .8, .3), clock = 0;
  const api = { name: 'fine', before(dt) {
    const l = Math.min(3, want()); if (l !== S.level) { S.level = l; API.fire('log', { k: 'fine.level', text: 'picture level ' + l }); } child(); use(l < 3); if (!S.on) { LAMP.intensity = 0; if (CH && CH.R) CH.R.visible = false; return; }
    if (SHEET.parent !== SKY.parent) SKY.parent.add(SHEET); U.lev.value = l; clock += dt * (1 - .97 * P.U.ice.value); U.rt.value = calm ? 0 : clock; U.bt.value = API.song() ? API.beat() : clock * 1.2; U.dark.value = ez(U.dark.value, window.TG && TG.hush ? 1 : 0, 4, dt);
    if (B.Hips && API.root) { NJ.forEach((n, i) => B[n] && U.nj.value[i].copy(B[n].getWorldPosition(tmp))); U.nj.value[0].y += .07; U.nz.value = U.nj.value[2].z; } const pa = window.PALS && PALS.pals; if (pa) for (let i = 0; i < 2; i++) { const a = pa[i] && pa[i].conf && pa[i].conf.at; if (a) U.pb.value[i].set(a[0], a[1], 1, 0); else U.pb.value[i].z = -9; }
    /* the lamp of the game: the light they pass to each other (Wave), or a soft lamp on a hit */
    let k = 0; if (window.TG && TG.on && TG.ball && TG.ball.p && TG.aimAt) { const a = TG.aimAt(TG.ball.p); if (a) { lx.set(a[0], a[1], .24); k = 1; } } lk = ez(lk, k, 9, dt); LAMP.position.copy(lx); LAMP.intensity = lk * .62; U.lamp.value.set(lx.x, lx.y, lx.z, lk);
    if (CH && CH.R) { const C = CH.C, R = CH.R, m = CH.m.uniforms; R.visible = l < 1 && C.mesh.visible && C.e > .97 && C.feet; if (R.visible) { R.position.set(C.mesh.position.x, -C.mesh.position.y, C.mesh.position.z); R.scale.set(C.mesh.scale.x, -C.mesh.scale.y, 1); } const q = C.mesh; if (C.k) { const k = C.k, sw = Math.hypot((k[11].x - k[12].x) * C.A, k[11].y - k[12].y); m.hdc.value.set(1 - k[0].x, 1 - k[0].y + sw * .1, Math.max(.03, sw * .5)); } m.fb.value.set((lx.x - q.position.x) / q.scale.x, (lx.y - q.position.y) / q.scale.y, lk, 0); } } };
  /* ready before the first picture: shaders are built while the page still loads */
  S.U = U; S.parts = { SHEET, PLAZA, TI, SKY }; return api;
}
