/* TRICK MIRROR (1 Jan 2027, lane n54-cool): a small game about SHAPES (the right angles of tutting), arriving in a pose, and not moving too early. Page: play.html?c=cool-3. Plan: claude/PLAN-COOL.md (A3).
   What he does: first HE leads and she copies him at once. Then he copies her shapes (arms up, out, down, corner): circles of light in his own picture show where his hands go.
   Then the trick: she starts a shape with NO tick and no circles, and lands in another one with the tick. Who waited for the tick caught the trick.
   What the camera must see (coolkit.js place()): each hand against its own shoulder is in one of four places: up (over .9 sw above, near the body), corner (over .35 above and over .5 out),
     out (over .8 out, between .5 under and .35 over), down (over .6 under). Both arms in the asked places for .35 s = the shape. Judged as a mirror picture (his right hand is on the right of his picture, her arm on the same side of the screen);
     the two sides swapped count too (a child of 6 mixes them), but only the mirror-true shape is "perfect".
   Arms hanging down are never an asked shape (a still child would get it for nothing). The fake is never praised: "caught" = he was NOT in the fake shape when she switched, and then made the real one.
   Finger: high = arms up, far to a side = arms out, low = arms down; she then asks only shapes with both arms the same.
   Never negative: a shape he does not make ends without a word and the next one comes. A child who moves all the time hears once "Stop. Look at my shape!". A still or absent child: an invitation, no praise.
   Page json: "mods+": ["coolmirror"], show step {"mod": "coolmirror"}, optional "coolmirror": { lead, slow, fast, fastSec }. Debug: window.COOLMIRROR. */
