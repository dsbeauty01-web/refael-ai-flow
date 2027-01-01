/* TREEHOUSE (2 Jan 2027, lane n72). The owner's approved picture (1 Jan 2027, 23:01: "Treehouse approved.") as her living room, with its light on her, on her friends and on the child.
   ONE key in the page json: "treehouse": 1 (or { numbers below }). The engine then loads this part as the last one and the room picture from live/treehouse/. Address &treehouse=0 = the lilac room as before.
   1. the picture is the room: the tall one for an upright picture, the wide one for her half and for a laptop. Each has its own lens height, so her feet stand on ITS floor (feet stay where every game expects them);
   2. layers cut from the picture (tools/n3d/treehouse/plate.py): the view in the window far away, the room, lanterns, plants and ladder near. They move a little against each other when the picture moves;
   3. quiet life: leaves, lanterns, a slow cloud, a bird now and then, dust in the light, lanterns that glow with the beat. In a freeze all of it holds its breath;
   4. the floor: her long soft shadow from the low sun, and a soft mirror of her and of the child in the wood (taken from the picture just drawn, no second drawing of her);
   5. her look: sun from behind right, warm soft light from the front, violet of the lanterns from the left, woven cloth, softer skin; white socks and yellow sneakers.
   Works with touchup, aliveface, groove, duet. Debug: window.TREE. Notes: tools/n3d/treehouse/README.md */
