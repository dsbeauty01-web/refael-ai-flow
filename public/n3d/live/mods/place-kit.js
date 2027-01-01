/* LIVING PLACE KIT. A dance space that answers the dancer's BODY, not only the music. Engine-free: give it THREE, a scene and, every picture, a plain signal.
   const P = createPlace(THREE, scene, { look: 'sky' | 'dawn' | 'hall', wide: bool, low: bool });
   P.update(dt, { song, beat, ice, gold, joints })   joints = { head, neck, chest, hips, lHand, rHand, lElbow, rElbow, lShoulder, rShoulder, lHip, rHip, lKnee, rKnee, lFoot, rFoot } as Vector3 in metres
   sig.child = null (nobody) or { at(s) -> { j: [16 points] } for light dancer 0 and 1 (or null), a: [0..1, 0..1] how much of each light dancer is there, parts: [screen right arm, screen left arm, legs] 0..1, hands: [Vector3|null, Vector3|null] }
                       with sig.child the light dancers, trails, hits and steps belong to the CHILD and not to the dancer of the page (see mods/place-me.js)
   P.read(joints, dt), P.forget()   the kit looks for hits and steps in a body it did not get from update(); P.place(Vector3, kind) says where a ring starts
   P.hit(power 0..1, Vector3)                        a hit from the game (the kit also finds hits by itself: a fast part that stops dead)
   FEATURES, each can be switched: P.on = { tiles, trails, crew, city, sky, autoHit }.  No scene light, no shadow map, no picture files.
   P.level(0..4)   a slow phone gives the PLACE away first, never the dancer: 1 no sparks, 2 no hand trails, 3 sky and city at half size every second picture, 4 fewer towers, every third picture
   P.far(renderer, cam)   call it once before every picture: it draws the half size sky when the level asks for it (or always with opt.half) */
export const LOOKS = {
  sky:  { shell: 'city', lo: 0x2a1464, mid: 0x121040, hi: 0x050618, glow: 0x38e8ff, glow2: 0xff4fc8, disc: 0x0a0a2a, tile: 0x171a4c, body: 0x0d1034, warm: 0xffc46b, hemi: 0xb9c8ff, ground: 0x7a5cff, rim: 0x58e6ff, fill: 0xdfe2ff },
  dawn: { shell: 'city', lo: 0xf58a6a, mid: 0xa35fc0, hi: 0x2e3f9a, glow: 0xffc76a, glow2: 0xff5fa8, disc: 0x4a3f9c, tile: 0x3d3a86, body: 0x3a3478, warm: 0xffe2a0, hemi: 0xffe6e0, ground: 0xc89ae0, rim: 0xffd9a0, fill: 0xfff0ea },
  hall: { shell: 'hall', lo: 0x0b2a4a, mid: 0x0a1434, hi: 0x04061a, glow: 0x5dffc8, glow2: 0x9a6bff, disc: 0x070b24, tile: 0x10204a, body: 0x0c1738, warm: 0xffd23f, hemi: 0xc4e4ff, ground: 0x4fb8c8, rim: 0x7dffd8, fill: 0xe6f0ff },
};
export const JOINTS = ['head','neck','chest','hips','lHand','rHand','lElbow','rElbow','lShoulder','rShoulder','lHip','rHip','lKnee','rKnee','lFoot','rFoot'];

