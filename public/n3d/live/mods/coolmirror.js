/* TRICK MIRROR (1 Jan 2027, lane n54-cool): a small game about SHAPES (the right angles of tutting) and hitting a pose clean. Page: play.html?c=cool-3. Plan: claude/PLAN-COOL.md (A3).
   What he does: first HE leads and she copies him at once. Then he copies her shapes (arms up, out, down, corner). Then she tricks him: she starts one shape and lands in another.
   What the camera must see (coolkit.js place()): each hand against its own shoulder is in one of four places: up (over .9 sw above, near the body), corner (over .35 above and over .5 out),
     out (over .8 out, between .5 under and .35 over), down (over .6 under). Both arms in the asked places for .35 s = the shape. It is judged as a mirror picture, and the two sides swapped count too (a child of 6 mixes them).
   Arms hanging down are never an asked shape (a still child would get it for nothing). A fake is never judged: only the shape she lands in.
   Finger: high = arms up, far to a side = arms out, low = arms down; she then asks only shapes with both arms the same.
   Never negative: a shape he does not make ends without a word and the next one comes. A still or absent child: an invitation, no praise.
   Page json: "mods+": ["coolmirror"], show step {"mod": "coolmirror"}, optional "coolmirror": { lead, slow, fast }. Debug: window.COOLMIRROR. */
