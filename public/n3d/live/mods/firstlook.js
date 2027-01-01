/* THE FIRST SCREEN OF THE TREEHOUSE PAGES (lane n73 READY, 2 Jan 2027). Goal: the picture the owner approved (nova-treehouse-approved.png): her whole body, the shining floor under her feet, weight on one leg, a living rest.
   The engine loads it by itself on every page with the key "treehouse" (and gives the shot "wait" its new size there). It works only until the game starts, then it lets go of everything:
   1. her pose: weight on her left leg, the other foot out to the side, head a little tilted, one hand behind her back, slow breath and sway; aliveface goes on with her face, move with her feet;
   2. rabbit and monster stand whole behind her, or are not there;
   3. the buttons: low, one big one, the others small in one row under it; the credit in small letters at the very bottom, left of the site's own badge.
   &firstlook=0 = off. Debug: window.FIRSTLOOK */
const CSS = `
body.flook #go#go#go{flex-direction:row;flex-wrap:wrap;align-content:flex-end;justify-content:center;gap:8px;padding:0 10px max(46px,calc(env(safe-area-inset-bottom) + 44px))}
body.flook #go#go#go button{min-width:0;min-height:0;box-shadow:0 2px 10px #2a100040}
body.flook #go#go#go #cam{flex:0 0 auto;width:min(290px,80vw);font-size:20px;padding:14px 18px}
body.flook #go#go#go button.s,body.flook #go#go#go .dgo{flex:0 1 auto;font-size:14px;line-height:1;padding:12px 15px;background:#fff6e6e0;white-space:nowrap}
body.flook #go#go#go>.dhi{flex:0 0 100%}
body.flook #cr#cr#cr#cr{left:10px;right:auto;top:auto;bottom:max(10px,env(safe-area-inset-bottom));max-width:calc(100vw - 170px);width:auto;text-align:left;font-size:10px;line-height:1.15;opacity:.95;background:none;padding:0;border-radius:0;text-shadow:0 1px 2px #2a1000,0 0 3px #2a1000c0}`;
export async function make(API) {
  const { CFG, Q, $, pose, arm, hip, body, turn, T, clamp } = API; if (!CFG.treehouse || Q.get('treehouse') === '0' || Q.get('firstlook') === '0' || API.BOT && API.FILM) return {};
  const F = window.FIRSTLOOK = { on: true }, X = new T.Vector3(1, 0, 0), Y = new T.Vector3(0, 1, 0), Z = new T.Vector3(0, 0, 1), up = innerWidth < innerHeight, rio = /^rio/.test(CFG.model || '');
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); document.body.classList.add('flook');
  /* numbers in metres and turns; x to her left = right in the picture */
  const rest = () => { const t = API.clock, p = pose(), s = Math.sin(t * .55), br = Math.sin(t * 1.7), L = API.SHAPE ? API.SHAPE.leg || 1 : 1; p[59] = .070 * L; p[62] = -.185 * L; p[64] = .015;
    turn(p, 12, Y, .10); turn(p, 13, Y, -.30); hip(p, (.040 + .006 * s) * L, -.016 - .003 * br, 0);
    arm(p, 1, rio ? [.30, -1, .02] : [.44, -1, -.30], rio ? [.12, -1, .26 + .02 * br] : [-.42, -.80, -.42], .3); arm(p, 0, rio ? [.50, -1, -.16] : [.46, -1, -.28], rio ? [-.20, -.72, .50] : [-.46, -.78, -.40], .3);
    body(p, -.050 - .012 * s, .012 + .010 * br, .05 + .03 * Math.sin(t * .31), -.9); turn(p, 4, Z, .05); turn(p, 5, Z, .085 + .02 * s); p[65] = p[66] = .35; return p; };
  API.go(rest, .01);
  const PL = window.PALS && PALS.pals || [], was = PL.map(p => ({ px: p.conf.px, z: p.conf.z, at: p.conf.at })), floor = up ? { rabbit: [-.60, -1.0], monster: [.47, -1.05] } : { rabbit: [-.85, -1.0], monster: [.80, -1.05] };
  const friends = () => PL.forEach(p => { if (floor[p.kind]) { p.conf.px = null; p.conf.at = floor[p.kind]; } });   /* every picture again: touchup.js also places them */
  friends();
  const off = () => { if (!F.on) return; F.on = false; document.body.classList.remove('flook'); PL.forEach((p, i) => { p.conf.px = was[i].px; p.conf.z = was[i].z; p.conf.at = was[i].at; }); };
  API.on('start', off);
  return { after() { if (!F.on) return; if (API.started) return off(); friends(); } };
}
