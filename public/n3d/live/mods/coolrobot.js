/* ROBOT PARTS (1 Jan 2027, lane n54-cool): a small game about ISOLATION and the robot's start and stop. Page: play.html?c=cool-2. Plan: claude/PLAN-COOL.md (A2).
   What he does: only the part with the light moves, and then it STOPS: one arm, the other arm, the head. Then she switches fast and he follows the light. Then the robot dance: any arm moves and stops dead.
   What the camera must see (coolkit.js, his own shoulder width = sw, last 1.2 s):
     the lit hand, against its own shoulder, travels over .45 sw (head: the nose against the middle of the shoulders, over .3 sw from side to side) = "moving";
     the other hand against its shoulder and the middle of the shoulders travel under .3 sw (for the head also both hands) = "the rest is still".
     .4 s of moving with the rest still, and then the lit part still for .3 s (its travel over the last .35 s under .12 sw) = one robot move. It counts at the STOP.
     The bar of the lit part comes down to 70 % for a child with small moves (after 4 s of small moves that did not count).
     Robot dance: a HIT of one hand (fast, then a dead stop, coolkit.js) while the other hand travelled under .35 sw in the last .6 s = one robot stop.
   His arms make a servo sound while they move (from the first second, before any rule), a beep when a move counts.
   Never negative: the wrong part moving gets the light's ripple on the right part and, once, "Only the part with the light!". A still or absent child: one invitation in words, then the friends and her showing;
   a round in which nothing counted is cut short; nobody for 25 s: a short kind goodbye.
   Finger: the finger on the right half of the screen is the right arm, on the left half the left arm; the head is left out.
   Page json: "mods+": ["coolrobot"], show step {"mod": "coolrobot"}, optional "coolrobot": { win, fast, fastSec, dance }. Debug: window.COOLROBOT. */
