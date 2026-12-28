/* ALIVE add-on (27 Dec 2026). Page json: "mods": [..., "alive"], optional "alive": { ...numbers below }.
   The small things that make her answer YOU, on top of the engine's own look-at and the look add-on's face:
   1. Breath and a loose stance (chest, shoulders, arms a little in, a slow sway). Never while she is frozen.
   2. She notices: you come in (a start, wide eyes, a lift of the head), you go (she looks for you), you wave (she waves back, and says
      "Ooh, I see you!" when that line is in the page's voice folder and she is not talking), you raise a hand (her eyes go to it).
   3. She is with you while you try: a nod on every lift you land, a lean towards you that grows with your row, a soft head tilt on a miss,
      a small bob on the beat while she watches you alone.
   Additive only: bones are turned after the pose (world turns), face shapes after the face. No new voice lines, no new pictures, no draw calls.
   Every size is a look choice judged on stills in /dev/shm/o (27 Dec 2026). Debug handle: window.ALIVE. */
export async function make(API) {
  const { T, B, pl, part, mo, on, CFG } = API, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const O = Object.assign({ breath: 1, arms: 1, notice: 1, wave: true, nod: 1, lean: 1, bob: 1, arrive: 0, line: 'u_jam2' }, CFG.alive);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, PI = Math.PI;
  const F = () => API.faces[0], get = n => { const f = F(), i = f && f.morphTargetDictionary[n]; return i === undefined ? 0 : f.morphTargetInfluences[i]; }, add = (n, v) => mo(n, cl(get(n) + v, 0, 1.2));
  const q = new T.Quaternion(), wq = new T.Quaternion(), pq = new T.Quaternion(), e = new T.Euler();
  /* turn one bone by a small world turn (x = nod down, y = turn to her left, z = tilt), after the engine posed it */
  const rot = (n, x, y, z) => { const b = B[n]; if (!b || !(x || y || z)) return; b.getWorldQuaternion(wq); b.parent.getWorldQuaternion(pq); q.setFromEuler(e.set(x, y, z, 'YXZ')); b.quaternion.copy(pq.invert().multiply(wq.premultiply(q))); b.updateMatrixWorld(true); };
  const S = { t: 0, frozen: false, seen: false, goneT: 9, hereT: 0, start: 0, search: 0, nod: 0, nodA: 0, tilt: 0, tiltS: 1, eng: 0, wave: 0, waveT: -99, missT: -99, handX: 0, handY: 0, hand: 0, puff: 0, log: [] };
  const note = k => { S.log.push([+S.t.toFixed(1), k]); if (S.log.length > 60) S.log.shift(); };
  window.ALIVE = S;

  on('freeze', () => { S.frozen = true; }); on('held', () => { S.frozen = false; });
  on('lift', d => { S.nod = 1; S.nodA = d && d.grade === 'perfect' ? 1 : .7; S.eng = Math.min(1, S.eng + .16); });
  on('streak', d => { if (d && d.n >= 4 && d.n % 4 === 0) S.start = Math.max(S.start, .7); });
  on('miss', () => { if (S.t - S.missT > 4) { S.missT = S.t; S.tilt = 1; S.tiltS = Math.random() < .5 ? -1 : 1; } S.eng = Math.max(0, S.eng - .1); });
  on('win', () => { S.puff = 1; S.start = 1; }); on('stepdone', () => { S.puff = Math.max(S.puff, .6); });

  /* the player's wave: a hand above the shoulder that goes left, right, left */
  const W = { x: [], side: 0 };
  function hands(dt) {
    const k = pl.pts; let best = null;
    if (k && pl.seen) for (const [w, s] of [[15, 11], [16, 12]]) if (k[w].visibility > .6 && k[w].y < k[s].y - .02) { const up = k[s].y - k[w].y; if (!best || up > best.up) best = { x: 1 - k[w].x, y: k[w].y, up, w }; }
    S.hand += ((best ? 1 : 0) - S.hand) * (1 - Math.exp(-dt * 6));
    if (best) { S.handX = cl(((best.x * 2 - 1) * 1.3 - pl.x) * .55, -.5, .5); S.handY = cl(best.up * 1.6, 0, .45); }
    if (!best || best.w !== W.side) { W.x = []; W.side = best ? best.w : 0; if (!best) return; }
    W.x.push([S.t, best.x]); while (W.x[0][0] < S.t - 1.6) W.x.shift();
    let turns = 0, dir = 0, ext = W.x[0][1];
    for (const [, x] of W.x) { if (dir >= 0 && x < ext - .035) { if (dir > 0) turns++; dir = -1; ext = x; } else if (dir <= 0 && x > ext + .035) { if (dir < 0) turns++; dir = 1; ext = x; } else if (dir > 0 ? x > ext : dir < 0 ? x < ext : false) ext = x; }
    if (O.wave && turns >= 2 && S.t - S.waveT > 10 && !S.frozen) {
      S.waveT = S.t; S.wave = 1; S.start = Math.max(S.start, .8); W.x = []; note('wave'); API.fire('wave', {});
      const busy = part.n === 'show' || part.n === 'watch' || part.n === 'jam' || part.n === 'dance';
      if (O.line && API.LINES[O.line] && !API.talking && !busy && API.started) API.say(O.line, 0);
    }
  }

  return {
    after(dt) {
      if (!F() || !API.started) return; S.t += dt; const t = S.t, k1 = r => 1 - Math.exp(-dt * r);
      /* who is there */
      if (pl.seen !== S.seen) { S.seen = pl.seen; if (pl.seen) { if (S.goneT > 1.5) { S.start = 1; note('came'); if (O.arrive && S.goneT > 4 && S.t > 6 && !API.song() && !S.frozen) { S.wave = 1; S.waveT = S.t; note('hello again'); } /* [alive lane 28 Dec] "arrive": 1 = the player was away and is back: she waves */ } S.hereT = 0; S.search = 0; } else S.goneT = 0; }
      if (pl.seen) S.hereT += dt; else { S.goneT += dt; if (S.goneT > 1.4 && pl.src === 'cam') S.search += (1 - S.search) * k1(2); }
      if (pl.seen) S.search += (0 - S.search) * k1(5);
      hands(dt);
      for (const k of ['start', 'nod', 'tilt', 'wave', 'puff']) S[k] = Math.max(0, S[k] - dt * (k === 'nod' ? 3.6 : k === 'start' ? 1.5 : k === 'wave' ? .62 : k === 'puff' ? .25 : 1.1));
      S.eng = Math.max(0, S.eng - dt * .045);
      if (S.frozen) return;                                              // a statue is a statue
      const talk = API.talking, watch = part.n === 'watch', teach = part.n === 'show' || watch, quiet = !teach && part.n !== 'jam' && part.n !== 'dance';

      /* ---- face: what the look add-on does not know (it runs before this one or after, both add) ---- */
      const st = S.start; if (st > .01) { add('eyeWideLeft', st * .45); add('eyeWideRight', st * .45); add('browInnerUp', st * .4); add('browOuterUpLeft', st * .5); add('browOuterUpRight', st * .5); add('smileSoft', st * .25); }
      if (S.tilt > .01) { add('browInnerUp', S.tilt * .35); }
      if (S.search > .05) add('browInnerUp', S.search * .3);
      if (S.eng > .05) { add('smileSoft', S.eng * .22); add('cheekSquintLeft', S.eng * .12); add('cheekSquintRight', S.eng * .12); }
      /* eyes: to a raised hand, to the wave, or round the room when nobody is there */
      { let gx = S.handX * S.hand * .8, gy = S.handY * S.hand * .8;
        if (S.search > .05) { gx += Math.sin(t * 1.5) * .5 * S.search; gy += Math.sin(t * .9) * .08 * S.search; }
        if (gx || gy) { const x = get('eyeLookOutLeft') - get('eyeLookInLeft') + gx, y = get('eyeLookUpLeft') - get('eyeLookDownLeft') + gy;
          mo('eyeLookOutLeft', cl(x)); mo('eyeLookInLeft', cl(-x)); mo('eyeLookInRight', cl(x)); mo('eyeLookOutRight', cl(-x)); for (const s of ['Left', 'Right']) { mo('eyeLookUp' + s, cl(y)); mo('eyeLookDown' + s, cl(-y)); } } }
      if (calm) return;

      /* ---- body ---- */
      const fast = S.puff, br = Math.sin(t * (1.75 + fast * 1.6)) * (1 + fast * 1.2) * O.breath;       // one breath about every 3.6 s, quicker after a dance
      rot('Spine1', -.010 * br, 0, 0); rot('Spine2', -.012 * br, 0, 0);
      if (O.arms && quiet && !talk) {                                    // a loose stance between lines: arms a little in, a slow sway (not while she shows a part)
        const a = O.arms * cl(part.t * 1.5), sway = Math.sin(t * .55) * .02;
        rot('Hips', 0, 0, sway * a * .5); rot('Spine', 0, sway * a, -sway * a * .5);
      }
      /* head: the start, the nod on a landed lift, the tilt on a miss, the search, the hand, the beat */
      const nd = Math.sin(cl(1 - S.nod) * PI) * S.nodA * .085 * O.nod;
      const bob = watch && API.song && O.bob ? Math.max(0, Math.cos(API.beat() * 2 * PI)) * .022 * O.bob : 0;
      const hx = nd + bob - st * .05 + S.eng * .02, hy = S.handX * S.hand * .16 + Math.sin(t * 1.5) * .22 * S.search, hz = S.tilt * .075 * S.tiltS + S.wave * .07 * Math.sin(t * 9) * cl(S.wave * 2);
      rot('Neck', hx * .35, hy * .4, hz * .3); rot('Head', hx * .65, hy * .6, hz * .7);
      /* the lean towards you: grows with your row while you try, and a little when you come back */
      const ln = (S.eng * .05 * (teach ? 1 : .4) + st * .02) * O.lean; rot('Spine', ln, 0, 0); rot('Spine1', ln * .6, 0, 0);
      /* she waves back: right arm up, the forearm goes side to side */
      if (S.wave > .01) { const w = Math.sin(cl(S.wave * 1.6) * PI / 2) * cl((1 - S.wave) * 9), sw = Math.sin(t * 11) * .35;
        rot('RightArm', 0, 0, -1.3 * w); rot('RightForeArm', 0, 0, (-.6 + sw * .7) * w); rot('RightHand', 0, 0, sw * .5 * w); }
    }
  };
}