const DIR = new URL('../treehouse/', import.meta.url).href;
/* s, x, y: where the picture lies in the engine's 1707 x 1500 picture; H: its eye line there; far: the box of the window view in the picture; nh: height of the near layer */
const PIC = { tall: { w: 720, h: 1280, s: 1.05, x: 508, y: 100, H: 772, far: [223, 81, 720, 624], nh: 820, sun: [580, 336], win: [485, 350, 245, 255] }, wide: { w: 1280, h: 720, s: 1.45, x: 0, y: 120, H: 701, far: [464, 48, 871, 418], nh: 510, sun: [740, 232], win: [667, 233, 184, 165] } };
const PW = 1707, PH = 1500, F = 1973.3, FEET = 1076, DIST = 3.95;
const FRAG = `varying vec2 u;uniform vec4 r,pl,fb;uniform sampler2D t,tN,tF,tM,tE;uniform float ice,beat,gold,tt,nh,foot,ek,song,lift,sweep,asp;uniform vec2 par,zm,sz,sunP;uniform vec4 eb,bird;
float h1(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+1.),f.x),f.y);}
vec4 pic(sampler2D s,vec2 q){return texture2D(s,vec2(q.x,1.-q.y));}
void main(){vec2 P=r.xy+vec2(u.x,1.-u.y)*r.zw;vec2 q=(P*vec2(${PW}.,${PH}.)-pl.xy)/pl.zw;   /* q = place in the picture, 0..1, y down */
 vec2 m0=vec2(q.x,q.y<0.?-q.y:q.y>1.?2.-q.y:q.y);m0.x=m0.x<0.?-m0.x:m0.x>1.?2.-m0.x:m0.x;
 vec3 M=pic(tM,m0).rgb;                                                     /* window, glow, sky or leaves */
 float lw=M.b*(1.-M.r);vec2 rus=vec2(sin(tt*1.1+m0.x*31.+m0.y*17.),cos(tt*.9+m0.y*29.))*lw*1.6/sz;
 vec3 c=pic(t,m0+rus).rgb;
 if(M.r>.003){vec2 f=(m0-par*.55-sunP)*(1.+zm.x*.5)+sunP;f.y=clamp(f.y,fb.y,fb.w);vec3 v=pic(tF,(f-fb.xy)/(fb.zw-fb.xy)).rgb;float sky=M.b;
  float cl=ns(vec2((m0.x*asp+tt*.0016)*9.,m0.y*26.))*.65+ns(vec2((m0.x*asp+tt*.0026)*21.,m0.y*50.))*.35;v=mix(v,vec3(1.,.80,.72),sky*smoothstep(.50,.86,cl)*.30);   /* one slow cloud */
  vec2 b=(m0-bird.xy)*sz/bird.z;float wy=abs(b.x)*(.55*bird.w)-b.x*b.x*.10*sign(bird.w);float bd=smoothstep(.35,.0,abs(b.y+wy*.8)-.16*(1.-abs(b.x)*.33))*step(abs(b.x),3.);v=mix(v,vec3(.42,.27,.33),bd*sky*.8);
  vec2 sd=(m0-sunP)*sz/sz.y;float sr=length(sd);v+=vec3(1.,.72,.36)*(.16+.03*sin(tt*.6))*exp(-sr*sr*60.);c=mix(c,v,M.r);}
 float down=clamp(m0.y*1.15,0.,1.);vec2 sw=vec2(sin(tt*.72+m0.x*7.)+.45*sin(tt*1.31+m0.x*19.+m0.y*6.),.25*sin(tt*.9+m0.x*11.))*down*(1.-smoothstep(.60,1.,m0.y/nh))*7./sz;
 vec2 nq=(m0+par+sw-vec2(.5,.45))/(1.+zm.x)+vec2(.5,.45);nq.y=abs(nq.y);nq.x=nq.x<0.?-nq.x:nq.x>1.?2.-nq.x:nq.x;
 if(nq.y<nh){vec4 n=pic(tN,vec2(nq.x,nq.y/nh));n.a*=smoothstep(nh,nh-.006,nq.y);c=mix(c,n.rgb,n.a);}
 c*=1.+M.g*(.05+.02*sin(tt*.8+m0.x*9.)+.42*beat);c+=M.g*beat*vec3(.10,.05,.07);
 float Y=P.y*${PH}.,fl=smoothstep(.0,40.,Y-lift);                            /* the floor: from its far edge on */
 if(fl>0.){float L=dot(c,vec3(.3,.59,.11)),z=(Y-lift+60.)/400.;
  float st=ns(vec2(m0.x*asp*26.+Y*.004,tt*.35))*.6+.4*ns(vec2(m0.x*asp*70.,tt*.5+3.));c+=fl*vec3(1.,.66,.30)*smoothstep(.50,.95,L)*(st-.5)*.16;             /* the sun on the wood lives a little */
  c+=fl*song*vec3(.55,.34,.75)*.10*exp(-pow((m0.x-.5-.32*sin(tt*.5))*asp*3.4,2.))*smoothstep(1.3,.1,z);                                              /* music: one violet light walks over the floor */
  if(ek>0.&&Y>foot){float d=(Y-foot)/${PH}.,ym=(2.*foot/${PH}.-P.y);float w=.0016+d*.030;vec4 e=vec4(0.);float g=0.;
   for(int i=-3;i<4;i++){float k=float(i)/3.;vec2 s=vec2((P.x+ (h1(gl_FragCoord.xy+float(i))-.5)*.0035*(1.+d*20.)),ym+k*w);s=(s-eb.xy)/eb.zw;float a=1.-.6*k*k;if(s.y>0.)e+=a*texture2D(tE,vec2(s.x,1.-s.y));g+=a;}
   e/=g;float A=e.a*ek*exp(-d*7.)*(.80+.2*ns(vec2(m0.x*asp*80.,Y*.02)));c=mix(c,e.rgb/max(e.a,.02)*vec3(1.02,.86,.70)*.92+c*.10,clamp(A,0.,.8));}}
 if(sweep>0.){float w=q.x*asp*.8+q.y*.35-mix(-.5,2.3,sweep);c+=c*vec3(1.,.80,.50)*exp(-w*w*16.)*.34;}                                                /* a pass of light: slow, one direction */
 float l=dot(c,vec3(.3,.59,.11));c=mix(c,mix(c,l*vec3(.80,.93,1.16),.62)*.84,ice);c=mix(c,c*vec3(1.08,1.03,.90)+vec3(.045,.028,0.),gold);
 vec2 v=u-.5;c*=1.-dot(v,v)*.20;c+=(h1(gl_FragCoord.xy)-.5)*.010;gl_FragColor=vec4(c,0.);}`;   /* 0 = "nobody here": the mirror needs to know where she is; the last step of draw() makes the picture solid again */