import { makeCool, PLACES } from '../coolkit.js';
import { makeNovaCues } from '../cuekit.js';
export async function make(X) {
  const C = Object.assign({ win: 9, fast: 3.4, fastSec: 20, dance: 14 }, X.CFG.coolrobot), kit = makeCool(X, { id: 'robot', title: 'Robot Parts', stars: 3, starNames: ['BOTH ARMS', 'FAST SWITCH', 'ROBOT DANCE'] }), { S, K, CS } = kit, T = X.T;
  const D = window.COOLROBOT = { part: '', phase: '', got: 0, n1: 0, n2: 0, n3: 0, clean: 0, moved: 0, ease: 1, log: [], kit };
  /* her own lights: the same band on the same part (cue kit). Another skeleton = no lights on her, she still shows it with her body */
  const nk = makeNovaCues(X, { light: 0, parts: ['handA', 'handB', 'head'], spots: [{ p: 'handA', bone: 'LeftForeArm', to: 'LeftHand', r: .095, along: .93 }, { p: 'handB', bone: 'RightForeArm', to: 'RightHand', r: .095, along: .93 }, { p: 'head', bone: 'Head', to: null, r: .21, top: .80, flip: true }] });
  if (!nk) X.fire('log', { k: 'cool.note', text: 'robot: no cue lights on this skeleton' });
  const NS = { t: 0, b: .5, parts: [], rings: [], done: {}, cue: false, hit: null, near: null, dim: 0, rise: {} };
  let tMove = 0, tClean = 0, tStill = 0, tWrong = 0, tSmall = 0, wrongAll = 0, coached = false, servoAt = 0, her = '', herT = 0, hq = null, headA = 0, bow = 0, lastStep = -1, nearN = 0, row = 0, rescAt = -9, resc = 0;
  const LIT = { A: 'handA', B: 'handB', H: 'head' };
  /* her body shows the part: one forearm goes up in two clicks and STOPS, then back; or the head tilts and stops; the rest of her is still. 'AB' = both arms (the hello), 'D' = the robot dance: a new stiff shape every .8 s */
  const RD = [['corner', 'down'], ['corner', 'corner'], ['down', 'corner'], ['out', 'corner'], ['out', 'down'], ['corner', 'out']];
  function herShow(p) { her = p; herT = X.clock; lastStep = -1;
    X.go(() => { const q = X.MV.idle(0), st = Math.floor((X.clock - herT) * 2.4), a = [.1, .65, 1.2, 1.2, 1.2, .65][st % 6], tick = [[1, 0, .1], [Math.sin(a), Math.cos(a), .2]]; if (st !== lastStep) { lastStep = st; if ((D.phase === 'show' || D.phase === 'warm' && X.clock - herT < 2.5) && st % 6 !== 3 && st % 6 !== 4) kit.snd('servo', .6, 1 + .1 * (st % 6)); }
      if (her === 'D') { const s = RD[Math.floor((X.clock - herT) / .8) % RD.length]; X.arm(q, true, ...PLACES[s[0]]); X.arm(q, false, ...PLACES[s[1]]); return q; }
      X.arm(q, true, ...(her === 'A' || her === 'AB' ? tick : PLACES.down)); X.arm(q, false, ...(her === 'B' || her === 'AB' ? tick : PLACES.down)); headA = her === 'H' ? [0, .3, .3, 0, -.3, -.3][st % 6] : 0; return q; }, her === 'D' ? .07 : .1); }
  const herRest = () => { her = ''; headA = 0; X.go(X.mover('idle'), .4); };
  let litAt = 0; function lit(p) { D.part = p; litAt = X.clock; tMove = tClean = tStill = tWrong = tSmall = 0; const n = p ? [LIT[p]] : []; CS.parts = n; NS.parts = n; }
  const count = (p, grade) => { D.got++; row++; kit.counted('robot', grade); CS.hit = NS.hit = { t: X.clock, part: LIT[p] || 'hands', grade, amp: 1 }; kit.snd('beep', .8); X.smile = 1; X.gold = .45; if (X.cheer && D.got % 2) X.cheer('small'); X.fire('cool', { k: 'robot', part: p, n: D.got }); };
  function judge(dt) {
    const p = D.part; if (!p && (D.phase === 'warm' || D.phase === 'dance') && S.seen) { const v = Math.max(S.v[0], S.v[1]); if (v > Math.max(1.2, S.noise * 3) && X.clock - servoAt > .13) { servoAt = X.clock; kit.snd('servo', .4, .8 + Math.min(1, v / 6) * .7); } return; }   /* from the first second his arms sound like a robot's */
    if (!p || !S.seen) return; let mv, rest = 0, speed = 0, now;
    if (kit.finger()) { const f = X.finger, side = f && f[0] > 0 ? 'A' : 'B'; if (p === 'H') return; mv = side === p && S.v[0] > 1 ? 1 : 0; speed = mv ? S.v[0] : 0; now = S.v[0] > .5 ? 1 : 0; }
    else { const i = p === 'A' ? 0 : 1, h = p === 'H'; mv = h ? kit.trav.head(1.2) : kit.trav.hand(i, 1.2); if (mv == null) return; const bar = (h ? .3 : .36) * D.ease;   /* small and clean is the goal of an isolation: the bar is low, the rest must be still */ speed = h ? (kit.trav.head(.35) || 0) * 6 : S.v[i]; now = ((h ? kit.trav.head(.35) : kit.trav.hand(i, .35)) || 0) > (h ? .07 : .12) + S.noise * .12 ? 1 : 0;
      rest = Math.max(kit.trav.mid(1.2) || 0, h ? Math.max(kit.trav.hand(0, 1.2) || 0, kit.trav.hand(1, 1.2) || 0) : X.clock - litAt < 1.6 ? kit.trav.hand(1 - i, .3) || 0 : kit.trav.hand(1 - i, 1.2) || 0);   /* [after the last judge] the arm of the part before is still coming down when the light moves: in the first 1.6 s only its last .3 s is looked at, so a right move is not left without its beep */
      if (mv < bar) { if (mv > bar * .45) tSmall += dt; if (tSmall > 4 && D.ease > .7) { D.ease = Math.max(.7, D.ease - .15); tSmall = 0; } if (rest > .45) { tWrong += dt; if (X.clock - litAt > 1.3) wrongAll += dt; /* the arm of the part before may still be on its way down */ } mv = 0; } else { mv = 1; if (rest >= .3) tWrong += dt; if (rest > .6 && X.clock - litAt > 1.3) wrongAll += dt; }
      if (tWrong > 1.1) { tWrong = 0; CS.near = NS.near = { t: X.clock, part: LIT[p] }; X.fire('near', { part: LIT[p] }); } if (wrongAll > 3.5 && !X.talking && X.clock - rescAt > 8) { rescAt = X.clock; wrongAll = 0; if (!coached) { coached = true; kit.remark('r_only'); } else kit.freezeCall(() => { kit.word('ROBOT STOP!', 1); kit.snd('beep', .8); X.gold = .6; if (resc++ < 2) { D.got++; kit.counted('robot', 'good'); } }); } }   /* the way in for a child who moves everything: first the rule in one line, then FREEZE; his stop is a robot stop (two count at most) */
    if (speed > Math.max(1, S.noise * 3) && X.clock - servoAt > .13) { servoAt = X.clock; kit.snd('servo', .45, .8 + Math.min(1, speed / 6) * .7); }
    if (mv && now) { tMove += dt; D.moved += dt; tStill = 0; if (rest < .3) { tClean += dt; D.clean += dt; }  }
    else if (tClean >= .4) { tStill += dt; if (tStill >= .3) { const g = tClean / tMove > .85 ? 'perfect' : 'good'; D.log.push([+X.clock.toFixed(1), p, +(tClean / tMove).toFixed(2)]); count(p, g); lit(''); } }   /* it counts at the stop */
  }
  kit.onHit(e => { if (D.phase !== 'dance') return; if (!e.ok) { CS.near = { t: X.clock, part: e.hand ? 'handB' : 'handA' }; if (++nearN % 3 === 0) kit.BAR.hit = Math.max(kit.BAR.min, kit.BAR.hit * .85); return; } const o = kit.finger() ? 0 : kit.trav.hand(1 - e.hand, .6) || 0; if (o > .35) { CS.near = { t: X.clock, part: e.hand ? 'handB' : 'handA' }; return; } D.n3++; count(e.hand ? 'B' : 'A', 'perfect'); kit.word('STOP!', .6); if (D.n3 === 3 && !X.talking) kit.remark('r_stop'); if (D.n3 === 4) kit.star(2); });
  function* window_(p, sec, sayLine) {
    const n0 = D.got; herShow(p); lit(p); if (sayLine) yield* kit.line(sayLine, { pad: 0 }); const t0 = X.clock; let at = X.clock;
    while (X.clock - t0 < sec && D.got === n0 && !K.S.skip && !kit.absent()) { yield .04; if (S.idle > 4.5 && X.clock - at > 6 && !X.talking) { at = X.clock; kit.invite(); } }
    const ok = D.got > n0; if (!ok) row = 0; lit(''); K.S.skip = false; return ok;
  }
  const TAG = { A: 'THIS ARM \u2192', B: '\u2190 THIS ARM', H: 'ONLY YOUR HEAD' };   /* the arrow points to the side of the screen where his arm and hers are */
  function* step() {
    Object.assign(D, { part: '', phase: '', got: 0, n1: 0, n2: 0, n3: 0, clean: 0, moved: 0, ease: 1 }); D.log.length = 0; wrongAll = 0; coached = false; bow = 0; nearN = 0; row = 0; rescAt = -9; resc = 0; kit.BAR.hit = 2.2;
    X.coolQuiet = true;   /* this game makes its own sounds for his moves: the power sound of the touches stays out */
    D.phase = 'warm'; yield* kit.hello({ first: () => herShow('AB'), after: () => { if (her !== 'AB') herShow('AB'); } }); kit.music(true, .45); yield* kit.line('r_today', { pad: 0 }); D.phase = '';
    /* 1 each part once: move it, and stop. As long as he needs (9 s at most, 6 s after a part that did not work) */
    X.P('copy'); X.shot = 'cool'; D.phase = 'parts'; X.fire('step', { id: 'robot parts', i: 0, of: 3 }); const P1 = ['A', 'B']; let first = true, failed = 0;   /* arms only: a head move is small for the camera and a fast head is no good for a child's neck (round 3 judge) */
    for (const p of P1) { if (kit.absent()) break; kit.turn('you', TAG[p]); const ok = yield* window_(p, failed ? 6 : C.win, { A: 'r_arm', B: 'r_other' }[p]); if (ok) { D.n1++; kit.word('ROBOT!'); if (first) { first = false; yield .3; yield* kit.line('r_got', { pad: 0 }); } else yield .6; } else { failed++; yield .3; } }
    if (D.n1 >= 2) { kit.star(0); yield .5; }
    if (!kit.absent() && (D.n1 < 2 || !kit.rec.n)) { X.P('watch'); kit.turn('me', 'ONE PART. STOP.'); D.phase = 'show'; herShow('A'); yield* kit.line('r_show'); yield .3; D.phase = ''; }
    /* 2 she switches fast: follow the light, as many as he can in 18 s (9 s when nothing counts) */
    if (!kit.absent()) { X.P('game'); X.shot = 'cool'; D.phase = 'fast'; X.fire('step', { id: 'robot fast', i: 1, of: 3 }); kit.turn('me', 'WATCH THE LIGHT'); yield* kit.line('r_fast', { pad: 0 }); let prev = '', said = 0; const t0 = X.clock; row = 0;
      while (X.clock - t0 < C.fastSec && !K.S.skip && !kit.absent() && !(D.n2 === 0 && X.clock - t0 > 9)) { const p = prev === 'A' ? 'B' : prev === 'B' ? (Math.random() < .35 ? 'B' : 'A') : 'A'; prev = p; kit.turn('you', TAG[p]); kit.big(p === 'A' ? '\u2192' : '\u2190', .45); kit.snd('tick', .9, 1.2); const ok = yield* window_(p, C.fast, '');
        if (ok) { D.n2++; if (D.n2 === 3) kit.star(1); if (row === 3 && said < 1) { said = 1; kit.remark('b_row'); } else if (D.n2 === 6 && said < 2 && !kit.finger() && D.moved > 1 && D.clean / D.moved > .8) { said = 2; kit.remark('r_clean'); } yield .3; } }
      K.S.skip = false; D.phase = ''; lit(''); }
    /* 3 the robot dance: move one arm and STOP dead. Every clean stop counts */
    if (!kit.absent() && D.got) { X.P('dance'); X.shot = 'cool'; X.fire('step', { id: 'robot dance', i: 2, of: 3 }); kit.turn('me', 'ROBOT DANCE'); herShow('D'); yield* kit.line('r_dance', { pad: 0 }); kit.turn('you', 'MOVE AND STOP'); D.phase = 'dance'; X.songGain(.75, .3); const t0 = X.clock; let at = X.clock;
      while (X.clock - t0 < C.dance && !K.S.skip && !kit.absent() && !(D.n3 === 0 && D.got === 0 && X.clock - t0 > 8)) { yield .05; if (S.idle > 4.5 && X.clock - at > 6 && !X.talking) { at = X.clock; kit.invite(); } } D.phase = ''; K.S.skip = false; X.songGain(.45, .3); }
    /* power down: she hangs forward, he may too (not judged, just fun) */
    X.P('end'); X.shot = 'alive'; kit.turn('', ''); kit.music(false); kit.snd('down', .9); bow = 1; X.go(() => { const q = X.MV.idle(0); X.arm(q, true, ...PLACES.down); X.arm(q, false, ...PLACES.down); X.body(q, 0, .55, 0); return q; }, .7); yield* kit.line('r_off'); yield .7; bow = 0; herRest(); yield .4;
    D.phase = ''; if (S.stars >= 3) X.fire('win', {});
    yield* kit.ending({ unit: 'ROBOT MOVES', line: 'r_end', icon: '\u2699' });
  }
  /* the head tilt of her demo and the power-down bow are put on the finished pose (the engine turns her head to the player after the game's pose) */
  let hooked = false; const hook = () => { if (hooked || !X.CFG.move) return; hooked = true; const h0 = X.poseHook; hq = new T.Quaternion(); const ax = new T.Vector3(0, 0, 1), ax2 = new T.Vector3(1, 0, 0), q = new T.Quaternion(); let cur = 0, bw = 0;
    X.poseHook = (p, dt) => { if (h0) h0(p, dt); cur += (headA - cur) * Math.min(1, dt * 18); bw += (bow - bw) * Math.min(1, dt * 3); if (bw > .01) { X.getq(p, 5, hq); hq.multiply(q.setFromAxisAngle(ax2, .7 * bw)); X.putq(p, 5, hq); } if (Math.abs(cur) < .004) return; X.getq(p, 5, hq); hq.multiply(q.setFromAxisAngle(ax, cur)); X.putq(p, 5, hq); }; };
  return { name: 'coolrobot', step,
    before(dt) { hook(); kit.tick(); judge(dt); },
    after() { if (nk) { NS.t = X.clock; nk.update(NS); } } };
}
