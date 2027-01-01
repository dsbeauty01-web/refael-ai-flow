/* BOOM HIT (1 Jan 2027, lane n54-cool): a small game about the popper's HIT and the dime stop. Page: play.html?c=cool-1. Plan: claude/PLAN-COOL.md (A1).
   What he does: one fast move, then a dead stop. His own hit makes the boom and the flash (nothing booms by itself on "4").
   What the camera must see (coolkit.js): a hand, against its own shoulder, faster than the bar and then stopped within .35 s.
   Round 1 "try": 3 hits = star 1. Round 2 "drum": tick, tick, tick, HIS hit on 4; within .3 s of the 4 it counts (.16 = right on it), 3 of 8 = star 2. Round 3 "free": his own hits with music, 4 = star 3.
   Never negative: a soft move gets a ripple and the bar comes down (3 soft moves: 15 % easier, never under 1.45); a hit beside the 4 still sounds, it just does not count; nobody hits: a soft breath, the game goes on.
   Page json: "mods+": ["coolboom"], show step {"mod": "coolboom"}, optional "coolboom": { tries, cycles, free, bps }. Debug: window.COOLBOOM. */
import { makeCool } from '../coolkit.js';
export async function make(X) {
  const C = Object.assign({ tries: 3, cycles: 8, free: 12, bps: 2 }, X.CFG.coolboom), kit = makeCool(X, { id: 'boom', stars: 3 }), { S, K, CS, BAR } = kit;
  const D = window.COOLBOOM = { phase: '', try: 0, on: 0, free: 0, near: 0, big: false, hits: [], kit };
  let click = -9, got = false, row = 0, prevHit = -9, herBack = 0, herBackTo = 'idle';
  const herHit = (a, b, loud = .7) => { kit.shape(a, b, .07); kit.snd('boom', loud); X.gold = .45; herBack = X.clock + 1.0; };
  const SH = [['out', 'down'], ['up', 'down'], ['down', 'out'], ['corner', 'down'], ['out', 'out'], ['down', 'up']]; let shI = 0;
  function fx(e, big) {                                   // his hit: sound, light in the room, a light on the hand, and she hits with him
    kit.snd('boom', .65 + .35 * e.k + (big ? .15 : 0), 1 + .2 * e.k); if (big) kit.snd('snare', .7); X.gold = big ? 1 : .55 + .35 * e.k; X.burst(big ? 34 : 14 + Math.round(14 * e.k), 0, 1.05, .35, big ? 1.3 : 1.05);
    CS.hit = { t: X.clock, part: e.hand ? 'handB' : 'handA', grade: big ? 'perfect' : 'good', amp: 1 }; if (X.cheer && (big || D.hits.length % 3 === 0)) X.cheer('small'); X.smile = 1;
    if (!X.talking || D.phase !== 'try') { const s = SH[shI++ % SH.length]; kit.shape(s[0], s[1], .07); herBack = X.clock + .7; }
  }
  kit.onHit(e => {
    const ph = D.phase; if (!ph) return; const lone = e.t - prevHit > .45; prevHit = e.t; D.hits.push([+e.t.toFixed(2), ph, e.peak, e.ok]); X.fire('cool', { k: 'hit', game: 'boom', phase: ph, ok: e.ok, peak: e.peak });
    if (!e.ok) { CS.near = { t: X.clock, part: e.hand ? 'handB' : 'handA' }; kit.snd('tss', .5); X.fire('near', { part: 'hands' }); if (++D.near % 3 === 0) BAR.hit = Math.max(BAR.min, BAR.hit * .85); if (ph !== 'drum') return; }
    if (ph === 'try') { D.try++; kit.counted('hit'); fx(e, false); kit.word('BOOM!'); }
    else if (ph === 'drum') { const d = Math.abs(e.t - click); if (d < .3 && !got && lone && (e.ok || e.peak >= BAR.hit * .8)) { got = true; D.on++; row++; kit.counted('hit', d < .16 ? 'perfect' : 'good'); fx(e, true); kit.word(d < .16 ? 'ON THE DRUM!' : 'BOOM!'); X.fire('streak', { n: row }); if (D.on === 1) kit.remark('b_on'); else if (row === 3) kit.remark('b_row'); } else if (e.ok) kit.snd('tick', .7, .8); }
    else if (ph === 'free') { D.free++; kit.counted('hit'); fx(e, e.peak > BAR.hit * 1.6); if (e.peak > BAR.hit * 1.6) D.big = true; }
  });
  function* waitTo(t) { while (X.clock < t && !K.S.skip) yield .02; }
  function* nudges(sec, ok) {                             // he may take his time; a still child is invited, never praised; NEXT ends it
    const t0 = X.clock; let at = X.clock, helped = false;
    while (X.clock - t0 < sec && !K.S.skip && !ok()) { yield .05; if (S.idle > 5 && X.clock - at > 6.5 && !X.talking) { at = X.clock; K.join(); X.fire('miss', { part: 'hit', why: kit.gone() ? 'gone' : 'still' }); if (!helped) { helped = true; kit.remark(kit.gone() ? 'c_where' : 'c_tiny'); } herHit(...SH[shI++ % SH.length], .5); } }
  }
  function* step() {
    Object.assign(D, { phase: '', try: 0, on: 0, free: 0, near: 0, big: false }); D.hits.length = 0; BAR.hit = 2.2; row = 0; K.ui.firstChild.hidden = true;
    yield* kit.hello('b_today');
    /* she shows it: boom, and stop */
    X.P('watch'); X.shot = 'game'; kit.turn('me'); X.fire('step', { id: 'boom show', i: 0, of: 4 });
    yield* kit.line('b_show', { move: () => herHit('out', 'down') }); yield .35; yield* kit.line('b_idea', { move: () => herHit('up', 'out', .6) }); yield .3;
    /* 1 his first hits */
    X.P('try'); kit.turn('you', 'HIT!'); K.ui.hidden = false; X.fire('step', { id: 'boom try', i: 1, of: 4 }); yield* kit.line('b_you'); D.phase = 'try'; let said = false;
    yield* nudges(22, () => { if (D.try >= 1 && !said) { said = true; kit.remark('b_got'); } return D.try >= C.tries; });
    D.phase = ''; K.S.skip = false; if (D.try >= C.tries) { kit.star(1); yield .5; yield* kit.line('b_stop'); } else yield .4;
    /* 2 on the drum: tick, tick, tick, and HIS hit is the boom */
    X.P('game'); kit.turn('me', 'LISTEN'); X.fire('step', { id: 'boom drum', i: 2, of: 4 }); yield* kit.line('b_beat'); kit.turn('you', 'HIT ON 4'); const per = 4 / C.bps, T0 = X.clock + .35; D.phase = 'drum'; row = 0;
    for (let c = 0; c < C.cycles && !K.S.skip; c++) { const base = T0 + c * per; yield* waitTo(base - .12); click = base + 3 / C.bps; got = false; const lab = K.sign.lastChild;
      for (let b = 0; b < 3; b++) { yield* waitTo(base + b / C.bps); kit.snd('tick', 1, b === 2 ? 1.25 : 1); if (lab && !K.sign.classList.contains('pop')) lab.textContent = ['1', '1  2', '1  2  3'][b]; }
      yield* waitTo(click - .86 / C.bps); CS.parts = ['hands']; CS.rings = ['hands']; CS.cue = true; X.fire('cue', { part: 'hands', parts: ['hands'], at: click, mode: 'boom' });
      yield* waitTo(click); if (lab && !K.sign.classList.contains('pop')) lab.textContent = 'HIT!'; yield* waitTo(click + .34); CS.cue = false; CS.parts = []; CS.rings = [];
      if (!got) { kit.snd('tss', .6); row = 0; X.fire('streak', { n: 0 }); } }
    D.phase = ''; K.S.skip = false; CS.cue = false; CS.parts = []; yield .4; if (D.on >= 3) { kit.star(2); yield .6; }
    /* 3 his own hits, with music */
    X.P('dance'); kit.turn('you', 'YOUR HITS'); X.fire('step', { id: 'boom free', i: 3, of: 4 }); yield* kit.line('b_free'); D.phase = 'free'; X.play(); herBackTo = 'groove'; X.go(X.mover('groove'), .4); let sb = false;
    yield* nudges(C.free, () => { if (D.big && !sb && !X.talking) { sb = true; kit.remark('b_big'); } return false; });
    D.phase = ''; K.S.skip = false; herBackTo = 'idle'; if (D.free >= 4) { kit.star(3); yield .5; } if (S.stars >= 3) X.fire('win', {});
    yield* kit.ending({ unit: 'HITS', line: 'b_end', icon: '\u25CF' });
  }
  return { name: 'coolboom', step,
    before() { kit.tick(); if (herBack && X.clock > herBack) { herBack = 0; X.go(X.mover(herBackTo), .35); } if (CS.cue) CS.b = (X.clock - click) * C.bps; } };
}