import { makeCool } from '../coolkit.js';
export async function make(X) {
  const C = Object.assign({ lead: 9, slow: 4.6, fast: 3.1 }, X.CFG.coolmirror), kit = makeCool(X, { id: 'mirror', title: 'Trick Mirror', stars: 3 }), { S, K, CS } = kit;
  const D = window.COOLMIRROR = { phase: '', want: null, got: 0, n: [0, 0, 0], led: 0, log: [], kit };
  let land = 0, holdT = 0, following = false;
  /* she copies him: his arms go into hers, inside safe limits (the same sums as the engine's own follow) */
  const follow = () => { following = true; X.go(() => { const p = X.MV.idle(X.clock), z = d => .16 + .22 * (1 - Math.min(1, Math.abs(d[1]))); for (const i of [0, 1]) { const [u, f] = X.sm.arms[i]; X.arm(p, i === 0, [Math.max(u[0], -.25), u[1], z(u)], [f[0], f[1], z(f) + .12], u[1] > 0 ? -.3 : .3); } return p; }, .3); };
  const match = () => { const w = D.want; if (!w || !S.seen) return false; const a = kit.place(0), b = kit.place(1); return kit.finger() ? a === w[0] : a === w[0] && b === w[1] || a === w[1] && b === w[0]; };
  function* shapes(list, sec, round, fakes = {}) {
    let ha = false, caught = false, at = X.clock, helped = false;
    for (let i = 0; i < list.length && !K.S.skip; i++) { const [a, b] = list[i], fk = fakes[i]; D.want = null; holdT = 0;
      if (fk) { kit.shape(fk[0], fk[1], .14); yield .5; kit.snd('whoosh', .8); kit.shape(a, b, .08); if (!ha && S.seen) { ha = true; kit.remark('m_ha'); } } else { kit.shape(a, b, .1); kit.snd('tick', .8, 1.1); }
      D.want = [a, b]; land = X.clock + .95; CS.parts = ['hands']; CS.rings = ['hands']; CS.cue = true; X.fire('cue', { part: 'hands', parts: ['hands'], at: land, mode: 'mirror' }); const t0 = X.clock; let ok = false;
      while (X.clock - t0 < sec && !K.S.skip) { yield .03; if (X.clock > land + .15) CS.cue = false; if (match()) { holdT += .03; if (holdT >= .35) { ok = true; break; } } else holdT = 0;
        if (S.idle > 4.5 && X.clock - at > 6.5 && !X.talking) { at = X.clock; K.join(); X.fire('miss', { part: 'shape', why: kit.gone() ? 'gone' : 'still' }); if (!helped) { helped = true; kit.remark(kit.gone() ? 'c_where' : 'c_tiny'); } } }
      CS.cue = false; CS.parts = []; CS.rings = []; D.want = null;
      if (ok) { const quick = X.clock - t0 < 1.6; D.got++; D.n[round]++; D.log.push([+X.clock.toFixed(1), a, b, +(X.clock - t0).toFixed(2)]); kit.counted('shape', quick ? 'perfect' : 'good'); CS.hit = { t: X.clock, part: 'hands', grade: quick ? 'perfect' : 'good', amp: 1 }; kit.snd('beep', .8, 1 + .05 * D.n[round]); kit.word('SAME!'); X.smile = 1; X.gold = .5; if (X.cheer && D.got % 2) X.cheer('small'); X.fire('cool', { k: 'shape', n: D.got });
        if (D.got === 1) kit.remark('m_got'); if (fk && !caught) { caught = true; yield .3; yield* kit.line('m_caught'); } yield .55; } else yield .25; }
    K.S.skip = false;
  }
  function* step() {
    Object.assign(D, { phase: '', want: null, got: 0, n: [0, 0, 0], led: 0 }); D.log.length = 0; K.ui.firstChild.hidden = true; const fg = kit.finger();
    yield* kit.hello('m_today', { after: follow });   /* from her first word on she copies him */
    /* 1 he leads, she copies him */
    X.P('you'); X.shot = 'game'; kit.turn('you', 'YOU LEAD'); K.ui.hidden = false; D.phase = 'lead'; X.fire('step', { id: 'mirror lead', i: 0, of: 4 }); yield* kit.line('m_lead'); follow(); let t0 = X.clock, said = false, nud = false;
    while (X.clock - t0 < C.lead && !K.S.skip) { yield .05; if (S.seen && S.idle < .5) D.led += .05; if (D.led > 2 && !said && !X.talking) { said = true; kit.remark('m_copy'); if (X.cheer) X.cheer('small'); } if (S.idle > 4.5 && !nud && !X.talking) { nud = true; K.join(); kit.remark(kit.gone() ? 'c_where' : 'c_tiny'); } }
    K.S.skip = false; following = false;
    /* 2 he copies her shapes */
    X.P('copy'); kit.turn('me', 'MY SHAPE'); D.phase = 'copy'; X.fire('step', { id: 'mirror copy', i: 1, of: 4 }); kit.shape('up', 'up', .2); yield* kit.line('m_swap'); kit.turn('you', 'MAKE MY SHAPE');
    yield* shapes(fg ? [['up', 'up'], ['out', 'out'], ['down', 'down'], ['up', 'up'], ['out', 'out']] : [['up', 'up'], ['out', 'out'], ['up', 'down'], ['corner', 'corner'], ['down', 'up']], C.slow, 0); if (D.n[0] >= 3) { kit.star(1); yield .5; }
    /* 3 faster */
    X.P('game'); D.phase = 'fast'; X.fire('step', { id: 'mirror fast', i: 2, of: 4 }); yield* kit.line('m_fast');
    yield* shapes(fg ? [['out', 'out'], ['up', 'up'], ['down', 'down'], ['out', 'out'], ['up', 'up']] : [['out', 'down'], ['up', 'up'], ['down', 'out'], ['corner', 'corner'], ['up', 'out']], C.fast, 1); if (D.n[1] >= 3) { kit.star(2); yield .5; }
    /* 4 the trick: she starts one shape and lands in another */
    D.phase = 'trick'; X.fire('step', { id: 'mirror trick', i: 3, of: 4 }); kit.shape('out', 'out', .2); yield* kit.line('m_trick');
    yield* shapes(fg ? [['up', 'up'], ['out', 'out'], ['up', 'up'], ['down', 'down']] : [['up', 'up'], ['out', 'out'], ['corner', 'corner'], ['up', 'down']], C.slow, 2, fg ? { 1: ['up', 'up'], 3: ['out', 'out'] } : { 1: ['up', 'up'], 3: ['out', 'out'] }); if (D.n[2] >= 2) { kit.star(3); yield .5; }
    D.phase = ''; if (S.stars >= 3) X.fire('win', {});
    yield* kit.ending({ unit: 'SHAPES', line: 'm_end', icon: '\u25B2' });
  }
  return { name: 'coolmirror', step, before() { kit.tick(); if (CS.cue) CS.b = (X.clock - land) / 1.1; } };
}
