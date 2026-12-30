/* ENERGY: a small real game on the live engine (27 Dec 2026, games lane). Page json: "mods": [..., "energy"], "energy": {...}, and one show step {"mod": "energy"}.
   The player's movement fills a meter. It is LOOSE on purpose (the owner: "a loose energy meter, body movement, not precise move scoring").
   Three levels, a cheer at each, an ending that tells the truth about how much the player moved. Nobody is stuck; a player who does not move never gets the win.
   Seeing: only body points that are surely inside the picture count (head, shoulders, elbows, wrists), so the top half alone works (sitting close at a laptop).
   The number: how far the two busiest points are from their own slow average, in shoulder widths (shake of the tracker and slow swaying mostly cancel).
   Measured on real tracked films (tools/n3d/games/ENERGY.md): real dancing .30 to .59, standing / shifting weight / a soft bounce .11 to .25.
   Voice: only her recorded lines that are true when said. What has no recorded line is a TEXT note with a pencil mark (never a made-up voice).
   Events fired: step, stepdone, lift, streak, miss, win (the standard ones) and level {n}, help {}, moveon {}. Debug: window.ENERGY. */
export async function make(API) {
  const { CFG, pl, sm, part, $, clamp, mix, ss } = API, Q = API.Q;
  const C = Object.assign({ e0: .22, e1: .45, fill: 6.5, drain: 14, levels: 3, remind: 7, help: 20, moveon: 34, idle: 7, max: 75, lap: 6, deskGain: 1.5, lines: {} }, CFG.energy);
  const LN = Object.assign({ remind: 'a_you', gone: 'r_none', help: 'a_watch', l2: 'r_fast', win: 'c_wow', end: 'end', end0: 'u_end0' }, C.lines);
  const ez = (a, b, k, d) => a + (b - a) * (1 - Math.exp(-k * d)), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, STILL = API.BOT && Q.get('wb') === 'still';
  const S = { on: false, e: 0, rate: 0, level: 0, charge: 0, moved: 0, t: 0, idle: 0, desk: false, pts: 0, result: null, shown: 0 }; window.ENERGY = S;
  /* [cues-2 lane, 27 Dec late] with the cue add-on on the page ("cues" in the page json; "energy": {"beat": false} turns it off): a full level waits for the next beat of the
     music, so the level-up lands ON the beat with the closing ring of the cue kit (at most 1.2 s); a player who moves softly (seen moving, but under the bar that fills)
     gets the event near {part: 'energy'} = "you're moving, more!" (never a verdict). API.energy = this state (live = the movement now, 0..1 of full speed; due; of). */
  const CUE = !!CFG.cues && C.beat !== false, SOFT0 = C.soft ?? .17, SOFTSEC = C.softSec ?? 2.5, SOFTGAP = C.softGap ?? 7; let lastB = 0, softAt = -99; API.energy = S; S.of = C.levels; S.due = 0; S.live = 0; S.soft = 0;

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
    /* sitting close (hips not surely in the picture for 2 s): fewer points are seen, so the same dancing gives a smaller number */
    const hips = k[23].visibility > .5 && k[24].visibility > .5 && inPic(k[23]) && inPic(k[24]); if (hips) hipT = API.clock; S.desk = API.clock - hipT > 2; S.far = clamp((.12 - sw / A) / .05);
  }
  function seeSimple(dt) {                      // finger or robot: the same simple numbers her body follows (as the friends add-on measures them)
    const a = sm.arms, v = [a[0][0][0], a[0][0][1], a[0][1][0], a[0][1][1], a[1][0][0], a[1][0][1], a[1][1][0], a[1][1][1], sm.duck * 2, sm.lean * 2, sm.x];
    if (prevSm && dt > 0) { let d = 0; for (let i = 0; i < v.length; i++) d += Math.abs(v[i] - prevSm[i]); S.raw = STILL ? 0 : clamp(d / dt / 20, 0, 1.5); } prevSm = v; S.desk = false; S.far = 0; S.pts = 7;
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
    if (L) { API.gold = win ? 1 : .5; API.go(API.mover(win ? 'cheer' : 'talk'), .3); API.smile = 1; if (win) { API.burst(60, 0, 1.03, .38, 1.3); yield 1.9; API.go(API.mover('talk'), .3); } API.snd('fin', .9); yield .3; yield line(LN.end) + .4; if (API.trying) yield* API.trying.bye(); }
    else { API.go(API.mover('talk'), .4); API.smile = .7; API.snd('fin', .6); yield .4; yield line(LN.end0) + .6; if (API.trying) yield* API.trying.bye(); }   // no win, no gold: a kind goodbye
    yield 1.2; res.style.opacity = 0;
  }

  API.on('start', () => { S.on = false; S.result = null; S.level = 0; S.charge = 0; res.style.opacity = 0; note.style.opacity = 0; noteT = 0; lastK = null; prevSm = null; paint(); $('you').classList.add('ebig'); $('big').classList.add('ewide'); });
  API.on('done', () => { en.style.opacity = 0; });
  return {
    name: 'energy', step,
    before(dt) {
      if (pl.src === 'cam') seeCam(); else seeSimple(dt);
      S.e = ez(S.e, pl.seen ? S.raw || 0 : 0, 2.5, dt); const gain = S.desk ? C.deskGain : 1, e0 = C.e0 + .05 * (S.far || 0);
      S.rate = S.on && pl.seen ? Math.pow(clamp((S.e * gain - e0) / (C.e1 - e0)), 1.5) : 0;
      if (S.on && pl.seen && API.trying && API.trying.now.state >= 4 && API.trying.now.sure) S.rate = Math.max(S.rate, C.shy ?? .55);   /* [n22] a child who dances small fills the light too, slower: the try judge knows a small bounce from standing and swaying */
      if (S.on) { S.t += dt; const mv = S.rate > .15; if (mv) { S.moved += dt; S.idle = Math.max(0, S.idle - 2 * dt); /* a short twitch does not count as an answer to her invitation */ S.charge += S.rate * dt / C.fill; API.gold = Math.max(API.gold, .25 * S.charge); } else { S.idle += dt; if (!(API.trying && API.trying.recent)) S.charge = Math.max(0, S.charge - dt / C.drain); }
        seenUp = Math.max(seenUp, (sm.arms[0][0][1] + sm.arms[0][1][1]) / 2, (sm.arms[1][0][1] + sm.arms[1][1][1]) / 2); seenDuck = Math.max(seenDuck, sm.duck); lean0 = Math.min(lean0, sm.lean); lean1 = Math.max(lean1, sm.lean);
        if (!CUE) { if (S.charge >= 1 && S.level < N) levelUp(); }
        else if ((S.charge >= 1 || S.due) && S.level < N) { S.charge = 1; if (!S.due) S.due = API.clock; const b = API.beat(); if (Math.floor(b) !== Math.floor(lastB) || API.clock - S.due > 1.2) { S.due = 0; levelUp(); } }
        paint(); }
      lastB = API.beat(); S.live = pl.seen ? clamp(S.e * gain / C.e1) : 0;
      if (CUE && S.on && pl.seen && S.level < N) { if (S.rate <= .15 && S.e * gain > SOFT0) S.soft += dt; else S.soft = Math.max(0, S.soft - dt); if (S.soft > SOFTSEC && API.clock - softAt > SOFTGAP) { softAt = API.clock; S.soft = 0; API.fire('near', { part: 'energy', live: +S.live.toFixed(2) }); } } else S.soft = 0;
      en.style.opacity = S.on || (part.n === 'dance' && S.level >= N) ? 1 : 0; note.style.opacity = API.clock < noteT ? 1 : 0;
    }
  };
}
function banner(msg) {
  let b = document.getElementById('xerr');
  if (!b) { b = document.createElement('div'); b.id = 'xerr'; b.setAttribute('role', 'alert'); b.style.cssText = 'position:fixed;left:8px;right:8px;top:8px;z-index:99;background:#c81e3a;color:#fff;font:700 14px/1.3 system-ui,sans-serif;padding:10px 14px;border-radius:12px;text-align:center'; document.body.appendChild(b); }
  b.textContent = msg;
}
