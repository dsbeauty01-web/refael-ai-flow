/* BOOM HIT (1 Jan 2027, lane n54-cool): a small game about the popper's HIT and the dime stop. Page: play.html?c=cool-1. Plan: claude/PLAN-COOL.md (A1).
   What he does: one fast move, then a dead stop. His own hit makes the boom and the flash (nothing booms by itself on "4").
   What the camera must see (coolkit.js): a hand, against its own shoulder, faster than the bar and then stopped within .35 s.
   Round 1 "try": 3 hits = star 1. Round 2 "drum": tick, tick, tick, HIS hit on 4 (within .3 s of the 4 it counts, .16 = right on it), then the same faster; 4 of 12 = star 2.
   Round 3 "photo": hit and HOLD it: both hands stay under the stop bar for .9 s after the hit = a photo; 3 photos = star 3. Round 4 "free": his own hits with music, every one booms.
   Never negative: a soft move gets a ripple and the bar comes down (3 soft moves: 15 % easier, never under 1.45); a hit beside the 4 still sounds, it just does not count; nobody hits: a soft breath, the game goes on.
   A child who moves all the time and never stops gets the next cue ("AND STOP!") and her showing it again, not silence.
   Page json: "mods+": ["coolboom"], show step {"mod": "coolboom"}, optional "coolboom": { tries, cycles, free, bps, fast, hold }. Debug: window.COOLBOOM. */
