/* The key "film" (31 Dec 2026, lane n43): New Nova rests, waits, listens and talks with real pieces of the owner's Kling films and the layers of live/novafilm.js. In the list of mods after "real" (and "star"), before "life".
   Page json, all optional: "film": { "line": 1, "breath": 1, "drag": 1, "acts": true }. Off: ?film0=1. Debug: window.FILM (FILM.mood = 'rest' | 'wait' | 'listen' | 'talk', FILM.react('joy' | 'oh'), FILM.act(name), FILM.log, FILM.acts).
   The dance is not touched: everything here fades out when she dances and comes back when she stands. Face, eyes and blinks stay with mods/life.js; its own body sway and its own timer for small acts are switched off here, because the films bring the weight shifts. */
import { makeFilm } from '../novafilm.js';
import { makeLook } from '../novafilmlook.js';
export async function make(API) {
  const { T, CFG, Q, on } = API, REAL = window.REAL; if (!REAL || !REAL.api || Q.get('film0')) return {}; const O = Object.assign({ acts: true }, CFG.film), F = makeFilm(T, REAL, API, O), R = REAL.api;
  try { await F.load; } catch (e) { const d = document.createElement('div'); d.textContent = 'Her rest moves did not load (nova/rest.bin). ' + e.message; d.setAttribute('role', 'alert'); d.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:99;background:#c81e1e;color:#fff;font:700 15px/1.3 system-ui,sans-serif;padding:10px 14px;text-align:center'; document.body.append(d); console.error(d.textContent); return {}; }
  let w = 0, src = null; const rest = () => { const m = R.mode; return m === 'calm' || m === 'talk' || m === 'hello'; };
  const ph = API.poseHook; API.poseHook = (p, dt) => { dt = Math.min(dt, .1); const m = R.mode, s = R.src; if (m === 'calm' && s.n === 'calm') R.go(src = F.src(), .5); else if (m === 'talk' && s.n === 'talk' && !s.film) F.wrapTalk(s); if (m === 'talk') F.mood = 'talk'; else if (F.mood === 'talk') F.mood = F.want || 'rest';
    w += ((rest() ? 1 : 0) - w) * (1 - Math.exp(-dt * (rest() ? 2.5 : 7))); REAL.breathK = 1 - w; REAL.stepMin = w > .5 ? .004 : .012; /* at rest a foot that must move more than 4 mm takes a step, it never slides */ ph(p, dt); F.post(R.now, dt, w); };
  /* what the games tell: praise and surprise go through the whole body */
  on('win', () => F.react('joy')); on('held', d => { if (!d || d.good !== false) F.react('joy'); }); on('streak', d => { if (d && d.n >= 3) F.react('joy'); }); on('lift', d => { if (d && d.grade === 'perfect') F.react('joy'); }); on('wave', () => F.react('oh'));
  F.state = m => { F.want = m; if (R.mode !== 'talk') F.mood = m; };
  /* the test page: three more buttons */
  if (!Q.get('bare') && /nova-(star|film)/.test(Q.get('c') || '')) { const b = document.createElement('div'); b.style.cssText = 'position:fixed;right:8px;top:max(8px,env(safe-area-inset-top));display:flex;flex-direction:column;gap:6px;z-index:20'; for (const [t, f] of [['Listen', () => { R.do('stop'); F.state('listen'); }], ['Wait', () => { R.do('stop'); F.state('wait'); }], ['Rest', () => { R.do('stop'); F.state('rest'); }], ['Well done!', () => F.react('joy')], ['Oh!', () => F.react('oh')]]) { const x = document.createElement('button'); x.textContent = t; x.style.cssText = 'font:700 13px system-ui,sans-serif;border:0;border-radius:999px;padding:8px 12px;background:#ffffffd9;color:#34205f'; x.onclick = f; b.append(x); } document.body.append(b); }
  /* her tail has three levels of detail: by her size on the glass and by how the phone keeps up; flying hairs only on the finest */
  const HL = {}; API.root.traverse(o => { if (o.isMesh && /^(Tail|TailMid|TailFar|Wisps)$/.test(o.name)) HL[o.name] = o; }); let hl = -1; const hair = lv => { if (lv === hl || !HL.Tail) return; hl = lv; HL.Tail.visible = lv === 0; if (HL.TailMid) HL.TailMid.visible = lv === 1; if (HL.TailFar) HL.TailFar.visible = lv === 2; if (HL.Wisps) HL.Wisps.visible = lv === 0; F.hairLevel = lv; };
  const hairPick = () => { const f = +Q.get('hair'); if (Q.get('hair') !== null && f >= 0) return hair(f); const px = API.renderer.domElement.height * 1.3 / (2 * Math.tan(API.cam.fov * Math.PI / 360) * Math.max(.5, API.cam.position.distanceTo(API.B.Head.getWorldPosition(new T.Vector3())))), lv = API.level || 0; hair(lv >= 3 || px < 520 ? 2 : lv >= 2 || px < 1150 ? 1 : 0); }; hair(1);
  /* dark places baked in Blender (tools/n3d/novafilm/bake.py) ride in the points of skin and cloth as a colour; the paint multiplies with it. Costs nothing */
  if (!Q.get('dark0')) API.root.traverse(o => { if (o.isMesh && o.geometry.attributes.color && !/lk/.test(o.material.name) && !o.material.vertexColors) { o.material.vertexColors = true; o.material.needsUpdate = true; } });
  const LOOK = Q.get('look0') ? null : makeLook(T, API, window.STAR, O); F.look = LOOK;
  let costT = 0, mine = 0, n = 0;
  return { after(dt) { hairPick(); if (LOOK) { LOOK.level(API.level || 0); LOOK.step(dt, F.side || 0); } const L = window.LIFE; if (L) { L.bodyOn = w > .5 ? 0 : 1; L.quiet = w > .5 && O.acts !== false; } },
    cost(ms) { mine += ms; n++; } };
}
