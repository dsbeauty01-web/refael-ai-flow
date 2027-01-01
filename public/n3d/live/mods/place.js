/* LIVING PLACE add-on for the Nova engine. Page json: "mods+": ["place"], "place": { "look": "sky" | "dawn" | "hall" }. ?place=NAME wins. All the work is in place-kit.js; this file only hands over the body, the beat, the freeze and the gold.
   "lab": 1 = the small bar of the test page (three places, Freeze, Win). "me": 1 = the light dancers copy the CHILD (mods/place-me.js).
   SPEED: the place follows the engine's own slow-phone level (API.level, API.LITE) and also looks at the pictures a second itself, and gives way BEFORE the engine takes pixels from the dancer. ?pq=0..4 holds one step (tests). Debug: window.PLACE */
import { createPlace, LOOKS } from './place-kit.js';
const MAP = { head: 'Head', neck: 'Neck', chest: 'Spine2', hips: 'Hips', lHand: 'LeftHand', rHand: 'RightHand', lElbow: 'LeftForeArm', rElbow: 'RightForeArm', lShoulder: 'LeftArm', rShoulder: 'RightArm', lHip: 'LeftUpLeg', rHip: 'RightUpLeg', lKnee: 'LeftLeg', rKnee: 'RightLeg', lFoot: 'LeftToeBase', rFoot: 'RightToeBase' };
const STEP = [0, 2, 3, 4, 4];   /* engine level -> level of the place */
export async function make(API) {
  const { T, scene, CFG, Q, lights } = API, O = CFG.place || {}, ask = Q.get('place'), look = LOOKS[ask] ? ask : LOOKS[O.look] ? O.look : 'sky', L = LOOKS[look];
  const P = window.PLACE = createPlace(T, scene, { look, wide: innerWidth > innerHeight, low: !!API.LITE, half: (API.phone || devicePixelRatio >= 2) && Q.get('half') !== '0' });   /* a phone gets sky and city at half size from the first picture: side by side nobody sees it, and it is the biggest saving */
  API.bg.visible = false;   /* the engine's room picture lies behind the place: nobody sees it, so it is not painted */
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches; if (still) Object.assign(P.on, { trails: 0, crew: 0 });
  lights.hemi.color.setHex(L.hemi); lights.hemi.groundColor.setHex(L.ground); lights.fill.color.setHex(L.fill); lights.rim.color.setHex(L.rim); lights.rim2.color.setHex(L.rim);
  const bps = +Q.get('bps') || O.bps || 0;   /* a steady beat for pages that show moves without a song */
  const B = {}, J = {}; let root = null; const bones = () => { if (root === API.root) return !!root; root = API.root; if (!root) return false; const by = {}; root.traverse(o => { if (o.isBone) by[o.name] = o; }); for (const k in MAP) { B[k] = by[MAP[k]]; J[k] = J[k] || new T.Vector3(); } return true; };
  if (O.lab) lab(API, P, look);
  const ME = O.me ? await (await import('./place-me.js')).makeMe(API, P, { look, still }) : null;
  /* speed: one look a second. Two slow seconds = one step cheaper. It never goes up and down all the time: a step back up only after 25 good seconds, and only once */
  const fix = Q.get('pq') === null ? -1 : +Q.get('pq'), S = P.speed = { own: 0, fps: 0, log: [] }; let n = 0, sec = performance.now(), wait = 3, bad = 0, good = 0, back = 0; document.addEventListener('visibilitychange', () => { n = 0; sec = performance.now(); wait = 3; });
  const watch = () => { n++; const t = performance.now(), d = t - sec; if (d < 1000) return; S.fps = +(n * 1000 / d).toFixed(1); n = 0; sec = t; if (d > 2500 || wait-- > 0) return; const want = (API.perf && API.perf.want) || 30; if (S.fps < want * .87) { bad++; good = 0; } else { bad = Math.max(0, bad - .5); good++; }
    if (bad >= 2 && S.own < 4) { S.own++; bad = 0; wait = 1; S.log.push(['cheaper', S.own, S.fps]); API.fire('log', { k: 'perf.place', text: 'the place gets simpler, step ' + S.own + ', ' + S.fps + ' pictures a second' }); } else if (good > 25 && S.own > 0 && !back) { back = 1; S.own--; good = 0; S.log.push(['nicer', S.own, S.fps]); } };
  const level = () => { const v = fix >= 0 ? fix : API.LITE ? 4 : Math.max(STEP[API.level || 0], S.own); if (v !== P.q) P.level(v); };
  return { before(dt) { if (!API.FILM) watch(); level(); const ok = bones() && B.hips; if (ok) for (const k in B) B[k] && B[k].getWorldPosition(J[k]); const t0 = performance.now(), sig = { song: bps ? 1 : API.song(), beat: bps ? API.clock * bps : API.beat(), spb: 1 / (bps || (CFG.song && CFG.song.bps) || 1.8), ice: P.ice ?? API.bg.uniforms.ice.value, gold: P.gold ?? API.bg.uniforms.gold.value, joints: ok ? J : null };
    if (ME) ME.before(dt, sig); P.update(dt, sig); P.info.ms = performance.now() - t0; P.far(API.renderer, API.cam); } };
}

