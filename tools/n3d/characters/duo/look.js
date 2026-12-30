// How the furry friend looks in the browser: soft fur edges, fur light, wet eyes, studio and lamps. No movement in here.
import * as T from 'three';
/* small copies of the hair picture keep the same amount of hair: thin tips do not vanish or crumble far away */
export function hairMips(tex, cut = .5) {
  const im = tex.image, c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); let w = c.width = im.width, h = c.height = im.height; x.drawImage(im, 0, 0); let d = x.getImageData(0, 0, w, h).data; const out = [{ data: new Uint8Array(d), width: w, height: h }];
  const cover = (a, k) => { let n = 0; for (let i = 3; i < a.length; i += 4) if (a[i] * k >= cut * 255) n++; return n / (a.length / 4); }, want = cover(d, 1); let f = Float32Array.from(d);
  while (w > 1 || h > 1) {
    const W = Math.max(1, w >> 1), H = Math.max(1, h >> 1), q = new Float32Array(W * H * 4), sx = w > 1 ? 2 : 1, sy = h > 1 ? 2 : 1;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { let r = 0, g = 0, b = 0, a = 0, s = 0; for (let v = 0; v < sy; v++) for (let u = 0; u < sx; u++) { const p = ((j * sy + v) * w + i * sx + u) * 4, A = f[p + 3] + 4; r += f[p] * A; g += f[p + 1] * A; b += f[p + 2] * A; s += A; a += f[p + 3]; } const o = (j * W + i) * 4; q[o] = r / s; q[o + 1] = g / s; q[o + 2] = b / s; q[o + 3] = a / sx / sy; }
    let lo = .5, hi = 4; for (let n = 0; n < 12; n++) { const m = (lo + hi) / 2; cover(q, m) < want ? lo = m : hi = m; } const k = W < 16 || H < 8 ? 1 : hi, e = new Uint8Array(q.length); for (let i = 0; i < q.length; i++) e[i] = Math.min(255, i % 4 === 3 ? q[i] * k : q[i]); out.push({ data: e, width: W, height: H }); f = q; w = W; h = H;
  }
  const t = new T.DataTexture(out[0].data, im.width, im.height); t.mipmaps = out; t.generateMipmaps = false; t.colorSpace = tex.colorSpace; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = T.ClampToEdgeWrapping; t.anisotropy = 8; t.flipY = false; t.needsUpdate = true; t.channel = tex.channel; return t;
}
const FUR = (card, u) => m => {
  Object.assign(m.uniforms, u); m.fragmentShader = 'uniform vec3 uRim; uniform float uRimK, uDeep, uShine;\n' + m.fragmentShader
    .replace('#include <color_fragment>', `#include <color_fragment>
      ${card ? 'float tip = clamp(1. - vMapUv.y, 0., 1.); diffuseColor.rgb *= mix(uDeep, 1.08, smoothstep(.02, .85, tip));' : 'float tip = .25; diffuseColor.rgb *= .86;'}`)
    .replace('#include <opaque_fragment>', `
      { vec3 V = normalize(vViewPosition); float f = 1. - clamp(dot(normalize(vNormal), V), 0., 1.);
        ${card ? `
        #if NUM_DIR_LIGHTS > 0
        { vec3 L = directionalLights[0].direction, N = normalize(vNormal); float sp = pow(clamp(dot(N, normalize(L + V)), 0., 1.), 7.); outgoingLight += sp * uShine * tip * tip * (.10 + diffuseColor.rgb) * directionalLights[0].color; }
        #endif` : ''}
        float up = .55 + .45 * normalize(vNormal).y; outgoingLight += uRim * smoothstep(.015, .07, dot(diffuseColor.rgb, vec3(.33))) * mix(diffuseColor.rgb, vec3(1.), .34) * pow(f, 2.2) * uRimK * mix(.35, 1., tip) * up; }
      #include <opaque_fragment>`);
};
/* a glass ball: true ball normals (the eye turns by face shapes), one crisp light, one small, soft shade of the upper lid */
const EYE = (c, R) => m => {
  m.uniforms.uC = { value: c }; m.uniforms.uR = { value: R };
  m.vertexShader = 'uniform vec3 uC; uniform float uR; varying vec3 vBall;\n' + m.vertexShader.replace('#include <morphnormal_vertex>', `#include <morphnormal_vertex>
    { vec3 transformed = position;
      #include <morphtarget_vertex>
      vec3 c = uC; c.x *= sign(position.x); vBall = (transformed - c) / uR; objectNormal = normalize(vBall); }`);
  m.fragmentShader = 'varying vec3 vBall;\nfloat spot(vec3 n, vec3 d, float r) { float a = length(n - normalize(d)), w = max(fwidth(a), .004); return 1. - smoothstep(r - w, r + w, a); }\n' + m.fragmentShader
    .replace('#include <color_fragment>', `#include <color_fragment>
      { float h = vBall.y - .10 * abs(vBall.x); diffuseColor.rgb *= mix(vec3(1.), vec3(.50, .44, .60), smoothstep(.22, .74, h)) * mix(vec3(1.), vec3(.80, .76, .88), smoothstep(-.35, -.75, h)) * mix(vec3(1.), vec3(.72, .68, .82), smoothstep(.62, .95, abs(vBall.x))); }`)
    .replace('#include <opaque_fragment>', `
      { vec3 n = normalize(vNormal); outgoingLight = mix(outgoingLight, vec3(1.5), spot(n, vec3(.27, .33, .90), .125)); outgoingLight = mix(outgoingLight, vec3(1.1), .75 * spot(n, vec3(-.23, -.22, .95), .048)); }
      #include <opaque_fragment>`);
};
export function dress(root, r) {
  const u = { uRim: { value: new T.Color('#e9e4ff') }, uRimK: { value: 5.5 }, uDeep: { value: .76 }, uShine: { value: .16 } };
  const done = new Set();
  root.traverse(o => {
    if (!o.isMesh) return; const m = o.material; if (/tuft/.test(m.name)) o.castShadow = false; if (done.has(m)) return; done.add(m);
    if (/tuft/.test(m.name)) { m.map = hairMips(m.map); m.transparent = false; m.alphaTest = .5; m.alphaToCoverage = true; m.side = T.FrontSide; m.normalMap = null; m.metalnessMap = m.roughnessMap = null; m.metalness = 0; m.roughness = .9; m.envMapIntensity = .8; m.onBeforeCompile = FUR(1, u); m.needsUpdate = true; o.castShadow = false; }
    else if (/plush/.test(m.name)) { m.onBeforeCompile = FUR(0, u); m.map.anisotropy = 8; m.needsUpdate = true; }
    else if (/eyes/.test(m.name)) { const i = o.skeleton.bones.findIndex(b => b.name === 'LeftEye'), c = new T.Vector3().setFromMatrixPosition(o.skeleton.boneInverses[i].clone().invert()).applyMatrix4(o.bindMatrixInverse); let R = 0; const p = o.geometry.attributes.position, v = new T.Vector3(); for (let k = 0; k < p.count; k += 7) { v.fromBufferAttribute(p, k); if (v.x > 0) R = Math.max(R, v.distanceTo(c)); } c.x = Math.abs(c.x); m.roughness = .22; m.roughnessMap = m.metalnessMap = null; m.metalness = 0; m.normalMap = null; m.envMapIntensity = .35; m.map.anisotropy = 8; m.onBeforeCompile = EYE(c, R); m.needsUpdate = true; o.receiveShadow = false; }
    else for (const k of ['map', 'normalMap', 'roughnessMap']) if (m[k]) m[k].anisotropy = 8;
  });
  return u;
}
/* lamps with a shape: big warm window left, cool window right, light strip from behind. Used for all shiny things */
export function lamps(r) {
  const s = new T.Scene(), box = (c, k, x, y, z, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.background = new T.Color('#b9cfc6').multiplyScalar(.55); box('#fff0dc', 9, -3.2, 2.6, 2.6, 2.4, 2.4); box('#dfeaff', 3.2, 3.8, 1.2, 1.8, 1.6, 3); box('#ffffff', 6, 0, 4, -2.5, 5, 1.2); box('#cfe8dc', .7, 0, -3, 0, 8, 8);
  const g = new T.PMREMGenerator(r), t = g.fromScene(s, .02).texture; g.dispose(); return t;
}
/* his dance room: one soft photograph of a room we built ourselves (studio_room.py), a floor that only takes his shadow */
export function studio(s, r, url = './room.wasm') {
  s.background = new T.Color('#b9d9c6'); s.add(new T.HemisphereLight('#f4f1ff', '#c4e6d2', .55));
  const wall = new T.Mesh(new T.PlaneGeometry(8, 7.5), new T.MeshBasicMaterial({ color: '#b9d9c6', toneMapped: false })); wall.position.set(0, -.25, -2.2); s.add(wall); { const u = wall.geometry.attributes.uv; for (let i = 0; i < 4; i++) if (u.getY(i) < .5) u.setY(i, -3 / 4.5); }          // below the picture its last row runs on
  const ready = fetch(url).then(q => q.blob()).then(b => createImageBitmap(new Blob([b], { type: 'image/webp' }), { imageOrientation: 'flipY' })).then(im => { const t = new T.Texture(im); t.colorSpace = T.SRGBColorSpace; t.flipY = false; t.needsUpdate = true; wall.material.map = t; wall.material.color.setRGB(1.12, 1.10, 1.08); wall.material.needsUpdate = true; }).catch(e => console.error('room picture missing', e));
  const f = new T.Mesh(new T.PlaneGeometry(6, 4.4), new T.ShadowMaterial({ color: '#4a2c3a', opacity: .30 })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; s.add(f);
  return { wall, ready };
}
/* keeps 30 pictures a second: a slow device gets fewer pixels, step by step, and never less than one per point */
export function pace(r, most) { let n = 0, sum = 0, k = Math.min(devicePixelRatio, most); r.setPixelRatio(k); return dt => { if (dt >= .2) return; sum += dt; if (++n < 45) return; const a = sum / n; n = sum = 0; if (a > .030 && k > 1) { k = Math.max(1, k - .25); r.setPixelRatio(k); return true; } }; }
