/* Today's Nova, for "Old Nova / New Nova" on the test page nova-real. She takes her orders from that page. Only used by nova-real-old.json. */
export async function make(API) {
  let hide = false; const rd = API.renderer, sal = rd.setAnimationLoop.bind(rd); rd.setAnimationLoop = f => sal(f && ((...a) => { if (!hide) f(...a); })); let H = null; const b = () => H ? H.beat() : API.beat(), mv = n => () => API.dance(n, b());
  const alt = l => { const t0 = API.clock; return () => API.dance(l[Math.floor(b() / 12) % l.length], b()); };
  window.OLDNOVA = { pause(v) { hide = v; }, mouth(l) { if (l && l.m) API.setMouth(l.m, l.d); }, do(k, x, h) { H = h; if (k !== 'freeze') { API.statue(false); API.ice = 0; } const P = n => { API.part.n = n; };
    if (k === 'dance') { P('dance'); API.go(alt(['hype', 'hypeM']), .4); } else if (k === 'groove') { P('dance'); API.go(alt(['base', 'baseM']), .4); } else if (k === 'turn') { P('dance'); API.go(() => API.MV.twist(b()), .4); return 'Old Nova has no turn. This is her twist.'; } else if (k === 'freeze') { API.statue(true); API.ice = 1; setTimeout(() => { API.statue(false); API.ice = 0; API.go(alt(['hype', 'hypeM']), .3); }, 3100); }
    else if (k === 'wave' || k === 'part') { P('dance'); API.go(mv('base'), .4); return 'Old Nova does this only inside the games.'; } else if (k === 'talk') { P('ask'); API.go(API.mover('talk'), .4); } else if (k === 'hello') { P('alive'); API.go(API.mover('wave'), .35); setTimeout(() => API.go(API.mover('idle'), .5), 2700); } else { P('alive'); API.go(API.mover('idle'), .5); } } };
  const cr = document.getElementById('cr'); if (cr) cr.style.display = 'none'; return {};
}
