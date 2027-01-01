/* ENERGY: a small real game on the live engine (27 Dec 2026, games lane). Page json: "mods": [..., "energy"], "energy": {...}, and one show step {"mod": "energy"}.
   The player's movement fills a meter. It is LOOSE on purpose (the owner: "a loose energy meter, body movement, not precise move scoring").
   Three levels, a cheer at each, an ending that tells the truth about how much the player moved. Nobody is stuck; a player who does not move never gets the win.
   Seeing: only body points that are surely inside the picture count (head, shoulders, elbows, wrists), so the top half alone works (sitting close at a laptop).
   The number: how far the two busiest points are from their own slow average, in shoulder widths (shake of the tracker and slow swaying mostly cancel).
   Measured on real tracked films (tools/n3d/games/ENERGY.md): real dancing .30 to .59, standing / shifting weight / a soft bounce .11 to .25.
   Voice: only her recorded lines that are true when said. What has no recorded line is a TEXT note with a pencil mark (never a made-up voice).
   [n23, 30 Dec 2026] "energy": {"script": {...}} (on in t-energy) = the game as a conversation, line by line in tools/n3d/SCRIPT-freeze-energy.md: name -> her own light goes from small to full -> "Small move, small light. Big move, big light!" -> can she see him ->
   one try together -> arms, bounce, everything: she shows, he fills, one star each -> a dance together -> one true thing -> "Again, or a new game?". Kit: live/talkkit.js. Without the key the older round below plays (energy-x).
   Events fired: step, stepdone, lift, streak, miss, win (the standard ones) and level {n}, help {}, moveon {}. Debug: window.ENERGY. */
