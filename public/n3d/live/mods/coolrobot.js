/* ROBOT PARTS (1 Jan 2027, lane n54-cool): a small game about ISOLATION: one part moves, everything else stays. Page: play.html?c=cool-2. Plan: claude/PLAN-COOL.md (A2).
   What he does: only the part with the light moves: one arm, the other arm, the head. Then she switches fast and he follows the light.
   What the camera must see (coolkit.js, his own shoulder width = sw, last 1.2 s):
     the lit hand, against its own shoulder, travels over .45 sw (head: the nose against the middle of the shoulders, over .16 sw) = "moving";
     the other hand against its shoulder and the middle of the shoulders travel under .3 sw (for the head also both hands) = "the rest is still".
     .55 s of moving with the rest still = one robot move. The bar of the lit part comes down to 70 % for a child with small moves (after 4 s of small moves that did not count).
   His lit part makes a servo sound while it moves (at once, before any rule), a beep when it counts.
   Never negative: the wrong part moving gets the light's ripple on the right part, no word against him. A still or absent child: an invitation, no praise, the game goes on.
   Finger: the finger on the right half of the screen is the right arm, on the left half the left arm; the head is left out.
   Page json: "mods+": ["coolrobot"], show step {"mod": "coolrobot"}, optional "coolrobot": { win, fast, n }. Debug: window.COOLROBOT. */
