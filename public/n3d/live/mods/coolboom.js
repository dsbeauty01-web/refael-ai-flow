/* BOOM HIT (1 Jan 2027, lane n54-cool): a small game about the popper's HIT and the dime stop. Page: play.html?c=cool-1. Plan: claude/PLAN-COOL.md (A1).
   What he does: one fast move, then a dead stop. His own hit makes the boom and the flash (nothing booms by itself on "4").
   What the camera must see (coolkit.js): a hand, against its own shoulder, faster than the bar and then stopped within .35 s, NOT ending hanging by the body (an arm that falls back is no hit).
   Honest limit: a real pop is a muscle that tenses and lets go in place. A phone camera cannot see a muscle; it can see the fast move and the dead stop around it. That is what is judged and what she names.
   Order (round 2, after the first outside judge): he hits inside the first seconds, the explaining comes after his first hits; music from the start.
     1 "try": 3 hits = star 1.   2 "drum": on the song's own beat: tick, tick, tick, HIS hit on 4 (within .3 s it counts, .16 = right on it), then on 2 and 4; 4 of 10 = star 2.
     3 "free": his own moves with the music, every hit booms.   4 "photo": hit and HOLD: both hands under the stop bar for 1.4 s after the hit (a bar shows it) = a photo; 3 photos = star 3.
   Never negative: a soft move gets a ripple and the bar comes down (3 soft moves: 15 % easier, never under 1.45); a hit beside the 4 still sounds, it just does not count; nobody hits: a soft breath, the game goes on.
   A child who moves all the time and never stops hears the next cue once ("And freeze!") and sees her show it, not silence. Nobody in the picture for 25 s: a short kind goodbye.
   Page json: "mods+": ["coolboom"], show step {"mod": "coolboom"}, optional "coolboom": { tries, slow, fast, free, hold, photos }. Debug: window.COOLBOOM. */