/* the bar of the test page: three places (a new load, so a phone never holds two), Freeze and Win. It stands over her head; her move buttons and the credit stay at the bottom, under her feet */
function lab(API, P, look) {
  const st = document.createElement('style'); st.textContent = `
  #plb{position:fixed;left:0;right:0;top:max(8px,env(safe-area-inset-top));z-index:21;display:flex;gap:8px;justify-content:center;padding:0 8px;pointer-events:none}
  #plb button{pointer-events:auto;box-sizing:border-box;width:64px;height:60px;border:0;border-radius:18px;padding:5px 0 0;background:#ffffffe6;color:#34205f;font:700 16px/1 "Baloo 2","Nunito",system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;cursor:pointer;touch-action:manipulation}
  #plb button[aria-pressed=true]{background:#ffd23f}#plb button:active{transform:scale(.96)}#plb button:focus-visible,#mo button:focus-visible{outline:3px solid #8df5c8;outline-offset:2px}#plb svg{width:26px;height:26px;display:block}#plb i{width:8px;flex:none}
  #say{display:none!important}
  #mo{bottom:max(44px,env(safe-area-inset-bottom))!important;gap:8px!important}#mo button{min-height:48px;min-width:48px;padding:0 13px!important;font-size:16px!important}#mo #cr{font-size:12px!important}
  @media (max-aspect-ratio:1/1){#mo{display:grid!important;grid-template-columns:repeat(4,1fr)}#mo #cr{grid-column:1/-1}#mo button{min-height:48px;padding:0!important}#mo button:nth-of-type(n+5){grid-column:auto}}
  @media (min-aspect-ratio:1/1){#mo{left:12px!important;right:auto!important;bottom:auto!important;top:84px;width:212px;display:grid!important;grid-template-columns:1fr 1fr}#mo #cr{grid-column:1/-1;order:9}#mo button{padding:0!important}#plb{justify-content:flex-start;padding:0 12px}}
  @media (max-width:359px){#plb button{width:54px;font-size:14px}#plb{gap:5px}}`; document.head.append(st);
  const bar = document.createElement('div'); bar.id = 'plb'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'The place'); const I = (b, a = '') => `<svg viewBox="0 0 26 26" aria-hidden="true" ${a}>${b}</svg>`, B = [
    ['sky', 'City', I('<circle cx="13" cy="10" r="8" fill="#1b1658" stroke="#21b8d6" stroke-width="2.4"/><path d="M2 25V15h5v4h4v-7h5v6h3v-4h5v11z" fill="#6b4fd8"/>')],
    ['dawn', 'Dawn', I('<circle cx="13" cy="14" r="7.5" fill="#ff8a4c"/><path d="M13 1v3M3.5 5l2 2M22.500 5l-2 2" stroke="#ff5fa8" stroke-width="2.4" stroke-linecap="round"/><path d="M1 25v-7h7v3h4v-5h6v4h7v5z" fill="#a35fc0"/>')],
    ['hall', 'Tunnel', I('<circle cx="13" cy="13" r="11.500" fill="#123a63" stroke="#1fbf92" stroke-width="2.400"/><circle cx="13" cy="13" r="7" fill="none" stroke="#9a6bff" stroke-width="2.200"/><circle cx="13" cy="13" r="2.800" fill="#5dffc8"/>')], null,
    ['ice', 'Freeze', I('<path d="M13 2v22M3.500 7.500l19 11M22.500 7.500l-19 11M13 6l-3-3M13 6l3-3M13 20l-3 3M13 20l3 3" stroke="#2f8fe0" stroke-width="2.400" stroke-linecap="round" fill="none"/>')],
    ['gold', 'Win', I('<path d="M13 1.500l3.500 7.300 8 1-5.900 5.500 1.500 7.900L13 19.300l-7.100 3.900 1.500-7.900L1.500 9.800l8-1z" fill="#f2a900"/>')]];
  for (const e of B) { if (!e) { bar.append(document.createElement('i')); continue; } const [k, t, svg] = e, b = document.createElement('button'); b.innerHTML = svg; b.append(t); const place = k !== 'ice' && k !== 'gold'; b.setAttribute('aria-pressed', k === look);
    b.onclick = place ? () => { if (k === look) return; const u = new URL(location.href); u.searchParams.set('place', k); location.href = u; } : () => { const on = P[k] === 1 ? null : 1; P[k] = on; b.setAttribute('aria-pressed', !!on); if (k === 'ice' && window.MOTION) MOTION.hold = !!on; }; bar.append(b); }
  document.body.append(bar);
}