/* her materials: the last touch of light, in front of everything touchup and look did */
const LOOK = {
  all: `{vec3 N_=normalize(normal),V_=normalize(vViewPosition);float f_=1.-clamp(dot(N_,V_),0.,1.),s_=smoothstep(-.10,.85,dot(N_,uSunV)),w_=smoothstep(.05,.9,dot(N_,uVioV));
 outgoingLight+=uTree*uSunC*s_*(pow(f_,2.6)*1.25+.10*f_)*mix(vec3(.26),diffuseColor.rgb,.62)*KSUN;outgoingLight+=uTree*uVioC*w_*pow(f_,2.2)*mix(vec3(.20),diffuseColor.rgb,.6)*KVIO;`,
  end: `}`,
  skin: `outgoingLight=mix(outgoingLight,outgoingLight*vec3(1.03,.985,.94)+diffuseColor.rgb*vec3(.055,.020,.006)*(1.-clamp(dot(outgoingLight,vec3(.33)),0.,1.)),uTree);`,
  cloth: `{vec2 w_2=vW.xy*vec2(1700.,1700.)+vec2(vW.z*1700.,0.);float fd=1.-smoothstep(1.2,2.6,max(fwidth(w_2.x),fwidth(w_2.y)));outgoingLight*=1.+uTree*fd*.16*(sin(w_2.x)*sin(w_2.y));float mo=sin(vW.x*210.+sin(vW.y*90.)*2.)*sin(vW.y*190.+vW.z*120.);outgoingLight*=1.+uTree*mo*.025;}`,
  hair: `outgoingLight*=mix(vec3(1.),vec3(1.05,.97,.95),uTree);` };