import { makeTalk, curve } from '../talkkit.js';
export async function make(API) {
  const { CFG, pl, sm, part, $, clamp, mix, ss } = API, Q = API.Q;
  const C = Object.assign({ e0: .22, e1: .45, fill: 6.5, drain: 14, levels: 3, remind: 7, help: 20, moveon: 34, idle: 7, max: 75, lap: 6, deskGain: 1.5, lines: {} }, CFG.energy);
  const LN = Object.assign({ remind: 'a_you', gone: 'r_none', help: 'a_watch', l2: 'r_fast', win: 'c_wow', end: 'end', end0: 'u_end0' }, C.lines);
  const ez = (a, b, k, d) => a + (b - a) * (1 - Math.exp(-k * d)), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, STILL = API.BOT && Q.get('wb') === 'still';
  const S = { on: false, e: 0, rate: 0, level: 0, charge: 0, moved: 0, t: 0, idle: 0, desk: false, pts: 0, result: null, shown: 0, arms: 0, body: 0, lv: 2, by: { arms: 0, body: 0 }, got: 0, her: 0, herT: 0 }; window.ENERGY = S; const O = C.script ? Object.assign({ idle: 6, tog: 9, soft: 2, moveon: 24, max: 40, show: 4 }, C.script) : null, K = O ? makeTalk(API) : null, KS = K && K.S;   /* s: nothing yet = the friends wave / she moves with him / at most so many times "Bigger!" / nothing at all = the next part / a part at most; beats she shows it first */
  /* [cues-2 lane, 27 Dec late] with the cue add-on on the page ("cues" in the page json; "energy": {"beat": false} turns it off): a full level waits for the next beat of the
     music, so the level-up lands ON the beat with the closing ring of the cue kit (at most 1.2 s); a player who moves softly (seen moving, but under the bar that fills)
     gets the event near {part: 'energy'} = "you're moving, more!" (never a verdict). API.energy = this state (live = the movement now, 0..1 of full speed; due; of). */
  const PX = !!(CFG.pf && CFG.pf.energy); let carry = 0, trS = 0; /* [n67 playfix] only on pages with "pf": {"energy": 1} (o-energy): light he has earned is never taken away, the lesson begins with its words, a small true move fills faster */ const CUE = !!CFG.cues && C.beat !== false, SOFT0 = C.soft ?? .17, SOFTSEC = C.softSec ?? 2.5, SOFTGAP = C.softGap ?? 7; let lastB = 0, softAt = -99; API.energy = S; S.of = C.levels; S.due = 0; S.live = 0; S.soft = 0;

  /* ---------- seeing ---------- */
  const JP = [0, 11, 12, 13, 14, 15, 16], F = {}, SL = {}; let lastK = null, lastT = 0, hipT = 0, prevSm = null, seenUp = 0, seenDuck = 0, lean0 = 0, lean1 = 0;
  const inPic = p => p.x > .02 && p.x < .98 && p.y > .02 && p.y < .98;
  function seeCam() {
    const k = pl.pts; if (k === lastK) return; const dt = clamp(API.clock - lastT, .02, .3); lastK = k; lastT = API.clock;
    if (!k || !pl.seen) { for (const j of JP) { delete F[j]; delete SL[j]; } S.raw = 0; S.pts = 0; return; }
    const A = API.vid && API.vid.videoHeight ? API.vid.videoWidth / API.vid.videoHeight : 4 / 3, sw = Math.max(.02, Math.hypot((k[11].x - k[12].x) * A, k[11].y - k[12].y)), kf = 1 - Math.exp(-dt / .12), ks = 1 - Math.exp(-dt / .5), d = [];
    for (const j of JP) { const p = k[j]; if (!(p.visibility > (j > 14 ? .6 : .5) && inPic(p))) { delete F[j]; delete SL[j]; continue; } const x = p.x * A / sw, y = p.y / sw; if (!F[j]) { F[j] = [x, y]; SL[j] = [x, y]; continue; }
      F[j][0] += (x - F[j][0]) * kf; F[j][1] += (y - F[j][1]) * kf; SL[j][0] += (x - SL[j][0]) * ks; SL[j][1] += (y - SL[j][1]) * ks; d.push(Math.hypot(F[j][0] - SL[j][0], F[j][1] - SL[j][1])); }
    d.sort((a, b) => b - a); S.pts = d.length; S.raw = d.length >= 2 ? Math.min(1.5, (d[0] + d[1]) / 2) : 0;
    /* [n23] which part of him makes the light: the arms against his own shoulders, and the shoulders going up and down (a bounce) */
    if (F[11] && F[12] && SL[11] && SL[12]) { const mx = (F[11][0] + F[12][0] - SL[11][0] - SL[12][0]) / 2, my = (F[11][1] + F[12][1] - SL[11][1] - SL[12][1]) / 2, q = [13, 14, 15, 16].filter(j => F[j] && SL[j]).map(j => Math.hypot(F[j][0] - SL[j][0] - mx, F[j][1] - SL[j][1] - my)).sort((a, b) => b - a); S.rArm = q.length >= 2 ? Math.min(1.5, (q[0] + q[1]) / 2) : 0; S.rBody = Math.min(1, Math.abs(my)); } else S.rArm = S.rBody = 0;
    /* sitting close (hips not surely in the picture for 2 s): fewer points are seen, so the same dancing gives a smaller number */
    const hips = k[23].visibility > .5 && k[24].visibility > .5 && inPic(k[23]) && inPic(k[24]); if (hips) hipT = API.clock; S.desk = API.clock - hipT > 2; S.far = clamp((.12 - sw / A) / .05);
  }
  function seeSimple(dt) {                      // finger or robot: the same simple numbers her body follows (as the friends add-on measures them)
    const a = sm.arms, v = [a[0][0][0], a[0][0][1], a[0][1][0], a[0][1][1], a[1][0][0], a[1][0][1], a[1][1][0], a[1][1][1], sm.duck * 2, sm.lean * 2, sm.x];
    if (prevSm && dt > 0) { let d = 0; for (let i = 0; i < v.length; i++) d += Math.abs(v[i] - prevSm[i]); S.raw = STILL ? 0 : clamp(d / dt / 20, 0, 1.5); } prevSm = v; S.rArm = S.raw; S.rBody = S.raw / (PX ? 1.5 : 2.6); S.desk = false; S.far = 0; S.pts = 7;
  }

  /* ---------- screen: the meter, the note, the result ---------- */
  const css = document.createElement('style'); css.textContent = `
#en{position:fixed;left:12px;top:27%;height:34vh;width:30px;z-index:2;opacity:0;pointer-events:none;transition:opacity .3s}
#en .bar{position:absolute;inset:0;border-radius:16px;background:#34205fa8;border:3px solid #fff;overflow:hidden;box-sizing:border-box}
#en .bar i{position:absolute;left:0;right:0;bottom:0;height:0;background:linear-gradient(#fff6cf,#ffd23f 35%,#ff9d42);border-radius:0 0 12px 12px}
#en .mk{position:absolute;left:-4px;right:-4px;height:3px;background:#fff;border-radius:2px}
#en .st{position:absolute;left:36px;font:800 22px/1 system-ui,sans-serif;color:#ffffff70;transform:translateY(-50%);text-shadow:0 2px 0 #34205f}
#en .st.on{color:#ffd23f}#en .st.pop{animation:enpop .7s cubic-bezier(.2,1.6,.4,1)}@keyframes enpop{0%{transform:translateY(-50%) scale(.3)}55%{transform:translateY(-50%) scale(1.9)}100%{transform:translateY(-50%) scale(1)}}
#en b{position:absolute;left:50%;top:calc(100% + 8px);transform:translateX(-50%);font:800 11px/1 system-ui,sans-serif;letter-spacing:.05em;color:#fff;text-shadow:0 1px 0 #34205f;white-space:nowrap}
#ent{position:fixed;left:50%;transform:translateX(-50%);top:max(74px,calc(env(safe-area-inset-top) + 66px));max-width:88vw;width:max-content;z-index:2;font:700 clamp(14px,4vw,18px)/1.25 system-ui,sans-serif;color:#34205f;background:#fffbe8;border:2px dashed #34205f;border-radius:12px;padding:7px 12px;text-align:center;opacity:0;pointer-events:none;transition:opacity .3s}
#enr{position:fixed;left:50%;top:15%;transform:translateX(-50%);z-index:3;text-align:center;background:#fff;color:#34205f;border-radius:22px;padding:14px 22px 12px;box-shadow:0 5px 0 #34205f55;opacity:0;pointer-events:none;transition:opacity .3s;width:max-content;max-width:90vw;font-family:inherit}
#enr .s{font:800 clamp(38px,11vw,56px)/1 system-ui,sans-serif;letter-spacing:.06em;color:#d9d3ea}#enr .s u{text-decoration:none;color:#ffb300}
#enr .h{font-weight:800;font-size:clamp(20px,5.6vw,28px);line-height:1.1;margin-top:6px}#enr .p{font-weight:700;font-size:clamp(14px,3.9vw,18px);line-height:1.25;margin-top:4px;color:#5b4a8a}
@media (min-aspect-ratio:1/1){#en{left:max(4vw,36px);top:22%;height:50vh;width:38px}#en .st{left:46px;font-size:30px}#en b{font-size:14px}
 #you.ebig{right:max(4vw,52px);width:min(22vw,calc(44vh*.75));bottom:auto;top:max(8vh,44px)}#ent{top:max(64px,9vh);font-size:18px}#enr{left:27%;top:30%}#big.ewide{top:5%;font-size:clamp(40px,9vh,84px)!important}}
@media (max-aspect-ratio:1/1){body.chat #ent{top:calc(max(8px,env(safe-area-inset-top)) + 190px)}}   /* QA 27 Dec: on a phone with the chat row the note was written across the badges and the big word; now under both */
/* [fix lane] the result card was written across her face: on a phone it sits low (over her legs, above the You box), on a wide screen in the free column left of her */
@media (max-aspect-ratio:1/1){#enr{top:auto;bottom:calc(var(--yb,0px) + var(--yw,25vh)*1.3333 + 12px)}}@media (min-aspect-ratio:1/1){#enr{left:22%;top:58%}}
@media (prefers-reduced-motion: reduce){#en .st.pop{animation:none}}`; document.head.append(css);
  const el = (id, html = '') => { const e = document.createElement('div'); e.id = id; e.innerHTML = html; document.body.append(e); return e; };
  const O_A = [.11, .24], O_B = [.13, .24];   /* [CLI-FILL] where a part of him starts to make light and where it is full, shoulder widths off its own slow place. Measured on the tracked films, middle / 90 %: arms standing .06 / .10, one arm .14 / .20, big dance .21 / .27; up and down standing .07 / .16, big dance .21 / .33 (tools/n3d/fe/README.md) */
  const N = C.levels, en = el('en', '<div class="bar"><i></i></div>' + Array.from({ length: N }, (_, i) => `${i < N - 1 ? `<div class="mk" style="bottom:${(100 * (i + 1) / N).toFixed(1)}%"></div>` : ''}<span class="st" style="bottom:calc(${(100 * (i + 1) / N).toFixed(1)}% - 14px)">★</span>`).join('') + '<b>ENERGY</b>');
  en.setAttribute('role', 'img'); const fillEl = en.querySelector('i'), stars = [...en.querySelectorAll('.st')], note = el('ent'), res = el('enr'); note.setAttribute('aria-live', 'polite'); let noteT = 0;
  /* a text note: words she has no recorded line for. The pencil and the dashed edge mark it as text, not her voice. */
  const text = (t, sec = 4) => { note.textContent = '✎ ' + t; noteT = API.clock + sec; };
  const paint = () => { fillEl.style.height = (100 * Math.min(N, S.level + S.charge) / N).toFixed(1) + '%'; stars.forEach((s, i) => s.classList.toggle('on', i < S.level)); en.setAttribute('aria-label', `Energy: level ${S.level} of ${N}`); };
  const line = n => { if (!n) return 0; if (!API.LINES[n]) { banner('Energy: recorded line missing: ' + n); return 0; } return API.say(n); };

  /* ---------- the round ---------- */
  function levelUp() {
    S.level++; S.charge = 0; const n = S.level, top = n >= N; stars[n - 1].classList.add('pop'); paint();
    API.fire('stepdone', { id: 'level ' + n }); API.fire('level', { n, of: N, t: +S.t.toFixed(1) }); API.fire('lift', { part: 'energy', grade: top ? 'perfect' : 'good', n }); API.fire('streak', { n });
    API.gold = top ? 1 : .7; API.burst(top ? 70 : 30 + 10 * n, 0, 1.0, .35, top ? 1.6 : 1.2); API.snd('win', top ? .9 : .6); API.smile = 1;
    if (O) { API.big(top ? 'FULL POWER!' : 'YOUR STAR!', '#ffd23f', top ? 1.8 : 1.3); return; }
    if (top) { API.big('FULL POWER!', '#ffd23f', 1.8); return; }
    API.big('LEVEL ' + n + '!', '#ffd23f', 1.3); API.fire('step', { id: 'level ' + (n + 1), i: n, of: N }); API.go(API.mover(n === 1 ? 'jam' : 'big'), .4);
    /* her words name what the camera really saw (truth gate); level 2 = "BOOM! So much energy!", measured */
    if (!API.talking) { if (n === 1) { const k = fing() ? '' /* [fix lane] by finger she sees no arms: no word about them */ : seenUp > .55 ? 'r_high' : seenDuck > .6 ? 'r_low' : lean1 - lean0 > .4 ? 'r_lean' : ''; if (k && API.LINES[k]) API.say(k, 0); } else line(LN.l2); }
  }
  /* [fix lane] truth: "Come closer! I want to see you" is only said when the camera is on and nobody is seen. Without a camera she never asks to come closer. */
  const gone = () => pl.src === 'cam' && !pl.seen, fing = () => pl.src === 'finger';
  function* step() {
    Object.assign(S, { on: true, level: 0, charge: 0, moved: 0, t: 0, idle: 0, result: null, e: 0, helped: 0, reminded: 0, due: 0, soft: 0 }); seenUp = seenDuck = 0; lean0 = lean1 = 0; stars.forEach(s => s.classList.remove('pop')); res.style.opacity = 0; paint();
    API.P('dance', 1); API.shot = 'dance'; API.play(); API.go(API.mover('groove'), .4); API.smile = .8; yield .8; /* [fix lane] the camera moves to the dance framing first: the big word no longer pops up across her face */ API.big('MOVE!', '#ffd23f', 1.4); text('Move your body. Fill the light, 3 stars!', 6); API.fire('step', { id: 'level 1', i: 0, of: N });
    let said = 0, lastWord = 0, lastLevel = 0, nudges = 0, news = API.clock, inv = 0;
    /* [n14 moves, 29 Dec 2026] a player who stands still got 12 to 14 s with nothing new. Now something comes after `idle` seconds: the friends wave and bounce, two words, a new small move of hers to copy. An invitation, never a praise. */
    const INV = [['JOIN IN!', 'wave', 'The friends are bouncing. Bounce with them!', 'jam'], ['WIGGLE!', 'small', 'Just your shoulders. Or just one hand!', 'big'], ['WITH ME!', 'wave', 'Copy Nova: a small bounce is enough!', 'groove']];
    let best = 0; const invite = () => { const [w, k, t, m] = gone() ? ['STEP IN!', 'wave', 'Come into the picture', 'groove'] : INV[inv++ % INV.length]; news = API.clock; if (API.cheer) API.cheer(k); API.big(w, '#ffd23f', 1.5); if (!fing()) text(t, 5); if (!S.helped || !said) API.go(API.mover(m), .4); };
    while (S.level < N && S.t < C.max && S.idle < C.moveon) {
      yield .05;
      if (S.idle > C.remind && !S.reminded && !API.talking) { S.reminded = 1; API.fire('miss', { part: 'energy', why: gone() ? 'gone' : 'still' }); line(gone() ? LN.gone : LN.remind); text(gone() ? 'Come into the picture' : fing() ? 'Slide your finger on the screen: she dances with you!' : 'Wiggle, wave, bounce: anything counts!', 5); }
      if (S.idle > C.help && !S.helped && !API.talking) { S.helped = 1; API.fire('help', {}); line(LN.help); API.go(API.mover('sky'), .4); text('Copy Nova: hands up, side to side!', 6); said = API.clock; }
      if (S.helped && said && API.clock - said > 7) { said = 0; API.go(API.mover(S.level > 1 ? 'big' : S.level ? 'jam' : 'groove'), .5); }
      if (API.talking || S.level !== lastLevel) { news = API.clock; best = 0; } else if (S.charge > best + .2) { best = S.charge; news = API.clock; } else if (S.charge < best) best = S.charge;   /* the light climbs by a good piece = he sees something new; a little wobble is not */
      if (C.idle && S.level < N && API.clock - news > C.idle && S.idle < C.moveon - 2 && S.t < C.max - 3) invite();
      if (S.idle < 1) S.reminded = 0;                                  // moved again: the next quiet spell gets its own invitation
      /* QA 27 Dec: a player who moves a little (sitting at a laptop) kept the quiet clock near zero, so she said nothing for up to 75 s. No star and no word from her for C.quiet seconds = she invites again (same true lines, no praise). */
      if (S.t - lastWord > (C.quiet || 14) && !API.talking && S.idle < C.remind) {   /* a fully still player already gets the remind / help / move-on lines above */ lastWord = S.t; nudges++; if (nudges % 2) { line(gone() ? LN.gone : LN.remind); text(gone() ? 'Come into the picture' : fing() ? 'Slide your finger, big and fast!' : 'Bigger! Wiggle, wave, bounce: anything counts!', 5); } else { line(LN.help); API.go(API.mover('sky'), .4); text('Copy Nova: hands up, side to side!', 6); said = API.clock; S.helped = 1; } }
      if (API.talking || S.level !== lastLevel) { lastWord = S.t; lastLevel = S.level; }
    }
    const win = S.level >= N; S.on = false;
    if (win) {                                   // the win: only a full meter
      API.fire('win', {}); API.go(API.mover('cheer'), .25); yield 1.9; line(LN.win); API.P('dance', 2); API.go(API.mover('big'), .4); text('Full power! Dance it out!', C.lap); yield C.lap; }
    else if (S.idle >= C.moveon) API.fire('moveon', {});
    /* the ending tells the truth: the stars that were really filled, and the seconds the camera really saw movement */
    API.halt(); API.P('end'); API.shot = 'game'; const L = S.level, sec = Math.round(S.moved); S.result = { level: L, of: N, moved: sec, win, seconds: +S.t.toFixed(1) };
    res.innerHTML = `<div class="s">${Array.from({ length: N }, (_, i) => i < L ? '<u>★</u>' : '★').join('')}</div><div class="h">${win ? 'FULL POWER!' : L ? `ENERGY LEVEL ${L} of ${N}` : 'The light is waiting'}</div><div class="p">${L || sec >= 3 ? `You moved for ${sec} seconds.` : 'Next time: move, and it fills up!'}</div>`;
    res.style.opacity = 1; S.shown = API.clock; note.style.opacity = 0; noteT = 0;
    if (L) { API.gold = win ? 1 : .5; API.go(API.mover(win ? 'cheer' : 'talk'), .3); API.smile = 1; if (win) { API.burst(60, 0, 1.03, .38, 1.3); yield 1.9; API.go(API.mover('talk'), .3); } API.snd('fin', .9); yield .3; yield line(LN.end) + .4; }
    else { API.go(API.mover('talk'), .4); API.smile = .7; API.snd('fin', .6); yield .4; yield line(LN.end0) + .6; }   // no win, no gold: a kind goodbye
    yield 1.2; res.style.opacity = 0;
  }

  /* ================= [n23] ENERGY AS A CONVERSATION ================= */
  let herE = null, herF = null, herS = null; if (O) { const h = document.createElement('style'); h.textContent = `
#enh{position:fixed;left:10px;top:calc(var(--nh,50vh)*.25);height:calc(var(--nh,50vh)*.5);width:24px;z-index:3;opacity:0;pointer-events:none;transition:opacity .3s}
#enh .bar{position:absolute;inset:0;border-radius:16px;background:#34205fa8;border:3px solid #fff;overflow:hidden;box-sizing:border-box}#enh i{position:absolute;left:0;right:0;bottom:0;height:0;background:linear-gradient(#fff6cf,#ffd23f 35%,#ff9d42);border-radius:0 0 12px 12px}
#enh span{position:absolute;left:28px;top:-8px;font:800 28px/1 system-ui,sans-serif;color:#ffffff70;text-shadow:0 2px 0 #34205f}#enh span.on{color:#ffd23f}body.split #en#en .st{font-size:28px}
@media (min-aspect-ratio:1/1){#enh{width:34px;left:22px}#enh span{left:42px;font-size:28px}body.split #en#en{width:34px;left:calc(var(--hx) + 22px)}body.split #en#en .st{left:42px;font-size:28px}}`; document.head.append(h);
    herE = el('enh', '<div class="bar"><i></i></div><span>★</span>'); herE.setAttribute('aria-hidden', 'true'); herF = herE.querySelector('i'); herS = herE.querySelector('span'); }
  const MV = API.MV, armsUp = b => MV.sky(b, 1), small = b => MV.groove(b), bounceMv = b => { const p = MV.groove(0), d = (1 - Math.cos(b * Math.PI * 2)) / 2; API.hip(p, 0, -.13 * d, -.03 * d); API.body(p, 0, .12 * d, 0, .2); return p; };
  /* arms from hanging (0) to high (1): the move of "Arms up, and down!" follows the words */
  const reach = k => { const p = MV.idle(API.clock), u = [.55 + .1 * k, -1 + 1.95 * k, .16], f = [.22 + .1 * k, -1 + 2 * k, .20]; API.arm(p, 1, u, f, -.2 * k); API.arm(p, 0, u, f, -.2 * k); API.hip(p, 0, -.02 * (1 - k) + .012 * k); API.body(p, 0, .05 - .08 * k, 0, .1); return p; };
  const beatMv = f => { const b0 = Math.ceil(API.beat()); return () => f(API.beat() - b0); }, big3 = i => API.mover(CFG.motions ? ['hype', 'hypeM'][i % 2] : 'big');
  const seeNow = () => { if (pl.src === 'bot') return 'ok'; if (pl.src !== 'cam') return 'along'; if (!pl.seen || !pl.pts) { S.upT = 0; return API.dark && API.dark() ? 'dark' : 'nobody'; } const t = API.clock, k = pl.pts, sure = j => k[j].visibility > .5 && inPic(k[j]); if (!(sure(11) && sure(12))) return 'close'; if (!S.upT) S.upT = t; if (sure(23) && sure(24) && (sure(25) || sure(26))) { S.legT = t; } if (t - (S.legT || -9) < .6) return 'ok'; if (KS.stay) return 'desk'; return innerWidth > innerHeight && t - S.upT > 1.2 ? 'desk' : 'close'; };
  const beats = function* (n, f) { const b0 = API.beat(); while (API.beat() - b0 < n && !K.stop()) { if (f) f(API.beat() - b0); yield .02; } };
  const LEVELS = [{ id: 'arms', line: 'e_arms', mv: () => beatMv(armsUp), your: 's_you', sign: 'YOUR TURN: ARMS', praise: 'e_armsP', parts: ['hands'] }, { id: 'bounce', line: 'e_bounce', mv: () => beatMv(bounceMv), your: 's_you2', sign: 'YOUR TURN: BOUNCE', praise: 'e_bounceP', parts: ['hips', 'shoulders'] }, { id: 'everything', line: 'e_all', mv: () => big3(0), your: 's_you3', sign: 'YOUR TURN: EVERYTHING', praise: '', parts: ['shoulders', 'hands'] }];
  if (PX) { S.ring = ['hips']; LEVELS[1].parts = ['hips']; LEVELS[2].parts = ['hips', 'hands']; }   /* [n67] the light stands on the part that must move, never beside a face */
  /* his turn: the light fills with his own movement. Gives star | next | again | moved | gone */
  function* fillUp(i, L, slow) {   // slow = nothing came in the part before: she joins in sooner and goes on sooner
    let tog = false, half = false, inv = API.clock, best = 0, how = ''; const T = API.clock; S.lv = i; S.got = 0; S.charge = PX ? carry : 0; carry = 0; S.idle = 0; S.due = 0; S.on = true; S.parts = L.parts; API.P('dance', i + 1); API.shot = 'dance'; const n0 = S.level; let soft = -9;
    while (!how) { yield .04; if (S.level > n0) { how = 'star'; break; } if (KS.skip) { how = 'next'; break; } if (KS.again) { how = 'again'; break; } const t = API.clock - T;
      if (pl.src === 'cam' && !pl.seen) { S.goneT = S.goneT || API.clock; if (API.clock - S.goneT > 2.2) { S.on = false; API.halt(); API.go(API.mover('idle'), .4); const w = yield* K.place(() => { const v = seeNow(); return v === 'close' && !S.whole ? 'ok' : v; }, true); S.goneT = 0; if (w === 'along' && !pl.seen) { how = 'gone'; break; } KS.skip = false; API.play(); API.go(tog ? L.mv() : API.mover('watch'), .4); S.on = true; S.idle = 0; inv = API.clock; } continue; } S.goneT = 0;
      if (!half && S.charge > .52) { half = true; API.fire('start.seen', {}); if (i !== 1 && API.clock - T > 1.5) K.say('e_half', 0); }   /* true: the light is half full */
      if (S.charge > best + .12) { best = S.charge; inv = API.clock; }
      if (!tog && (S.idle > (slow ? 4 : O.tog) || t > 15 && S.charge < .5)) { tog = true; K.turn('both'); API.go(L.mv(), .4); K.say('s_tog', 0); inv = API.clock; continue; }
      if (API.clock - inv > O.idle) { inv = API.clock; if (S.rate > .02 || S.e > SOFT0) { if (API.clock - (S.moreT || -99) > 12 && (S.nMore = (S.nMore || 0) + 1) <= O.soft && (S.moreT = API.clock)) K.say('e_more', 0); else K.join(); } else K.join(); }
      if (S.idle > (slow ? 13 : O.moveon) || t > (slow ? 24 : O.max)) how = 'moved'; }
    S.on = false; S.parts = null; if (how !== 'star') { carry = PX ? Math.min(.9, S.charge) : 0; S.charge = carry; } paint(); return how; }
  function* begin_() {
    const back = K.known('nova.energy.seen'), brief = () => !!(window.LIVE && window.LIVE.brief); S.her = S.herT = 0;
    yield* K.begin({ today: () => { API.shot = 'game'; API.go(API.mover('idle'), .5); } }); S.herOn = true; K.turn('me'); API.P('show'); API.shot = 'dance'; const words = PX && !back && !brief(); /* [n67] the next two sentences show the very same two moves: the silent show before them is for somebody who knows the game */ if (!words) { API.play(); K.music(.9, .1); } API.go(beatMv(small), .4); let swap = false; yield* beats(words ? 0 : 10, b => { S.herT = b < 4 ? .22 : clamp(.22 + .78 * (b - 4) / 4.6); if (b > 3.6 && !swap) { swap = true; API.go(big3(0), .5); } });
    if (S.herT > .9) { API.gold = 1; API.burst(50, 0, 1.0, .35, 1.4); API.snd('win', .5); API.smile = 1; } yield words ? .1 : .5; API.halt(); KS.skip = KS.again = false; K.ui.hidden = false; S.herT = 0; API.go(API.mover('idle'), .4); yield words ? .05 : .5;
    if (!back && !brief()) for (; ;) {
      yield* K.line('e_small', { pad: .1, hold: 2.1, move: () => { API.go(beatMv(b => API.blend(API.pose(), MV.idle(API.clock), MV.groove(b), .55)), .3); }, marks: [['light', () => { S.herT = .2; API.snd('win', .1); }]] }); if (!K.stop()) yield* K.line('e_big', { pad: .1, hold: 2.6, move: () => { API.go(beatMv(armsUp), .22); }, marks: [['light', () => { S.herT = 1; API.gold = .9; API.burst(34, 0, 1.0, .35, 1.2); API.snd('win', .4); }]] });
      if (KS.again) { KS.again = false; S.herT = 0; continue; } break; }
    KS.skip = KS.again = false; S.herT = 0; API.go(API.mover('idle'), .4); K.turn(''); API.shot = 'game'; const w = yield* K.place(seeNow); KS.skip = false; KS.desk = w === 'desk'; S.whole = w === 'ok'; if (w === 'along' && pl.src === 'cam' && !pl.seen) return 'gone'; if (pl.src === 'finger') yield* K.line('u_sFingerE');
    /* one together: her arms go up on "up" and down on "down", then the music carries both of them */
    for (; ;) { KS.again = false; S.herOn = false; S.mine = true; S.level = 0; S.charge = 0; paint(); K.turn('both', 'ARMS UP... AND DOWN'); API.P('show'); let f = () => 0, t0 = 0; yield* K.line('e_try', { pad: .05, move: (k, d, t) => { t0 = t; const u = k.up ?? 1.2, n = k.down ?? 1.9; f = curve([[0, 0], [u - .32, 0], [u + .06, 1], [n - .1, 1], [n + .3, 0]]); API.go(() => reach(f(API.clock - t0)), .3); }, hold: 2.3 }); if (KS.skip) { KS.skip = false; break; }
      API.play(); K.music(.8, .1); API.go(beatMv(armsUp), .3); API.P('dance', 0); API.shot = 'dance'; S.lv = 0; S.got = 0; S.on = true; S.parts = ['hands']; S.trial = true; const m0 = S.moved, T = API.clock; while (API.clock - T < 9 && S.charge < .42 && !K.stop()) yield .04; const ok = S.charge >= .42 || S.moved - m0 > 2.2; S.on = false; S.trial = false; S.parts = null; if (ok) { API.snd('win', .45); API.gold = .7; API.smile = 1; API.fire('start.seen', {}); } yield .3; API.halt(); if (KS.again) continue; API.P(PX ? 'show' : 'ask'); /* [n67] 'ask' made her half big and small again between two sentences */ K.turn(''); API.go(API.mover('talk'), .3); yield* K.line(ok ? 'e_got' : 'e_on'); break; }
    S.mine = true; carry = PX ? S.charge : 0; if (!PX) S.charge = 0; S.moved = 0; paint(); KS.skip = KS.again = false;
  }
  function* talk() {
    carry = trS = 0; Object.assign(S, { on: false, level: 0, charge: 0, moved: 0, t: 0, idle: 0, result: null, e: 0, arms: 0, body: 0, by: { arms: 0, body: 0 }, got: 0, nMore: 0, moreT: -99, goneT: 0, upT: 0, legT: -9, due: 0, soft: 0, mine: false, herOn: false, her: 0, herT: 0, trial: false }); stars.forEach(s => s.classList.remove('pop')); paint();
    let gone = (yield* begin_()) === 'gone', row = 0; if (!gone) { S.by = { arms: 0, body: 0 }; API.play(); }
    for (let i = 0; i < N && !gone && row < 2; i++) { const L = LEVELS[i]; API.fire('step', { id: L.id, i, of: N }); let how = '';
      for (let first = true; ;) { KS.skip = KS.again = false; S.herOn = true; S.herT = 0; K.turn('me'); API.P('show'); API.shot = 'dance'; K.music(.8, .15);
        yield* K.line(L.line, { pad: .02, move: (k, d, t) => { if (i === 0) { const f = curve([[0, 0], [k.arms ?? .8, 0], [(k.arms ?? .8) + .35, .75], [k.big ?? 1.6, .75], [(k.big ?? 1.6) + .15, 1]]); API.go(() => reach(f(API.clock - t)), .3); } else if (i === 1) { const D = k.down ?? .9, U = k.up ?? 1.5, f = curve([[0, 0], [D - .2, 0], [D + .1, 1], [U - .2, 1], [U + .06, 0]]); API.go(() => { const p = MV.groove(0), d = f(API.clock - t); API.hip(p, 0, -.15 * d, -.03 * d); API.body(p, 0, .12 * d, 0, .2); return p; }, .3); } else API.go(API.mover('groove'), .4); } });
        if (!KS.skip && !KS.again) { K.music(.8, .1); const b1 = Math.ceil(API.beat()); API.go(L.mv(), .3); yield* beats(b1 - API.beat() + (first ? O.show : 2) + (i === 2 ? 2 : 0), b => { S.herT = clamp((b + .4) / O.show); }); }
        if (KS.again) continue; S.herOn = false; if (KS.skip) { how = 'next'; break; } first = false;
        K.turn('you', L.sign); { const f = L.mv(); let k = 0; API.go(() => { k += ((S.on ? .16 + .74 * Math.min(1, S.live) : .10) - k) * .09; return API.blend(API.pose(), MV.idle(API.clock), f(), k); }, .4); }   /* she stands and watches; his energy runs through her, the bigger he moves the more */ K.say(L.your, 0); K.music(1, .3); how = yield* fillUp(i, L, row > 0); if (how === 'again') continue; break; }
      KS.skip = KS.again = false; S.herOn = false; if (how === 'gone') { gone = true; break; } K.turn('');
      if (how === 'star') { row = 0; API.go(API.mover('cheer'), .22); API.P('show'); yield i === N - 1 && S.level === N ? 1.0 : .7; K.music(.8, .15); if (S.level === N) yield* K.line('e_full', { pad: .1 }); else if (L.praise && S.got > .5) yield* K.line(L.praise, { pad: .1 }); }
      else if (how === 'moved') { row++; API.fire('moveon', {}); API.go(API.mover('idle'), .4); if (row < 2 && i < N - 1) { K.music(.8, .15); yield* K.line('s_try'); } } else yield* K.line('s_next');
      yield .15; }
    const win = S.level >= N, some = S.level > 0; if (some) API.fire('win', {});
    /* a dance together, only for somebody who is really there and moved */
    if (!gone && S.moved > 2) { if (PX) S.parts = ['hands']; K.turn('both', 'DANCE!'); K.ui.hidden = false; API.P('dance', 9); API.shot = 'dance'; API.go(big3(1), .4); K.music(.8, .1); yield* K.line('e_dance', { pad: 0 }); K.music(1, .2); if (win) API.gold = 1; yield* beats(16); KS.skip = KS.again = false; }
    K.ui.hidden = true; K.turn(''); API.halt(); S.mine = false; API.P('end'); API.shot = 'game'; const a = S.by.arms, b = S.by.body, word = !some ? 'e_b0' : win && Math.min(a, b) > .6 * Math.max(a, b) ? 'e_bAll' : a > 2 && a > b * 1.25 ? 'e_bArms' : b > 2 && b > a * 1.25 ? 'e_bBounce' : 'e_b1'; S.best = pl.src === 'cam' ? word : some ? 'e_b1' : 'e_b0'; S.result = { level: S.level, of: N, moved: Math.round(S.moved), win, arms: +a.toFixed(1), body: +b.toFixed(1), word: S.best, gone };
    if (some) { K.card(`<svg viewBox="0 0 96 40" aria-hidden="true">${[0, 1, 2].map(q => `<path transform="translate(${16 + q * 32} 20)" d="M0-14l4.2 8.8 9.6 1.3-7 6.7 1.7 9.5L0 7.7l-8.5 4.6 1.7-9.5-7-6.7 9.6-1.3z" fill="${q < S.level ? '#ffd23f' : '#e6e0f2'}" stroke="${q < S.level ? '#e8a400' : '#cfc6e4'}" stroke-width="2"/>`).join('')}</svg>`, win ? 'FULL POWER!' : S.level === 1 ? '1 STAR' : S.level + ' STARS', (API.LINES[S.best] || {}).t || ''); API.gold = win ? 1 : .6; API.go(API.mover('cheer'), .25); API.smile = 1; API.burst(win ? 70 : 40, 0, 1.03, .38, 1.4); API.snd('fin', .7); yield 1.1; } else { API.snd('fin', .5); yield .3; }
    yield* K.finish(S.best); K.card(); }
  API.on('start', () => { S.her = S.herT = 0; S.on = false; S.result = null; S.level = 0; S.charge = 0; res.style.opacity = 0; note.style.opacity = 0; noteT = 0; lastK = null; prevSm = null; paint(); $('you').classList.add('ebig'); $('big').classList.add('ewide'); });
  API.on('done', () => { en.style.opacity = 0; });
  return {
    name: 'energy', step: O ? talk : step,
    before(dt) {
      if (O) { K.tick(); S.her = ez(S.her, S.herT, 7, dt); if (Math.abs(S.her - (S.herP ?? -1)) > .004) { S.herP = S.her; herF.style.height = (100 * S.her).toFixed(1) + '%'; herS.classList.toggle('on', S.her > .93); } herE.style.opacity = S.herOn ? 1 : 0; }
      if (pl.src === 'cam') seeCam(); else seeSimple(dt);
      S.e = ez(S.e, pl.seen ? S.raw || 0 : 0, 2.5, dt); const gain = S.desk ? C.deskGain : 1, e0 = C.e0 + .05 * (S.far || 0);
      S.arms = ez(S.arms, pl.seen ? S.rArm || 0 : 0, 2.5, dt); S.body = ez(S.body, pl.seen ? S.rBody || 0 : 0, 2.5, dt);
      S.rate = S.on && pl.seen ? Math.pow(clamp((S.e * gain - e0) / (C.e1 - e0)), 1.5) : 0;
      if (O && S.on && pl.seen) { const a = Math.pow(clamp((S.arms * gain - O_A[0]) / (O_A[1] - O_A[0])), 1.3), b = Math.pow(clamp((S.body * gain - O_B[0]) / (O_B[1] - O_B[0])), 1.2); S.pa = a; S.pb = b; S.rate = S.lv === 0 ? Math.max(a, .5 * S.rate) : S.lv === 1 ? Math.max(b, .45 * S.rate) : Math.max(S.rate, .8 * b); S.by.arms += a * dt; S.by.body += b * dt; const w = S.lv === 0 ? a : S.lv === 1 ? b : S.rate; if (w > .15 && w >= S.rate * .9) S.got += S.rate * dt / C.fill; }   /* the part she asked for fills at full speed, any other movement at half: loose, as the owner wants it */
      { const tr = S.on && pl.seen && API.trying && API.trying.now.state >= 4 && API.trying.now.sure; trS = clamp(trS + (tr ? dt : -1.5 * dt)); if (tr && (!PX || trS > .1)) S.rate = Math.max(S.rate, PX ? .55 + .35 * clamp((trS - .3) / .5) : C.shy ?? .55); if (PX && API.pf && API.pf.shaky) S.rate = 0; /* a phone that shakes in a hand is no dance */ }   /* [n22] a child who dances small fills the light too, slower: the try judge (mods/try.js) knows a small bounce from standing and swaying */
      if (S.on) { S.t += dt; const mv = S.rate > .15; if (mv) { S.moved += dt; S.idle = Math.max(0, S.idle - 2 * dt); /* a short twitch does not count as an answer to her invitation */ S.charge += S.rate * dt / C.fill; API.gold = Math.max(API.gold, .25 * S.charge); } else { S.idle += dt; if (!(API.trying && API.trying.recent)) S.charge = Math.max(0, S.charge - dt / C.drain); }
        seenUp = Math.max(seenUp, (sm.arms[0][0][1] + sm.arms[0][1][1]) / 2, (sm.arms[1][0][1] + sm.arms[1][1][1]) / 2); seenDuck = Math.max(seenDuck, sm.duck); lean0 = Math.min(lean0, sm.lean); lean1 = Math.max(lean1, sm.lean);
        if (!CUE) { if (S.charge >= 1 && S.level < N) levelUp(); }
        else if ((S.charge >= 1 || S.due) && S.level < N) { S.charge = 1; if (!S.due) S.due = API.clock; const b = API.beat(); if (Math.floor(b) !== Math.floor(lastB) || API.clock - S.due > 1.2) { S.due = 0; levelUp(); } }
        paint(); }
      lastB = API.beat(); S.live = pl.seen ? clamp(S.e * gain / C.e1) : 0;
      if (CUE && S.on && pl.seen && S.level < N) { if (S.rate <= .15 && S.e * gain > SOFT0) S.soft += dt; else S.soft = Math.max(0, S.soft - dt); if (S.soft > SOFTSEC && API.clock - softAt > SOFTGAP) { softAt = API.clock; S.soft = 0; API.fire('near', { part: 'energy', live: +S.live.toFixed(2) }); } } else S.soft = 0;
      en.style.opacity = S.on || S.mine || (part.n === 'dance' && S.level >= N) ? 1 : 0; note.style.opacity = API.clock < noteT ? 1 : 0;
    }
  };
}
function banner(msg) {
  let b = document.getElementById('xerr');
  if (!b) { b = document.createElement('div'); b.id = 'xerr'; b.setAttribute('role', 'alert'); b.style.cssText = 'position:fixed;left:8px;right:8px;top:8px;z-index:99;background:#c81e3a;color:#fff;font:700 14px/1.3 system-ui,sans-serif;padding:10px 14px;border-radius:12px;text-align:center'; document.body.appendChild(b); }
  b.textContent = msg;
}
