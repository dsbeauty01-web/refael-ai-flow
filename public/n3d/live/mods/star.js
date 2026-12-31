/* The key "star" (31 Dec 2026, lane n36): New Nova's new look on any page that already has her (after "real" or "nn", before "life"). Paint = live/novastar.js, model = puppet/nova-star.glb. Debug: window.STAR. */
import { dress } from '../novastar.js';
export async function make(API) {
  const { T, B, CFG, root } = API, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), old = window.REAL && window.REAL.api && window.REAL.api.SEC, SEC = old || { uSc: { value: V() }, uHm: { value: V() } }, S = window.STAR = {}, star = /star/.test(CFG.model || ''), q = new T.Quaternion(), rq = B.Head.getWorldQuaternion(new T.Quaternion()).invert(), s = V();
  const LOOK = dress(T, root, SEC, (CFG.star || {}).paint), U = S.U = LOOK.U; S.mats = LOOK.mats; const mark = () => { U.uEL.value.setFromMatrixPosition(B.LeftEye.matrixWorld); U.uER.value.setFromMatrixPosition(B.RightEye.matrixWorld); B.Head.getWorldQuaternion(q).multiply(rq); U.uFw.value.set(0, 0, 1).applyQuaternion(q); U.uRad.value = (star ? .0238 : .0312) * B.Head.getWorldScale(s).x; }; mark();
  const draw = API.scene.onBeforeRender; API.scene.onBeforeRender = function (...a) { mark(); API.renderer.getDrawingBufferSize(U.uRes.value); return draw && draw.apply(this, a); };   /* last of all: the head may still turn after this add-on */
  return { after() { U.uIce.value = API.bg.uniforms.ice.value; U.uBeat.value = API.song() ? Math.exp(-(((API.beat() % 1) + 1) % 1) * 5) : 0; } };
}
