/* LIGHT LIKE THE FILM for New Nova (31 Dec 2026, lane n43; used by mods/film.js). Nothing here costs a light or a shadow map:
   1. her paint (live/novastar.js) gets the numbers of the Kling film: one warm soft main light from above and front, a lilac fill at about half, a warm bounce from the floor, a pink edge from behind; shadows go to violet, not to grey (Team Fortress 2 paper);
   2. the dark places are baked in Blender Cycles into her points (tools/n3d/novafilm/bake.py), with the falloff from head to feet;
   3. fine strands of the hair are pushed into the normals, so the shine breaks up in strands (Scheuermann 2004; Leti Vila 2020);
   4. one soft shadow on the floor that moves to the leg that carries her and is darkest under it, and a darker spot under each shoe;
   5. the room is graded once over the whole picture: darker and quieter at the edges and behind her head, a warm pool of light on the floor round her (Goralczyk, Sprite Fright lighting). One flat square, switched off when the phone is slow.
   makeLook(T, API, STAR, O) -> { step(dt, weightSide), level(n) }. Numbers are look choices judged against stills of the Kling films. */
export const KF = { key: [-.30, .80, .52], keyC: [1.12, .98, .84], fill: [.78, .10, .62], fillC: [.25, .22, .34], sky: [.43, .39, .53], ground: [.52, .34, .27], rimC: [1.0, .78, .90] };
export function makeLook(T, API, STAR, O = {}) {
  const { scene, B, cam } = API, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), k = { ...KF, ...(O.paint || {}) }, L = {};
  if (STAR && STAR.U) { const U = STAR.U; for (const [u, n] of [['uKey', 'key'], ['uKeyC', 'keyC'], ['uFill', 'fill'], ['uFillC', 'fillC'], ['uSky', 'sky'], ['uGround', 'ground'], ['uRimC', 'rimC']]) U[u].value.set(...k[n]); U.uKey.value.normalize(); U.uFill.value.normalize();
    /* strands in the normals of the hair */ for (const key in STAR.mats) { const m = STAR.mats[key]; if (!/hair/.test(key) || m.__film) continue; m.__film = 1; const f0 = m.onBeforeCompile; m.onBeforeCompile = h => { f0(h); const a = 'vec3 A=mix(uHairD,uHairL,'; if (h.fragmentShader.includes(a)) h.fragmentShader = h.fragmentShader.replace(a, '{vec3 Bn=normalize(cross(N,T));N=normalize(N+Bn*((n1-.5)*.55*k1+(n2-.5)*.85*k2+(n3-.5)*.55*k3)*(fi?0.:1.));}\n  ' + a); else console.error('film: hair paint has changed, strands stay flat'); }; m.customProgramCacheKey = () => 'novafilm-hair'; m.needsUpdate = true; } }
  /* the shadow on the floor */
  const sh = L.shadow = new T.Mesh(new T.PlaneGeometry(1.5, 1.1), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.MultiplyBlending, premultipliedAlpha: true, toneMapped: false, uniforms: { a: { value: V() }, b: { value: V() }, c: { value: new T.Vector4() }, k: { value: O.shadow ?? 1 } },
    vertexShader: 'varying vec2 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: 'varying vec2 p;uniform vec3 a,b;uniform vec4 c;uniform float k;float g(vec2 d,vec2 r){d/=r;return exp(-dot(d,d));}void main(){float s=.42*c.z*g(p-c.xy,vec2(.25,.15))+.50*a.z*g(p-a.xy-vec2(0.,.035),vec2(.062,.105))+.50*b.z*g(p-b.xy-vec2(0.,.035),vec2(.062,.105));s=clamp(s*k,0.,.82);gl_FragColor=vec4(mix(vec3(1.),vec3(.30,.20,.40),s),1.);}' }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = .004; sh.renderOrder = 1; sh.frustumCulled = false; scene.add(sh);
  /* the grade of the room: drawn after the room picture and before her */
  const gr = L.grade = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: T.MultiplyBlending, premultipliedAlpha: true, toneMapped: false, uniforms: { f: { value: new T.Vector4(.5, .3, .1, 1) }, k: { value: O.grade ?? 1 }, ice: { value: 0 } },
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,.9999,1.);}',
    fragmentShader: 'varying vec2 u;uniform vec4 f;uniform float k,ice;void main(){vec2 d=(u-vec2(f.x,f.y+.34*f.w))/vec2(.62,.80);float v=smoothstep(.25,1.25,length(d));vec2 e=(u-f.xy)/vec2(.42,.085)/f.w;float pool=exp(-dot(e,e));float top=smoothstep(f.y+.30*f.w,1.,u.y);vec3 c=mix(vec3(.90,.86,.95),vec3(.50,.43,.66),v);c*=mix(vec3(1.),vec3(.84,.80,.93),top*.7);c=mix(c,vec3(1.16,1.04,.90),pool*.75);c=mix(c,vec3(.80,.90,1.05)*dot(c,vec3(.34)),ice*.5);gl_FragColor=vec4(mix(vec3(1.),c,k),1.);}' }));
  gr.renderOrder = -50; gr.frustumCulled = false; scene.add(gr);
  const pL = V(), pR = V(), pH = V(), q = V(); let on = true;
  L.step = (dt, side = 0) => { pL.setFromMatrixPosition(B.LeftToeBase.matrixWorld); pR.setFromMatrixPosition(B.RightToeBase.matrixWorld); q.setFromMatrixPosition(B.LeftFoot.matrixWorld); pL.lerp(q, .45); q.setFromMatrixPosition(B.RightFoot.matrixWorld); pR.lerp(q, .45); pH.setFromMatrixPosition(B.Hips.matrixWorld);
    const u = sh.material.uniforms, mx = (pL.x + pR.x) / 2, hw = Math.max(.05, Math.abs(pL.x - pR.x) / 2), s = Math.max(-1, Math.min(1, (pH.x - mx) / hw)), wl = .5 + .5 * s, hl = Math.max(0, 1 - Math.max(0, q.setFromMatrixPosition(B.LeftFoot.matrixWorld).y - .090) / .10), hr = Math.max(0, 1 - Math.max(0, q.setFromMatrixPosition(B.RightFoot.matrixWorld).y - .090) / .10);
    u.a.value.set(pL.x, -pL.z, (.55 + .45 * wl) * hl); u.b.value.set(pR.x, -pR.z, (.55 + .45 * (1 - wl)) * hr); u.c.value.set(pH.x * .65 + (wl > .5 ? pL.x : pR.x) * .35, -((pL.z + pR.z) / 2 * .6 + pH.z * .4) + .02, 1, 0); sh.position.set(pH.x, .004, pH.z);
    if (on) { q.set(pH.x, 0, pH.z).project(cam); const g = gr.material.uniforms; g.f.value.set(q.x * .5 + .5, q.y * .5 + .5, 0, Math.min(1.6, 2.6 / Math.max(.5, cam.position.distanceTo(pH)))); g.ice.value = API.bg.uniforms.ice.value; } };
  L.level = n => { on = n < 3; gr.visible = on; };
  return L;
}
