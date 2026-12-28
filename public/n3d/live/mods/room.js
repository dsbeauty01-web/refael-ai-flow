/* ROOM add-on (28 Dec 2026, "alive" lane). Page json: "mods": [..., "fx", "room", ...], optional "roomfx": { calm: true|false, party: 0|1, spot: 0..1 } (the key "room" is the engine's name of the picture file).
   Her room is the film picture (puppet/plate_w.jpg). This add-on makes that picture LIVE without a single extra draw call: it only drives
   numbers of the engine's room shader (engine.js, uniforms live, tm, calm, party, thump, spot):
   - the stars in her window twinkle and the moon breathes; the neon ring breathes when no music plays;
   - the two speaker cones push out on every beat; two soft colour lights wander over the wall while the music plays;
   - a calm, warmer room while she only talks ("calm": true on the door) and the lively one as soon as music starts;
   - the party at a real win (event `win`) or on demand (event `party {sec}`, API.party(sec)): colour runs through the whole room for some seconds.
   Another room picture ("room" file name in the page json) has its things elsewhere, so the add-on stays out there. ?lite=1 or a slow phone (level 2): off.
   prefers-reduced-motion: the calm tone only. Debug: window.ROOM. Numbers are look choices judged on stills and films (28 Dec 2026). */
export async function make(API) {
  const { on, CFG, bg } = API, u = bg.uniforms, O = Object.assign({ calm: false, party: 0, spot: 1 }, CFG.roomfx);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, other = !!CFG.room;
  const S = window.ROOM = { t: 0, party: 0, on: !other && !!u.live, k: { calm: 0, party: 0, spot: 0 } }; if (!S.on) return {};
  const ez = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
  const party = (sec = 6) => { if (O.party && !still) S.party = Math.max(S.party, sec); }; API.party = party;
  on('win', () => party(7)); on('party', d => party(d && d.sec || 6)); on('start', () => { S.party = 0; });
  return { before(dt) {
    const lite = API.LITE || API.level >= 2; S.t += dt; S.party = Math.max(0, S.party - dt); const song = API.song(), bt = API.beat() % 1;
    u.live.value = lite ? 0 : 1; u.tm.value = still ? 0 : S.t;
    u.thump.value = song && !still ? Math.exp(-bt * 6) : 0;
    u.spot.value = S.k.spot = ez(S.k.spot, song && !still ? O.spot : 0, 2, dt);
    u.calm.value = S.k.calm = ez(S.k.calm, O.calm && !song && S.party <= 0 ? 1 : 0, 1.5, dt);
    u.party.value = S.k.party = ez(S.k.party, S.party > .6 ? 1 : 0, S.party > .6 ? 5 : 2.2, dt);
  } };
}
