/* The key "riostar" (31 Dec 2026, lane n35): Rio's new look on any page that already has him. In the page json put "riostar" into "mods" right after "rio". If the page still loads the old model, this file fetches puppet/rio-star.glb and puts it on the same bones;
   "model": "rio-star.glb" saves that second download. His body, his moves and his game stay as they are. Debug: window.RIOSTAR. */
import { dress } from '../riostar.js';
export async function make(API) {
  const { T, B, CFG, root, cam, renderer } = API, RIO = window.RIO, S = window.RIOSTAR = {}, V = () => new T.Vector3(), ez = (a, b, r, d) => a + (b - a) * (1 - Math.exp(-r * d));
  let old = []; root.traverse(o => { if (o.isMesh) old.push(o); });
  if (!old.some(o => o.name === 'Wisps')) { console.error('riostar: set "model": "rio-star.glb" in the page'); const d = document.createElement('div'); d.textContent = 'Rio star: the page loads another model.'; d.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:99;background:#c81e1e;color:#fff;font:700 15px system-ui;padding:10px'; document.body.append(d); return {}; }
  const LOOK = dress(T, root, { zk: 1 / .72, ...(CFG.riostar || {}).paint }), U = S.U = LOOK.U; S.look = LOOK;
  /* the acting files keep writing into the uniforms they know: share the same boxes */
  if (RIO) { const R = RIO.U; for (const n of ['uGaze', 'uLid', 'uIce', 'uGold', 'uBeat', 'uSw']) if (R[n]) U[n].value = typeof R[n].value === 'number' ? R[n].value : R[n].value; S.R = R; R.uPupil = U.uPupil; }
  const q = new T.Vector2(), h = V(), s2 = U.uSw2.value;
  return { after(dt) { if (S.R) for (const n of ['uLid', 'uIce', 'uGold', 'uBeat']) U[n].value = S.R[n].value; U.uTime.value += dt; const a = U.uSw.value; for (const x of ['x', 'y', 'z']) s2[x] = ez(s2[x], a[x] * 1.35, 9, dt);   /* the second group of locks comes later and goes a little further */
      renderer.getDrawingBufferSize(q); U.uView.value.copy(q); h.setFromMatrixPosition(B.Head.matrixWorld); const d = h.distanceTo(cam.position); S.dots = .20 * B.Head.scale.x * cam.projectionMatrix.elements[5] * q.y * .5 / Math.max(.1, d); S.level = LOOK.lod(S.dots); } };
}
