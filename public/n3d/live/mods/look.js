/* LOOK add-on (27 Dec 2026). Page json: "mods": ["look"], optional "look": { ...numbers below }.
   Makes the picture-made Nova (puppet/nova3.glb, tools/n3d/newnova/fit.mjs with LOOK) read as a kids' show character:
   1. HER material answers the room's lamps in its own way (softer, warmer, no pink and blue spill on her skin). The lamps themselves, the room,
      the creature and every page without this add-on stay exactly as they were.
   2. A soft light edge so she stands off the lilac wall; eyes stay bright under the cap; no dirty self-shadow on the face.
   3. A livelier face on top of the engine's own: small eye jumps, brows that answer, a happy squint, a flash of joy on praise events.
   No new draw calls, no new pictures, one material program. Every number is a look choice judged on pictures in /dev/shm/out/look (27 Dec 2026). */
export async function make(API) {
  const { T, CFG, renderer } = API, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const O = { lamp: [[1, .98, .94], [1.7, 1.45, 1.2], [.5, .72, .56], [.58, .55, .42]],   /* her answer to: main lamp, front fill, pink back lamp, blue back lamp */
    wrap: .32,                /* how far light wraps round her (0 = hard) */
    edge: [1, .95, .88, .5],  /* light edge: colour and strength */
    sat: 1.05, tint: 1.14, env: .45, eye: .42,   /* tint, env: null = leave her materials' own (old Nova) */
    shadow: 'none',           /* shadows she takes from herself: 'all' as before, 'body' (face clean), 'none' */
    eyes: [.8057, 0, 1, .2563], /* where the eyeballs sit in her colour picture (u0, v0, u1, v1), nova3.glb */
    smirk: .16, jump: 1, talk: 1,
    gaze: [0, 0, 0],           /* her eyes came a little crossed: turn for her left eye, her right eye (+ = to her left), and up for both */
    ...(CFG.look || {}) };
  const banner = t => { const d = document.createElement('div'); d.textContent = t; d.setAttribute('role', 'alert'); d.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:99;background:#c81e1e;color:#fff;font:700 15px/1.3 system-ui,sans-serif;padding:10px 14px;text-align:center'; document.body.appendChild(d); console.error(t); };
  const mats = new Set(), meshes = []; API.root.traverse(o => { if (o.isSkinnedMesh && o.material && o.material.isMeshStandardMaterial) { mats.add(o.material); meshes.push(o); } });
  if (!mats.size) { banner('LOOK add-on: this character has no material it can change. She is shown as she came.'); return {}; }
  const lf = T.ShaderChunk.lights_fragment_begin, lp = T.ShaderChunk.lights_physical_pars_fragment, A = 'getDirectionalLightInfo( directionalLight, directLight );', Bq = 'float dotNL = saturate( dot( geometryNormal, directLight.direction ) );';
  if (!lf || !lf.includes(A) || !lp || !lp.includes(Bq)) { banner('LOOK add-on: this three.js version has other light code. She is shown as she came.'); return {}; }

  const U = { uLk: { value: Array.from({ length: 8 }, (_, i) => new T.Vector3(...(O.lamp[i] || [1, 1, 1]))) }, uEdge: { value: new T.Vector4(...O.edge) }, uLook: { value: new T.Vector4(O.wrap, O.sat, O.eye, 0) }, uEyes: { value: new T.Vector4(...(O.eyes || [2, 2, 2, 2])) } };
  const undo = [];
  for (const m of mats) {
    const prev = m.onBeforeCompile, key = m.customProgramCacheKey, c0 = m.color.clone(), e0 = m.envMapIntensity; undo.push(() => { m.onBeforeCompile = prev; m.customProgramCacheKey = key; m.color.copy(c0); m.envMapIntensity = e0; m.needsUpdate = true; });
    if (O.tint != null) m.color.setScalar(O.tint); if (O.env != null) m.envMapIntensity = O.env;
    m.onBeforeCompile = (h, r) => { if (prev) prev.call(m, h, r); Object.assign(h.uniforms, U);
      h.fragmentShader = h.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform vec3 uLk[ 8 ];uniform vec4 uEdge;uniform vec4 uLook;uniform vec4 uEyes;float lkEye=0.;')
        .replace('#include <lights_physical_pars_fragment>', lp.replace(Bq, 'float dotNL = saturate( ( dot( geometryNormal, directLight.direction ) + uLook.x ) / ( 1. + uLook.x ) );'))
        .replace('#include <lights_fragment_begin>', lf.replace(A, A + ' directLight.color *= uLk[ i ];'))
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
#ifdef USE_MAP
  lkEye = step(uEyes.x, vMapUv.x) * step(vMapUv.x, uEyes.z) * step(uEyes.y, vMapUv.y) * step(vMapUv.y, uEyes.w);
  totalEmissiveRadiance += diffuseColor.rgb * lkEye * uLook.z;
#endif`)
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
  { float f = 1. - saturate(dot(normal, geometryViewDir)); f = f * f * f * (.4 + .6 * saturate(normal.y * .5 + .65)) * (1. - lkEye);
    reflectedLight.directDiffuse += uEdge.rgb * (diffuseColor.rgb * .55 + .45) * uEdge.a * f; }`)
        .replace('#include <opaque_fragment>', 'outgoingLight = mix(vec3(dot(outgoingLight, vec3(.299, .587, .114))), outgoingLight, uLook.y);\n#include <opaque_fragment>'); };
    m.customProgramCacheKey = () => 'look-1' + (prev ? prev.toString().length : 0); m.needsUpdate = true;
  }
  /* cap and hair threw grey patches on her face, and a clean face next to a shadowed neck showed a line: by default she takes no shadow from herself (she still throws hers on the floor) */
  if (O.shadow !== 'all') for (const o of meshes) if (O.shadow === 'none' || o.morphTargetDictionary) { const r0 = o.receiveShadow; o.receiveShadow = false; undo.push(() => { o.receiveShadow = r0; }); }
  /* QA 27 Dec: "headShadow": false = her head and hair stop throwing a shadow. Measured on t-up, t-wave, t-freeze, t-energy (8 moments each): that part of the shadow
     never shows on the floor in the phone picture, and it cost 22,800 triangles with 70 face shapes each picture. Default: as before. */
  if (O.headShadow === false) for (const o of meshes) if (o.morphTargetDictionary && o.castShadow) { o.castShadow = false; undo.push(() => { o.castShadow = true; }); }
  /* if a phone cannot build the changed material: say so in red and give her first look back */
  const d0 = renderer.debug.onShaderError; let bad = false; renderer.debug.onShaderError = (...a) => { if (!bad) { bad = true; banner('LOOK add-on: this phone could not build her new material. She is shown as she came.'); undo.forEach(f => f()); } else if (d0) d0(...a); };

  /* ---------- livelier face ---------- */
  const F = () => API.faces[0], get = n => { const f = F(), i = f && f.morphTargetDictionary[n]; return i === undefined ? 0 : f.morphTargetInfluences[i]; }, add = (n, v) => API.mo(n, cl(get(n) + v, 0, 1.2));
  let t = 0, nextJ = 1.5, jx = 0, jy = 0, JX = 0, JY = 0, joy = 0, joyT = 0, flash = 0, wasTalk = false, drift = Math.random() * 9;
  const cheer = k => { joyT = Math.max(joyT, k); }; API.on('lift', d => cheer(d && d.grade === 'perfect' ? 1 : d && d.grade === 'good' ? .7 : .45)); API.on('streak', () => cheer(1)); API.on('win', () => cheer(1)); API.on('stepdone', () => cheer(.8)); API.on('say', () => { flash = 1; });
  return {
    after(dt) {
      if (!F()) return; t += dt;
      const sm = cl(get('smileSoft')), talk = API.talking; if (talk && !wasTalk) flash = Math.max(flash, .7); wasTalk = talk;
      joy += (joyT - joy) * (1 - Math.exp(-dt * (joyT > joy ? 14 : 3))); joyT = Math.max(0, joyT - dt * 1.4); flash = Math.max(0, flash - dt * 2.2);
      /* [alive lane 28 Dec] "talk": 1.5 = her speaking mouth reads at phone size: the mouth shapes of the line are made bigger and the jaw really drops on open sounds (her face is about 55 px wide in the half screen) */
      if (O.talk > 1 && talk) { const aa = get('viseme_aa'), ee = get('viseme_E'), oo = get('viseme_O'), uu = get('viseme_U'); for (const k of ['viseme_aa', 'viseme_E', 'viseme_O', 'viseme_U', 'viseme_I', 'viseme_SS', 'viseme_FF', 'viseme_nn']) API.mo(k, cl(get(k) * O.talk)); API.mo('jawOpen', cl(get('jawOpen') * O.talk + (O.talk - 1) * (.42 * aa + .22 * ee + .26 * oo + .12 * uu), 0, .7)); }
      /* her painted mouth sits a little higher on one side: lift the other corner so the smile is even */
      API.mo('mouthSmileRight', cl(O.smirk + joy * .25)); API.mo('mouthSmileLeft', joy * .25); API.mo('mouthDimpleLeft', sm * .25); API.mo('mouthDimpleRight', sm * .25);
      /* joy: wide eyes, lifted brows, a bigger smile (a squint made her look sly, so there is none) */
      if (joy > .02) { add('smileSoft', joy * .3); add('cheekSquintLeft', joy * .2); add('cheekSquintRight', joy * .2); add('eyeWideLeft', joy * .5); add('eyeWideRight', joy * .5); }
      /* brows: a slow life of their own, up at the start of a line and on praise, tiny beats while she speaks */
      const life = calm ? 0 : .05 * Math.sin(t * .7 + drift) + .04 * Math.sin(t * 1.9), sp = talk && !calm ? .07 * Math.max(0, Math.sin(t * 5.3)) : 0, up = cl(life + sp + flash * .35 + joy * .4, -.1, .9);
      if (up > 0) { add('browInnerUp', up * .5); add('browOuterUpLeft', up); add('browOuterUpRight', up * .92); }
      /* eyes: small quick jumps round the child, never a stare */
      if (!calm && O.jump) { if (t > nextJ) { nextJ = t + .7 + Math.random() * 2.4; const big = Math.random() < .25; JX = (Math.random() - .5) * (big ? .34 : .14) * O.jump; JY = (Math.random() - .5) * (big ? .16 : .07) * O.jump; if (Math.random() < .35) JX = JY = 0; }
        const k = 1 - Math.exp(-dt * 38); jx += (JX - jx) * k; jy += (JY - jy) * k;      }
      { const x = get('eyeLookOutLeft') - get('eyeLookInLeft') + jx, y = get('eyeLookUpLeft') - get('eyeLookDownLeft') + jy + O.gaze[2], xl = x + O.gaze[0], xr = x + O.gaze[1];
        API.mo('eyeLookOutLeft', Math.max(0, xl)); API.mo('eyeLookInLeft', Math.max(0, -xl)); API.mo('eyeLookInRight', Math.max(0, xr)); API.mo('eyeLookOutRight', Math.max(0, -xr)); for (const s of ['Left', 'Right']) { API.mo('eyeLookUp' + s, Math.max(0, y)); API.mo('eyeLookDown' + s, Math.max(0, -y)); } }
    }
  };
}