import { makeCool, PLACES } from '../coolkit.js';
import { makeNovaCues } from '../cuekit.js';
export async function make(X) {
  const C = Object.assign({ win: 9, fast: 3.2, n: 8 }, X.CFG.coolrobot), kit = makeCool(X, { id: 'robot', title: 'Robot Parts', stars: 3 }), { S, K, CS } = kit, T = X.T;
  const D = window.COOLROBOT = { part: '', phase: '', got: 0, n1: 0, n2: 0, clean: 0, moved: 0, ease: 1, log: [], kit };
  /* her own lights: the same band on the same part (cue kit). Another skeleton = no lights on her, she still shows it with her body */
  const nk = makeNovaCues(X, { light: 0, parts: ['handA', 'handB', 'head'], spots: [{ p: 'handA', bone: 'LeftForeArm', to: 'LeftHand', r: .095, along: .93 }, { p: 'handB', bone: 'RightForeArm', to: 'RightHand', r: .095, along: .93 }, { p: 'head', bone: 'Head', to: null, r: .21, top: .80, flip: true }] });
  if (!nk) X.fire('log', { k: 'cool.note', text: 'robot: no cue lights on this skeleton' });
  const NS = { t: 0, b: .5, parts: [], rings: [], done: {}, cue: false, hit: null, near: null, dim: 0, rise: {} };
  let tMove = 0, tClean = 0, tWrong = 0, tSmall = 0, servoAt = 0, her = '', herT = 0, hq = null, headA = 0, lastStep = -1;
  const LIT = { A: 'handA', B: 'handB', H: 'head' };
  /* her body shows the part: one forearm moves in clicks, or the head tilts in clicks; the rest of her is still */
  function herShow(p) { her = p; herT = X.clock; lastStep = -1;
    X.go(() => { const q = X.MV.idle(0), st = Math.floor((X.clock - herT) * 2.6), a = [0, .55, 1.1, .55][st % 4]; if (st !== lastStep) { lastStep = st; if (D.phase === 'show') kit.snd('servo', .6, 1 + .1 * (st % 4)); }
      X.arm(q, true, ...(her === 'A' ? [[1, 0, .1], [Math.sin(a), Math.cos(a), .2]] : PLACES.down)); X.arm(q, false, ...(her === 'B' ? [[1, 0, .1], [Math.sin(a), Math.cos(a), .2]] : PLACES.down)); headA = her === 'H' ? [.3, 0, -.3, 0][st % 4] : 0; return q; }, .12); }
  const herRest = () => { her = ''; headA = 0; X.go(X.mover('idle'), .4); };
  function lit(p) { D.part = p; tMove = tClean = tWrong = tSmall = 0; const n = p ? [LIT[p]] : []; CS.parts = n; NS.parts = n; }
  function judge(dt) {
    const p = D.part; if (!p && D.phase === 'warm' && S.seen) { const v = Math.max(S.v[0], S.v[1]); if (v > Math.max(1.2, S.noise * 3) && X.clock - servoAt > .13) { servoAt = X.clock; kit.snd('servo', .4, .8 + Math.min(1, v / 6) * .7); } return; }   /* from the first second his arms sound like a robot's */
    if (!p || !S.seen) return; let mv, rest = 0, speed = 0;
    if (kit.finger()) { const f = X.finger, side = f && f[0] > 0 ? 'A' : 'B'; if (p === 'H') return; mv = side === p && S.v[0] > 1 ? 1 : 0; speed = mv ? S.v[0] : 0; }
    else { const i = p === 'A' ? 0 : 1, h = p === 'H'; mv = h ? kit.trav.head(1.2) : kit.trav.hand(i, 1.2); if (mv == null) return; const bar = (h ? .16 : .45) * D.ease; speed = h ? (kit.trav.head(.35) || 0) * 6 : S.v[i];
      rest = Math.max(kit.trav.mid(1.2) || 0, h ? Math.max(kit.trav.hand(0, 1.2) || 0, kit.trav.hand(1, 1.2) || 0) : kit.trav.hand(1 - i, 1.2) || 0);
      if (mv < bar) { if (mv > bar * .45) tSmall += dt; if (tSmall > 4 && D.ease > .7) { D.ease = Math.max(.7, D.ease - .15); tSmall = 0; } if (rest > .45) { tWrong += dt; if (tWrong > 1.1) { tWrong = 0; CS.near = NS.near = { t: X.clock, part: LIT[p] }; X.fire('near', { part: LIT[p] }); } } mv = 0; } else mv = 1; }
    if (speed > Math.max(1, S.noise * 3) && X.clock - servoAt > .13) { servoAt = X.clock; kit.snd('servo', .45, .8 + Math.min(1, speed / 6) * .7); }
    if (!mv) return; tMove += dt; D.moved += dt; if (rest < .3) { tClean += dt; D.clean += dt; }
    if (tClean >= .55) { D.got++; D.log.push([+X.clock.toFixed(1), p, +(tClean / tMove).toFixed(2)]); kit.counted('robot', tClean / tMove > .85 ? 'perfect' : 'good'); CS.hit = NS.hit = { t: X.clock, part: LIT[p], grade: tClean / tMove > .85 ? 'perfect' : 'good', amp: 1 }; kit.snd('beep', .8); X.smile = 1; if (X.cheer && D.got % 2) X.cheer('small'); X.fire('cool', { k: 'robot', part: p, n: D.got }); lit(''); }
  }
  function* window_(p, sec, sayLine) {
    const n0 = D.got; herShow(p); lit(p); if (sayLine) yield* kit.line(sayLine); const t0 = X.clock; let at = X.clock, helped = false;
    while (X.clock - t0 < sec && D.got === n0 && !K.S.skip) { yield .04; if (S.idle > 4.5 && X.clock - at > 6 && !X.talking) { at = X.clock; K.join(); X.fire('miss', { part: 'robot', why: kit.gone() ? 'gone' : 'still' }); if (!helped) { helped = true; kit.remark(kit.gone() ? 'c_where' : 'c_tiny'); } } }
    const ok = D.got > n0; lit(''); K.S.skip = false; return ok;
  }
  function* step() {
    Object.assign(D, { part: '', phase: '', got: 0, n1: 0, n2: 0, clean: 0, moved: 0, ease: 1 }); D.log.length = 0; K.ui.firstChild.hidden = true;
    X.coolQuiet = true;   /* this game makes its own sounds for his moves: the power sound of the touches stays out */
    D.phase = 'warm'; yield* kit.hello('r_today');
    X.P('watch'); X.shot = 'game'; kit.turn('me'); D.phase = 'show'; X.fire('step', { id: 'robot show', i: 0, of: 3 }); herShow('A'); yield* kit.line('r_show'); yield 1.2; D.phase = '';
    /* 1 each part once, as long as he needs (9 s at most) */
    X.P('copy'); K.ui.hidden = false; D.phase = 'parts'; X.fire('step', { id: 'robot parts', i: 1, of: 3 }); const P1 = kit.finger() ? ['A', 'B'] : ['A', 'B', 'H']; let first = true;
    for (const p of P1) { kit.turn('you', p === 'H' ? 'ONLY YOUR HEAD' : 'ONLY THIS ARM'); const ok = yield* window_(p, C.win, { A: 'r_arm', B: 'r_other', H: 'r_head' }[p]); if (ok) { D.n1++; kit.word('ROBOT!'); if (first) { first = false; yield .3; yield* kit.line('r_got'); } else yield .7; } else yield .3; }
    if (D.n1 >= 2) { kit.star(1); yield .5; if (D.moved > 1 && D.clean / D.moved > .85) yield* kit.line('r_clean'); }
    /* 2 she switches fast: follow the light */
    X.P('game'); D.phase = 'fast'; X.fire('step', { id: 'robot fast', i: 2, of: 3 }); kit.turn('me', 'WATCH THE LIGHT'); herRest(); yield* kit.line('r_fast'); kit.turn('you', 'FOLLOW THE LIGHT'); let prev = '';
    for (let i = 0; i < C.n && !K.S.skip; i++) { const opt = P1.filter(p => p !== prev), p = opt[Math.floor(Math.random() * opt.length)]; prev = p; kit.snd('tick', .9, 1.2); const ok = yield* window_(p, C.fast, ''); if (ok) { D.n2++; if (D.n2 === 4) kit.star(2); if (D.n2 === 6) kit.star(3); yield .35; } }
    K.S.skip = false; D.phase = ''; lit('');
    /* 3 power down: she droops, he may droop too (not judged, just fun) */
    X.P('end'); kit.turn(''); K.ui.hidden = true; kit.snd('down', .9); X.go(() => { const q = X.MV.idle(0); X.arm(q, true, ...PLACES.down); X.arm(q, false, ...PLACES.down); X.body(q, 0, .42, 0); return q; }, .9); yield* kit.line('r_off'); yield .7; kit.snd('beep', .7, 1.3); herRest(); yield .4;
    if (S.stars >= 3) X.fire('win', {});
    yield* kit.ending({ unit: 'ROBOT MOVES', line: 'r_end', icon: '\u2699' });
  }
  /* the head tilt of her demo is put on the finished pose (the engine turns her head to the player after the game's pose) */
  let hooked = false; const hook = () => { if (hooked || !X.CFG.move) return; hooked = true; const h0 = X.poseHook; hq = new T.Quaternion(); const ax = new T.Vector3(0, 0, 1), q = new T.Quaternion(); let cur = 0; X.poseHook = (p, dt) => { if (h0) h0(p, dt); cur += (headA - cur) * Math.min(1, dt * 18); if (Math.abs(cur) < .004) return; X.getq(p, 5, hq); hq.multiply(q.setFromAxisAngle(ax, cur)); X.putq(p, 5, hq); }; };
  return { name: 'coolrobot', step,
    before(dt) { hook(); kit.tick(); judge(dt); },
    after() { if (nk) { NS.t = X.clock; nk.update(NS); } } };
}