export async function make(API) {
  const { T, CFG, Q, B, root, renderer, bg, scene, cam, on, lights, phone } = API; if (!CFG.treehouse || Q.get('treehouse') === '0') return {};
  const O = { reflect: .42, sway: 1, dust: 1, shoes: 1, look: 1, sun: 3.4, key: 1.75, violet: 1.5, ...(typeof CFG.treehouse === 'object' ? CFG.treehouse : {}) }, still = matchMedia('(prefers-reduced-motion: reduce)').matches, rio = !!window.RIOSTAR || !!window.RIO;
  const S = window.TREE = { O, state: 'on', pic: '', t: 0, set: {} }, U = bg.uniforms, V4 = (...a) => new T.Vector4(...a), V2 = (...a) => new T.Vector2(...a);
  const blank = (() => { const x = new T.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); x.needsUpdate = true; return x; })();
  const load = n => new Promise((ok, no) => new T.TextureLoader().load(DIR + n + '.webp', x => { x.colorSpace = T.NoColorSpace; x.minFilter = x.magFilter = T.LinearFilter; x.generateMipmaps = false; x.premultiplyAlpha = false; ok(x); }, undefined, no));
  const set = async k => { if (S.set[k]) return S.set[k]; const [r, n, f, m] = await Promise.all(['room', 'near', 'far', 'mask'].map(x => load(k + '-' + x))); for (const x of [r, n, f, m]) renderer.initTexture(x); return S.set[k] = { r, n, f, m }; };
  const first = innerWidth < innerHeight ? 'tall' : 'wide'; try { await set(first); } catch (e) { const d = document.createElement('div'); d.setAttribute('role', 'alert'); d.textContent = 'TREEHOUSE: the room pictures did not load. Please load the page again.'; d.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:99;background:#c81e1e;color:#fff;font:700 15px/1.3 system-ui,sans-serif;padding:10px 14px;text-align:center'; document.body.append(d); throw e; }
  /* ---------- the room ---------- */
  Object.assign(U, { tN: { value: null }, tF: { value: null }, tM: { value: null }, tE: { value: blank }, pl: { value: V4(0, 0, 1, 1) }, fb: { value: V4(0, 0, 1, 1) }, tt: { value: 0 }, nh: { value: .6 }, foot: { value: FEET }, ek: { value: 0 }, song: { value: 0 }, lift: { value: 900 }, sweep: { value: 0 }, asp: { value: 1 }, par: { value: V2() }, zm: { value: V2() }, sz: { value: V2(1, 1) }, sunP: { value: V2() }, eb: { value: V4(0, 0, 1, 1) }, bird: { value: V4(-1, .3, 5, 1) } });
  bg.fragmentShader = FRAG; bg.needsUpdate = true;
  const show = k => { const s = S.set[k], p = PIC[k]; if (!s || S.pic === k) return; S.pic = k; U.t.value = s.r; U.tN.value = s.n; U.tF.value = s.f; U.tM.value = s.m; U.pl.value.set(p.x, p.y, p.w * p.s, p.h * p.s); U.fb.value.set(p.far[0] / p.w, p.far[1] / p.h, p.far[2] / p.w, p.far[3] / p.h); U.nh.value = p.nh / p.h; U.sz.value.set(p.w, p.h); U.asp.value = p.w / p.h; U.sunP.value.set(p.sun[0] / p.w, p.sun[1] / p.h); U.lift.value = p.y + (k === 'tall' ? 772 : 486) * p.s;
    /* the lens: at the height the picture was "taken" from, tilted so that her feet stand where they stood */
    const a = Math.atan((PH / 2 - p.H) / F), d = a + Math.atan((FEET - PH / 2) / F); cam.position.set(.12 * .6, DIST * Math.tan(d), DIST); cam.up.set(0, 1, 0); cam.lookAt(0, cam.position.y - Math.tan(a) * DIST, 0); cam.updateMatrixWorld(true); };
  const t0 = U.t.value; show(first); if (t0 && t0 !== U.t.value && t0.dispose) t0.dispose(); setTimeout(() => set(first === 'tall' ? 'wide' : 'tall').catch(e => console.warn('treehouse: second picture', e)), API.FILM ? 0 : 2500);
  /* ---------- light ---------- */
  const { hemi, key, fill, rim, rim2 } = lights, put = (l, c, i, x, y, z) => { l.color.set(c); l.intensity = i; l.position.set(x, y, z); };
  const sunL = new T.Vector3(2.05, 1.75, -3.4);
  const light = () => { put(key, 0xffdfbd, O.key, -1.5, 2.3, 3.4); put(rim, 0xffa550, O.sun, sunL.x, sunL.y + .7, sunL.z); put(fill, 0xffc9a0, .75, 2.2, 1.0, 2.4); put(rim2, 0xa678ff, O.violet, -2.6, 2.1, -.9); hemi.color.set(0xffe2c8); hemi.groundColor.set(0xd9803c); hemi.intensity = .85; scene.environmentIntensity = .20; }; light();
  key.castShadow = false; rim.castShadow = true; rim.shadow.mapSize.set(1024, 1024); Object.assign(rim.shadow.camera, { left: -1.0, right: 1.0, top: 1.1, bottom: -1.0, near: 1.2, far: 9 }); rim.shadow.camera.updateProjectionMatrix(); rim.shadow.radius = 5; rim.shadow.bias = -.0008; rim.shadow.normalBias = .012;
  for (const o of scene.children) { const m = o.material; if (m && m.isShadowMaterial) { m.color.set(0x35120a); m.opacity = .46; o.scale.set(1.3, 1.5, 1); } else if (o.isMesh && o.renderOrder === 1 && m && m.isMeshBasicMaterial && m.map && o.geometry.type === 'PlaneGeometry') m.color.set(0x2a0f08); }
  const UL = { uTree: { value: O.look ? 1 : 0 }, uSunV: { value: new T.Vector3() }, uVioV: { value: new T.Vector3() }, uSunC: { value: new T.Color(1.9, 1.05, .42) }, uVioC: { value: new T.Color(.70, .42, 1.25) } }, done = new Set();
  const OP = '#include <opaque_fragment>';
  const dress = o => { const m = o.isMesh && o.material; if (!m || Array.isArray(m) || done.has(m) || !(m.isMeshStandardMaterial || m.isMeshPhysicalMaterial)) return; done.add(m); const n = m.name || '', kind = n === 'p_skin' || n === 'p_head' || n === 'rs_skin' ? 'skin' : n === 'p_hair' || n === 'rs_hair' ? 'hair' : n === 'p_cloth' || n === 'rs_cloth' ? 'cloth' : n === 'p_eyes' || n === 'rs_eye' ? 'eyes' : 'x'; if (kind === 'eyes') return;
    const weave = n === 'p_cloth', f0 = m.onBeforeCompile, k0 = m.customProgramCacheKey, key0 = k0 ? k0.call(m) : '', ks = { skin: '.85', hair: '1.15', cloth: '1.', x: '.8' }[kind], kv = { skin: '.5', hair: '.8', cloth: '.9', x: '.6' }[kind];
    m.onBeforeCompile = (h, r) => { if (f0) f0.call(m, h, r); if (!h.fragmentShader.includes(OP)) return; Object.assign(h.uniforms, UL);
      if (h.uniforms.uLk) { h.uniforms.uLk.value.forEach(v => v.set(1, 1, 1)); if (h.uniforms.uLook) h.uniforms.uLook.value.x = .18; if (h.uniforms.uEdge) h.uniforms.uEdge.value.set(1, .8, .6, .12); }
      h.fragmentShader = 'uniform float uTree;uniform vec3 uSunV,uVioV,uSunC,uVioC;\n' + (weave ? 'varying vec3 vW;\n' : '') + h.fragmentShader.replace(OP, LOOK.all.replace('KSUN', ks).replace('KVIO', kv) + (kind === 'cloth' && !weave ? '' : LOOK[kind] || '') + LOOK.end + '\n' + OP);
      if (weave) h.vertexShader = h.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;'); };
    m.customProgramCacheKey = () => key0 + '|tree|' + kind + (weave ? 1 : 0); m.needsUpdate = true; };
  if (O.look) { root.traverse(dress); if (window.PALS) for (const p of window.PALS.pals || []) for (const v of Object.values(p)) if (v && v.isObject3D) v.traverse(dress); }
  if (window.TOUCHUP && TOUCHUP.U) { TOUCHUP.U.uTuA.value.set(1, .62, .34).multiplyScalar(.45); TOUCHUP.U.uTuB.value.set(.95, .72, .85).multiplyScalar(.45); }
  /* ---------- dust in the light: behind her, never before a face ---------- */
  let dust = null; if (O.dust && !API.LITE && !still) { const n = 46, g = new T.BufferGeometry(), a = new Float32Array(n * 3), e = new Float32Array(n * 2); let s = 11; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const k = rnd(); a.set([-.9 + 1.9 * rnd() + k * .2, .05 + 1.55 * rnd(), -1.6 + 1.35 * rnd()], i * 3); e.set([rnd() * 6.28, .5 + rnd()], i * 2); } g.setAttribute('position', new T.BufferAttribute(a, 3)); g.setAttribute('e', new T.BufferAttribute(e, 2));
    dust = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending, uniforms: { tt: U.tt, px: { value: 1 }, k: { value: 1 } }, vertexShader: 'attribute vec2 e;uniform float tt,px;varying float a;void main(){vec3 p=position;p.x+=.10*sin(tt*.17*e.y+e.x);p.y+=.07*sin(tt*.23*e.y+e.x*2.);p.z+=.05*cos(tt*.19+e.x);a=.35+.65*pow(.5+.5*sin(tt*.5*e.y+e.x*3.),3.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=px*(1.1+e.y*1.5);}', fragmentShader: 'varying float a;uniform float k;void main(){vec2 q=gl_PointCoord-.5;float d=smoothstep(.5,.0,length(q));gl_FragColor=vec4(vec3(1.,.80,.46)*a*k,d*d*.75);}' })); dust.frustumCulled = false; dust.renderOrder = -1; scene.add(dust); }
  /* ---------- mirror ---------- */
  const solid = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, transparent: true, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.ZeroFactor, blendDst: T.OneFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.ZeroFactor, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'void main(){gl_FragColor=vec4(0.,0.,0.,1.);}' })), sS = new T.Scene(), sC = new T.Camera(); solid.frustumCulled = false; sS.add(solid);
  let eT = null, eK = 0; const A = new T.Vector3(), sizeV = V2(), pos = V2();
  const shot = () => { const k = U.r.value; A.set(0, 0, 0); const hp = B.Hips; if (hp) { hp.getWorldPosition(A); A.y = 0; } A.project(cam); const yF = (k.y + (1 - A.y) / 2 * k.w) * PH; U.foot.value = yF + 2; const see = (k.y + k.w) * PH - yF, want = O.reflect > 0 && !API.LITE && API.level < 3 && see > k.w * PH * .03 && !renderer.getRenderTarget();
    if (!want) { U.ek.value = 0; return; } renderer.getDrawingBufferSize(sizeV); const W = Math.round(sizeV.x), H = Math.round(sizeV.y), h = Math.max(8, Math.ceil(H * .44 / 16) * 16), y0 = Math.round((A.y + 1) / 2 * H); if (!eT || eT.image.width !== W || eT.image.height !== h) { if (eT) eT.dispose(); eT = new T.FramebufferTexture(W, h); eT.minFilter = eT.magFilter = T.LinearFilter; eT.format = T.RGBAFormat; }
    pos.set(0, Math.max(0, Math.min(H - h, y0))); renderer.copyFramebufferToTexture(eT, pos); U.tE.value = eT; U.eb.value.set(k.x, k.y + k.w * (1 - (pos.y + h) / H), k.z, k.w * h / H); U.ek.value = O.reflect; };
  /* ---------- life ---------- */
  let song = 0, sw = 0, birdT = 6, px = 0, py = 0, zz = 0; on('win', () => { if (!sw) sw = .001; }); on('stepdone', () => { if (!sw) sw = .001; }); on('party', () => { if (!sw) sw = .001; }); API.treePass = () => { if (!sw) sw = .001; };
  const pick = () => { const r = U.r.value, a = (r.z * PW) / (r.w * PH), k = a < .8 && r.z * PW < 756 ? 'tall' : 'wide'; if (k !== S.pic) { if (S.set[k]) show(k); else set(k).catch(() => { }); } };
  return {
    before(dt) { pick(); const ice = U.ice.value, r = U.r.value, p = PIC[S.pic]; if (!still) { S.t += dt * (1 - Math.min(1, ice * 1.15)); } U.tt.value = S.t; song += ((API.song() && !still ? 1 : 0) - song) * (1 - Math.exp(-dt * 1.5)); U.song.value = song * (1 - ice);
      if (sw) { sw += dt / 2.6; if (sw >= 1) sw = 0; } U.sweep.value = still ? 0 : sw; U.beat.value *= still ? .3 : 1.5;
      const cx = (r.x + r.z / 2) * PW - 838, cy = (r.y + r.w / 2) * PH - 700, k = API.LITE ? 0 : 1; px = cx * .05 + Math.sin(S.t * .17) * 3; py = cy * .03 + Math.sin(S.t * .13) * 1.5; zz = Math.max(-.05, Math.min(.16, (1000 - r.w * PH) / 1000 * .16)); U.par.value.set(px / p.w * k, py / p.h * k); U.zm.value.set(zz * k, 0);
      birdT += dt * (1 - ice); const bt = birdT % 34, f = p.far, B_ = U.bird.value; B_.set((f[2] - (f[2] - f[0]) * .62 * bt / 13) / p.w, (p.sun[1] - p.h * (.085 + .012 * Math.sin(bt))) / p.h, p.h / 720 * (S.pic === 'tall' ? 1.5 : 2.4), still || bt > 13 ? 0 : .35 + .65 * Math.sin(bt * 7.5)); if (still || bt > 13) B_.x = -3;
      if (dust) { dust.visible = API.level < 2; dust.material.uniforms.px.value = renderer.getPixelRatio() * Math.max(1, 900 / (r.w * PH)) * .9; } },
    after() { const ice = U.ice.value, g = U.gold.value; key.intensity = O.key * (1 - .25 * ice); key.color.setRGB(1, .80 + .10 * ice, .60 + .36 * ice); rim.intensity = O.sun * (1 - .35 * ice) * (1 + .25 * g); UL.uTree.value = O.look * (1 - .3 * ice);
      UL.uSunV.value.set(.86, .42, -.12).normalize(); UL.uVioV.value.set(-.9, .35, -.05).normalize(); },
    draw() { shot(); const a = renderer.autoClear; renderer.autoClear = false; renderer.render(sS, sC); renderer.autoClear = a; } };
}