import { makeCool } from '../coolkit.js';
export async function make(X) {
  const C = Object.assign({ tries: 3, cycles: 6, free: 16, bps: 2, fast: 2.5, hold: .9, photos: 3 }, X.CFG.coolboom), kit = makeCool(X, { id: 'boom', title: 'Boom Hit', stars: 3 }), { S, K, CS, BAR } = kit;
  const D = window.COOLBOOM = { phase: '', click: 0, try: 0, on: 0, photo: 0, free: 0, near: 0, big: false, hits: [], kit };
  let click = -9, got = false, row = 0, prevHit = -9, herBack = 0, herBackTo = 'idle', news = 0, holdFrom = 0, holdHand = 0;
  const herHit = (a, b, loud = .7) => { kit.shape(a, b, .07); kit.snd('boom', loud); X.gold = .45; herBack = X.clock + 1.0; };
  const SH = [['out', 'down'], ['up', 'down'], ['down', 'out'], ['corner', 'down'], ['out', 'out'], ['down', 'up']]; let shI = 0;
  function fx(e, big) {                                   // his hit: sound, light in the room, a light on the hand, and she hits with him
    kit.snd('boom', .65 + .35 * e.k + (big ? .15 : 0), 1 + .2 * e.k); if (big) kit.snd('snare', .7); X.gold = big ? 1 : .55 + .35 * e.k; X.burst(big ? 34 : 14 + Math.round(14 * e.k), 0, 1.05, .35, big ? 1.3 : 1.05);
    CS.hit = { t: X.clock, part: e.hand ? 'handB' : 'handA', grade: big ? 'perfect' : 'good', amp: 1 }; if (X.cheer && (big || D.hits.length % 3 === 0)) X.cheer('small'); X.smile = 1; news = X.clock;
    if (D.phase !== 'warm' && (!X.talking || D.phase !== 'try')) { const s = SH[shI++ % SH.length]; kit.shape(s[0], s[1], .07); herBack = X.clock + (D.phase === 'photo' ? 1.3 : .7); }
  }
  kit.onHit(e => {
    const ph = D.phase; if (!ph) return; const lone = e.t - prevHit > .45; prevHit = e.t; D.hits.push([+e.t.toFixed(2), ph, e.peak, e.ok]); X.fire('cool', { k: 'hit', game: 'boom', phase: ph, ok: e.ok, peak: e.peak });
    if (!e.ok) { CS.near = { t: X.clock, part: e.hand ? 'handB' : 'handA' }; kit.snd('tss', .5); X.fire('near', { part: 'hands' }); if (++D.near % 3 === 0) BAR.hit = Math.max(BAR.min, BAR.hit * .85); if (ph !== 'drum') return; }
    if (ph === 'warm') { fx(e, false); return; }   /* from the first second, before any rule: his sharp move booms (not counted, no word) */
    if (ph === 'try') { D.try++; kit.counted('hit'); fx(e, false); kit.word('BOOM!'); }
    else if (ph === 'drum') { const d = Math.abs(e.t - click); if (d < .3 && !got && lone && (e.ok || e.peak >= BAR.hit * .8)) { got = true; D.on++; row++; kit.counted('hit', d < .16 ? 'perfect' : 'good'); fx(e, true); kit.word(d < .16 ? 'ON THE DRUM!' : 'BOOM!'); X.fire('streak', { n: row }); if (D.on === 1) kit.remark('b_on'); else if (row === 3) kit.remark('b_row'); } else if (e.ok) kit.snd('tick', .7, .8); }
    else if (ph === 'photo') { fx(e, false); holdFrom = X.clock; holdHand = e.hand; }
    else if (ph === 'free') { D.free++; kit.counted('hit'); fx(e, e.peak > BAR.hit * 1.6); if (e.peak > BAR.hit * 1.6) D.big = true; }
  });
  function* waitTo(t) { while (X.clock < t && !K.S.skip) yield .02; }
  /* he may take his time. Nothing new for 6.5 s: a still child is invited (never praised); a child who moves without stopping gets the next cue and her showing it. NEXT ends it */
  function* nudges(sec, ok, cue = 'AND STOP!') {
    const t0 = X.clock; let helped = false; news = X.clock;
    while (X.clock - t0 < sec && !K.S.skip && !ok()) { yield .05; if (X.talking) news = Math.max(news, X.clock - 3); if (X.clock - news > 6.5 && !X.talking) { news = X.clock;
      if (S.idle > 4 || kit.gone()) { K.join(); X.fire('miss', { part: 'hit', why: kit.gone() ? 'gone' : 'still' }); if (!helped) { helped = true; kit.remark(kit.gone() ? 'c_where' : 'c_tiny'); } } else kit.word(cue, 1.2);
      herHit(...SH[shI++ % SH.length], .5); } }
  }
  function* drum(bps, n) { const per = 4 / bps, T0 = X.clock + .35;
    for (let c = 0; c < n && !K.S.skip; c++) { const base = T0 + c * per; yield* waitTo(base - .12); click = D.click = base + 3 / bps; got = false; const lab = K.sign.lastChild;
      for (let b = 0; b < 3; b++) { yield* waitTo(base + b / bps); kit.snd('tick', 1, b === 2 ? 1.25 : 1); if (lab && !K.sign.classList.contains('pop')) lab.textContent = ['1', '1  2', '1  2  3'][b]; }
      yield* waitTo(click - .86 / bps); CS.parts = ['hands']; CS.rings = ['hands']; CS.cue = true; D.bps = bps; X.fire('cue', { part: 'hands', parts: ['hands'], at: click, mode: 'boom' });
      yield* waitTo(click); if (lab && !K.sign.classList.contains('pop')) lab.textContent = 'HIT!'; yield* waitTo(click + .34); CS.cue = false; CS.parts = []; CS.rings = [];
      if (!got) { kit.snd('tss', .6); row = 0; X.fire('streak', { n: 0 }); } } }
  function* step() {
    Object.assign(D, { phase: '', try: 0, on: 0, photo: 0, free: 0, near: 0, big: false, click: 0 }); D.hits.length = 0; BAR.hit = 2.2; row = 0; K.ui.firstChild.hidden = true;
    X.coolQuiet = true;   /* this game makes its own sounds for his moves: the power sound of the touches stays out */
    D.phase = 'warm'; yield* kit.hello('b_today');
    /* she shows it: boom, and stop */
    X.P('watch'); X.shot = 'game'; kit.turn('me'); X.fire('step', { id: 'boom show', i: 0, of: 5 });
    yield* kit.line('b_show', { move: () => herHit('out', 'down') }); yield .35; yield* kit.line('b_idea', { move: () => herHit('up', 'out', .6) }); yield .3;
    /* 1 his first hits */
    X.P('try'); kit.turn('you', 'HIT!'); K.ui.hidden = false; X.fire('step', { id: 'boom try', i: 1, of: 5 }); D.phase = ''; yield* kit.line('b_you'); D.phase = 'try'; let said = false;
    yield* nudges(24, () => { if (D.try >= 1 && !said) { said = true; kit.remark('b_got'); } return D.try >= C.tries; });
    D.phase = ''; K.S.skip = false; if (D.try >= C.tries) { kit.star(1); yield .5; yield* kit.line('b_stop'); } else yield .4;
    /* 2 on the drum: tick, tick, tick, and HIS hit is the boom. Then the same, faster */
    X.P('game'); kit.turn('me', 'LISTEN'); X.fire('step', { id: 'boom drum', i: 2, of: 5 }); yield* kit.line('b_beat'); kit.turn('you', 'HIT ON 4'); D.phase = 'drum'; row = 0;
    yield* drum(C.bps, C.cycles); if (!K.S.skip && (D.on || !kit.gone() && S.idle < 6)) { D.phase = ''; yield* kit.line('m_fast', { pad: .05 }); kit.turn('you', 'HIT ON 4'); D.phase = 'drum'; yield* drum(C.fast, C.cycles); }
    D.phase = ''; K.S.skip = false; CS.cue = false; CS.parts = []; yield .4; if (D.on >= 4) { kit.star(2); yield .6; }
    /* 3 the photo: hit and hold it */
    X.P('try', 1); kit.turn('you', 'HIT AND HOLD'); X.fire('step', { id: 'boom photo', i: 3, of: 5 }); yield* kit.line('b_hold', { move: () => herHit('corner', 'out', .6) }); D.phase = 'photo'; holdFrom = 0; let sp = false;
    yield* nudges(20, () => { if (holdFrom) { const calm = Math.max(S.v[0], S.v[1]) < (S.bars ? S.bars[0] : .8) * 1.25; if (!calm || !S.seen) holdFrom = 0; else if (X.clock - holdFrom > C.hold) { holdFrom = 0; D.photo++; kit.counted('photo', 'perfect'); kit.snd('ding', .9, 1.2 + .1 * D.photo); kit.word('PHOTO!'); X.gold = 1; CS.hit = { t: X.clock, part: 'hands', grade: 'perfect', amp: 1 }; news = X.clock; if (!sp) { sp = true; kit.remark('b_photo'); } } } return D.photo >= C.photos; }, 'HIT AND HOLD!');
    D.phase = ''; K.S.skip = false; if (D.photo >= C.photos) { kit.star(3); yield .6; } else yield .3;
    /* 4 his own hits, with music */
    X.P('dance'); kit.turn('you', 'YOUR HITS'); X.fire('step', { id: 'boom free', i: 4, of: 5 }); yield* kit.line('b_free'); D.phase = 'free'; X.play(); herBackTo = 'groove'; X.go(X.mover('groove'), .4); let sb = false;
    yield* nudges(C.free, () => { if (D.big && !sb && !X.talking) { sb = true; kit.remark('b_big'); } return false; }, 'HIT!');
    D.phase = ''; K.S.skip = false; herBackTo = 'idle'; yield .3; if (S.stars >= 3) X.fire('win', {});
    yield* kit.ending({ unit: 'HITS', line: 'b_end', icon: '\u25CF' });
  }
  return { name: 'coolboom', step,
    before() { kit.tick(); if (herBack && X.clock > herBack) { herBack = 0; X.go(X.mover(herBackTo), .35); } if (CS.cue) CS.b = (X.clock - click) * (D.bps || C.bps); } };
}