import { makeCool } from '../coolkit.js';
export async function make(X) {
  const C = Object.assign({ tries: 3, slow: 4, fast: 6, free: 12, hold: 1.4, photos: 3 }, X.CFG.coolboom), kit = makeCool(X, { id: 'boom', title: 'Boom Hit', stars: 3, starNames: ['3 HITS', 'ON THE DRUM', 'PHOTO'] }), { S, K, CS, BAR } = kit, bps = (X.CFG.song && X.CFG.song.bps) || 2;
  const D = window.COOLBOOM = { phase: '', click: 0, try: 0, on: 0, photo: 0, free: 0, near: 0, freeze: 0, freezeCall: 0, big: false, hits: [], kit }, PK = [];
  let sq = false, click = -9, got = false, row = 0, prevHit = -9, herBack = 0, herBackTo = 'idle', news = 0, holdFrom = 0, coached = false;
  const SH = [['corner', 'down'], ['down', 'corner'], ['corner', 'corner'], ['out', 'down'], ['corner', 'out'], ['down', 'out']]; let shI = 0;   /* her hits are small fast moves that lock (a bent arm), not far throws */
  const herHit = (a, b, loud = .7, back = 1.0) => { kit.shape(a, b, .07); if (loud) { kit.snd('boom', loud); X.gold = .45; } herBack = X.clock + back; }, herNext = (loud, back) => herHit(...SH[shI++ % SH.length], loud, back);
  function fx(e, big) {                                   // his hit: sound, light in the room, a light on the hand, and she hits with him
    if (X.clock - pre > .4) { kit.snd('boom', .65 + .35 * e.k + (big ? .15 : 0), 1 + .2 * e.k); if (big) kit.snd('snare', .7); } X.gold = big ? 1 : .55 + .35 * e.k; X.burst(big ? 34 : 14 + Math.round(14 * e.k), 0, 1.05, .35, big ? 1.3 : 1.05);
    CS.hit = { t: X.clock, part: e.hand ? 'handB' : 'handA', grade: big ? 'perfect' : 'good', amp: 1 }; if (X.cheer && (big || D.hits.length % 3 === 0)) X.cheer('small'); X.smile = 1; news = X.clock;
    if (D.phase !== 'warm' && D.phase !== 'drum') herNext(0, D.phase === 'photo' ? 1.6 : .7);
  }
  kit.onHit(e => {
    const ph = D.phase; if (!ph) return; const lone = e.t - prevHit > .45; prevHit = e.t; D.hits.push([+e.t.toFixed(2), ph, e.peak, e.ok]); X.fire('cool', { k: 'hit', game: 'boom', phase: ph, ok: e.ok, peak: e.peak });
    if (!e.ok) { CS.near = { t: X.clock, part: e.hand ? 'handB' : 'handA' }; kit.snd('tss', .5); X.fire('near', { part: 'hands' }); if (++D.near % 3 === 0) BAR.hit = Math.max(BAR.min, BAR.hit * .85); if (ph !== 'drum') return; }
    if (ph === 'warm') { fx(e, false); return; }   /* from the first second, before any rule: his sharp move booms (not counted, no word) */
    handsAt[e.hand] = X.clock; if (e.ok && ph === 'free') { if (e.at[1] > 1) high = true; if (Math.abs(handsAt[0] - handsAt[1]) < 2) both = true; }
    if (ph === 'try') { D.try++; kit.counted('hit'); fx(e, false); kit.word('BOOM!'); }
    else if (ph === 'drum') { const d = Math.abs(e.t - click); if (d < .3 && !got && lone && (e.ok || e.peak >= S.bars[2] * .8)) { got = true; D.on++; row++; kit.counted('hit', d < .16 ? 'perfect' : 'good'); fx(e, true); kit.word(d < .16 ? 'ON THE DRUM!' : 'BOOM!'); X.fire('streak', { n: row }); if (D.on === 1) kit.remark('b_on'); else if (row === 3) kit.remark('b_row'); } else if (e.ok) kit.snd('tick', .7, .8); }
    else if (ph === 'photo') { fx(e, false); holdFrom = X.clock; if (!sq && !X.talking) { sq = true; kit.remark('b_idea'); } }   /* "Squeeze your arm tight. Like a statue!" comes back where it matters: in the hold */
    else if (ph === 'free') { const med = PK.length >= 4 ? PK.slice().sort((a, b) => a - b)[PK.length >> 1] : 1e9, big = e.peak > med * 1.4; D.free++; kit.counted('hit'); fx(e, big); if (big) D.big = true; }   /* "That one was big!" only for a hit clearly bigger than his own usual one */
    if (e.ok) PK.push(e.peak);
  });
  let windAt = -9, handsAt = [-9, -9], high = false, both = false; kit.onWave(() => { if ((D.phase === 'warm' || D.phase === 'try' || D.phase === 'free') && X.clock - windAt > .9) { windAt = X.clock; kit.snd('whoosh', .55); } });   /* flying arms make wind at once; only a stop makes the boom */
  /* on the drum the boom must not come late: it sounds at the first slow picture of a fast hand near the 4; the count and the light follow when the stop is sure */
  let pre = -9; kit.onSoft(e => { if (D.phase !== 'drum' || got || Math.abs(e.t - click) > .3 || e.peak < S.bars[2] * .8 || X.clock - pre < .5) return; pre = X.clock; kit.snd('boom', .9, 1.1); kit.snd('snare', .7); X.gold = 1; });
  /* the hold bar of the photo, in his picture */
  kit.layers.push((g, Kp, o) => { if (D.phase !== 'photo' || !holdFrom) return; const k = Math.min(1, (X.clock - holdFrom) / C.hold); g.save(); g.fillStyle = '#ffffff55'; g.beginPath(); g.roundRect(10, 40, 220, 12, 6); g.fill(); g.fillStyle = '#ffd23f'; g.beginPath(); g.roundRect(10, 40, Math.max(12, 220 * k), 12, 6); g.fill(); g.strokeStyle = '#34205f'; g.lineWidth = 1.5; g.stroke(); g.restore(); });
  function* waitTo(t) { while (X.clock < t && !K.S.skip) yield .02; }
  /* he may take his time. Nothing new for 6.5 s: a still child is invited (never praised); a child who moves without stopping hears the next cue once and sees her show it */
  function* nudges(sec, ok, cue = 'FREEZE!') {
    const t0 = X.clock, n0 = S.count; let n = 0, call = 0, calm = 0; news = X.clock;
    while (X.clock - t0 < sec && !K.S.skip && !kit.absent() && !ok()) { yield .05; if (X.talking) news = Math.max(news, X.clock - 3);
      /* the way in for a child who never stops: she calls FREEZE; if his hands are then still for half a second, THAT is his stop, and it is the loudest moment */
      if (call) { calm = S.seen && Math.max(S.vr[0], S.vr[1]) < S.bars[0] * 1.2 ? calm + .05 : 0; if (calm >= .5) { call = 0; D.freeze++; news = X.clock; const e = { t: X.clock, hand: 0, peak: S.bars[2], ok: true, k: 1 }; if (D.phase === 'try') D.try++; else if (D.phase === 'free') D.free++; kit.counted('hit', 'perfect'); fx(e, true); kit.word('THAT STOP!', 1.2); if (D.freeze === 1) kit.remark('b_yes'); } else if (X.clock - call > 3) call = 0; }
      if (X.clock - news > (S.count > n0 ? 6 : S.idle < 1.5 && !kit.gone() ? 3 : 5) && !X.talking) {   /* a child who moves without a stop is answered after 3 s */ news = X.clock; n++; if (n > 2 && S.count === n0) return;   /* nothing counted after two invitations: this round ends, a game that does not work for him is not made longer */
        if (S.idle > 4 || kit.gone()) kit.invite(); else { kit.word(cue, 1.3); kit.snd('snare', .6); D.freezeCall = call = X.clock; calm = 0; if (!coached) { coached = true; kit.remark('b_freeze'); } }
        herNext(.5); } }
  }
  /* the drum, on the song's own beat. every = 4: tick tick tick HIT; every = 2: tick HIT */
  function* drum(every, n) { const b0 = Math.ceil(X.beat() + .6);
    for (let c = 0; c < n && !K.S.skip && !kit.absent(); c++) { const base = b0 + c * every, lab = K.sign.lastChild; click = D.click = kit.beatAt(base + every - 1); got = false;
      for (let b = 0; b < every - 1; b++) { yield* waitTo(kit.beatAt(base + b)); kit.snd('tick', 1, b === every - 2 ? 1.25 : 1); kit.big(String(b + 1), .38, '#ffffff'); if (lab && !K.sign.classList.contains('pop')) lab.textContent = String(b + 1); }   /* the count stands big in HIS picture, where his eyes are */
      click = D.click = kit.beatAt(base + every - 1); yield* waitTo(click - .86 / bps); CS.parts = ['hands']; CS.rings = ['hands']; CS.cue = true; X.fire('cue', { part: 'hands', parts: ['hands'], at: click, mode: 'boom' });
      yield* waitTo(click); kit.big('HIT!', .4); if (lab && !K.sign.classList.contains('pop')) lab.textContent = 'HIT!'; herNext(0, .5 / bps + .3); yield* waitTo(click + .34); CS.cue = false; CS.parts = []; CS.rings = [];
      if (!got) { kit.snd('tss', .6); row = 0; X.fire('streak', { n: 0 }); } } }
  function* step() {
    Object.assign(D, { phase: '', try: 0, on: 0, photo: 0, free: 0, near: 0, freeze: 0, freezeCall: 0, big: false, click: 0 }); PK.length = 0; D.hits.length = 0; BAR.hit = 2.2; row = 0; coached = false; sq = false; holdFrom = 0; herBackTo = 'idle';
    X.coolQuiet = true;   /* this game makes its own sounds for his moves: the power sound of the touches stays out */
    D.phase = 'warm'; high = both = false; yield* kit.hello({ first: () => herHit('corner', 'down', .8, 1.2) }); kit.music(true, .5); const newbie = !kit.rec.n;
    /* 1 his first hits, at once; the explaining comes after */
    X.P('try'); kit.turn('you', 'HIT!'); X.fire('step', { id: 'boom try', i: 0, of: 4 }); D.phase = ''; yield* kit.line('b_you', { move: () => herHit('up', 'out', .6), pad: 0 }); D.phase = 'try'; let said = false;
    yield* nudges(18, () => { if (D.try >= 1 && !said) { said = true; kit.remark('b_got'); } return D.try >= C.tries; });
    D.phase = ''; K.S.skip = false; if (D.try >= C.tries) { kit.star(0); yield .5; }
    const dead = () => S.count < 2;   /* nothing counted so far: the game is made shorter for him, never longer */
    if (!kit.absent()) { X.P('watch'); kit.turn('me'); yield* kit.line('b_show', { move: () => herHit('corner', 'down', .7, 1.6), pad: .05 }); }
    /* 2 on the drum of the song: tick, tick, tick, and HIS hit is the boom. Then on 2 and 4 */
    if (!kit.absent()) { X.P('game'); kit.turn('me', 'LISTEN'); X.fire('step', { id: 'boom drum', i: 1, of: 4 }); yield* kit.line('b_beat'); kit.turn('you', '1 2 3 HIT!'); D.phase = 'drum'; row = 0; yield* drum(4, dead() ? 3 : C.slow);
      if (!K.S.skip && !kit.absent() && D.on) { D.phase = ''; yield* kit.line('b_double', { pad: .05 }); kit.turn('you', 'HIT ON 2'); D.phase = 'drum'; yield* drum(2, C.fast); }
      D.phase = ''; K.S.skip = false; CS.cue = false; CS.parts = []; yield .4; if (D.on >= 4) { kit.star(1); yield .6; } }
    /* 3 his own moves with the music */
    if (!kit.absent() && !dead()) { X.P('dance'); kit.turn('you', 'YOUR MOVES'); X.fire('step', { id: 'boom free', i: 2, of: 4 }); yield* kit.line('b_free'); D.phase = 'free'; X.songGain(.8, .3); herBackTo = 'groove'; X.go(X.mover('groove'), .4); let sb = false;
      let sh = false, s2 = false; yield* nudges(C.free, () => { if (X.talking) return false; if (D.big && !sb) { sb = true; kit.remark('b_big'); } else if (high && !sh) { sh = true; kit.remark('b_high'); } else if (both && !s2) { s2 = true; kit.remark('b_both'); } return false; });   /* she names what she saw: a bigger one, a high one, both hands */ D.phase = ''; K.S.skip = false; herBackTo = 'idle'; X.songGain(.45, .3); }
    /* 4 the finale, the photo: hit and hold it */
    if (!kit.absent() && !dead()) { X.P('try', 1); kit.turn('you', 'HIT AND HOLD'); X.fire('step', { id: 'boom photo', i: 3, of: 4 }); yield* kit.line('b_hold', { move: () => herHit('corner', 'out', .6, 2.2) }); D.phase = 'photo'; holdFrom = 0; let sp = false;
      yield* nudges(18, () => { if (holdFrom) { const calm = Math.max(S.vr[0], S.vr[1]) < S.bars[0] * 1.2; if (!calm || !S.seen) holdFrom = 0; else if (X.clock - holdFrom > C.hold) { holdFrom = 0; D.photo++; kit.counted('photo', 'perfect'); kit.snd('snare', .8); kit.snd('ding', .9, 1.2 + .1 * D.photo); kit.word('PHOTO!'); kit.big('PHOTO!', .7, '#ffffff'); X.gold = 1; X.burst(30, 0, 1.1, .35, 1.2); CS.hit = { t: X.clock, part: 'hands', grade: 'perfect', amp: 1 }; news = X.clock; if (!sp) { sp = true; kit.remark('b_photo'); } } } return D.photo >= C.photos; }, 'HOLD IT!');
      D.phase = ''; K.S.skip = false; if (D.photo >= C.photos) { kit.star(2); yield .6; } else yield .3; }
    D.phase = ''; if (S.stars >= 3) X.fire('win', {});
    yield* kit.ending({ unit: 'HITS', line: 'b_end', icon: '\u25CF' });
  }
  return { name: 'coolboom', step,
    before() { kit.tick(); if (herBack && X.clock > herBack) { herBack = 0; X.go(X.mover(herBackTo), .35); } if (CS.cue) CS.b = (X.clock - click) * bps; } };
}