export function createPlace(T, scene, opt = {}) {
  const L = LOOKS[opt.look] || LOOKS.sky, G = new T.Group(); G.name = 'place'; scene.add(G);
  const C = h => { const c = new T.Color(); c.setHex(h, T.LinearSRGBColorSpace); return c; };            /* display colours, used raw in the shaders */
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), rnd = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(77), NW = 6;
  const U = { tm: { value: 0 }, kick: { value: 0 }, lvl: { value: .3 }, ice: { value: 0 }, gold: { value: 0 }, w: { value: Array.from({ length: NW }, () => new T.Vector4(0, 0, 99, 0)) } /* x, z, age, power */, feet: { value: [V(0, 9, 0), V(0, 9, 0)] }, hue: { value: 0 } };
  for (const k of ['lo','mid','hi','glow','glow2','disc','tile','body','warm']) U[k] = { value: C(L[k]) };
  const HEAD = `uniform float tm,kick,lvl,ice,gold,hue;uniform vec4 w[${NW}];uniform vec3 lo,mid,hi,glow,glow2,disc,tile,body,warm;uniform vec3 feet[2];
    float h1(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
    vec3 mood(vec3 c){float on_=min(1.,dot(c,vec3(6.)));c=mix(c,c*vec3(1.25,1.05,.72)+warm*.06*on_,gold*.8);return mix(c,vec3(dot(c,vec3(.3,.55,.15)))*vec3(.72,1.05,1.42)+vec3(.02,.05,.1)*on_,ice*.75);}   /* on_: nothing is added where a light layer is empty, or its square edge shows */
    float waves(vec2 p,float sp,float wd){float s=0.;for(int i=0;i<${NW};i++){float a=w[i].z,d=length(p-w[i].xy);s+=w[i].w*exp(-pow((d-a*sp)/wd,2.))*exp(-a*1.5);}return s;}`;
  const sh = (vs, fs, o = {}) => new T.ShaderMaterial({ uniforms: U, vertexShader: HEAD + vs, fragmentShader: HEAD + fs, toneMapped: false, ...o });
  const add = { transparent: true, depthWrite: false, blending: T.AdditiveBlending }, on = { tiles: 1, trails: 1, crew: 1, city: 1, sky: 1, autoHit: 1 };
  const push = m => { m.frustumCulled = false; G.add(m); return m; };

  /* ---- 1 · THE SKY: one far sheet. An eclipse stands behind the dancer: its dark calm disc frames head and shoulders, its burning rim is the music ---- */
  const ZS = -13, SKY = push(new T.Mesh(new T.PlaneGeometry(34, 19), sh('varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', `varying vec2 v;
    void main(){vec2 p=v;float y=(p.y+5.)/12.;vec3 c=mix(lo,mid,smoothstep(.12,.52,y));c=mix(c,hi,smoothstep(.45,1.,y));
      vec2 g=floor(p*2.6),f=fract(p*2.6)-.5;float s=h1(g);vec2 o=(vec2(h1(g+3.1),h1(g+7.7))-.5)*.7;c+=step(.72,s)*smoothstep(.055,.0,length(f-o))*(.5+.5*sin(tm*(1.+s*3.)+s*40.))*smoothstep(.35,.7,y)*.9;
      vec2 q=p-vec2(0.,2.35);float d=length(q),R=3.25,a=atan(q.y,q.x);
      float fl=.5+.5*sin(a*5.+tm*.35)*sin(a*9.-tm*.5),cor=exp(-max(d-R,0.)*(1.15-.35*kick))*(.55+.3*fl+.5*kick);
      c+=mix(glow,glow2,.5+.5*sin(a+tm*.2))*cor*smoothstep(R-.06,R+.03,d);                                              /* corona */
      vec3 in_=disc+glow*.05*smoothstep(R*.3,R,d)+mix(glow2,glow,smoothstep(-1.,1.,q.x/R))*pow(smoothstep(R*.72,R,d),3.)*.34;c=mix(in_,c,smoothstep(R-.05,R+.02,d));
      c+=glow*exp(-pow((d-R)*11.,2.))*(.75+.6*kick);                                                                     /* the thin burning line */
      float ry=q.y*3.6+q.x*.95,rr=length(vec2(q.x*.94,ry))-R*1.62;float ring=exp(-pow(rr*3.2,2.))*.5+exp(-pow((rr-.42)*7.,2.))*.35;float front=step(0.,-ry);c+=mix(glow2,warm,.35)*ring*max(front*smoothstep(-.3,-1.2,ry),smoothstep(R-.1,R+.2,d))*(.34+.25*kick);
      for(int i=0;i<${NW};i++){float ag=w[i].z;c+=mix(glow,glow2,.4)*w[i].w*exp(-pow((d-R-ag*9.)*1.3,2.))*exp(-ag*2.2)*.8;}    /* a hit runs out through the sky */
      c=mix(c,lo*1.25+glow2*.06,smoothstep(-1.2,-4.6,p.y)*.9);
      gl_FragColor=vec4(mood(c),1.);}`))); SKY.position.set(0, .95, ZS); SKY.renderOrder = 3;   /* solid things are drawn from near to far (dancer 0, floor 1, city 2, sky 3): nobody paints a sky that stands behind a tower */

  /* ---- 2 · THE SHELL: outdoors a city that is the sound meter, indoors a tunnel of light ---- */
  const few = [], SHELL = new T.Group(); G.add(SHELL); const shell = m => { m.frustumCulled = false; m.renderOrder = 2; SHELL.add(m); return m; };
  if (L.shell === 'city') {
    const N = 150, bg = new T.BoxGeometry(1, 1, 1).translate(0, .5, 0), sd = new Float32Array(N), M = new T.Matrix4(), q0 = new T.Quaternion(), city = new T.InstancedMesh(bg, null, N);
    for (let i = 0; i < N; i++) { const z = -3.6 - Math.pow(rnd(), .8) * 7.4, sp = 1.1 + (3.95 - z) * .68, x = (rnd() * 2 - 1) * sp, side = Math.min(1.5, Math.abs(x) / (.35 + (3.95 - z) * .145)), top = -.55 + Math.pow(side, 1.6) * (1.0 + rnd() * 1.5) * (.55 - z * .07) + (rnd() - .5) * .6, wd = .22 + rnd() * .36;
      q0.setFromAxisAngle(V(0, 1, 0), (rnd() - .5) * .5); M.compose(V(x, -5, z), q0, V(wd, top + 5, wd)); city.setMatrixAt(i, M); sd[i] = rnd(); }
    bg.setAttribute('sd', new T.InstancedBufferAttribute(sd, 1));
    city.material = sh(`attribute float sd;varying vec3 wp,nn;varying vec2 uvw;flat varying float s;varying float top,hh;void main(){vec4 a=modelMatrix*instanceMatrix*vec4(position,1.);wp=a.xyz;s=sd;nn=normalize(mat3(instanceMatrix)*normal);vec3 sc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
        uvw=vec2(abs(normal.x)>.5?position.z*sc.z:position.x*sc.x,position.y*sc.y);top=(instanceMatrix*vec4(0.,1.,0.,1.)).y;hh=position.y;gl_Position=projectionMatrix*viewMatrix*a;}`, `varying vec3 wp,nn;varying vec2 uvw;flat varying float s;varying float top,hh;
      void main(){float fog=smoothstep(-3.,-12.,wp.z);vec3 c=body*(.55+.6*max(0.,nn.x*.5+nn.z*.4));float dt=top-wp.y;
        float m=fract(s*7.13),lv=.35+1.5*lvl*(.35+.65*abs(sin(s*43.+floor(tm*1.8)*1.7)))+kick*.9*m;                       /* each tower is one bar of the sound meter */
        vec2 g=vec2(uvw.x*15.,uvw.y*11.),id=floor(g),f=abs(fract(g)-.5);float win=step(f.x,.3)*step(f.y,.27)*step(nn.y,.5),r=h1(id+floor(s*97.));
        float lit=step(dt,lv)*step(.25,r)*.95+step(.80,r)*.45;vec3 wc=mix(glow,glow2,step(.5,fract(s*3.7)));wc=mix(wc,warm,step(.72,fract(s*11.3)));c+=wc*win*lit;
        c+=wc*(smoothstep(.045,.0,dt)*(.7+.9*kick)+step(.5,nn.y)*.25);
        c+=mix(glow,vec3(1.),.3)*waves(wp.xz,8.,.8)*1.1*(.35+win);                                                         /* the dancer's hit runs through the city */
        c=mix(c,mix(lo,mid,.35),fog*.62);c=mix(c,lo*1.15+glow2*.05,smoothstep(-.9,-3.6,wp.y));gl_FragColor=vec4(mood(c),1.);}`); shell(city); few.push(v => { city.count = v ? 90 : N; });
    /* flying traffic: two lanes of light between the towers */
    const K = 84, tg = new T.InstancedBufferGeometry(); tg.setAttribute('position', new T.Float32BufferAttribute([0,-.5,0, 1,-.5,0, 1,.5,0, 0,.5,0], 3)); tg.setIndex([0,1,2,0,2,3]); const a = new Float32Array(K * 4); for (let i = 0; i < K; i++) { const ln = i % 4; a.set([rnd(), [-.35, .5, -.9, 1.35][ln] + (rnd() - .5) * .12, [-4.6, -7.5, -3.9, -10.][ln], (ln % 2 ? -1 : 1) * (.045 + rnd() * .03)], i * 4); }
    tg.setAttribute('a', new T.InstancedBufferAttribute(a, 4)); tg.instanceCount = K; few.push(v => { tg.instanceCount = v ? 40 : K; });
    shell(new T.Mesh(tg, sh(`attribute vec4 a;varying vec2 v;varying float d;void main(){float dr=sign(a.w),x=(fract(a.x+tm*abs(a.w))*2.-1.)*dr*(3.95-a.z)*.95;v=position.xy;d=dr;vec3 p=vec3(x-dr*position.x*(.34+.25*kick),a.y+x*.04+position.y*.022,a.z);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, `varying vec2 v;varying float d;void main(){float k=pow(1.-v.x,2.5)*smoothstep(.5,.1,abs(v.y));gl_FragColor=vec4(mood(mix(glow2,warm,step(0.,d)))*k*1.3,1.);}`, { ...add, side: T.DoubleSide })));
  } else {
    const R = opt.wide ? 2.75 : 1.72, CY = .98, len = 15, tun = new T.CylinderGeometry(R, R, len, 64, 1, true).rotateX(Math.PI / 2).translate(0, CY, 3.6 - len / 2);
    shell(new T.Mesh(tun, sh('varying vec2 v;varying vec3 wp;void main(){v=uv;wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}', `varying vec2 v;varying vec3 wp;
      void main(){float a=atan(wp.x,wp.y-${CY.toFixed(2)})/6.28318,z=3.6-wp.z;float an=abs(a)*2.;                       /* 0 at the top, 1 at the floor */
        vec2 g=vec2(a*36.,z*1.5);g.x+=.5*mod(floor(g.y),2.);vec2 id=floor(g),f=abs(fract(g)-.5);float far=smoothstep(3.,13.,z),pan=smoothstep(.5,.44,f.x)*smoothstep(.5,.46,f.y);
        vec3 c=body*(.55+.45*an)*mix(.72,1.,pan);float r=h1(id),col=.5+.5*sin(id.x*1.3+floor(tm*1.8)*2.1),lv=.12+.75*lvl*col+.25*kick;   /* the wall panels are the sound meter: light climbs from the floor to the roof */
        float lit=step(1.-an,lv)*pan;vec3 wc=mix(glow2,glow,smoothstep(1.,.25,an));c+=wc*lit*(.20+.28*r)*(.5+.7*kick)*(1.-far*.5);c+=wc*pan*step(.93,r)*(.35+.3*sin(tm*1.4+r*90.));
        float gz=abs(fract(z/1.5-.5)-.5)*1.5,rib=smoothstep(.055,.03,gz);float run=exp(-pow(mod(z-tm*3.2,12.)-6.,2.)*.35);c=mix(c,mix(glow,glow2,.5+.5*sin(z*.9))*(.55+.5*kick+1.1*run),rib);c+=mix(glow,glow2,.5+.5*sin(z*.9))*exp(-gz*6.)*(.10+.16*kick+.25*run);
        c+=mix(glow,vec3(1.),.35)*waves(vec2(0.,wp.z),8.,.55)*1.1;c=mix(c,mid+glow*.10,far*.55);gl_FragColor=vec4(mood(c),1.);}`, { side: T.BackSide })));
  }

  /* ---- 3 · THE FLOOR: glass tiles. A step sends a ring out through them, a foot lights the tile it stands on ---- */
  const r0 = .15, TP = [], RX = opt.wide && L.shell === 'hall' ? 2.7 : 2.05; for (let j = -14; j <= 14; j++) for (let i = -12; i <= 12; i++) { const x = (i + (j & 1) * .5) * r0 * 1.732, z = j * r0 * 1.5; if (Math.hypot(x / RX, z / 2.05) < 1) TP.push([x, z]); }
  const tgeo = new T.CylinderGeometry(r0 * .965, r0 * .9, .16, 6).translate(0, -.084, 0), TI = new T.InstancedMesh(tgeo, sh(`varying vec3 wp,lp,nn;varying float e,ft,id;void main(){vec3 o=instanceMatrix[3].xyz;lp=position;nn=normal;id=h1(o.xz*3.1);
      e=waves(o.xz,2.5,.17);ft=0.;for(int i=0;i<2;i++){float d=length(o.xz-feet[i].xz);ft+=exp(-d*d*26.)*smoothstep(.22,.05,feet[i].y);}
      float rr=length(o.xz);vec3 p=position+o;p.y+=e*.075*smoothstep(.28,.6,rr)-.02*smoothstep(1.5,2.05,rr)*(1.+sin(tm*1.1+id*20.));wp=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`, `varying vec3 wp,lp,nn;varying float e,ft,id;
    void main(){${L.shell === 'hall' ? `if(length(vec2(wp.x,wp.y-.98))>${(opt.wide ? 2.75 : 1.72).toFixed(2)})discard;` : ''}vec2 p=lp.xz;float hd=max(abs(p.x),max(abs(dot(p,vec2(.5,.866))),abs(dot(p,vec2(.5,-.866)))))/${(r0 * .866).toFixed(4)};vec3 vd=normalize(cameraPosition-wp);float fr=pow(1.-max(vd.y,0.),3.),rr=length(wp.xz);
      vec3 c=tile*(.62+.25*id)+mix(glow2,glow,smoothstep(-1.2,1.2,wp.x))*fr*.22;c+=mix(glow,disc,.3)*exp(-pow(abs(wp.x)-.0,2.)*1.6)*smoothstep(.3,-1.9,wp.z)*.20;   /* glass: the eclipse lies in the floor */
      float ed=smoothstep(.84,.97,hd);vec3 ec=mix(glow,glow2,.5+.5*sin(rr*2.4-tm*.8));c+=ec*ed*(.20+.30*kick*exp(-rr*.8)+1.2*e);c+=mix(ec,vec3(1.),.25)*e*.75+mix(glow,vec3(1.),.45)*ft*(.42+.4*ed);
      c+=warm*gold*.10*ed;if(nn.y<.5)c=mix(tile*.35,ec,smoothstep(-.03,-.005,lp.y)*.75)*(.7+e);c*=mix(1.,.55,smoothstep(1.5,2.1,rr));gl_FragColor=vec4(mood(c),1.);}`), TP.length); TI.renderOrder = 1; { const m = new T.Matrix4(); TP.forEach(([x, z], i) => TI.setMatrixAt(i, m.makeTranslation(x, 0, z))); } push(TI);
  /* soft dark spot under the dancer: contact with the floor */
  const SP = push(new T.Mesh(new T.PlaneGeometry(1.1, .8).rotateX(-Math.PI / 2), sh('varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', 'varying vec2 v;void main(){gl_FragColor=vec4(0.,0.,.03,.55*pow(max(0.,1.-length(v)),1.6));}', { transparent: true, depthWrite: false }))); SP.position.y = .003; SP.renderOrder = 1;

  /* ---- 4 · HAND TRAILS: the path of each hand stays in the air for a moment ---- */
  const NT = 30, TR = ['lHand', 'rHand'].map((k, s) => { const g = new T.BufferGeometry(), p = new Float32Array(NT * 6), a = new Float32Array(NT * 4), ix = []; for (let i = 0; i < NT; i++) { a.set([i / (NT - 1), -1, i / (NT - 1), 1], i * 4); if (i) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1); } g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('a', new T.BufferAttribute(a, 2)); g.setIndex(ix);
    const m = push(new T.Mesh(g, sh('attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', `varying vec2 v;void main(){float k=pow(1.-v.x,1.5),e=1.-abs(v.y);vec3 c=mix(${s ? 'glow2,glow' : 'glow,glow2'},v.x);gl_FragColor=vec4(mood(c*k*(pow(e,1.6)*.85)+vec3(1.)*k*k*pow(e,8.)*.45),1.);}`, { ...add, side: T.DoubleSide }))); m.renderOrder = 3; return { m, k, g, p, h: Array.from({ length: NT }, () => V(0, -9, 0)), live: 0 }; });

  /* ---- 5 · THE CREW: two dancers of light who repeat HER (or the child's) own move, half a beat and one beat later ---- */
  const NJ = JOINTS.length, JU = [0, 1].map(() => Array.from({ length: NJ }, () => new T.Vector2(0, -9))), CA = [0, 1].map(() => ({ value: 1 })), CP = { value: V(1, 1, 1) }, SOLID = { value: 0 }, id = k => JOINTS.indexOf(k), seg = (a, b, r1, r2) => `cp(p,j[${id(a)}],j[${id(b)}],${r1.toFixed(3)},${r2.toFixed(3)})`;
  /* one flat glowing outline per dancer: all limbs melt into ONE clean body (a doll made of balls and sticks looks wrong) */
  const CREW = [0, 1].map(s => { const m = push(new T.Mesh(new T.PlaneGeometry(1.7, 2.0).translate(0, .92, 0), new T.ShaderMaterial({ uniforms: { ...U, j: { value: JU[s] }, al_: CA[s], pt: CP, solid: SOLID }, toneMapped: false, transparent: true, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: HEAD + `varying vec2 v;uniform vec2 j[${NJ}];uniform float al_,solid;uniform vec3 pt;
    float cp(vec2 p,vec2 a,vec2 b,float r1,float r2){vec2 q=p-a,e=b-a;float h=clamp(dot(q,e)/max(dot(e,e),1e-5),0.,1.);return length(q-e*h)-mix(r1,r2,h);}
    float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
    void main(){vec2 p=v;vec2 hd=p-(j[0]+vec2(0.,.125));float b=length(hd*vec2(1.,.9))-.145;b=sm(b,${seg('neck','chest',.045,.085)},.05);b=sm(b,${seg('chest','hips',.115,.105)},.07);b=sm(b,${seg('lShoulder','rShoulder',.055,.055)},.07);b=sm(b,${seg('lHip','rHip',.075,.075)},.06);
      for(int i=0;i<2;i++){vec2 h=i==0?j[${id('lHip')}]:j[${id('rHip')}],k=i==0?j[${id('lKnee')}]:j[${id('rKnee')}],f=i==0?j[${id('lFoot')}]:j[${id('rFoot')}];b=sm(b,sm(cp(p,h,k,.078,.058),cp(p,k,f+vec2(0.,.03),.056,.048),.03)+(1.-pt.z)*.14,.02);}   /* pt: a limb nobody sees gets thinner until it is gone, it is never invented */
      float a=min(sm(${seg('lShoulder','lElbow',.05,.042)},${seg('lElbow','lHand',.042,.046)},.03)+(1.-pt.x)*.12,sm(${seg('rShoulder','rElbow',.05,.042)},${seg('rElbow','rHand',.042,.046)},.03)+(1.-pt.y)*.12),d=sm(a,b,.035);
      vec3 c=mix(glow,glow2,${s}.);float in_=smoothstep(.004,-.004,d),line=exp(-abs(d)*95.)+.45*exp(-abs(a)*110.)*in_,halo=exp(-max(d,0.)*16.)*.30*(.7+.8*kick)*smoothstep(.85,.6,abs(p.x))*smoothstep(1.92,1.7,p.y),sc=.78+.22*sin(p.y*170.-tm*7.),fade=al_*smoothstep(-.03,.22,p.y)*mix(smoothstep(j[3].y-.10,j[3].y+.16,p.y),1.,pt.z);
      vec3 o=c*(line*1.15+halo+in_*(.20+.16*kick+.16*smoothstep(-.07,0.,d)))*sc;float al=in_*mix(.62,.84,solid)+line*.3;gl_FragColor=vec4(mood(o)*fade,al*fade);}`, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor }))); m.renderOrder = 2; return m; });
  const HN = 180, hist = Array.from({ length: HN }, () => ({ t: -1, j: JOINTS.map(() => V()) })); let hi = 0;
  const _a = V(), _d = V(), _cam = V(.12, .95, 3.95), _sd = V();
  const past = t => { let b = null, bd = 9; for (const f of hist) if (f.t >= 0) { const d = Math.abs(f.t - t); if (d < bd) { bd = d; b = f; } } return b; };
  const crewAt = (s, f, ox, oz, k, mir) => { CREW[s].position.set(ox, 0, oz); CREW[s].scale.setScalar(k); const hx = f.j[3].x; f.j.forEach((p, i) => JU[s][i].set((mir ? hx - p.x : p.x - hx) + (mir ? -hx : hx) * .5, p.y)); };

  /* ---- 6 · SPARKS that hang in the air and jump with a hit ---- */
  const ND = 90, dg = new T.BufferGeometry(), dp = new Float32Array(ND * 3), dr = new Float32Array(ND); for (let i = 0; i < ND; i++) { dp.set([(rnd() - .5) * 4.4, rnd() * 2.1, -2.6 + rnd() * 3.6], i * 3); dr[i] = rnd(); } dg.setAttribute('position', new T.BufferAttribute(dp, 3)); dg.setAttribute('r', new T.BufferAttribute(dr, 1));
  const DUST = push(new T.Points(dg, sh('attribute float r;varying float k;void main(){vec3 p=position;p.y=mod(p.y+tm*(.03+.05*r),2.1);p.x+=sin(tm*.5+r*30.)*.06;float e=waves(p.xz,2.5,.3);p.y+=e*.12;k=(.35+.65*sin(tm*2.+r*60.)*.5+.3)*smoothstep(0.,.25,p.y)+e;vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=(7.+9.*r+12.*e)*3./-m.z;}', 'varying float k;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(mood(mix(glow,warm,.35))*pow(max(0.,1.-d),2.2)*k,1.);}', add))); DUST.renderOrder = 2;

  /* ---- 7 · HOW THE PLACE GETS CHEAPER: sky and city become one picture of half the size, made every n-th picture and laid behind her where the camera of NOW sees it ---- */
  const FAR = { on: false, every: 1, n: 99, rt: null, s: new T.Scene(), vp: { value: new T.Matrix4() }, t: { value: null }, k: .5 }, FQ = push(new T.Mesh(new T.PlaneGeometry(60, 40), new T.ShaderMaterial({ uniforms: { t: FAR.t, vp: FAR.vp }, toneMapped: false, vertexShader: 'uniform mat4 vp;varying vec4 c;void main(){vec4 w=modelMatrix*vec4(position,1.);c=vp*w;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: 'uniform sampler2D t;varying vec4 c;void main(){gl_FragColor=vec4(texture2D(t,clamp(c.xy/c.w*.5+.5,0.,1.)).rgb,1.);}' }))); FQ.position.set(0, 1, -7.5); FQ.renderOrder = 3; FQ.visible = false; FAR.s.matrixWorldAutoUpdate = true; const sz = new T.Vector2(), pm = new T.Matrix4();
  const farOn = v => { if (FAR.on === v) return; FAR.on = v; (v ? FAR.s : G).add(SKY, SHELL); FQ.visible = v; FAR.n = 99; if (!v && FAR.rt) { FAR.rt.dispose(); FAR.rt = null; } };
  /* ---- the body: hits and steps, found by the kit itself ---- */
  const last = {}, sp = {}, pk = {}, cool = {}; let wi = 0, clock = 0, tShow = 0, beatN = -1, lv = .3; const S = { G, on, L, U, hits: 0, steps: 0, info: {} };
  const wave = (p, x, z) => { U.w.value[wi].set(x, z, 0, p); wi = (wi + 1) % NW; };
  S.hit = (p = 1, at = null) => { wave(Math.min(1.2, .35 + p * .8), at ? at.x : 0, at ? at.z : 0); S.hits++; };
  const read = (J, dt) => { const lo = dt > .12 ? .6 : 1, dd = Math.min(dt, .08);   /* a slow tracker (5 looks a second) smears a fast hand: it needs less speed to count, and its top speed is remembered over more looks */ for (const k of ['lHand', 'rHand', 'head', 'chest', 'lElbow', 'rElbow']) { const p = J[k]; if (!p) continue; if (!last[k]) { last[k] = p.clone(); sp[k] = pk[k] = 0; continue; } const v = Math.min(8, p.distanceTo(last[k]) / dt), g = k === 'head' || k === 'chest' ? 2.2 : 1; last[k].copy(p); sp[k] += (v * g - sp[k]) * Math.min(1, dt * 24); pk[k] = Math.max(pk[k] * Math.exp(-dd * 5), sp[k]); cool[k] = (cool[k] || 0) - dt;
      if (on.autoHit && S.quiet <= 0 && cool[k] <= 0 && pk[k] > 1.5 * lo && sp[k] < pk[k] * .42) { S.hit(Math.min(1, (pk[k] / lo - 1) / 3), S.place(p, 'hit')); cool[k] = .3; S.quiet = .34; /* law: never more than 3 big waves a second */ pk[k] = 0; } }   /* a hit = a fast part that stops dead: that is a pop */
    for (const k of ['lFoot', 'rFoot']) { const p = J[k]; if (!p) continue; const d = last[k] ? Math.hypot(p.x - last[k].x, p.z - last[k].z) / dt : 0; if (!last[k]) last[k] = p.clone(); sp[k] = (sp[k] || 0) + (Math.min(6, d) - (sp[k] || 0)) * Math.min(1, dt * 18); pk[k] = Math.max((pk[k] || 0) * Math.exp(-dd * 4), sp[k]); last[k].copy(p); cool[k] = (cool[k] || 0) - dt; if (cool[k] <= 0 && pk[k] > .45 * lo && sp[k] < pk[k] * .35) { { const q = S.place(p, 'step'); wave(.42, q.x, q.z); } S.steps++; cool[k] = .35; pk[k] = 0; } } };
  S.quiet = 0; S.q = 0; S.crewK = .93; S.place = p => p; S.read = read; S.forget = () => { for (const o of [last, sp, pk]) for (const k in o) delete o[k]; };
  S.level = n => { n = Math.max(0, Math.min(4, n | 0)); S.q = n; DUST.visible = n < 1; for (const t of TR) t.m.visible = n < 2; farOn(!!opt.half || n >= 3); FAR.every = n >= 4 ? 3 : n >= 3 ? 2 : 1; for (const f of few) f(n >= 4); S.info.level = n; };
  S.far = (renderer, cam) => { if (!FAR.on || ++FAR.n < FAR.every) return; FAR.n = 0; renderer.getDrawingBufferSize(sz); const w = Math.ceil(sz.x * FAR.k), h = Math.ceil(sz.y * FAR.k); if (!FAR.rt) FAR.t.value = (FAR.rt = new T.WebGLRenderTarget(w, h)).texture; else if (FAR.rt.width !== w || FAR.rt.height !== h) FAR.rt.setSize(w, h);
    cam.updateMatrixWorld(); FAR.vp.value.multiplyMatrices(cam.projectionMatrix, pm.copy(cam.matrixWorld).invert()); const o = renderer.getRenderTarget(), a = renderer.autoClear; renderer.autoClear = true; renderer.setRenderTarget(FAR.rt); renderer.render(FAR.s, cam); renderer.setRenderTarget(o); renderer.autoClear = a; };
  S.update = (dt, sig) => { dt = Math.min(.1, Math.max(.001, dt)); const ice = sig.ice || 0, tf = 1 - ice * .97, d = dt * tf; clock += d; U.tm.value = clock; S.quiet -= dt; const J = sig.joints, song = !!sig.song, bt = sig.beat || 0, ph = bt % 1, n = Math.floor(bt);
    U.kick.value = ice > .5 ? .15 : song ? Math.exp(-ph * 4.2) : .18 + .12 * Math.sin(clock * 1.2); let en = 0; const K = sig.child; if (K === undefined && J) read(J, dt); for (const k in sp) { if (K !== undefined) sp[k] *= Math.exp(-dt * 3); en += sp[k]; } lv += ((song ? .42 : .14) + Math.min(.55, en * .055) - lv) * Math.min(1, dt * 4); U.lvl.value = lv; U.ice.value = ice; U.gold.value = sig.gold || 0; S.energy = en;
    if (song && n !== beatN) { beatN = n; if (n % 4 === 0 && ice < .5) wave(.3, 0, 0); } for (const v of U.w.value) v.z += d;
    SKY.visible = !!on.sky; SHELL.visible = !!on.city; TI.visible = !!on.tiles; for (const s of [0, 1]) { CA[s].value = K ? K.a[s] : K === null ? 0 : 1; CREW[s].visible = !!on.crew && !!J && CA[s].value > .01; } SOLID.value = K ? 1 : 0; if (K) CP.value.set(...K.parts); else CP.value.set(1, 1, 1);
    if (!J) return; U.feet.value[0].copy(J.lFoot); U.feet.value[1].copy(J.rFoot); SP.position.x = J.hips.x; SP.position.z = J.hips.z + .03;
    if (K === undefined && ice < .5) { const f = hist[hi]; f.t = clock; JOINTS.forEach((k, i) => f.j[i].copy(J[k])); hi = (hi + 1) % HN; }
    if (on.crew) { const bl = sig.spb || .55, f1 = K ? K.at(0) : K === null ? null : past(clock - bl * .5), f2 = K ? K.at(1) : K === null ? null : past(clock - bl), w = opt.wide ? (K ? 1.05 : 1.35) : .66; if (K) { if (f1) crewAt(0, f1, -w, -1.35, S.crewK, false); if (f2) crewAt(1, f2, w, -1.35, S.crewK, false); } else if (f1 && f2) { crewAt(0, f1, -w, -1.35, .86, true); crewAt(1, f2, w, -1.35, .86, false); } }
    if (on.trails && S.q < 2) for (const t of TR) { const p = K === undefined ? J[t.k] : K && K.hands[TR.indexOf(t)] || (sig.finger && t === TR[0] ? sig.finger : null); if (!p) { t.live *= Math.exp(-dt * 4); t.was = false; if (t.live < .004) { t.m.visible = false; continue; } } else { t.m.visible = true; if (K !== undefined) { const h = t.h[0]; if (!t.was) for (const h of t.h) h.copy(p); t.v = (t.v || 0) + (Math.min(8, p.distanceTo(h) / dt) - (t.v || 0)) * Math.min(1, dt * 18); t.was = true; } } if (ice < .5 && p) { t.h.unshift(t.h.pop().copy(p)); if (t.h[1].y < -5) for (const h of t.h) h.copy(p); } const fast = !p ? 0 : Math.min(1, Math.max(0, ((K === undefined ? sp[t.k] : t.v) - .35) / (sig.finger ? .8 : 1.6))); t.live += (fast - t.live) * Math.min(1, dt * (fast > t.live ? 14 : 2.5));
      for (let i = 0; i < NT; i++) { const a = t.h[Math.max(0, i - 1)], b = t.h[Math.min(NT - 1, i + 1)]; _d.subVectors(b, a); _a.subVectors(_cam, t.h[i]); _sd.crossVectors(_d, _a); const l = _sd.length(); l > 1e-6 ? _sd.multiplyScalar(.055 * t.live * (1 - i / NT * .75) / l) : _sd.set(0, 0, 0); const h = t.h[i], o = i * 6, hx = h.x - J.head.x, hy = h.y - J.head.y - .1, df = Math.hypot(hx, hy); if (df < .34) _sd.multiplyScalar(Math.max(0, (df - .2) / .14));   /* law: nothing over a face */  t.p[o] = h.x - _sd.x; t.p[o+1] = h.y - _sd.y; t.p[o+2] = h.z - _sd.z; t.p[o+3] = h.x + _sd.x; t.p[o+4] = h.y + _sd.y; t.p[o+5] = h.z + _sd.z; } t.g.attributes.position.needsUpdate = true; } };
  let tri = 0, calls = 0; G.traverse(o => { const g = o.geometry; if (!g || o.isPoints) { if (o.isPoints) calls++; return; } calls++; tri += (g.index ? g.index.count : g.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : g.instanceCount > 0 && g.isInstancedBufferGeometry ? g.instanceCount : 1); }); S.info = { look: opt.look, tri: Math.round(tri), calls }; S.level(opt.low ? 4 : 0);
  S.dispose = () => { farOn(false); scene.remove(G); G.traverse(o => { o.geometry && o.geometry.dispose(); o.material && o.material.dispose(); }); };
  return S;
}