import { makeCool } from '../coolkit.js';
const SPOT = { up: [.12, 1.45], out: [1.45, 0], down: [.15, -1.4], corner: [.85, .85] };   /* where a hand is in each place, from its own shoulder, in shoulder widths (out, up) */
export async function make(X) {
  const C = Object.assign({ lead: 7, slow: 4.6, fast: 3, fastSec: 18 }, X.CFG.coolmirror), kit = makeCool(X, { id: 'mirror', title: 'Trick Mirror', stars: 3 }), { S, K, CS } = kit;
  const D = window.COOLMIRROR = { phase: '', want: null, got: 0, n: [0, 0, 0], caught: 0, fell: 0, led: 0, log: [], kit };
  let holdT = 0, wantAt = 0, coached = false, busyT = 0, helped = 0;
  /* she copies him: his arms go into hers, on the same side of the screen, never across her own body or face */
  const follow = () => { X.go(() => { const p = X.MV.idle(X.clock); for (const i of [0, 1]) { const [u, f] = X.sm.arms[i]; X.arm(p, i === 0, [Math.max(u[0], .18), u[1], .14], [Math.max(f[0], -.1), f[1], .2]); } return p; }, .25); };
  const is = (a, b) => { const x = kit.place(0), y = kit.place(1); return kit.finger() ? x === a : x === a && y === b ? 2 : x === b && y === a ? 1 : 0; };
  /* circles of light where his hands go (his own picture; green when the hand is there) */
  kit.layers.push((g, Kp, o) => { const w = D.want; if (!w || !Kp || !Kp.shL || !Kp.shR) return; const sw = Math.hypot(Kp.shL[0] - Kp.shR[0], Kp.shL[1] - Kp.shR[1]), dir = Math.sign(Kp.shR[0] - Kp.shL[0]) || 1, age = X.clock - wantAt, k = Math.min(1, age / .18), r = Math.max(9, sw * .2) * (1.6 - .6 * (1 - Math.pow(1 - k, 3)));
    [[Kp.shR, w[0], dir, 0], [Kp.shL, w[1], -dir, 1]].forEach(([sh, pl_, d, i]) => { const s = SPOT[pl_], x = sh[0] + d * s[0] * sw, y = Math.min(o.maxY - 6, sh[1] - s[1] * sw), on = kit.place(i) === pl_; g.save(); g.globalAlpha = .9 * k; g.setLineDash(on ? [] : [6, 5]); g.lineWidth = 5.5; g.strokeStyle = '#34205f'; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.lineWidth = 3; g.strokeStyle = on ? '#5dff9a' : '#ffd23f'; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.restore(); }); });
  const LIST = () => kit.finger() ? [['up', 'up'], ['out', 'out'], ['down', 'down']] : [['up', 'up'], ['out', 'out'], ['up', 'down'], ['corner', 'corner'], ['down', 'up'], ['out', 'down'], ['down', 'out'], ['up', 'out'], ['out', 'up'], ['corner', 'down'], ['down', 'corner']];
  /* one shape: she lands in it with a tick, the circles show, he has `sec` seconds. fake = [a, b]: first a shape with no tick. Gives true when he made it */
  function* shape([a, b], sec, round, fake) {
    D.want = null; holdT = 0; let fell = false;
    if (fake) { const was = is(fake[0], fake[1]); kit.shape(fake[0], fake[1], .16); const t0 = X.clock; while (X.clock - t0 < 1.05) { yield .03; if (!was && is(fake[0], fake[1])) fell = true; } kit.snd('whoosh', .8); }   /* fell = he went INTO the fake (standing in it already is no fall) */
    kit.shape(a, b, .09); kit.snd('tick', .9, 1.15); D.want = [a, b]; wantAt = X.clock; X.fire('cue', { part: 'hands', parts: ['hands'], at: X.clock, mode: 'mirror' }); if (fake && fell && S.seen) { D.fell++; if (D.fell === 1) kit.remark('m_ha'); }
    const t0 = X.clock; let ok = 0;
    while (X.clock - t0 < sec && !K.S.skip && !kit.absent()) { yield .03; const m = is(a, b); if (m) { holdT += .03; if (holdT >= .35) { ok = m; break; } } else holdT = 0;
      if (X.clock - busyT > 6.5 && !X.talking) { busyT = X.clock; if (S.idle > 4.5 || kit.gone()) { K.join(); X.fire('miss', { part: 'shape', why: kit.gone() ? 'gone' : 'still' }); if (helped++ < 2) kit.remark(kit.gone() ? 'c_where' : 'c_tiny'); } else if (!coached) { coached = true; kit.remark('m_look'); } } }
    D.want = null;
    if (ok) { const g = ok === 2 || kit.finger() ? 'perfect' : 'good', got = fake && !fell; D.got++; D.n[round]++; busyT = X.clock; D.log.push([+X.clock.toFixed(1), a, b, +(X.clock - t0).toFixed(2), g]); kit.counted('shape', g); CS.hit = { t: X.clock, part: 'hands', grade: g, amp: 1 }; kit.snd('beep', .8, 1 + .04 * D.n[round]); X.smile = 1; X.gold = .5; if (X.cheer && D.got % 2) X.cheer('small'); X.fire('cool', { k: 'shape', n: D.got, caught: !!got });
      if (got) { D.caught++; kit.word('CAUGHT IT!'); kit.snd('ding', .8, 1.3); if (D.caught === 1) { yield .2; yield* kit.line('m_caught', { pad: 0 }); } } else kit.word('SAME!'); if (D.got === 1) kit.remark('m_got'); yield .5; } else yield .2;
    return !!ok;
  }
  function* step() {
    Object.assign(D, { phase: '', want: null, got: 0, n: [0, 0, 0], caught: 0, fell: 0, led: 0 }); D.log.length = 0; coached = false; helped = 0; const L = LIST();
    yield* kit.hello({ after: follow });   /* from her first word on she copies him */ kit.music(true, .45);
    /* 1 he leads, she copies him */
    X.P('you'); X.shot = 'game'; kit.turn('you', 'YOU LEAD'); D.phase = 'lead'; X.fire('step', { id: 'mirror lead', i: 0, of: 4 }); yield* kit.line('m_lead', { pad: 0 }); follow(); let t0 = X.clock, said = false, nud = false;
    while (X.clock - t0 < C.lead && !K.S.skip && !kit.absent()) { yield .05; if (S.seen && S.idle < .5) D.led += .05; if (D.led > 1.5 && !said && !X.talking) { said = true; kit.remark('m_copy'); if (X.cheer) X.cheer('small'); } if (S.idle > 4.5 && !nud && !X.talking) { nud = true; K.join(); kit.remark(kit.gone() ? 'c_where' : 'c_tiny'); } }
    K.S.skip = false; busyT = X.clock;
    /* 2 he copies her shapes */
    if (!kit.absent()) { X.P('copy'); kit.turn('me', 'MY SHAPE'); D.phase = 'copy'; X.fire('step', { id: 'mirror copy', i: 1, of: 4 }); kit.shape('up', 'up', .2); yield* kit.line('m_swap', { pad: 0 }); kit.turn('you', 'MAKE MY SHAPE');
      for (let i = 0; i < 5 && !K.S.skip && !kit.absent(); i++) yield* shape(L[i % L.length], C.slow, 0); K.S.skip = false; if (D.n[0] >= 3) { kit.star(1); yield .5; } }
    /* 3 faster: as many as he can in 18 s */
    if (!kit.absent()) { X.P('copy', 1); D.phase = 'fast'; X.fire('step', { id: 'mirror fast', i: 2, of: 4 }); yield* kit.line('m_fast', { pad: 0 }); X.songGain(.7, .3); const t1 = X.clock; let prev = -1;
      while (X.clock - t1 < C.fastSec && !K.S.skip && !kit.absent()) { let i; do { i = Math.floor(Math.random() * L.length); } while (i === prev && L.length > 1); prev = i; yield* shape(L[i], C.fast, 1); if (D.n[1] === 4) kit.star(2); } K.S.skip = false; X.songGain(.45, .3); }
    /* 4 the trick: a shape with no tick is a fake. Wait for the tick */
    if (!kit.absent()) { X.P('copy', 2); D.phase = 'trick'; X.fire('step', { id: 'mirror trick', i: 3, of: 4 }); kit.turn('me', 'WAIT FOR THE TICK'); kit.shape('out', 'out', .2); yield* kit.line('m_trick', { pad: 0 }); kit.turn('you', 'WAIT FOR THE TICK');
      const T = kit.finger() ? [[['up', 'up']], [['out', 'out'], ['up', 'up']], [['up', 'up'], ['down', 'down']], [['out', 'out']], [['down', 'down'], ['out', 'out']]] : [[['up', 'up']], [['out', 'out'], ['corner', 'corner']], [['up', 'down'], ['corner', 'corner']], [['corner', 'corner']], [['out', 'down'], ['up', 'up']]];
      for (const [real, fake] of T) { if (K.S.skip || kit.absent()) break; yield* shape(real, C.slow, 2, fake); if (D.caught === 2) kit.star(3); } K.S.skip = false; }
    D.phase = ''; if (S.stars >= 3) X.fire('win', {});
    yield* kit.ending({ unit: 'SHAPES', line: 'm_end', icon: '\u25B2' });
  }
  return { name: 'coolmirror', step, before() { kit.tick(); } };
}
