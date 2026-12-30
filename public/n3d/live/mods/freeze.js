/* FREEZE, rebuilt on the rules of the owner's old Nova game (28 Dec 2026, lane n8). Page json: "mods": [..., "cues", ..., "freeze"], "cues": {"game": "freeze", "lights": 0},
   one show step {"mod": "freeze"}, and (optional) "fz": {...} for the settings below.
   WHAT COMES FROM THE OLD GAME (private repo dance-project; nothing was copied, the rules were written again; [old: file:line] = where the rule stands there):
     - the judge: live/freeze-judge.js (which points, the smoothing, the no-score calibration, the bar, the gold line, sustained-only, the grace, held / almost / moved)
     - 8 freezes on the music clock, the last one long, one TRICK freeze after a very short dance with no warning          [old: shared/music-engine.js:35-51]
     - before a freeze: the shape card 8 beats ahead, 4 beats ahead the music dips and five rising ticks count in          [old: music-engine.js:27-30, :160]
     - at the cut: the melody stops and a bare beat goes on (never silence), "Freeze!", an ice crack                        [old: music-engine.js:163-174]
     - the hold: ice on HIS body that climbs from the feet up and deepens, a pulse when the judging starts, a frozen window, a ring that empties   [old: shared/nova-lights.js:191-208; shared/frost-window.js]
     - the answer: gold star = the ice shatters gold, a flash above his head, a ding that climbs with the row; "so close" = silver; moved = it melts, "Next one's yours!"   [old: beta/freeze4.html:872-883]
     - three in a row = fire on his hands                                                                                     [old: freeze4.html:879-880; nova-lights.js:209-212]
     - stars and a medal, no numbers; never a negative word; she praises only what the judge measured; a hold she could not see is not counted against the player
     - the game always goes on and always ends                                                                               [old: beta/lib/freeze-game.js:75-93, :142-147]
   WHAT IS THIS ENGINE'S OWN: the 3D Nova dances and stands in a clear statue shape (the player copies her; the shape is not judged, only stillness, as in the old game);
     the music is this page's own song with the old stop-and-go structure (the old song's origin is not written down anywhere, so it was not copied into this public repo);
     "dance with me first" (a hold counts only after real dancing, measured; settings needDance) is the 3D game's own truth rule of 27 Dec and is kept.
   [n23, 30 Dec 2026] IT IS A CONVERSATION NOW, line by line in tools/n3d/SCRIPT-freeze-energy.md: name -> the whole thing shown once (dance, "Freeze!") -> two short sentences -> can she see him -> only the stillness -> one try together
     -> six freezes (the shape is said and shown, one comes early, the last one is long) -> a medal and one true thing he did -> "Again, or a new game?". The shapes have plain names (star, strong, one leg, low) and drawn figures, no animals.
     Signs, lines, buttons: live/talkkit.js. At a desk only the shapes of the upper body are asked for.
   Voice: live/voice-fe. Every sentence on the screen is her line; nothing is text only any more.
   Events: step, freeze, held, lift, streak, miss, stepdone, win (the engine's contract; the try together has i: 0 and try: true) and fz {k, ...} with the judge's evidence. Debug: window.FZ. */
