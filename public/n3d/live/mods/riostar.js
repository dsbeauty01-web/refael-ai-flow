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
  B.Head.position.multiplyScalar((CFG.riostar || {}).neck || 1.24);   /* a longer neck, like his picture */ for (const n of ['LeftHand', 'RightHand']) B[n].scale.setScalar(.92);
  /* on his own page: rest pose and buttons (riostarpage.js); and the shared acting file (live/life.js, lane n36) as soon as it is on the site */
  /* his smiles are whole mouths: together never more than one */
  const FA = []; root.traverse(o => { const d = o.morphTargetInfluences && o.morphTargetDictionary; if (d && d.smile !== undefined) FA.push([d, o.morphTargetInfluences]); }); const mix2 = () => { for (const [d, i] of FA) { const o = Math.min(1, i[d.smileOpen]), k = i[d.smile] + i[d.smirk], m = 1.02 - o; if (k > m) { i[d.smile] *= m / k; i[d.smirk] *= m / k; } i[d.smileOpen] = o; } };
  const O = CFG.riostar || {}, UI = O.page && RIO ? (await import('../riostarpage.js')).page(API, S) : null; let LIFE = null;
  if (O.page && API.Q.get('life') !== '0' && !(CFG.mods || []).includes('life')) try { const m = await import('../life.js'); if (m.WHO && m.WHO.rio) { const W = m.WHO.rio; W.lid = .015; if (W.lead !== 'R') { W.lead = 'R'; for (const k in W.mood) { const o = W.mood[k], n = {}; for (const c in o) n[{ bL: 'bR', bR: 'bL', dL: 'dR', dR: 'dL' }[c] || c] = o[c]; W.mood[k] = n; } } } /* his picture: the corner on his right goes up */ LIFE = await (await import('./life.js')).make(API); } catch (e) { console.log('life.js is not here yet, he acts with his own file'); }
  let LEG = null; root.traverse(o => { if (o.name === 'Legs') LEG = o; }); const q = new T.Vector2(), h = V(), s2 = U.uSw2.value;
  return { after(dt) { if (UI) UI(dt); if (LIFE && LIFE.after) LIFE.after(dt); mix2(); if (S.R) for (const n of ['uLid', 'uIce', 'uGold', 'uBeat']) U[n].value = S.R[n].value; U.uTime.value += dt; const a = U.uSw.value; for (const x of ['x', 'y', 'z']) s2[x] = ez(s2[x], a[x] * 1.35, 9, dt);   /* the second group of locks comes later and goes a little further */
      renderer.getDrawingBufferSize(q); U.uView.value.copy(q); h.setFromMatrixPosition(B.Head.matrixWorld); const d = h.distanceTo(cam.position); S.dots = .20 * B.Head.scale.x * cam.projectionMatrix.elements[5] * q.y * .5 / Math.max(.1, d); S.level = LOOK.lod(S.dots); if (LEG) { h.setFromMatrixPosition(B.Hips.matrixWorld); h.y -= .10; h.project(cam); LEG.visible = !(h.y < -1.15); } /* trousers and shoes below the edge of the picture are not drawn */ } };
}