import { NAMES, TUNE, body, makeJudge, Hold, medal } from '../freeze-judge.js';
import { makeTalk, banner } from '../talkkit.js';
import { MEDAL } from '../wincard.js';
export async function make(API) {
  const { CFG, pl, part, $, clamp } = API, Q = API.Q, T3 = API.T, K = makeTalk(API), KS = K.S;
  const C = Object.assign({
    rounds: null,              // [{b: beats of music before the cut, s: shape, trick, final}]; default below
    cardBeats: 8, cueBeats: 4, // [old: music-engine.js:29-30]
    ticks: [[-4, 1400], [-3, 1570], [-2, 1760], [-1, 1980], [-.5, 2220]],   // beats before the cut, pitch [old: music-engine.js:28]
    dip: .62,                  // the music in the last 4 beats [old: music-engine.js:27]
    poseLead: .5,              // she starts into her shape this long before the cut, so it lands on it [old: freeze4.html:831-833: .6 s; CLI-FILL .5 = one beat of this song]
    doctorS: 6, doctorHold: 1, // the look before the game: goes on after 6 s whatever happens [old: beta/lib/doctor.js:11]
    lostS: 1.0,                // [old: freeze-game.js:35]
    outroS: 3.0,               // music after the last hold [old: music-engine.js:25]
    fireFrom: 3,               // stars in a row [old: freeze4.html:879]
    needDance: 1, danceS: 1.0, danceK: 1,   // [3D game, 27 Dec] seconds of real dancing in a round before a hold can earn a star; needDance 0 = the old game's rule (standing still all game earns gold).
                               // [CLI-FILL] dancing = energy over the bar itself: on the films a slow walk on the spot passes, standing and swaying does not (with .8 of the bar the swaying stander passed in 2 rounds of 8, with .9 the one sitting close at a laptop in 1)
    praise: ['z_p1', 'z_p2', 'z_p3'], call: 'freeze', wait: 2.2 /* [CLI-FILL] s out of the picture in a dance before the music waits for him */, calmBar: .4 /* [CLI-FILL] shoulder widths a second, the middle of his two seconds: held shapes measure .08 to .27, standing and swaying .5 (README.md) */, idle: 4.5 /* [CLI-FILL] s of standing in the dance before the friends wave */
  }, CFG.fz);
  /* music before each cut, in beats. The old song gave 11.8, 9.6, 9.1, 10.5, 10.0, 1.2 (trick), 10.5, 9.6 s [old: music-engine.js:48-51]; this page's song is 2 beats a second,
     so the same lengths on whole beats are 24, 20, 18, 22, 20, 3, 22, 20. [CLI-FILL] the trick is 3 beats (1.5 s), the nearest whole beat that leaves time to start moving again. */
  /* [n23] six instead of eight: the start teaches now, and the whole visit stays near two minutes. The fourth comes early (3 beats after the music is back), the last one is long. */
  const R = C.rounds || [{ b: 20, s: 'star' }, { b: 18, s: 'strong' }, { b: 18, s: 'leg' }, { b: 3, s: 'statue', trick: 1 }, { b: 20, s: 'low' }, { b: 18, s: 'star', final: 1 }];
  const TJ = Object.assign({}, TUNE, C.judge), J = makeJudge(TJ), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, STILLBOT = API.BOT && Q.get('wb') === 'still';
  const fig = d => `<svg viewBox="0 0 60 64" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="${d[0]}" cy="${d[1]}" r="6.5" fill="currentColor" stroke="none"/><path d="${d[2]}"/></svg>`;
  const SHAPE = { star: [fig([30, 9, 'M30 23V38M30 24L10 12M30 24L50 12M30 38L16 59M30 38L44 59']), 'STAR', 'z_star'], strong: [fig([30, 10, 'M30 24V40M30 25L12 25L10 10M30 25L48 25L50 10M30 40L20 59M30 40L40 59']), 'STRONG', 'z_strong'],
    leg: [fig([30, 9, 'M30 23V38M30 25L10 21M30 25L50 21M30 38V60M30 38L45 44L38 56']), 'ONE LEG', 'z_leg'], low: [fig([30, 22, 'M30 35V44M30 36L15 44L12 54M30 36L45 44L48 54M30 44L14 48L16 60M30 44L46 48L44 60']), 'LOW', 'z_low'], statue: ['', '', ''] }, DESK = { leg: 'star', low: 'strong' };
  const S = window.FZ = { on: false, phase: '', round: 0, of: R.length, stars: 0, silvers: 0, skips: 0, nodance: 0, streak: 0, fire: false, holds: [], calib: null, dancedS: 0, danced: false, cueAt: -9, cutAt: -9, cutB: 0, hold: null, holdT0: -9, holdDur: 0, res: null, resT: -9, medal: null, end: null, lostT: 0, lost: false, judge: J, tune: TJ, log: [] };
  /* every step of the game also goes into the game log (mods/log.js, when it is on the page): the judge's own numbers for each hold, so a failed real game can be read afterwards */
  const ev = (k, d = {}) => { const e = { k, t: +API.clock.toFixed(2), ...d }; S.log.push(e); if (S.log.length > 400) S.log.shift(); API.fire('fz', e);
    if (k !== 'card' && k !== 'judging') { const o = { k: 'freeze.' + k, ...d }; if (o.trace) o.trace = o.trace.map(x => x.join(':')).join(' '); API.fire('log', o); } };

  /* ---------- her shapes (what the player copies). Built from the engine's own moves, held still. ---------- */
  const MV = API.MV, POSE = {
    star: () => MV.star(1.48),                                                                                        // arms and legs wide
    strong: () => { const p = MV.star(1.48); API.arm(p, 1, [.92, .30, .16], [.22, 1, .42], -.2); API.arm(p, 0, [.92, .30, .16], [.22, 1, .42], -.2); API.hip(p, 0, -.05); API.body(p, 0, .10, 0, .1); return p; },   // elbows out, paws up
    leg: () => { const p = MV.knees(.5); API.arm(p, 1, [1, .12, .05], [.95, .34, .08], 0); API.arm(p, 0, [1, .12, .05], [.95, .34, .08], 0); return p; },   // one knee up, wings out
    low: () => MV.low(1, 1)                                                                                            // deep and wide, hands low
  };

  /* ---------- sound: made here (ticks, the bare beat, the crack, the dings). Her voice stays the engine's one mouth. ---------- */
  const SR = 22050, BUF = {}; let out = null, loop = null, seedN = 12345; const nz = () => ((seedN = (seedN * 16807) % 2147483647) / 2147483647) * 2 - 1;
  const mk = (dur, fn) => { const AC = API.AC, n = Math.floor(dur * SR), b = AC.createBuffer(1, n, SR), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = fn(i / SR); return b; };
  function sounds() {
    const AC = API.AC; if (!AC || API.FILM || out) return; out = AC.createGain(); out.gain.value = .9; out.connect(AC.destination); const bps = (CFG.song && CFG.song.bps) || 2, beat = 1 / bps, P2 = Math.PI * 2;
    for (const [, hz] of C.ticks) BUF['tick' + hz] = mk(.07, t => (Math.sin(P2 * hz * t) * Math.exp(-55 * t) + .5 * Math.sin(P2 * 2.01 * hz * t) * Math.exp(-80 * t) + nz() * Math.exp(-900 * t) * .35) * .75);   // [old: music-engine.js:86-93]
    BUF.beat = mk(beat, t => { let v = 0; if (t < .16) { const f = 110 - (110 - 45) * (t / .16); v += Math.sin(P2 * f * t) * (1 - t / .16) * .9; } const u = t - beat / 2; if (u >= 0 && u < .05) v += Math.sin(P2 * 1500 * u) * Math.exp(-70 * u) * .5; return v; });   // kick + woodblock [old: music-engine.js:94-101]
    BUF.crack = mk(.09, t => nz() * Math.exp(-60 * t) * .55 + Math.sin(P2 * (2600 - 1700 * t / .09) * t) * Math.exp(-45 * t) * .35);   // [old: music-engine.js:104-110]
    BUF.snap = mk(.06, t => nz() * Math.exp(-90 * t) * .4 + Math.sin(P2 * 1900 * t) * Math.exp(-70 * t) * .2);          // a soft crack where he moved
    BUF.shatter = mk(.32, t => { let v = nz() * Math.exp(-28 * t) * .22; for (const [f, o] of [[3100, 0], [4300, .02], [5200, .05], [3700, .08], [6100, .11]]) if (t > o) v += Math.sin(P2 * f * (t - o)) * Math.exp(-34 * (t - o)) * .16; return v; });
    for (let i = 0; i < 8; i++) BUF['ding' + i] = mk(.4, t => Math.sin(P2 * 1046.5 * Math.pow(2, i / 12) * t) * Math.min(1, t / .008) * Math.exp(-9 * t));   // C6, one step up for every star in a row [old: music-engine.js:183-186]
    BUF.chime = mk(.7, t => Math.sin(P2 * 784 * t) * Math.min(1, t / .01) * Math.exp(-5 * t));                          // [old: freeze4.html:882]
    /* her recorded "Freeze!" once more, as a game sound: with live voice on, a recorded line is kept silent and she says it herself a second or two later,
       far too late for the cut. The old game's law is the same: the freeze call is the ONE canned sound [old: freeze4.html:331]. */
    fetch(new URL((CFG.voice || './voice/') + C.call + '.mp3', new URL('../', import.meta.url))).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => AC.decodeAudioData(b)).then(b => { BUF.sting = b; }).catch(() => banner('Freeze: the sound of the freeze call is missing (' + C.call + '.mp3)'));
  }
  const sfx = (n, g = 1, at = 0) => { API.fire('snd', { n: 'fz_' + n, g }); const AC = API.AC; if (!out || !BUF[n] || API.FILM) return null; const s = AC.createBufferSource(), v = AC.createGain(); s.buffer = BUF[n]; v.gain.value = g; s.connect(v).connect(out); s.start(at || 0); return s; };
  const beatOn = () => { const AC = API.AC; if (!out || API.FILM || loop) return; const s = AC.createBufferSource(), v = AC.createGain(); s.buffer = BUF.beat; s.loop = true; v.gain.value = 0; v.gain.setTargetAtTime(.55, AC.currentTime, .004); s.connect(v).connect(out); s.start(); loop = { s, v }; };
  const beatOff = () => { if (!loop) return; const AC = API.AC, l = loop; loop = null; l.v.gain.setTargetAtTime(0, AC.currentTime, .004); l.s.stop(AC.currentTime + .08); };

  /* ---------- the screen ---------- */
  const css = document.createElement('style'); css.textContent = `
#fzs{position:fixed;z-index:4;display:flex;gap:clamp(5px,1.7vw,11px);align-items:center;left:calc(var(--hx,0px) + var(--hw,100vw)/2);top:calc(var(--hy,50vh) + 48px);transform:translateX(-50%);opacity:0;pointer-events:none;transition:opacity .3s;--d:clamp(24px,min(8vw,4.6vh),42px)}
#fzs i{width:var(--d);height:var(--d);border-radius:50%;background:#1b1238a8;border:3px solid #ffffffd0;box-sizing:border-box;font-style:normal;font-size:0;line-height:calc(var(--d) - 6px);text-align:center}
#fzs i.now{border-color:#7df0ff;box-shadow:0 0 8px #7df0ff}#fzs i.star{background:#ffd23f;border-color:#fff;color:#34205f;font-size:calc(var(--d)*.55);animation:fzpop .6s ease-out}#fzs i.star.half{background:linear-gradient(90deg,#ffd23f 50%,#d9dee8 50%)}#fzs i.silver{background:#d9dee8;border-color:#fff;box-shadow:0 0 6px #fff}#fzs i.next{background:#ffffff66}#fzs i.skip{border-style:dashed;background:none}
@keyframes fzpop{0%{transform:scale(.2)}60%{transform:scale(1.9)}100%{transform:scale(1)}}
#fzcard{position:fixed;z-index:3;left:8px;top:31%;display:flex;flex-direction:column;align-items:center;gap:0;background:#231546d9;border:3px solid #fff;border-radius:18px;padding:5px 10px 6px;color:#fff;font-weight:800;line-height:1;opacity:0;transform:scale(.6);transition:opacity .15s,transform .15s;pointer-events:none}
#fzcard.on{opacity:1;transform:scale(1)}#fzcard b{font-size:clamp(30px,8.5vw,52px);font-weight:400;line-height:1.1}#fzcard span{font-size:clamp(11px,3vw,15px);letter-spacing:.06em}#fzcard small{font-size:10px;font-weight:700;opacity:.8;letter-spacing:.04em;margin-bottom:2px}
#fzcard.tick{animation:fztick .32s cubic-bezier(.33,1,.68,1)}@keyframes fztick{0%{transform:scale(1.16);box-shadow:0 0 34px #ffd65af2}100%{transform:scale(1);box-shadow:0 0 0 #ffd65a00}}
#fzn{position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none}
body.split #fzn{width:var(--nw);height:var(--nh)}
body.split #fzcard{left:7px;top:52px;padding:5px 9px 6px}#fzcard svg{width:clamp(38px,min(11vw,7vh),68px);height:auto;display:block;margin:2px 0}
@media (min-aspect-ratio:1/1){#fzs{top:62px}}
@media (prefers-reduced-motion: reduce){#fzs i.star,#fzcard.tick{animation:none}}`; document.head.append(css);
  const el = (id, html = '', tag = 'div') => { const e = document.createElement(tag); e.id = id; e.innerHTML = html; document.body.append(e); return e; };
  const rowE = el('fzs', R.map(() => '<i>\u2605</i>').join('')), dots = [...rowE.children], cardE = el('fzcard', '<b></b><span></span>'), nc = el('fzn', '', 'canvas'), ng = nc.getContext('2d'); $('c').after(nc);   // her frozen window lies right on her picture, under her words and the buttons
  rowE.setAttribute('role', 'img'); cardE.setAttribute('aria-hidden', 'true');
  const paintRow = () => { dots.forEach((d, i) => { const h = S.holds[i]; d.className = h ? (h.out === 'star' ? (h.other ? 'star half' : 'star') : h.out === 'almost' ? 'silver' : h.out === 'notyet' ? 'next' : 'skip') : i === S.round - 1 && S.on ? 'now' : ''; }); rowE.setAttribute('aria-label', `Freeze ${Math.min(S.round, R.length)} of ${R.length}. Gold stars: ${S.stars}`); };
  const card = s => { if (!s) { cardE.classList.remove('on'); return; } cardE.querySelector('b').innerHTML = SHAPE[s][0]; cardE.querySelector('span').textContent = SHAPE[s][1]; cardE.classList.add('on'); };
  const cardTick = () => { cardE.classList.remove('tick'); void cardE.offsetWidth; cardE.classList.add('tick'); };
  const big = (t, c = '#fff', d = 1.1) => API.big(t, c, d);   /* one place for the big word: the bottom of her half (mods/start.js), the same as in the Up Groove */

  /* ---------- seeing: one reading for every NEW camera picture ---------- */
  let lastK = null, nullT = -9, B = null, fingP = null, fingE = 0, lastSee = 0, hipT = -9;
  const SYN = { lShoulder: { x: .4, y: .4, ok: true }, rShoulder: { x: .6, y: .4, ok: true } };   // "somebody is there" for the finger and the robot
  function see(dt) {
    const t = API.clock;
    if (pl.src === 'cam') {
      const k = pl.pts; if (k === lastK && (k || t - nullT < .066)) return; if (!k) nullT = t; lastK = k;
      const A = API.vid && API.vid.videoHeight ? API.vid.videoWidth / API.vid.videoHeight : 4 / 3; B = k ? body(k, A, TJ) : null; if (B && !J.present(B)) B = null;
      J.update(B, t); if (B && B.lHip.ok && B.rHip.ok && (B.lKnee.ok || B.rKnee.ok)) hipT = t; /* "all of you" = down to a knee [old: doctor.js:25 "so I can see your legs too"] */ frame(t, B, t - lastSee); lastSee = t; return;
    }
    /* no camera: the finger plays (slide = dance, finger still = frozen), and the test robot. One reading a picture, the same judge. */
    if (t - lastSee < .05) return; const d = t - lastSee; lastSee = t; let e = 0, there = true;
    if (pl.src === 'bot') e = STILLBOT ? .3 : S.hold ? (t - S.holdT0 < .35 ? 3 : .05) : 2.4;
    else { const f = API.finger; there = !!f; if (f && fingP) e = Math.hypot(f[0] - fingP[0], f[1] - fingP[1]) / d * 3; fingP = f ? f.slice() : null; }   // [CLI-FILL] a finger that slides a sixth of the screen in a second reads as the bar (1.0); the 3D game's finger rule before was "under 3% of the screen in the hold"
    fingE = fingE * .6 + e * .4; J.st.energy = fingE; J.st.joint = {}; J.st.part = 0; B = there ? SYN : null; frame(t, B, d);
  }
  function frame(t, k, d) {
    if (S.hold) S.hold.frame(t, k);
    if ((S.phase === 'dance' || S.phase === 'cue') && k) { const Y = API.trying, small = Y && Y.now.state >= 4 && Y.now.sure && Y.now.k >= 1 && Y.now.part === 'body' && t - S.resT > 1.6;
      /* [n22] a small, shy dance is a dance too: she never says "dance first" to a child who does. It fills at a little over half speed; the first second and a half after a hold (he comes out of his shape) does not count as small dancing */
      if (J.st.energy > J.st.thr.move * C.danceK) S.dancedS += Math.min(.2, d); else if (small) S.dancedS += Math.min(.2, d) * .55; }
    if (S.on) { if (k) { S.lostT = t; if (S.lost) { S.lost = false; } } else if (t - S.lostT > C.lostS && !S.lost) { S.lost = true; ev('lost'); } }
  }

  /* ---------- the frozen window: ice crystals that grow in from the edges of a half ---------- */
  function makeFrost(W, H, seed) {
    let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, short = Math.min(W, H), reach = short * .13, gap = Math.max(short / 9, reach * .5), segs = [], tips = [];
    const grow = (x, y, a, len, depth, o0) => { const n = depth ? 2 : 5; let px = x, py = y; for (let i = 0; i < n; i++) { const aa = a + (rnd() - .5) * .5, l = len / n, qx = px + Math.cos(aa) * l, qy = py + Math.sin(aa) * l, o = o0 + (1 - o0) * (i + 1) / n * (depth ? .9 : 1); segs.push([px, py, qx, qy, o, depth]);
        if (depth < 2 && i > 0) for (const sgn of [-1, 1]) if (rnd() < .8) grow(qx, qy, aa + sgn * Math.PI / 3, len * (depth ? .3 : .42) * (1 - i / n * .5), depth + 1, o); px = qx; py = qy; } if (!depth) tips.push([px, py, a]); };
    for (let x = gap * .5; x < W; x += gap * (.75 + rnd() * .5)) { grow(x, 0, Math.PI / 2, reach * (.6 + rnd() * .5), 0, 0); grow(x + gap * .3, H, -Math.PI / 2, reach * (.6 + rnd() * .5), 0, 0); }
    for (let y = gap * .5; y < H; y += gap * (.75 + rnd() * .5)) { grow(0, y, 0, reach * (.6 + rnd() * .5), 0, 0); grow(W, y + gap * .3, Math.PI, reach * (.6 + rnd() * .5), 0, 0); }
    return { W, H, segs, tips, reach };
  }
  const eOC = x => 1 - Math.pow(1 - clamp(x), 3), eOE = x => x >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(x)), eIQ = x => clamp(x) * clamp(x);
  const ICE = '190,236,255', WHITE = '240,250,255', TINT = '120,190,255', GOLDC = '255,210,90', SILV = '226,232,245', WARM = '255,160,90';   // [old: frost-window.js:19; nova-lights.js:73]
  /* draws one frozen window. x0,y0 = its corner; F = makeFrost; st = {grow 0..1, p 0..1 of the hold, pulse 0..1, out: null | {k: 'gold'|'silver'|'melt', a: 0..1}}; keep = [[x, y, r], ...] stay clear (faces) */
  function drawFrost(g, x0, y0, F, st, keep, lw, px = 1) {
    const { W, H } = F, o = st.out, fade = o ? (o.k === 'melt' ? 1 - eIQ(o.a) : 1 - eOC(o.a)) : 1, gr = st.grow; if (gr <= 0 || fade <= 0) return;
    g.save(); g.translate(x0, y0);
    { const a = (.42 + .1 * st.p + .12 * st.pulse) * gr * fade, r0 = Math.hypot(W, H) / 2, v = g.createRadialGradient(W / 2, H / 2, r0 * .58, W / 2, H / 2, r0 * 1.02); v.addColorStop(0, `rgba(${TINT},0)`); v.addColorStop(1, `rgba(${TINT},${a.toFixed(3)})`); g.fillStyle = v; g.fillRect(0, 0, W, H); }
    const shown = .35 * gr + .65 * eOC(st.p), fly = o && o.k !== 'melt' ? eOE(o.a) : 0, col = o && o.k === 'gold' ? GOLDC : o && o.k === 'silver' ? SILV : ICE, ok = (x, y) => { for (const k of keep) if ((x - k[0]) ** 2 + (y - k[1]) ** 2 < k[2] * k[2]) return false; return true; };
    /* the crystals are drawn into a small picture of their own about 12 times a second (every picture while they fly apart) and laid over: the phone keeps its speed */
    const t = API.clock, res = Math.min(px, 1.5), cw = Math.ceil(W * res), ch = Math.ceil(H * res); if (!F.c) { F.c = document.createElement('canvas'); F.g = F.c.getContext('2d'); } if (F.c.width !== cw || F.c.height !== ch) { F.c.width = cw; F.c.height = ch; F.t = -9; }
    if (o || t - (F.t ?? -9) > .08 || t < F.t) { F.t = t; const c = F.g; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cw, ch); c.setTransform(res, 0, 0, res, 0, 0); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; const wide = API.level < 2;
      for (const pass of wide ? [0, 1] : [1]) { c.beginPath(); for (const s of F.segs) { if (s[4] > shown) continue; let [ax, ay, bx, by] = s; if (!ok(bx, by)) continue; if (fly) { const cx = W / 2, cy = H / 2, k = 1 + .25 * fly; ax = cx + (ax - cx) * k; ay = cy + (ay - cy) * k; bx = cx + (bx - cx) * k; by = cy + (by - cy) * k; } c.moveTo(ax, ay); c.lineTo(bx, by); }
        c.strokeStyle = pass ? `rgba(${o && o.k !== 'melt' ? col : WHITE},.75)` : `rgba(${col},.16)`; c.lineWidth = lw * (pass ? 1 : 3.2); c.stroke(); } }
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = fade; g.drawImage(F.c, 0, 0, W, H); g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over'; g.strokeStyle = `rgba(${WHITE},${Math.min(1, .55 * gr * fade + .3 * st.pulse).toFixed(3)})`; g.lineWidth = lw * 2.2; g.strokeRect(lw, lw, W - 2 * lw, H - 2 * lw);
    g.restore();
  }
  /* small pieces that fly: shards of the window, sparks, snow. Kept per canvas. */
  const mkParts = () => ({ a: [], add(x, y, vx, vy, life, size, col, grav = 0, drag = 1) { if (this.a.length < 260) this.a.push({ x, y, vx, vy, t: 0, life, size, col, grav, drag }); },
    draw(g, dt) { if (!this.a.length) return; g.save(); g.globalCompositeOperation = 'lighter'; for (let i = this.a.length - 1; i >= 0; i--) { const p = this.a[i]; p.t += dt; if (p.t >= p.life) { this.a.splice(i, 1); continue; } p.vy += p.grav * dt; p.vx *= Math.pow(p.drag, dt * 60); p.vy *= Math.pow(p.drag, dt * 60); p.x += p.vx * dt; p.y += p.vy * dt; const a = Math.pow(1 - p.t / p.life, .7); g.fillStyle = `rgba(${p.col},${a.toFixed(3)})`; g.beginPath(); g.arc(p.x, p.y, p.size * (.5 + .5 * a), 0, 7); g.fill(); } g.restore(); } });
  const PY = mkParts(), PN = mkParts(); let seedP = 99; const rp = () => (seedP = (seedP * 16807) % 2147483647) / 2147483647;
  const burstAt = (P, x, y, n, speed, col, u = 1, grav = 380) => { for (let i = 0; i < n; i++) { const a = rp() * Math.PI * 2, v = speed * (.35 + rp()); P.add(x, y, Math.cos(a) * v, Math.sin(a) * v, .5 + rp() * .45, (3 + rp() * 5) * u, col, grav * u, .92); } };
  const shards = (P, F, x0, y0, col, u = 1) => { F.tips.forEach((t, i) => { if (i % 2) return; const a = t[2] + (rp() - .5) * 1.2, v = (260 + rp() * 380) * u * .5; P.add(x0 + t[0], y0 + t[1], Math.cos(a) * v, Math.sin(a) * v, .3 + rp() * .15, (2 + rp() * 3) * u, col, 900 * u * .5, 1); }); };

  /* ---------- HIS half: drawn on the camera picture by the cue add-on's canvas (same units, 240 x 320 in the middle) ---------- */
  const BONES = [['lShoulder', 'rShoulder'], ['lShoulder', 'lElbow'], ['lElbow', 'lWrist'], ['rShoulder', 'rElbow'], ['rElbow', 'rWrist'], ['lShoulder', 'lHip'], ['rShoulder', 'rHip'], ['lHip', 'rHip'], ['lHip', 'lKnee'], ['lKnee', 'lAnkle'], ['rHip', 'rKnee'], ['rKnee', 'rAnkle']];
  const ICEJ = ['lAnkle', 'rAnkle', 'lKnee', 'rKnee', 'lHip', 'rHip', 'lWrist', 'rWrist', 'lElbow', 'rElbow', 'lShoulder', 'rShoulder'], JUDGED = ['lShoulder', 'rShoulder', 'lElbow', 'rElbow', 'lWrist', 'rWrist'];
  const YP = {}, YV = {}, still = {}; let FY = null, ydT = 0, crack = null, flashY = -9, starFx = -9, starPos = null, sc = 30;
  function points(g, vid) {                                                 // named points of the player in the box's units (through the engine's camera crop), smoothed a little
    const c = g.__cam, k = pl.pts; if (!c || !k || !pl.seen || pl.src !== 'cam') { for (const n in YP) delete YP[n]; return false; }
    const vw = vid.videoWidth, vh = vid.videoHeight, e = TJ.edge;
    for (const n in NAMES) { const p = k[NAMES[n]]; if (!p || !((p.visibility ?? 1) > .5 && p.x > e && p.x < 1 - e && p.y > e && p.y < 1 - e)) { delete YP[n]; delete YV[n]; continue; } const x = c.w - (p.x * vw - c.sx) / c.Wp * c.w, y = (p.y * vh - c.sy) / c.Hp * c.h, o = YP[n]; if (o) { YV[n] = Math.hypot(x - o[0], y - o[1]); YP[n] = [o[0] + (x - o[0]) * .6, o[1] + (y - o[1]) * .6]; } else { YP[n] = [x, y]; YV[n] = 0; } }
    if (YP.lShoulder && YP.rShoulder) sc = clamp(Math.hypot(YP.lShoulder[0] - YP.rShoulder[0], YP.lShoulder[1] - YP.rShoulder[1]), 12, 60); return !!(YP.lShoulder && YP.rShoulder);
  }
  const glow = (g, x, y, r, col, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(.35, `rgba(${col},${(a * .55).toFixed(3)})`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const flake = (g, x, y, r, a, col = WHITE) => { g.strokeStyle = `rgba(${col},${a})`; g.lineWidth = Math.max(.7, r * .13); g.beginPath(); for (let i = 0; i < 3; i++) { const an = i * Math.PI / 3 + .26, cx = Math.cos(an) * r, cy = Math.sin(an) * r; g.moveTo(x - cx, y - cy); g.lineTo(x + cx, y + cy); for (const s of [-1, 1]) for (const d of [-1, 1]) { const bx = x + cx * .6 * s, by = y + cy * .6 * s, a2 = an + (s > 0 ? 0 : Math.PI) + d * .7; g.moveTo(bx, by); g.lineTo(bx + Math.cos(a2) * r * .3, by + Math.sin(a2) * r * .3); } } g.stroke(); };
  function youDraw(g, K, I) {
    const t = API.clock, dt = clamp(t - ydT, 0, .1); ydT = t; const m = g.__m || { x: 0, y: 0 }, w = I.w, h = I.h, x0 = -m.x, y0 = -m.y, W = w + 2 * m.x, H = h + 2 * m.y, has = points(g, I.vid), head = YP.nose ? [YP.nose[0], YP.nose[1], Math.max(sc * .75, 22)] : null;
    if (!FY || Math.abs(FY.W - W) > 1 || Math.abs(FY.H - H) > 1) FY = makeFrost(W, H, 7);
    const hp = S.hold ? clamp((t - S.holdT0) / S.holdDur) : 0, since = t - S.cutAt, rs = t - S.resT;
    /* dancing: gold light on the parts that move (bigger and brighter the faster) [old: nova-lights.js:127] */
    if (S.phase === 'dance' && has && !calm) { g.save(); g.globalCompositeOperation = 'lighter'; for (const n of ICEJ) if (YP[n]) { const e = clamp((YV[n] || 0) / (sc * .22)); if (e > .08) glow(g, YP[n][0], YP[n][1], sc * (.22 + .5 * e), GOLDC, (.12 + .5 * e).toFixed(3)); } g.restore(); }
    /* three in a row: fire on his hands and above his head [old: nova-lights.js:209-212] */
    if (S.fire && has && (S.phase === 'dance' || S.phase === 'cue') && !calm) { const f = .75 + .25 * Math.sin(t * 14); g.save(); g.globalCompositeOperation = 'lighter'; for (const n of ['lWrist', 'rWrist']) if (YP[n]) { glow(g, YP[n][0], YP[n][1], sc * .7 * f, '255,170,60', .5); if (rp() < .7) PY.add(YP[n][0] + (rp() - .5) * sc * .3, YP[n][1], (rp() - .5) * 12, -(50 + rp() * 40), .45 + rp() * .25, 2 + rp() * 2.5, '255,190,80'); } g.restore(); }
    /* the count-in: one ring closes on his body and lands on the cut */
    if (S.phase === 'cue' && has) { const bps = (CFG.song && CFG.song.bps) || 2, left = clamp((S.cutB - API.beat()) / C.cueBeats), cx = (YP.lShoulder[0] + YP.rShoulder[0]) / 2, cy = (YP.lShoulder[1] + YP.rShoulder[1]) / 2 + sc * .9, r = sc * (1.7 + 3.2 * left); g.strokeStyle = `rgba(${ICE},${(.35 + .55 * (1 - left)).toFixed(3)})`; g.lineWidth = 2 + 2.5 * (1 - left); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); void bps; }
    /* the hold and its answer: the frozen window, ice on his body, the ring that empties */
    const outA = S.res && rs >= 0 && rs < (S.res === 'star' || S.res === 'almost' ? .45 : .3) ? { k: S.res === 'star' ? 'gold' : S.res === 'almost' ? 'silver' : 'melt', a: rs / (S.res === 'star' || S.res === 'almost' ? .45 : .3) } : null;
    if (S.hold || outA) {
      const grow = S.hold ? eOC(since / .15) : 1, pulse = S.hold ? clamp(1 - Math.abs(t - (S.holdT0 + TJ.stopGraceS)) / .12) : 0, deep = eIQ(S.hold ? hp : 1), fade = outA ? 1 - outA.a : 1;
      drawFrost(g, x0, y0, FY, { grow, p: S.hold ? hp : 1, pulse, out: outA }, head ? [[head[0] - x0, head[1] - y0, head[2] * 1.5]] : [], 1, (g.__m && g.__m.k) || 1);
      if (has && fade > 0) {
        /* ice on his body: a soft band and a bright thin rim on every bone, climbing from the lowest part up in .45 s, deeper as the hold goes on; never on the face [old: nova-lights.js:191-208] */
        let low = -1e9, top = 1e9; for (const n of ICEJ) if (YP[n]) { low = Math.max(low, YP[n][1]); top = Math.min(top, YP[n][1]); } const climb = low - (low - top + sc) * eOC(since / .45), sI = Math.min(sc, 38), jm = J.st.joint, bar = J.st.thr.move;
        g.save(); g.lineCap = 'round'; g.globalCompositeOperation = 'lighter';
        for (const pass of [0, 1]) { g.beginPath(); for (const [a, b] of BONES) { const A = YP[a], Bp = YP[b]; if (!A || !Bp || Math.min(A[1], Bp[1]) < climb - sc && Math.max(A[1], Bp[1]) < climb) continue; if (Math.hypot(A[0] - Bp[0], A[1] - Bp[1]) > sc * 3.2) continue; g.moveTo(A[0], A[1]); g.lineTo(Bp[0], Bp[1]); }
          if (pass) { g.strokeStyle = `rgba(${WHITE},${((.45 + .45 * deep + .5 * pulse) * fade).toFixed(3)})`; g.lineWidth = 1.3 + deep; } else { g.strokeStyle = `rgba(${ICE},${((.16 + .26 * deep) * fade).toFixed(3)})`; g.lineWidth = sI * (.2 + .1 * deep); } g.stroke(); }
        /* frost that grows on every part while it is still; a part that moves loses it and glows warm (never red) */
        for (const n of ICEJ) { const P = YP[n]; if (!P || P[1] < climb) continue; const key = JUDGED.includes(n) ? n : null, mv = key && S.hold && t > S.holdT0 + TJ.stopGraceS ? (jm[key] || 0) : 0, hot = clamp((mv - bar * .7) / (bar * .9));
          still[n] = S.hold ? clamp((still[n] || 0) + (hot > .05 ? -dt * 3 : dt / Math.max(.8, S.holdDur * .55))) : (still[n] || 0);
          if (hot > .05) glow(g, P[0], P[1], sI * (.5 + .5 * hot), WARM, (.5 * hot * fade).toFixed(3)); else { glow(g, P[0], P[1], sI * .34, ICE, ((.14 + .2 * deep) * fade).toFixed(3)); if (still[n] > .12) flake(g, P[0], P[1], sI * (.12 + .26 * still[n]), (.85 * fade).toFixed(3)); } }
        g.restore();
        /* the crack: where he moved, the moment the judge counts it */
        if (crack && t - crack.t < .5 && YP[crack.n]) { const a = 1 - (t - crack.t) / .5, P = YP[crack.n], r = sI * (.5 + 1.3 * eOE((t - crack.t) / .25)); g.save(); g.strokeStyle = `rgba(${WHITE},${a.toFixed(3)})`; g.lineWidth = 1.6; g.lineJoin = 'miter'; g.beginPath(); for (let i = 0; i < 5; i++) { const an = crack.a + i * 1.26, mx = P[0] + Math.cos(an + .3) * r * .5, my = P[1] + Math.sin(an + .3) * r * .5; g.moveTo(P[0], P[1]); g.lineTo(mx, my); g.lineTo(P[0] + Math.cos(an) * r, P[1] + Math.sin(an) * r); } g.stroke(); g.restore(); }
      }
      /* the ring: how much of the hold is left. No digits. In the top corner, away from his face. */
      { const R0 = 15, cx = x0 + W - R0 - 9, cy = y0 + R0 + 9, k = outA ? 1 + .22 * eOE(outA.a) : 1 + .25 * clamp(1 - since / .15), a = outA ? 1 - outA.a : 1; g.save(); g.translate(cx, cy); g.scale(k, k); g.fillStyle = `rgba(27,18,56,${(.7 * a).toFixed(3)})`; g.beginPath(); g.arc(0, 0, R0 + 3, 0, 7); g.fill(); g.lineCap = 'round'; g.lineWidth = 4;
        g.strokeStyle = `rgba(255,255,255,${(.25 * a).toFixed(3)})`; g.beginPath(); g.arc(0, 0, R0 - 2, 0, 7); g.stroke(); const col = outA && outA.k === 'gold' ? GOLDC : outA && outA.k === 'silver' ? SILV : ICE; g.strokeStyle = `rgba(${col},${a.toFixed(3)})`; g.beginPath(); g.arc(0, 0, R0 - 2, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (outA ? 1 : 1 - hp)); g.stroke();
        g.font = '800 13px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`; g.fillText(outA ? (outA.k === 'gold' ? '\u2B50' : outA.k === 'silver' ? '\u2728' : '') : '\u2744', 0, 1); g.restore(); }
    }
    /* the cut: one white-blue flash over his half (120 ms) and a ring that jumps out from his chest */
    if (!S.show && since >= 0 && since < .32 && !calm) { if (since < .12) { const a = .6 * (1 - since / .12), c = head || [w / 2, h / 3, 30], q = g.createRadialGradient(c[0], c[1], c[2] * 1.2, c[0], c[1], Math.hypot(W, H) * .6); q.addColorStop(0, `rgba(${WHITE},0)`); q.addColorStop(.5, `rgba(${WHITE},${(a * .7).toFixed(3)})`); q.addColorStop(1, `rgba(${WHITE},${a.toFixed(3)})`); g.fillStyle = q; g.fillRect(x0, y0, W, H); } if (has) { const cx = (YP.lShoulder[0] + YP.rShoulder[0]) / 2, cy = (YP.lShoulder[1] + YP.rShoulder[1]) / 2 + sc * .6, k = eOE(since / .32); g.strokeStyle = `rgba(${ICE},${(1 - since / .32).toFixed(3)})`; g.lineWidth = 5 * (1 - k) + 1; g.beginPath(); g.arc(cx, cy, sc * (.8 + 3.4 * k), 0, 7); g.stroke(); } }
    /* gold star: a four-point flash above his head (never on the face), then sparks and snow [old: nova-lights.js:234-239] */
    if (starPos && t - starFx >= 0 && t - starFx < .34) { const k = (t - starFx) / .34, [sx, sy] = starPos; g.save(); g.globalCompositeOperation = 'lighter'; glow(g, sx, sy, sc * 1.45 * (1 - .4 * k), GOLDC, (.8 * (1 - k)).toFixed(3)); glow(g, sx, sy, sc * .7, '125,240,255', (.5 * (1 - k)).toFixed(3)); g.translate(sx, sy); g.rotate(Math.PI / 4); g.fillStyle = `rgba(255,250,220,${(1 - k).toFixed(3)})`; const L = sc * (.8 + .7 * (1 - k)), wd = sc * .07; for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, -wd); g.lineTo(L, 0); g.lineTo(0, wd); g.fill(); } g.restore(); }
    /* only the stillness: a ring fills while he stands still */
    if (S.phase === 'calib' && S.calT) { const a = clamp((t - S.calT) / TJ.calibS), R0 = 15, cx = x0 + W - R0 - 9, cy = y0 + R0 + 9; g.save(); g.translate(cx, cy); g.fillStyle = 'rgba(27,18,56,.7)'; g.beginPath(); g.arc(0, 0, R0 + 3, 0, 7); g.fill(); g.lineCap = 'round'; g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.arc(0, 0, R0 - 2, 0, 7); g.stroke(); g.strokeStyle = `rgba(${ICE},1)`; g.beginPath(); g.arc(0, 0, R0 - 2, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * a); g.stroke(); g.restore(); }
    PY.draw(g, dt);
  }
  API.youDraw = youDraw;

  /* ---------- HER half: the same frozen window around her (never on her face), the flash, the closing ring ---------- */
  let FN = null, ndT = 0; const v3 = new T3.Vector3(), faceAt = () => { const hd = API.B && API.B.Head; if (!hd) return null; const vp = window.__vp || { w: innerWidth, h: innerHeight }; hd.getWorldPosition(v3); const top = v3.clone(); top.y += .2; v3.project(API.cam); top.project(API.cam); const x = (v3.x + 1) / 2 * vp.w, y = (1 - v3.y) / 2 * vp.h, r = Math.abs(y - (1 - top.y) / 2 * vp.h); return isFinite(x) && r > 3 ? [x, y - r * .3, r * 1.5] : null; };
  function novaDraw() {
    const t = API.clock, dt = clamp(t - ndT, 0, .1); ndT = t; const vp = window.__vp || { w: innerWidth, h: innerHeight }, W = Math.round(vp.w), H = Math.round(vp.h), since = t - S.cutAt, rs = t - S.resT;
    const outA = S.res && rs >= 0 && rs < .45 ? { k: S.res === 'star' ? 'gold' : S.res === 'almost' ? 'silver' : 'melt', a: rs / .45 } : null, busy = S.hold || S.show || outA || S.phase === 'cue' || PN.a.length || (since >= 0 && since < .2);
    if (!busy) { if (nc.__dirty) { ng.clearRect(0, 0, nc.width, nc.height); nc.__dirty = false; } return; }
    if (nc.width !== W || nc.height !== H) { nc.width = W; nc.height = H; } ng.clearRect(0, 0, W, H); nc.__dirty = true; if (!FN || FN.W !== W || FN.H !== H) FN = makeFrost(W, H, 23);
    const face = faceAt(), u = Math.min(W, H) / 300;
    if (S.phase === 'cue' && face) { const left = clamp((S.cutB - API.beat()) / C.cueBeats), cy = face[1] + face[2] * 3.2, r = face[2] * (2.6 + 3.4 * left); ng.strokeStyle = `rgba(${ICE},${(.3 + .5 * (1 - left)).toFixed(3)})`; ng.lineWidth = (2 + 2.5 * (1 - left)) * u; ng.beginPath(); ng.arc(face[0], cy, r, 0, 7); ng.stroke(); }
    if (S.hold || S.show || outA) { const hp = S.hold || S.show ? clamp((t - S.holdT0) / S.holdDur) : 1; drawFrost(ng, 0, 0, FN, { grow: S.hold || S.show ? eOC(since / .15) : 1, p: hp, pulse: S.hold ? clamp(1 - Math.abs(t - (S.holdT0 + TJ.stopGraceS)) / .12) : 0, out: outA }, face ? [[face[0], face[1], face[2] * 1.25]] : [], Math.max(1, u)); }
    if (since >= 0 && since < .12 && !calm) { const a = .6 * (1 - since / .12), c = face || [W / 2, H / 2, 40], q = ng.createRadialGradient(c[0], c[1], c[2] * 1.2, c[0], c[1], Math.hypot(W, H) * .6); q.addColorStop(0, `rgba(${WHITE},0)`); q.addColorStop(.5, `rgba(${WHITE},${(a * .7).toFixed(3)})`); q.addColorStop(1, `rgba(${WHITE},${a.toFixed(3)})`); ng.fillStyle = q; ng.fillRect(0, 0, W, H); }
    PN.draw(ng, dt);
  }

  /* ---------- the game ---------- */
  const fire = (n, d) => API.fire(n, d), bpsNow = () => (CFG.song && CFG.song.bps) || 2;
  let nPraise = 0, nHelp = {}, live = false; API.on('voice', d => { live = !!(d && d.on); });
  function verdict(n, r, hold, danced) {   // n = 1..; 0 = the try together, which is not kept
    const res = hold.finish(), st = J.st, e = { i: n, shape: r.s, res, why: hold.why, maxE: +hold.maxE.toFixed(2), bar: +st.thr.move.toFixed(2), gold: +st.thr.tight.toFixed(2), seen: hold.totS ? +(hold.seenS / hold.totS).toFixed(2) : 0, mean: +hold.meanE.toFixed(2), frames: hold.frames, danced, dancedS: +S.dancedS.toFixed(1), trace: hold.trace.filter((_, k) => k % 3 === 0) };
    let out = res === 'noshow' ? 'skip' : res === 'held' ? 'star' : res === 'almost' ? 'almost' : 'notyet';
    if (out === 'star' && C.needDance && !danced) out = 'nodance';
    e.out = out; if (n) S.holds[n - 1] = e; ev('verdict', e); return e;
  }
  /* what she sees of him now, for the start (mods/start.js place) and for a player who walks out of the picture */
  let upT = 0; const wide = () => innerWidth > innerHeight;
  function seeNow() { if (pl.src === 'bot') return 'ok'; if (pl.src !== 'cam') return 'along'; if (!B) { upT = 0; return API.dark && API.dark() ? 'dark' : 'nobody'; } const t = API.clock; if (!upT) upT = t; if (t - hipT < .6) return 'ok'; if (KS.stay) return 'desk'; return wide() && t - upT > 1.2 ? 'desk' : 'close'; }
  const DANCE = ['hype', 'jam', 'hypeM', 'big'], mv = i => API.mover(CFG.motions ? DANCE[i % 4] : ['jam', 'big'][i % 2]);   // hype = the owner's own recorded dance (page key "motions")
  /* the cut and the hold, the same instant in every place of the game. o: her only (the show), try, or a freeze that counts */
  function cutNow(dur, o = {}) { API.halt(); beatOn(); sfx('crack', 1); API.statue(true); API.ice = 1; S.cutAt = S.holdT0 = API.clock; S.holdDur = dur; S.res = null; for (const n in still) still[n] = 0; crack = null; if (!o.show) API.youLive = true; else S.show = true;
    if (live) { API.shh(); K.has('l_freeze') ? K.file('l_freeze') : sfx('sting', .95); } else API.say(C.call, 2); big('FREEZE!', '#bfe6ff', .75); }
  const thaw = () => { beatOff(); API.statue(false); API.ice = 0; };
  /* music and dance up to the cut. Gives 'cut' or 'gone' (nobody there any more). NEXT brings the freeze forward, AGAIN starts the dance once more */
  function* playTo(r, i, o = {}) {
    const bps = bpsNow(), game = !o.show && !o.try; let b0, cut, didCard, didCue, didPose, tk, saidS, sh = r.s; if (KS.desk && DESK[sh]) sh = DESK[sh]; S.shape = sh;
    const from = n => { b0 = API.beat(); cut = Math.ceil(b0 - .2) + n; S.cutB = cut; didCard = didPose = !!r.trick; didCue = !!r.trick; saidS = !!r.trick; tk = 0; card(null); };
    S.phase = o.show ? 'show' : 'dance'; S.dancedS = 0; API.statue(false); API.ice = 0; if (!o.show) { API.P('dance', i); API.shot = 'dance'; K.turn('both', 'DANCE!'); } API.play(); K.music(1, .1); if (!o.keep) API.go(mv(i), .35); API.smile = .8; from(r.b); let moved = API.clock, md = 0, lostT = 0, nJoin = 0;
    while (API.beat() < cut) {
      const left = cut - API.beat();
      if (KS.again) { KS.again = false; if (!didCue && !o.show) { from(r.b); S.dancedS = 0; } } if (KS.skip) { KS.skip = false; if (left > C.cueBeats + 1.2 && !o.show) { cut = Math.ceil(API.beat()) + C.cueBeats + 1; S.cutB = cut; saidS = true; } }
      if (!o.show) { if (S.dancedS > md + .15) { md = S.dancedS; moved = API.clock; } if (API.clock - moved > C.idle && B && left > C.cueBeats + 2 && nJoin < 3) { moved = API.clock; nJoin++; K.join(); }
        /* he walked away: the music waits, she asks, and the same dance begins again when he is back */
        if (pl.src === 'cam' && !B) { lostT = lostT || API.clock; if (API.clock - lostT > C.wait) { K.music(1, .05); API.halt(); card(null); S.phase = 'look'; API.go(API.mover('idle'), .4); ev('lost'); const w = yield* K.place(() => { const v = seeNow(); return v === 'close' && !S.whole ? 'ok' : v; }, true); if (w === 'along' && !B) return 'gone'; KS.skip = false; lostT = 0; S.lost = false; return yield* playTo(r, i, o); } } else lostT = 0; }
      if (!didCard && left <= C.cardBeats && r.s !== 'statue') { didCard = true; if (game) { card(sh); ev('card', { shape: sh }); } }
      if (!saidS && didCard && game) { saidS = true; if (SHAPE[sh][2]) K.say(SHAPE[sh][2], 0); }
      if (!didCue && left <= C.cueBeats) { didCue = true; if (!o.show) { S.phase = 'cue'; S.cueAt = API.clock; K.turn('both', 'GET READY…'); fire('cue', { part: 'hips', parts: [], at: API.clock + left / bps, mode: 'freeze' }); } K.music(C.dip, .04); ev('cue', { left: +left.toFixed(2) });
        const AC = API.AC; if (AC && !API.FILM && out) for (const [db, hz] of C.ticks) { const at = AC.currentTime + (left + db) / bps; if (at > AC.currentTime) { const s = AC.createBufferSource(), v = AC.createGain(); s.buffer = BUF['tick' + hz]; v.gain.value = .9; s.connect(v).connect(out); s.start(at); S.ticks = (S.ticks || []).filter(x => x[1] > AC.currentTime).concat([[s, at]]); } } }
      if (didCue && !r.trick && tk < C.ticks.length && left <= -C.ticks[tk][0]) { tk++; cardTick(); API.fire('snd', { n: 'fz_tick', g: .9 }); }
      if (!didPose && left <= C.poseLead * bps) { didPose = true; if (POSE[sh]) API.go(POSE[sh], .3); }
      yield .02;
    }
    return 'cut';
  }
  /* [n23] did he really take the shape? Only a rough look, only for what she SAYS: a star is a star, nobody hears that he did it otherwise. base = his body while he stood still at the start, in shoulder widths */
  const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }), look = () => { const k = B; if (!k || !k.lShoulder || !k.lShoulder.ok || !k.rShoulder.ok || pl.src !== 'cam') return null; const s = mid(k.lShoulder, k.rShoulder), w = Math.max(.02, Math.hypot(k.lShoulder.x - k.rShoulder.x, k.lShoulder.y - k.rShoulder.y)); return { k, s, w, y: s.y / w, abs: s.y }; };
  function shapeOf(sh) { const q = look(); if (!q) return false; const { k, s } = q, w = S.base ? S.base.w : q.w, ok = (...n) => n.every(i => k[i].ok), up = i => (s.y - k[i].y) / w, out = i => Math.abs(k[i].x - s.x) / w;
    if (sh === 'star') return ok('lWrist', 'rWrist') && out('lWrist') > out('lElbow') + .3 && out('rWrist') > out('rElbow') + .3 && out('lWrist') > 1 && out('rWrist') > 1 && up('lWrist') > -.1 && up('rWrist') > -.1; if (sh === 'strong') return ok('lWrist', 'rWrist', 'lElbow', 'rElbow') && ['l', 'r'].every(i => up(i + 'Wrist') > up(i + 'Elbow') + .4 && Math.abs(out(i + 'Wrist') - out(i + 'Elbow')) < .3 /* the forearm stands up: a star with high arms is no strong man */ && out(i + 'Elbow') > .7 && up(i + 'Elbow') > -.6);
    if (sh === 'low') return !!S.base && (s.y - S.base.abs) / w > .55; if (sh === 'leg') return ok('lKnee', 'rKnee') && Math.abs(k.lKnee.y - k.rKnee.y) / w > .45 || ok('lAnkle', 'rAnkle') && Math.abs(k.lAnkle.y - k.rAnkle.y) / w > .5; return false; }
  /* the hold with the judge */
  function* holdIt(r, i, dur, prev) {
    const danced = S.dancedS >= (r.trick ? Math.min(C.danceS, .3) : C.danceS) || !!r.trick && prev; S.danced = danced; API.P('hold', i); S.phase = 'hold'; cutNow(dur); K.turn('ice', 'HOLD IT'); API.shot = 'dance';
    const hold = S.hold = new Hold(J, API.clock, dur, TJ); fire('freeze', { i, try: !i }); ev('cut', { i, danced, dancedS: +S.dancedS.toFixed(1) }); let cracked = false, pulsed = false, like = 0, seenN = 0; S.crackN = '';
    while (API.clock - hold.t0 < dur) { if (!pulsed && API.clock - hold.t0 >= TJ.stopGraceS) { pulsed = true; ev('judging', { i }); }
      if (!cracked && hold.broke) { cracked = true; let n = '', m = 0; for (const j in J.st.joint) if (j !== 'head' && J.st.joint[j] > m) { m = J.st.joint[j]; n = j; } S.crackN = n; crack = { t: API.clock, n: n || 'lWrist', a: rp() * 6 }; sfx('snap', .7); ev('crack', { part: n, at: +(API.clock - hold.t0).toFixed(2) }); } if (pulsed) { seenN++; if (shapeOf(S.shape)) like++; } yield .02; }
    const v = verdict(i, { ...r, s: S.shape }, hold, danced); v.like = seenN > 10 && like > seenN * .6; v.other = seenN > 10 && like < seenN * .15 && !KS.desk && !!look() && S.shape !== 'statue'; ev('shape', { i, shape: S.shape, like: v.like }); S.hold = null; S.res = v.out === 'nodance' ? 'skip' : v.out; S.resT = API.clock; S.phase = 'result'; card(null); thaw(); return v;
  }
  /* what he sees and hears for each answer. Never a verdict against him: the next target */
  const helpLine = (n, max = 2) => { nHelp[n] = (nHelp[n] || 0) + 1; return nHelp[n] <= max ? K.say(n, 0) : 0; };
  function answer(v, r, i) {
    const vp = window.__vp || { w: innerWidth, h: innerHeight }, ux = Math.min(vp.w, vp.h) / 300, g = i > 0; K.turn('');
    if (v.out === 'star') { if (g) { S.stars++; S.streak++; } const perfect = v.maxE < .5 * v.bar; fire('held', { i, good: true, m: v.maxE, danced: v.danced, grade: perfect ? 'perfect' : 'good', try: !g }); fire('lift', { part: 'freeze', grade: perfect ? 'perfect' : 'good', n: S.stars }); if (g) { fire('streak', { n: S.streak }); fire('stepdone', { id: 'freeze ' + i }); }
      sfx('shatter', .8); sfx('ding' + Math.max(0, Math.min(S.streak - 1, 7)), .5, API.AC ? API.AC.currentTime + .06 : 0); API.gold = 1; API.burst(46, 0, 1.0, .35, 1.25); API.go(API.mover('cheer'), .22); API.smile = 1; big(r.trick ? 'TRICK HELD!' : v.like && g ? 'JUST LIKE ME!' : v.other && g ? 'SO STILL!' : 'YOU HELD IT!', '#ffd23f', 1.3);
      if (FY && !calm) { const m0 = FY, x0 = -(m0.W - 240) / 2, y0 = -(m0.H - 320) / 2; shards(PY, m0, x0, y0, GOLDC, 1); if (YP.nose) { starPos = [YP.nose[0], YP.nose[1] - sc * 1.75]; starFx = API.clock + .06; burstAt(PY, starPos[0], starPos[1], 26, 150, GOLDC, 1, 130); burstAt(PY, starPos[0], starPos[1], 20, 100, '125,240,255', .8, 60); } } if (FN && !calm) shards(PN, FN, 0, 0, GOLDC, ux * 2);
      if (g) K.say(v.other && !r.trick && i < R.length && !(R[i] && R[i].trick) /* never before the surprise freeze: it shows no shape */ && API.LINES.z_copy && (S.nCopy = (S.nCopy || 0) + 1) < 3 ? (S.copyT = API.clock, 'z_copy') /* still, but another shape: the star is for the stillness, and she tells him about the shape */ : r.trick ? 'z_ptrick' : S.streak === 3 ? 'z_row' : v.like && (S.nLike = (S.nLike || 0) + 1) < 3 ? 'z_like' : C.praise[nPraise++ % C.praise.length], 0); if (S.streak >= C.fireFrom && !S.fire) { S.fire = true; ev('fire', { on: true }); } return; }
    if (g) { S.streak = 0; if (S.fire) { S.fire = false; ev('fire', { on: false }); } fire('streak', { n: 0 }); } API.go(API.mover('idle'), .35); API.smile = .75;
    if (v.out === 'almost') { if (g) S.silvers++; fire('held', { i, good: false, almost: true, m: v.maxE, danced: v.danced, why: v.why, try: !g }); fire('miss', { part: 'freeze', why: 'almost' }); sfx('shatter', .4); sfx('chime', .3); big('SO CLOSE!', '#e6ecf7', 1.2); if (g) helpLine('z_close'); if (FY && !calm) shards(PY, FY, -(FY.W - 240) / 2, -(FY.H - 320) / 2, SILV, .8); if (FN && !calm) shards(PN, FN, 0, 0, SILV, ux * 1.5); }
    else if (v.out === 'notyet') { fire('held', { i, good: false, m: v.maxE, danced: v.danced, try: !g }); fire('miss', { part: 'freeze', why: 'moved' }); big(r.final ? 'WHAT A DANCE!' : 'NEXT ONE!', '#fff3d6', 1.3); if (g && !r.final) helpLine(/Wrist|Elbow/.test(S.crackN) ? 'z_arms' : 'z_feet'); }
    else if (v.out === 'nodance') { if (g) S.nodance++; fire('held', { i, good: null, m: v.maxE, danced: false, try: !g }); fire('miss', { part: 'freeze', why: 'nodance' }); if (g && !r.final) helpLine('z_dance'); }
    else { if (g) S.skips++; fire('held', { i, good: null, m: null, danced: v.danced, try: !g }); fire('miss', { part: 'freeze', why: 'gone' }); }
  }
  /* ---------- the start: name, the whole thing once, two sentences, his place, only the stillness, one together ---------- */
  function* begin_() {
    const pose = POSE.star, back = K.known('nova.freeze.seen');
    yield* K.begin({ today: () => { API.shot = 'game'; API.go(API.mover('groove'), .5); } }); K.turn('me'); API.P('show'); API.shot = 'dance';
    yield* playTo({ b: 9, s: 'star' }, 0, { show: true }); cutNow(1.9, { show: true }); fire('snd', { n: 'fz_show' }); { const t = API.clock; while (API.clock - t < 1.9) yield .02; } S.show = null; S.phase = 'show'; thaw(); S.res = null; API.go(API.mover('idle'), .4); yield .35; KS.skip = KS.again = false;
    const brief = () => !!(window.LIVE && window.LIVE.brief); K.ui.hidden = false;
    if (!back && !brief()) for (; ;) {   /* the move and the word are one: the music starts on "plays", stops on "stops", she stands on "freeze" */
      yield* K.line('z_music', { pad: .05, hold: 3.1, marks: [['plays', () => { API.play(); K.music(.8, .02); API.go(mv(0), .3); }, .12]], move: () => { if (live && !K.has('l_z_music')) { API.play(); API.go(mv(0), .3); } } }); if (!KS.skip && !KS.again) { if (!API.song()) API.play();
      yield* K.line('z_stop', { pad: .1, hold: 2.3, marks: [['stops', () => { API.halt(); API.go(pose, .28); }, .02], ['freeze', () => { API.ice = 1; sfx('crack', .8); }, .02]], move: () => { if (live && !K.has('l_z_stop')) { API.halt(); API.go(pose, .4); } } }); }
      API.halt(); API.statue(false); API.ice = 0; if (KS.again) { KS.again = false; API.go(API.mover('idle'), .3); continue; } break; }
    KS.skip = KS.again = false; API.go(API.mover('idle'), .4);
    /* his place */
    K.turn(''); API.shot = 'game'; const w = yield* K.place(seeNow); KS.skip = false; KS.desk = w === 'desk' || KS.sit || w === 'along' && !!B; /* he stayed close and never chose: the game goes on with what she sees */ S.whole = w === 'ok'; ev('doctor', { ok: !!B, place: w, desk: !!KS.desk }); if (w === 'along' && pl.src === 'cam' && !B) return 'gone';
    if (pl.src === 'finger') yield* K.line('u_sFingerF');
    /* only the stillness. Nothing is scored: this is his own still [old: freeze-game.js:32, :51] */
    for (; ;) { KS.again = false; K.turn('me'); API.P('show'); if (pl.src !== 'finger') { yield* K.line('z_still', { pad: .1, marks: [['stand', () => API.go(API.mover('idle'), .2)]] }); if (KS.again) continue; } K.turn('you', 'STAND STILL'); if (pl.src !== 'finger') yield* K.line('z_yours', { pad: .25 }); if (!KS.again) break; }
    API.P('calib'); S.phase = 'calib'; S.calT = API.clock; API.youLive = true; J.startSample(); { const t = API.clock; while (API.clock - t < TJ.calibS) yield .05; } S.calib = J.finishCalibration(); S.calT = 0; S.base = look(); S.phase = 'show'; API.youLive = false; ev('calib', { still: +S.calib.still.toFixed(2), calm: +(S.calib.calm ?? 0).toFixed(2), bar: +S.calib.move.toFixed(2), gold: +S.calib.tight.toFixed(2), pictures: S.calib.n, src: pl.src });
    const calmNow = pl.src !== 'finger' && S.calib.n > 5 && S.calib.still < C.calmBar; if (calmNow) { sfx('chime', .5); API.smile = 1; fire('start.seen', {}); } K.turn(''); API.smile = 1; API.go(API.mover('talk'), .3); API.P('ask'); KS.skip = false; yield* K.line(calmNow ? 'z_stillP' : 'z_stillO'); KS.skip = false;
    /* one together, with music */
    for (; ;) { KS.again = false; if (calmNow || KS.t) yield* K.line('z_try', { pad: .05 }); KS.t = 1; if (KS.skip) { KS.skip = false; return; } const r = { b: 12, s: 'star' }; if ((yield* playTo(r, 0, { try: true })) === 'gone') return 'gone'; const v = yield* holdIt(r, 0, TJ.holdS, false); answer(v, r, 0); S.first = +API.clock.toFixed(1); yield v.out === 'star' ? .9 : .5; if (KS.again) continue; API.P('ask'); API.go(API.mover('talk'), .35); yield* K.line(v.out === 'star' ? 'z_got' : 'z_go'); break; }
    KS.skip = KS.again = false;
  }
  function* step() {
    Object.assign(S, { on: true, phase: 'look', round: 0, stars: 0, silvers: 0, skips: 0, nodance: 0, streak: 0, fire: false, holds: [], dancedS: 0, danced: false, hold: null, show: null, res: null, resT: -9, cutAt: -9, cueAt: -9, medal: null, end: null, lostT: API.clock, lost: false, calT: 0, base: null, nLike: 0, nCopy: 0, copyT: -9, first: 0, shape: '', whole: false });
    card(null); paintRow(); rowE.style.opacity = 0; sounds(); J.reset(); nPraise = 0; nHelp = {}; KS.t = 0; KS.desk = false; upT = 0; for (const n in still) delete still[n];
    let gone = (yield* begin_()) === 'gone', prev = false; rowE.style.opacity = 1; K.ui.hidden = false;
    for (let i = 0; i < R.length && !gone; i++) {
      const r = R[i]; S.round = i + 1; paintRow(); fire('step', { id: 'freeze ' + (i + 1), i, of: R.length }); ev('round', { i: i + 1, beats: r.b, shape: r.s, trick: !!r.trick });
      if (r.final) { API.P('ask'); }
      if (i === (R.findIndex(x => x.trick) - 1)) S.warn = Math.max(API.clock + 1.2, (S.copyT || -9) + 5); if (r.final) S.lastSay = API.clock + .2;   /* said over the first beats of the dance */
      const g = playTo(r, i + 1); let res; for (; ;) { const q = g.next(); if (q.done) { res = q.value; break; } if (S.warn && API.clock > S.warn && K.say('z_trick', 0)) S.warn = 0; if (S.lastSay && API.clock > S.lastSay && K.say('z_last', 0)) S.lastSay = 0; yield q.value; }
      S.warn = S.lastSay = 0; if (res === 'gone') { gone = true; break; }
      const v = yield* holdIt(r, i + 1, r.final ? TJ.finalHoldS : TJ.holdS, prev); prev = v.danced; answer(v, r, i + 1); paintRow(); if (r.final) break;
      /* the reward rides on the music: it is already playing again; she cheers for a moment, then dances on */
      API.play(); K.music(1, .05); API.P('dance', i + 2); yield v.out === 'star' ? .95 : .35; API.youLive = false;
    }
    /* the end: the music goes on for a moment and fades, the medal, one true thing [old: freeze-game.js:142-147; kp.js:47-51] */
    S.phase = 'end'; K.turn(''); K.ui.hidden = true; card(null); API.P('end'); API.shot = 'game'; const judged = S.holds.filter(h => h && /star|almost|notyet/.test(h.out) && !(h.out === 'nodance')).length, m = gone && !S.stars ? null : medal(S.stars, judged, TJ); S.medal = m; S.end = { stars: S.stars, silvers: S.silvers, skips: S.skips, nodance: S.nodance, judged, medal: m, gone }; ev('end', S.end);
    if (S.stars > 0) fire('win', {}); if (!gone) { API.play(); K.music(.35, .3); } yield .6; API.youLive = false;
    const won = S.holds.filter(h => h && h.out === 'star'), real = won.filter(h => h.shape !== 'statue').sort((a, b) => !!a.other - !!b.other || a.mean - b.mean)[0] /* a freeze in the right shape is named before a half star */, NTH = ['z_b1', 'z_b2', 'z_b3', '', 'z_b5', 'z_b6'], word = real ? !real.like && NTH[real.i - 1] || { star: 'z_bstar', strong: 'z_bstrong', leg: 'z_bleg', low: 'z_blow' }[real.shape] : won.length ? 'z_bstat' : S.holds.length === R.length && S.holds.every(h => h && h.danced) ? 'z_bdance' : 'z_b0'; S.best = word;
    const head = m === 'gold' ? 'GOLD!' : m === 'silver' ? 'SILVER!' : m === 'bronze' ? 'BRONZE!' : '', MC = { gold: ['#ffd23f', '#e8a400'], silver: ['#dfe6f2', '#9aa7c0'], bronze: ['#f0a868', '#b86c2c'] }[m];
    if (m) K.card(MEDAL(MC[0], MC[1]), head, (API.LINES[word] || {}).t || '', head + ' Gold stars: ' + S.stars);
    if (m) { API.gold = m === 'gold' ? 1 : .6; API.go(API.mover('cheer'), .25); API.smile = 1; API.burst(m === 'gold' ? 70 : 40, 0, 1.03, .38, 1.4); API.snd('win', .8); } else { API.go(API.mover('talk'), .35); API.smile = .8; }
    { let k = 0; for (let i = 0; i < R.length; i++) if (S.holds[i] && S.holds[i].out === 'star') { yield .16; const d = dots[i]; d.classList.remove('star'); void d.offsetWidth; d.classList.add('star'); sfx('ding' + Math.min(k++, 7), .35); } }   // the stars he really won, counted once more, each with its ding
    yield .5; API.halt(); API.snd('fin', m ? .7 : .5); yield .25; yield* K.finish(word); S.on = false; S.phase = '';
  }
  const reset = () => { S.on = false; S.phase = ''; S.hold = null; S.res = null; S.fire = false; S.show = null; API.youLive = false; beatOff(); card(null); rowE.style.opacity = 0; PY.a.length = PN.a.length = 0; lastK = null; B = null; fingP = null; lastSee = API.clock; };
  API.on('start', reset); API.on('done', () => beatOff()); API.on('pause', () => beatOff()); API.on('resume', () => { if (S.hold) beatOn(); });
  return {
    name: 'freeze', step,
    before(dt) { see(dt); K.tick(); },
    after() { novaDraw(); }
  };
}
