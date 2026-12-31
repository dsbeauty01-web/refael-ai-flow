/* FREEZE 3 (31 Dec 2026, lane n31): the feeling of the owner's OLD Freeze (version C of the old game, the one he locked) in the 3D game. Page json: "mods": [..., "cues", "freeze3", ...], "cues": {"game": "freeze", "lights": 0},
   one show step {"mod": "freeze3"}. Rules of the old game, number by number: project doc SPEC-old-freeze-rules-2026-12-28. No code, no sound and no picture of the old game is in here.
   THE MUSIC IS THE CLOCK. [n38, 31 Dec 2026] It is the OWNER'S OWN SONG: live/freeze3/song.mp3 = his animal-freeze-song.mp3. live/freeze3/song.js cuts his old stops into it before anything plays: dip and rising ticks 4 beats before a stop, the cut with the ice crack,
     the bare beat in the hold, the slam back. live/freeze3/plan.json says at which beat each thing stands. This file only reads the beat and follows. NEXT, AGAIN and "he came back" jump to another beat of the same song.
   A round: dance -> 8 beats before: the card with the figure (silent) -> 4 beats before: GET READY, ring closes -> she goes into the figure and lands on it at the cut -> "FREEZE!" on the cut, exactly (scheduled on the sound clock)
     -> 2.5 s of ice (the last one 5 s) -> gold / silver / melts -> she gets out of the figure in a funny way and dances on, another dance. Freeze 6 comes after 1.1 s, without any warning.
   THE JUDGE: live/freeze-judge.js, unchanged. He must have danced for a star (rule of the 3D game). [n31] "So close" also needs dancing and a real slowing down: never for somebody who did not try.
   THE FIGURE IS NOT JUDGED. Copied well = a small extra sparkle. ONE VOICE: every line is one file (recorded, or the same words in her live voice), none is sent to the live voice as text. At most one line after a freeze, never in a hold.
   CLOSE PLAYERS: only head and shoulders in the picture = asked once to stand up and step back, she really waits; after 20 s the button "Play close" (head, shoulders, arms).
   SILENT MICROPHONE: one sign with two buttons (events micsilent / micback of mods/brain.js). Debug: window.FZ. */
import { NAMES, TUNE, body, makeJudge, Hold, medal } from '../freeze-judge.js';
import { makeTalk, banner } from '../talkkit.js';
import { MEDAL } from '../wincard.js';
import { makeFigures, loadMoves } from '../freeze3/figures.js';
import { lay } from '../freeze3/song.js';
export async function make(API) {
  const { CFG, pl, part, $, clamp } = API, Q = API.Q, T3 = API.T, K = makeTalk(API), KS = K.S;
  const C = Object.assign({ cardBeats: 8, cueBeats: 4, ticks: [-4, -3, -2, -1, -.5] /* the sounds are in the song, here only the card jumps with them */, lead: 1.7 /* beats of her way into the figure (.77 s) */, lostS: 1, fireFrom: 3,
    danceK: 1, danceR: .11 /* [n38] he danced = he was over the bar for this part of the dance (never less than .5 s, never more than 1 s asked). A person who only stands and sways: .06 to .10; the owner on 31 Dec with small moves: .13 */, armR: .5 /* or: an arm, a leg or the head went this many shoulder widths away from its place beside the chest, again and again: small cool moves, one arm, a slow wave. Standing and swaying: .45 at most */, smallK: .85 /* a small, shy dance: between .85 of the bar and the bar it fills at half speed */, wait: 2.2, idle: 4.5, closeS: 20 /* a wide screen: s after the card until she plays close by herself */,
    tried: .62 /* "so close" only when the hold was calmer than this part of his own dance */, talk: [1, 2, 3, 4, 7] /* after which freezes she may say a line [old: freeze4.html:761] */ }, CFG.fz);
  let PLAN = null, dance3 = null; try { [PLAN, dance3] = await Promise.all([fetch(new URL('../freeze3/plan.json', import.meta.url)).then(r => { if (!r.ok) throw 0; return r.json(); }), loadMoves(API)]); } catch (e) { banner('Freeze: the plan of the song or her dances are missing (live/freeze3)'); return { name: 'freeze3', *step() { yield 1; } }; }
  const BPS = PLAN.bps, FIG = makeFigures(API), ORDER = ['star', 'bear', 'flamingo', 'frog', 'bear', 'statue', 'flamingo', 'star'];   /* the order of the old game [old: music-engine.js:48-51]; the fifth was a star again, here the bear comes back: the star is already the first, the last and the one in the lesson */
  const R = PLAN.rounds.map((r, i) => ({ ...r, i: i + 1, s: ORDER[i], trick: i === 5, final: i === 7 }));
  const MV = API.MV, own = (n, b0) => () => dance3(n, API.beat() - b0), DANCES = ['hype', 'funk', 'flow', 'big', 'knees', 'funkM', 'jam', 'hypeM'];   /* a different one each round, the best first */
  const danceFn = n => /^(funk|flow|march)M?$/.test(n) ? own(n, Math.round(API.beat() / 4) * 4) : API.mover(n);
  const TJ = Object.assign({}, TUNE, C.judge), J = makeJudge(TJ), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, STILLBOT = API.BOT && Q.get('wb') === 'still';
  const NAME = { star: 'STAR', bear: 'BEAR', flamingo: 'FLAMINGO', frog: 'FROG', statue: '' };
  const S = window.FZ = { on: false, v: 3, phase: '', round: 0, of: R.length, stars: 0, silvers: 0, skips: 0, nodance: 0, streak: 0, fire: false, holds: [], calib: null, dancedS: 0, danced: false, cueAt: -9, cutAt: -9, cutB: 0, dp: [], hold: null, holdT0: -9, holdDur: 0, res: null, resT: -9, medal: null, end: null, lostT: 0, lost: false, judge: J, tune: TJ, log: [], plan: PLAN, fig: '', figT: -9 };
  const ev = (k, d = {}) => { const e = { k, t: +API.clock.toFixed(2), ...d }; S.log.push(e); if (S.log.length > 400) S.log.shift(); API.fire('fz', e);
    if (k !== 'card' && k !== 'judging') { const o = { k: 'freeze.' + k, ...d }; if (o.trace) o.trace = o.trace.map(x => x.join(':')).join(' '); API.fire('log', o); } };
  let live = false; API.on('voice', d => { live = !!(d && d.on); if (!live) micSign(false); });

  /* ---------- the song. Everything stands on its beats ---------- */
  const SG0 = { ...CFG.song, bps: BPS, id: 'song' }, LEN = PLAN.len / BPS, bar4 = b => Math.ceil(b / 4 - .01) * 4 /* the next "one" of the song */; let fixed = null, sting = null;
  /* the stops are cut into his song once, as soon as the browser has unpacked it (song.js: it also finds the first sound, because every browser unpacks an mp3 with a little silence of its own) */
  function fix() { const b = API.bufOf && API.bufOf('song'); if (!b || b === fixed || !API.AC) return; const t = performance.now(), sr = b.sampleRate, src = Array.from({ length: Math.min(2, b.numberOfChannels) }, (_, c) => b.getChannelData(c)); let nb = null; const q = lay(src, sr, PLAN, n => { nb = API.AC.createBuffer(src.length, n, sr); return src.map((_, c) => nb.getChannelData(c)); }); S.songOff = +q.off.toFixed(4); API.putBuf('song', nb); fixed = nb; ev('song', { file: PLAN.song, moved: S.songOff, ms: Math.round(performance.now() - t) }); }
  /* [n38] she talks while his song and the tracker still come: the game waits for them at the places where it needs them, and the first show waits until the pictures run (a slow first second would make a slideshow of it) */
  const liveSound = () => !!API.AC && !API.FILM; function* songHere() { const t = API.clock; while (liveSound() && !fixed) { if (API.clock - t > 25) { banner('Freeze: the song did not arrive (live/freeze3/song.mp3)'); return; } yield .05; } }
  function* smooth(max = 4) { if (API.FILM || !API.perf) return; const t = API.clock; let good = 0, at = 0; while (API.clock - t < max && good < 2 && !KS.skip) { if (API.perf.fps !== at) { at = API.perf.fps; good = at >= 24 ? good + 1 : 0; } yield .1; } ev('smooth', { waited: +(API.clock - t).toFixed(1), fps: API.perf.fps }); }
  /* the self-measuring line: how fast it really ran on his device, once a round and once at the end */
  let picN = 0, picT = 0, GPU = ''; const card_ = () => { if (GPU) return GPU; try { const g = API.renderer.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); GPU = String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER)).replace(/ANGLE \(|Direct3D.*|\(0x\w+\)/g, '').slice(0, 60); } catch (e) { GPU = '?'; } return GPU; };
  const speed = at => { if (API.FILM || !API.perf) return; const c = API.camPic || {}, t = API.clock, hz = picT ? (c.n - picN) / Math.max(.1, t - picT) : 0; picN = c.n || 0; picT = t; ev('speed', { at, fps: API.perf.fps, step: API.level, card_ms: Math.round(API.perf.gpu), track_a_s: +hz.toFixed(1), track_ms: Math.round(c.ms || 0), track_trip: Math.round(c.trip || 0), track_max: c.max || 0, on: c.d || 'page', slow200: API.perf.over200, worst: API.perf.worst, cam: API.vid ? API.vid.videoWidth + 'x' + API.vid.videoHeight : '', dpr: devicePixelRatio, card: card_(), cores: navigator.hardwareConcurrency || 0 }); };
  const unSting = () => { if (sting) { try { sting.stop(); } catch (e) { } sting = null; } };
  const seek = (b, v = 1) => { unSting(); fix(); API.useSong({ ...SG0, off: b / BPS, len: Math.max(1, LEN - b / BPS) }); API.play(); if (v !== 1) API.songGain(v, .01); S.vol = v; };
  const bed = v => { if (liveSound() && !fixed && !API.bufOf('song')) return; unSting(); fix(); API.useSong({ ...SG0, off: PLAN.show.start / BPS, len: (PLAN.show.cut - PLAN.show.start) / BPS }); API.play(); API.songGain(v, .01); };   /* the first eight beats of the song, very soft, round and round: a wait is never dead */
  const hush = () => { unSting(); API.halt(); };
  const sayL = n => { if (/^t_/.test(n) && live) { const b = window.__brain, l = 'l_' + n; return API.LINES[l] && b && b.file && !API.talking && !b.kid && !b.line ? b.file(l) : 0; } return K.say(n, 0); };
  const mt = () => API.beat() - (API.AC && !API.FILM ? clamp(API.AC.outputLatency || API.AC.baseLatency || 0, 0, .25) * BPS : 0);   /* the beat he hears now: a bluetooth speaker is late, the picture waits for it */
  /* her "Freeze!", laid on the cut on the sound clock itself, never by a picture. With live voice the same word in her live voice */
  const call = () => live && API.LINES.l_freeze ? 'l_freeze' : 'freeze';
  function stingAt(cut) { if (sting || S.stingFor === cut || !API.AC || API.FILM || API.MUTE) return; const b = API.bufOf(call()); if (!b) return; const s = API.AC.createBufferSource(), g = API.AC.createGain(); s.buffer = b; g.gain.value = 1.25 * (API.voiceVol || 1); s.connect(g).connect(API.out()); s.start(Math.max(API.AC.currentTime, API.AC.currentTime + (cut - API.beat()) / BPS - .02)); sting = s; S.stingFor = cut; s.onended = () => { if (sting === s) sting = null; }; }

  /* ---------- sounds of the answers, made here ---------- */
  const SR = 22050, BUF = {}; let out = null, seedN = 12345; const nz = () => ((seedN = (seedN * 16807) % 2147483647) / 2147483647) * 2 - 1;
  const mk = (dur, fn) => { const AC = API.AC, n = Math.floor(dur * SR), b = AC.createBuffer(1, n, SR), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = fn(i / SR); return b; };
  function sounds() {
    const AC = API.AC; if (!AC || API.FILM || out) return; out = AC.createGain(); out.gain.value = .9; out.connect(API.out()); const P2 = Math.PI * 2;
    BUF.snap = mk(.06, t => nz() * Math.exp(-90 * t) * .4 + Math.sin(P2 * 1900 * t) * Math.exp(-70 * t) * .2);
    BUF.shatter = mk(.32, t => { let v = nz() * Math.exp(-28 * t) * .22; for (const [f, o] of [[3100, 0], [4300, .02], [5200, .05], [3700, .08], [6100, .11]]) if (t > o) v += Math.sin(P2 * f * (t - o)) * Math.exp(-34 * (t - o)) * .16; return v; });
    for (let i = 0; i < 8; i++) BUF['ding' + i] = mk(.4, t => Math.sin(P2 * 1046.5 * Math.pow(2, i / 12) * t) * Math.min(1, t / .008) * Math.exp(-9 * t));
    BUF.chime = mk(.7, t => Math.sin(P2 * 784 * t) * Math.min(1, t / .01) * Math.exp(-5 * t));
    BUF.spark = mk(.5, t => [[1568, 0], [2093, .07], [2637, .14], [3136, .21]].reduce((v, [f, o]) => t > o ? v + Math.sin(P2 * f * (t - o)) * Math.exp(-16 * (t - o)) * .25 : v, 0));   // copied the figure
    BUF.roar = null;
  }
  const sfx = (n, g = 1, at = 0) => { API.fire('snd', { n: 'fz_' + n, g }); const AC = API.AC; if (!out || !BUF[n] || API.FILM) return null; const s = AC.createBufferSource(), v = AC.createGain(); s.buffer = BUF[n]; v.gain.value = g; s.connect(v).connect(out); s.start(at || 0); return s; };

  /* ---------- the screen ---------- */
  const css = document.createElement('style'); css.textContent = `
#fzs{position:fixed;z-index:4;display:flex;gap:clamp(4px,1.3vw,9px);align-items:center;left:calc((var(--nw,100vw) + var(--fzc,118px))/2);top:calc(max(7px,env(safe-area-inset-top)) + 46px);transform:translateX(-50%);opacity:0;pointer-events:none;transition:opacity .3s;--d:clamp(20px,min(6.1vw,4.4vh),38px);background:#1b123866;border-radius:999px;padding:4px 9px}
#fzs i{width:var(--d);height:var(--d);display:block;color:#ffffff3a}#fzs i svg{width:100%;height:100%;display:block;overflow:visible}
#fzs i.now{color:#7df0ff;filter:drop-shadow(0 0 5px #7df0ff)}#fzs i.star{color:#ffd23f;filter:drop-shadow(0 0 6px #ffb52e);animation:fzpop .6s ease-out}#fzs i.silver{color:#bfeaff;filter:drop-shadow(0 0 3px #fff) drop-shadow(0 0 8px #58c8ff);animation:fzpop .6s ease-out}#fzs i.silver svg{stroke:#fff}#fzs i.next{color:#ffffff70}#fzs i.skip{color:#ffffff30}
@keyframes fzpop{0%{transform:scale(.2)}60%{transform:scale(2)}100%{transform:scale(1)}}
#fzcard{position:fixed;z-index:3;left:8px;top:calc(max(7px,env(safe-area-inset-top)) + 50px);display:flex;flex-direction:column;align-items:center;background:#fff6dcf5;border:3px solid #ffd23f;border-radius:20px;padding:4px 8px 6px;color:#34205f;font:800 clamp(13px,3.7vw,19px)/1 "Baloo 2","Nunito",system-ui,sans-serif;letter-spacing:.04em;opacity:0;transform:scale(.6);transition:opacity .15s,transform .15s cubic-bezier(.34,1.56,.64,1);pointer-events:none}
#fzcard.on{opacity:1;transform:scale(1)}#fzcard img{width:clamp(80px,min(24vw,14.5vh),170px);height:auto;aspect-ratio:1;display:block;margin:0 0 2px}
#fzcard.tick{animation:fztick .32s cubic-bezier(.33,1,.68,1)}@keyframes fztick{0%{transform:scale(1.16);box-shadow:0 0 34px #ffd65af2}100%{transform:scale(1);box-shadow:0 0 0 #ffd65a00}}
#fzcard.ice{background:#bfe6fff0;color:#1d3f6e}
#fzn{position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none}body.split #fzn{width:var(--nw);height:var(--nh)}
#fzmic{position:fixed;left:calc(var(--nw,100vw)/2);transform:translateX(-50%);bottom:var(--slot,18px);z-index:8;width:min(calc(var(--nw,100vw) - 16px),400px);box-sizing:border-box;background:#fff;color:#34205f;border:4px solid #ffd23f;border-radius:22px;padding:10px 12px;font:800 clamp(18px,5vw,23px)/1.15 "Baloo 2","Nunito",system-ui,sans-serif;text-align:center}#fzmic[hidden]{display:none}
#fzmic div{display:flex;gap:8px;margin-top:8px}#fzmic button{flex:1;border:0;border-radius:999px;padding:12px 8px;font:inherit;font-size:16px;background:#ffd23f;color:#34205f;cursor:pointer}#fzmic button+button{background:#e9e2ff}#fzmic button:focus-visible{outline:4px solid #34205f}
body.fzr #say#say{top:auto;bottom:var(--slot,18px);left:calc(var(--nw,100vw)/2);max-width:calc(var(--nw,100vw) - 24px);font-size:clamp(16px,4.6vw,24px)}
#go.fz3 #cam{font-size:27px}#go.fz3 #cam::before{content:'\\21BB\\00A0';font-size:1.25em;vertical-align:-.06em}#go.fz3 .dgo{font-size:21px!important}#go.fz3 .dgo::before{content:'\\1F3AE\\00A0'}
body.fzm #scard#scard,body.fzm #uturn#uturn[data-w=me]{visibility:hidden}
@media (prefers-reduced-motion: reduce){#fzs i.star,#fzcard.tick{animation:none}}`; document.head.append(css);
  const el = (id, html = '', tag = 'div') => { const e = document.createElement(tag); e.id = id; e.innerHTML = html; document.body.append(e); return e; };
  const STAR = '<svg viewBox="0 0 24 24" fill="currentColor" stroke="#34205f" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M12 1.8l3.1 6.5 7.1 1-5.2 5 1.3 7.1L12 18l-6.3 3.4L7 14.3l-5.2-5 7.1-1z"/></svg>';
  const rowE = el('fzs', R.map(() => '<i>' + STAR + '</i>').join('')), dots = [...rowE.children], cardE = el('fzcard', '<img alt="" width="160" height="160"><span></span>'), nc = el('fzn', '', 'canvas'), ng = nc.getContext('2d'); $('c').after(nc);
  const PIC = {}; for (const n of ['star', 'bear', 'flamingo', 'frog']) { const i = PIC[n] = new Image(); i.src = new URL('../freeze3/fig-' + n + '.webp', import.meta.url).href; i.onerror = () => banner('Freeze: the picture of the ' + n + ' is missing'); }
  rowE.setAttribute('role', 'img'); cardE.setAttribute('aria-hidden', 'true');
  const paintRow = () => { dots.forEach((d, i) => { const h = S.holds[i]; d.className = h ? (h.out === 'star' ? 'star' : h.out === 'almost' || h.out === 'still' ? 'silver' : h.out === 'notyet' ? 'next' : 'skip') : i === S.round - 1 && S.on ? 'now' : ''; }); rowE.setAttribute('aria-label', `Freeze ${Math.min(S.round, R.length)} of ${R.length}. Gold stars: ${S.stars}`); };
  const card = s => { cardE.classList.remove('ice'); if (!s || !PIC[s]) { cardE.classList.remove('on'); return; } cardE.querySelector('img').src = PIC[s].src; cardE.querySelector('span').textContent = NAME[s]; cardE.classList.add('on'); };
  /* he came too near in the middle of the game: the small step-back picture in the place of the figure, the music goes on */
  const stepCard = on => { let e = cardE.querySelector('svg'); if (!on) { if (e) { e.remove(); cardE.querySelector('img').style.display = ''; cardE.classList.remove('on'); } return; } if (e) return; const o = document.querySelector('#scard svg'); if (!o) return; e = o.cloneNode(true); e.style.width = 'clamp(80px,24vw,160px)'; e.style.display = 'block'; cardE.querySelector('img').style.display = 'none'; cardE.prepend(e); cardE.querySelector('span').textContent = 'STEP BACK'; cardE.classList.remove('ice'); cardE.classList.add('on'); };
  const cardTick = () => { cardE.classList.remove('tick'); void cardE.offsetWidth; cardE.classList.add('tick'); };
  /* NEXT and AGAIN work at once, also in a hold (the kit lets them rest while she stands frozen) */
  K.ui.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; b.animate && b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35)', background: '#fff' }, { transform: 'scale(1)' }], 320); sfx('spark', .3); if (S.phase !== 'dance' && S.phase !== 'cue') big(b.className === 'n' ? 'NEXT!' : 'AGAIN!', '#ffd23f', .7); /* [n38] a tap answers at once, wherever the game is */ if (!API.frozen) return; API.fire('tap', { k: b.className === 'n' ? 'skip' : 'again' }); KS[b.className === 'n' ? 'skip' : 'again'] = true; }, true);
  const big = (t, c = '#fff', d = 1.1) => API.big(t, c, d);

  /* ---------- "I can't hear you": one sign, two buttons. The game goes on under it ---------- */
  const micE = el('fzmic', '<span></span><div><button type="button">Try again</button><button type="button">Go on with buttons</button></div>'); micE.hidden = true; micE.setAttribute('role', 'alertdialog'); let micT = 0;
  const [mB1, mB2] = micE.querySelectorAll('button'), micTx = t => { micE.firstElementChild.textContent = t; };
  function micSign(on) { micE.hidden = !on; document.body.classList.toggle('fzm', !!on); micT = on ? API.clock : 0; if (on) { micTx("I can't hear you!"); mB1.hidden = false; mB1.disabled = false; mB2.textContent = 'Go on with buttons'; } }
  mB2.onclick = () => { S.micOff = true; micSign(false); ev('mic', { did: 'buttons' }); };
  mB1.onclick = async () => { mB1.disabled = true; micTx('Say hello!'); ev('mic', { did: 'again' }); const b = window.__brain; let ok = false; try { ok = !!(b && b.micRetry && await b.micRetry()); } catch (e) { } if (micE.hidden) return; if (ok) { micTx('Now I hear you!'); mB1.hidden = true; mB2.textContent = 'OK'; micT = API.clock - 12; } else { micTx('Still no sound. Just play, the buttons work!'); mB1.hidden = true; mB2.textContent = 'OK'; micT = API.clock - 9; } };
  API.on('micsilent', d => { if (d) d.shown = true; ev('mic', { silent: d && d.why }); if (!S.micOff && !(S.on && S.round)) micSign(true); else S.micLate = true; }); API.on('micback', () => { S.micLate = false; if (!micE.hidden && mB1.disabled) return; micSign(false); });

  /* ---------- seeing: one reading for every NEW camera picture ---------- */
  let lastK = null, nullT = -9, B = null, fingP = null, fingE = 0, lastSee = 0, hipT = -9, hipOnly = -9;
  const SYN = { lShoulder: { x: .4, y: .4, ok: true }, rShoulder: { x: .6, y: .4, ok: true } };   // "somebody is there" for the finger and the robot
  function see(dt) {
    const t = API.clock;
    if (pl.src === 'cam') {
      const k = pl.pts; if (k === lastK && (k || t - nullT < .066)) return; if (!k) nullT = t; lastK = k;
      const A = API.vid && API.vid.videoHeight ? API.vid.videoWidth / API.vid.videoHeight : 4 / 3; B = k ? body(k, A, TJ) : null; if (B && !J.present(B)) B = null;
      J.update(B, t); if (B && B.lHip.ok && B.rHip.ok && (B.lKnee.ok || B.rKnee.ok)) { hipT = t; } if (B && B.lHip.ok && B.rHip.ok) hipOnly = t; /* "all of you" = down to a knee [old: doctor.js:25 "so I can see your legs too"] */ frame(t, B, t - lastSee); lastSee = t; return;
    }
    /* no camera: the finger plays (slide = dance, finger still = frozen), and the test robot. One reading a picture, the same judge. */
    if (t - lastSee < .05) return; const d = t - lastSee; lastSee = t; let e = 0, there = true;
    if (pl.src === 'bot') e = STILLBOT ? .3 : S.hold ? (t - S.holdT0 < .35 ? 3 : .05) : 2.4;
    else { const f = API.finger; there = !!f; if (f && fingP) e = Math.hypot(f[0] - fingP[0], f[1] - fingP[1]) / d * 3; fingP = f ? f.slice() : null; }   // [CLI-FILL] a finger that slides a sixth of the screen in a second reads as the bar (1.0); the 3D game's finger rule before was "under 3% of the screen in the hold"
    fingE = fingE * .6 + e * .4; J.st.energy = fingE; J.st.joint = {}; J.st.part = 0; B = there ? SYN : null; frame(t, B, d);
  }
  function frame(t, k, d) {
    if (S.hold) S.hold.frame(t, k);
    TJ.teleT = S.hold ? 0 : .08; if ((S.phase === 'dance' || S.phase === 'cue') && k) { if (t - S.resT > 1.4 && k !== SYN && S.dp.length < 900) S.dp.push(k); const e = J.st.energy, bar = J.st.thr.move * C.danceK; if (S.phase === 'dance' && t - S.resT > 1.2) { S.danceE += e; S.danceN++; }
      if (e > bar) S.dancedS += Math.min(.34, d); else if (e > bar * C.smallK) S.dancedS += Math.min(.34, d) * .5; }
    if (S.on) { if (k) { S.lostT = t; if (S.lost) { S.lost = false; } } else if (t - S.lostT > C.lostS && !S.lost) { S.lost = true; ev('lost'); } }
  }

  /* [n38] how far an arm, a knee or the head travels beside his own chest (shoulder widths), in both halves of the dance: true for one waving arm and for small hits, also with 4 pictures a second; his whole body swaying does not count */
  function limb(own = true) { const R = S.dp, n = R.length; if (n < 6) return 0; const w = R.map(b => J.sw(b)).sort((a, b) => a - b)[n >> 1] || 1; let best = 0; for (const j of ['nose', 'lElbow', 'rElbow', 'lWrist', 'rWrist', 'lKnee', 'rKnee']) { const Q = R.map(b => b[j].ok ? own ? [b[j].x - (b.lShoulder.x + b.rShoulder.x) / 2, b[j].y - (b.lShoulder.y + b.rShoulder.y) / 2] : [b[j].x, b[j].y] : null), far = (a, z) => { const q = Q.slice(a, z).filter(Boolean); if (q.length < (z - a) * .6 || q.length < 3) return 0; let m = 0; for (const c of [0, 1]) { const v = q.map(x => x[c]).sort((x, y) => x - y), l = v.length; m = Math.max(m, v[Math.min(l - 1, Math.floor(l * .93))] - v[Math.floor(l * .07)]); } return m / w; }; best = Math.max(best, Math.min(far(0, n), 2.2 * far(0, n >> 1), 2.2 * far(n >> 1, n))); } return best; }
  const didDance = seg => { const sec = Math.max(1, (seg.cut - seg.start) / BPS), need = clamp(C.danceR * sec, .5, 1); S.limb = +limb().toFixed(2); S.need = +need.toFixed(2); return S.dancedS >= need || S.limb >= C.armR || (KS.desk || API.clock - hipOnly > 3) && (S.sway = +limb(false).toFixed(2)) >= .78; /* only head and shoulders in the picture: the way of the head itself (sitters who sway .55 to .64, dancers .83 and more: measured for the game before this one) */ };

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
  const YP = {}, YV = {}, YS = {}, still = {}, HOT = {}, QT = {}; let FY = null, ydT = 0, crack = null, flashY = -9, starFx = -9, starPos = null, sc = 30;
  function points(g, vid) {                                                 // named points of the player in the box's units (through the engine's camera crop), smoothed a little
    const c = g.__cam, k = pl.pts; if (!c || !k || !pl.seen || pl.src !== 'cam') { for (const n in YP) delete YP[n]; return false; }
    const vw = vid.videoWidth, vh = vid.videoHeight, e = TJ.edge;
    for (const n in NAMES) { const p = k[NAMES[n]]; if (!p || !((p.visibility ?? 1) > .5 && p.x > e && p.x < 1 - e && p.y > e && p.y < 1 - e)) { delete YP[n]; delete YV[n]; continue; } const x = c.w - (p.x * vw - c.sx) / c.Wp * c.w, y = (p.y * vh - c.sy) / c.Hp * c.h, o = YP[n]; if (o) { YV[n] = Math.hypot(x - o[0], y - o[1]); YP[n] = [o[0] + (x - o[0]) * .6, o[1] + (y - o[1]) * .6]; } else { YP[n] = [x, y]; YV[n] = 0; } }
    if (YP.lShoulder && YP.rShoulder) sc = clamp(Math.hypot(YP.lShoulder[0] - YP.rShoulder[0], YP.lShoulder[1] - YP.rShoulder[1]), 12, 60); return !!(YP.lShoulder && YP.rShoulder);
  }
  const glow = (g, x, y, r, col, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(.35, `rgba(${col},${(a * .55).toFixed(3)})`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const flake = (g, x, y, r, a, col = WHITE) => { g.strokeStyle = `rgba(${col},${a})`; g.lineWidth = Math.max(.7, r * .13); g.beginPath(); for (let i = 0; i < 3; i++) { const an = i * Math.PI / 3 + .26, cx = Math.cos(an) * r, cy = Math.sin(an) * r; g.moveTo(x - cx, y - cy); g.lineTo(x + cx, y + cy); for (const s of [-1, 1]) for (const d of [-1, 1]) { const bx = x + cx * .6 * s, by = y + cy * .6 * s, a2 = an + (s > 0 ? 0 : Math.PI) + d * .7; g.moveTo(bx, by); g.lineTo(bx + Math.cos(a2) * r * .3, by + Math.sin(a2) * r * .3); } } g.stroke(); };
  /* nothing is ever drawn over a face: a hole in the shape of the head */
  const noFace = (g, f, x, y, w, h) => { if (!f) return; g.beginPath(); g.rect(x, y, w, h); g.ellipse(f[0], f[1], f[2] * 1.3, f[2] * 1.6, 0, 0, 7); g.clip('evenodd'); };
  function youDraw(g, K, I) {
    const t = API.clock, dt = clamp(t - ydT, 0, .1); ydT = t; const m = g.__m || { x: 0, y: 0 }, w = I.w, h = I.h, x0 = -m.x, y0 = -m.y, W = w + 2 * m.x, H = h + 2 * m.y, has = points(g, I.vid), head = YP.nose ? [YP.nose[0], YP.nose[1], Math.max(sc * .75, 22)] : null;
    if (!FY || Math.abs(FY.W - W) > 1 || Math.abs(FY.H - H) > 1) FY = makeFrost(W, H, 7);
    for (const n in YV) YS[n] = (YS[n] || 0) + ((dt > 0 ? YV[n] / sc / dt : 0) - (YS[n] || 0)) * Math.min(1, dt * 5);
    const hp = S.hold ? clamp((t - S.holdT0) / S.holdDur) : 0, since = t - S.cutAt, rs = t - S.resT;
    /* dancing: gold light on the parts that move (bigger and brighter the faster) [old: nova-lights.js:127] */
    if (S.phase === 'dance' && has && !calm) { g.save(); noFace(g, head, x0, y0, W, H); g.globalCompositeOperation = 'lighter'; for (const n of ICEJ) if (YP[n]) { const e = clamp((YV[n] || 0) / (sc * .22 * Math.max(1, dt * 24))); if (e > .08) glow(g, YP[n][0], YP[n][1], sc * (.22 + .4 * e), GOLDC, (.12 + .3 * e).toFixed(3)); } g.restore(); }
    /* three in a row: fire on his hands and above his head [old: nova-lights.js:209-212] */
    if (S.fire && has && (S.phase === 'dance' || S.phase === 'cue') && !calm) { const f = .75 + .25 * Math.sin(t * 14); g.save(); g.globalCompositeOperation = 'lighter'; for (const n of ['lWrist', 'rWrist']) if (YP[n]) { glow(g, YP[n][0], YP[n][1], sc * .7 * f, '255,170,60', .5); if (rp() < .7) PY.add(YP[n][0] + (rp() - .5) * sc * .3, YP[n][1], (rp() - .5) * 12, -(50 + rp() * 40), .45 + rp() * .25, 2 + rp() * 2.5, '255,190,80'); } g.restore(); }
    /* the count-in: one ring closes on his body and lands on the cut */
    if (S.phase === 'cue' && has) { const bps = (CFG.song && CFG.song.bps) || 2, left = clamp((S.cutB - API.beat()) / C.cueBeats), cx = (YP.lShoulder[0] + YP.rShoulder[0]) / 2, cy = (YP.lShoulder[1] + YP.rShoulder[1]) / 2 + sc * .9, r = sc * (1.7 + 3.2 * left); g.strokeStyle = `rgba(${ICE},${(.35 + .55 * (1 - left)).toFixed(3)})`; g.lineWidth = 2 + 2.5 * (1 - left); g.save(); noFace(g, head, x0, y0, W, H); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); g.restore(); void bps; }
    /* the hold and its answer: the frozen window, ice on his body, the ring that empties */
    const outA = S.res && rs >= 0 && rs < (S.res === 'star' || S.res === 'almost' ? .45 : .3) ? { k: S.res === 'star' ? 'gold' : S.res === 'almost' ? 'silver' : 'melt', a: rs / (S.res === 'star' || S.res === 'almost' ? .45 : .3) } : null;
    if (S.hold || outA) {
      const grow = S.hold ? eOC(since / .15) : 1, pulse = S.hold ? clamp(1 - Math.abs(t - (S.holdT0 + TJ.stopGraceS)) / .12) : 0, deep = eIQ(S.hold ? hp : 1), fade = outA ? 1 - outA.a : 1;
      drawFrost(g, x0, y0, FY, { grow, p: S.hold ? hp : 1, pulse, out: outA }, head ? [[head[0] - x0, head[1] - y0, head[2] * 1.5]] : [], 1, (g.__m && g.__m.k) || 1);
      if (has && fade > 0) {
        /* ice on his body: a soft band and a bright thin rim on every bone, climbing from the lowest part up in .45 s, deeper as the hold goes on; never on the face [old: nova-lights.js:191-208] */
        let low = -1e9, top = 1e9; for (const n of ICEJ) if (YP[n]) { low = Math.max(low, YP[n][1]); top = Math.min(top, YP[n][1]); } const climb = low - (low - top + sc) * eOC(since / .45), sI = Math.min(sc, 38), jm = J.st.joint, bar = J.st.thr.move;
        g.save(); noFace(g, head, x0, y0, W, H); g.lineCap = 'round'; g.globalCompositeOperation = 'lighter';
        for (const pass of [0, 1]) { g.beginPath(); for (const [a, b] of BONES) { const A = YP[a], Bp = YP[b]; if (S.hold && ((still[a] ?? 1) <= 0 || (still[b] ?? 1) <= 0)) continue; /* a moving arm or leg wears no ice */ if (!A || !Bp || Math.min(A[1], Bp[1]) < climb - sc && Math.max(A[1], Bp[1]) < climb) continue; if (Math.hypot(A[0] - Bp[0], A[1] - Bp[1]) > sc * 3.2) continue; g.moveTo(A[0], A[1]); g.lineTo(Bp[0], Bp[1]); }
          if (pass) { g.strokeStyle = `rgba(${WHITE},${((.45 + .45 * deep + .5 * pulse) * fade).toFixed(3)})`; g.lineWidth = 1.3 + deep; } else { g.strokeStyle = `rgba(${ICE},${((.16 + .26 * deep) * fade).toFixed(3)})`; g.lineWidth = sI * (.2 + .1 * deep); } g.stroke(); }
        /* frost that grows on every part while it is still; a part that moves loses it and glows warm (never red) */
        for (const n of ICEJ) { const P = YP[n]; if (!P || P[1] < climb) continue; const key = JUDGED.includes(n) ? n : null, mv = key && S.hold && t > S.holdT0 + TJ.stopGraceS ? (jm[key] || 0) : 0, hot = S.hold && t > S.holdT0 + .05 ? Math.max(clamp((mv - bar * .45) / (bar * .7)), key ? 0 : clamp(((YS[n] || 0) - 1.1) / .8)) : 0;
          HOT[n] = hot; QT[n] = hot > .05 ? 0 : (QT[n] || 0) + dt;
          still[n] = S.hold ? hot > .05 ? Math.max(0, (still[n] || 0) - dt * 4) : clamp((still[n] || 0) + dt / Math.max(.8, S.holdDur * .55), .01) : (still[n] || 0);
          if (hot > .05) { if (rp() < .35 && !calm) PY.add(P[0] + (rp() - .5) * sI * .3, P[1], (rp() - .5) * 18, 10 + rp() * 20, .5 + rp() * .3, 1.2 + rp() * 1.6, ICE, 260, 1); } else { glow(g, P[0], P[1], sI * .34, ICE, ((.14 + .2 * deep) * fade).toFixed(3)); if (still[n] > .12 && QT[n] > .4) flake(g, P[0], P[1], sI * (.12 + .26 * still[n]), (.85 * fade).toFixed(3)); } }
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
    if (S.phase === 'cue' && face) { const left = clamp((S.cutB - API.beat()) / C.cueBeats), cy = face[1] + face[2] * 3.2, r = face[2] * (2.6 + 3.4 * left); ng.strokeStyle = `rgba(${ICE},${(.3 + .5 * (1 - left)).toFixed(3)})`; ng.lineWidth = (2 + 2.5 * (1 - left)) * u; ng.save(); noFace(ng, face, 0, 0, W, H); ng.beginPath(); ng.arc(face[0], cy, r, 0, 7); ng.stroke(); ng.restore(); }
    if (S.hold || S.show || outA) { const hp = S.hold || S.show ? clamp((t - S.holdT0) / S.holdDur) : 1; drawFrost(ng, 0, 0, FN, { grow: S.hold || S.show ? eOC(since / .15) : 1, p: hp, pulse: S.hold ? clamp(1 - Math.abs(t - (S.holdT0 + TJ.stopGraceS)) / .12) : 0, out: outA }, face ? [[face[0], face[1], face[2] * 1.25]] : [], Math.max(1, u)); }
    if (since >= 0 && since < .12 && !calm) { const a = .6 * (1 - since / .12), c = face || [W / 2, H / 2, 40], q = ng.createRadialGradient(c[0], c[1], c[2] * 1.2, c[0], c[1], Math.hypot(W, H) * .6); q.addColorStop(0, `rgba(${WHITE},0)`); q.addColorStop(.5, `rgba(${WHITE},${(a * .7).toFixed(3)})`); q.addColorStop(1, `rgba(${WHITE},${a.toFixed(3)})`); ng.fillStyle = q; ng.fillRect(0, 0, W, H); }
    PN.draw(ng, dt);
  }

  /* ---------- the game ---------- */
  const fire = (n, d) => API.fire(n, d); let nPraise = 0, nHelp = {};
  function verdict(i, s, hold, danced, o = {}) {
    const res = hold.finish(), st = J.st, e = { i, shape: s, res, why: hold.why, maxE: +hold.maxE.toFixed(2), bar: +st.thr.move.toFixed(2), gold: +st.thr.tight.toFixed(2), seen: hold.totS ? +(hold.seenS / hold.totS).toFixed(2) : 0, mean: +hold.meanE.toFixed(2), frames: hold.frames, danced, dancedS: +S.dancedS.toFixed(1), danceE: +(S.danceN ? S.danceE / S.danceN : 0).toFixed(2), trace: hold.trace.filter((_, k) => k % 3 === 0) };
    let out = o.skip ? 'skip' : res === 'noshow' ? 'skip' : res === 'held' ? 'star' : res === 'almost' ? 'almost' : 'notyet';
    if (out === 'almost' && hold.why === 'a hand came or went' && hold.maxE < st.thr.tight && hold.meanE < .7 * st.thr.tight) { out = 'star'; e.why = ''; }   /* [n38] head to hips in the picture: his hands hang at the edge and flicker in and out while he stands like a stone. Nothing moved, so it is gold */
    if (out === 'star' && !danced) out = 'still'; else if (out === 'almost' && !danced) out = 'nodance';   /* [n38] his fault of 31 Dec: he froze perfectly twice and got nothing. A freeze held well always gets something: not the gold star (that is for dance AND freeze), but an ice star, her "So still!" and a chime */
    e.calmS = +(o.calmS || 0).toFixed(2); if (out === 'notyet' && danced && e.calmS >= .55) { out = 'almost'; e.late = true; }   /* [n31] he stopped late and then stood still to the end: that was a real try, it is "so close" */
    if (out === 'almost' && !e.late && !(e.mean < C.tried * Math.max(e.danceE, e.bar * .6))) { out = 'notyet'; e.why += ', never slowed down'; }   /* [n31] his fault (b): "so close" only for a real try */
    e.out = out; if (i) S.holds[i - 1] = e; ev('verdict', e); return e;
  }
  /* what she sees of him, for the start and for a player who walks away. A wide screen (laptop) asks for the hips, a phone for a knee; head and shoulders alone are never "ok" [n31, his fault (a)] */
  let upT = 0; const wide = () => innerWidth > innerHeight;
  function seeNow() { if (pl.src === 'bot') return 'ok'; if (pl.src !== 'cam') return 'along'; if (!B) { upT = 0; return API.dark && API.dark() ? 'dark' : 'nobody'; } const t = API.clock; if (!upT) upT = t; if (t - (wide() ? hipOnly : hipT) < .6) return 'ok'; if (wide() && KS.lines.length && B.lElbow.ok && B.rElbow.ok && B.nose.ok && B.nose.y > .1 && J.sw(B) < .36) return 'ok'; /* [n38] a laptop: head, shoulders and both elbows with air around them is enough, the judge needs no more */ return KS.stay ? 'desk' : 'close'; }
  const look = () => { const k = B; if (!k || !k.lShoulder || !k.lShoulder.ok || !k.rShoulder.ok || pl.src !== 'cam') return null; return { x: (k.lShoulder.x + k.rShoulder.x) / 2, y: (k.lShoulder.y + k.rShoulder.y) / 2, w: Math.max(.02, Math.hypot(k.lShoulder.x - k.rShoulder.x, k.lShoulder.y - k.rShoulder.y)) }; };

  const tooNear = () => { if (KS.desk || pl.src !== 'cam' || !S.whole) return false; const q = look(); return !!q && (API.clock - hipOnly > .9 || S.base && q.w > S.base.w * 1.6 && q.w > .15); };
  /* she goes into the figure: starts C.lead beats before the cut and stands exactly at it */
  function figIn(s, cut) { const from = API.pose(); { const L = window.__n && window.__n.last; if (L) from.set(L); } const b0 = API.beat(), b1 = cut - .06; S.fig = s; API.go(() => FIG.IN[s](clamp((API.beat() - b0) / Math.max(.2, b1 - b0)), from), .10); }
  function figOut(s) { const b0 = API.beat(); API.go(() => FIG.OUT[s](API.beat() - b0), .16); }
  const LV = { snd: null };
  /* the cut, the same instant in every place */
  function cutNow(dur, o = {}) { API.statue(true); API.ice = 1; S.cutAt = S.holdT0 = API.clock; S.holdDur = dur; S.res = null; S.figT = API.clock; for (const n in still) still[n] = 0; for (const n in QT) QT[n] = 0; crack = null; if (API.talking) API.shh(); if (!o.show) API.youLive = true; else S.show = true; if (cardE.classList.contains('on')) cardE.classList.add('ice');
    if (!o.quiet) { fire('snd', { n: call(), g: 1.25 }); } big('FREEZE!', '#bfe6ff', .9); void LV; }
  const thaw = () => { API.statue(false); API.ice = 0; S.fig = ''; };

  /* dance up to the cut. 'cut' | 'gone'. seg {start, cut, end, s, trick} */
  function* toCut(seg, i, o = {}) {
    let didCard, didCue, didPose, dn, tk, lostT = 0, md = 0, moved = API.clock, nJoin = 0; const game = i > 0, vol = o.vol || 1; S.shape = seg.s;
    const arm = () => { S.cutB = seg.cut; didCard = didCue = didPose = !!seg.trick; dn = false; tk = 0; S.dancedS = md = 0; S.dp = []; S.danceE = S.danceN = 0; S.stingFor = null; S.phase = 'dance'; card(null); moved = API.clock; };
    arm(); API.shot = 'dance'; API.P('dance', i); if (!API.song() || Math.abs(API.beat() - seg.start) > 1.5) seek(seg.start, vol); if (!seg.trick) K.turn('both', S.more ? 'DANCE BIGGER!' : 'DANCE!'); S.more = false; API.smile = .9;
    const d0 = i > 1 ? seg.start + 2 /* the "one" after the slam */ : 0; if (!d0) { dn = true; API.go(danceFn(DANCES[Math.max(0, i - 1)]), .3); }
    while (mt() < seg.cut) {
      const left = seg.cut - mt();
      if (KS.again) { KS.again = false; seek(Math.min(bar4(seg.start), seg.cut - 2), vol); arm(); dn = true; API.go(danceFn(DANCES[Math.max(0, i - 1)]), .3); K.turn('both', 'DANCE!'); continue; }
      if (KS.skip) { KS.skip = false; if (left > C.cueBeats + .3) { seek(seg.cut - C.cueBeats, vol); S.jump = true; } else { seek(seg.cut, vol); break; } continue; }   /* NEXT works at once: first tap = the count-in, second tap = the stop */
      if (!dn && mt() >= d0) { dn = true; API.go(danceFn(DANCES[i - 1]), .3); }
      if (S.dancedS > md + .15) { md = S.dancedS; moved = API.clock; } if (API.clock - moved > C.idle && B && left > C.cueBeats + 2 && nJoin < 2) { moved = API.clock; nJoin++; K.join(); }
      if (pl.src === 'cam' && !B) { lostT = lostT || API.clock; if (API.clock - lostT > C.wait) { hush(); card(null); S.phase = 'look'; API.go(API.mover('idle'), .4); ev('lost'); const w = yield* K.place(() => { const v = seeNow(); return v === 'close' ? 'ok' : v; }, true); if (w === 'along' && !B) return 'gone'; KS.skip = false; S.lost = false; seek(Math.min(bar4(seg.start), seg.cut - 2), vol); arm(); dn = true; lostT = 0; API.go(danceFn(DANCES[Math.max(0, i - 1)]), .3); K.turn('both', 'DANCE!'); continue; } } else lostT = 0;
      { const nr = tooNear(); if (nr && !S.near) S.near = API.clock; if (!nr) { if (S.nearOn) { stepCard(false); if (S.phase === 'dance') K.turn('both', 'DANCE!'); } S.near = 0; S.nearOn = false; } else if (!S.nearOn && API.clock - S.near > .7 && S.phase === 'dance') { S.nearOn = true; S.nearAt = API.clock; K.turn('both', 'STEP BACK!'); stepCard(true); if (API.cheer) API.cheer('wave'); S.nearSaid = false; }
        if (S.nearOn && !S.nearSaid && !API.talking && API.clock - (S.heardAt ?? -99) > 2.2 && !(window.LISTEN && window.LISTEN.hearing)) { S.nearSaid = true; if (S.phase === 'dance') K.say('z_back', 0);   /* he has just asked something: her answer comes first, then this */ } }
      if (S.missRow >= 1 && S.cheers < 2 && S.cheerR !== i && S.dancedS > 2.6 && left > C.cardBeats + 1.5 && !API.talking && !S.nearOn && !(window.LISTEN && window.LISTEN.hearing) && API.clock - S.resT > 3.4 && API.clock - (S.nearAt ?? -99) > 9) { S.cheerR = i; if (sayL(['t_dance2', 't_dance'][S.cheers])) { S.cheers++; API.burst(20, 0, 1, .35, 1); if (API.cheer) API.cheer('small'); if (!calm) for (const n of ['lWrist', 'rWrist']) if (YP[n]) burstAt(PY, YP[n][0], YP[n][1], 10, 90, GOLDC, .8, 60); } }   /* a child who misses the freezes but really dances hears something good that is true */
      if (!didCard && left <= C.cardBeats && !(S.nearOn && left > C.cueBeats)) { stepCard(false); didCard = true; card(seg.s); ev('card', { shape: seg.s }); }
      if (!didCue && left <= C.cueBeats) { didCue = true; S.phase = 'cue'; S.cueAt = API.clock; K.turn('both', 'GET READY…'); fire('cue', { part: 'hips', parts: [], at: API.clock + left / BPS, mode: 'freeze' }); ev('cue', { left: +left.toFixed(2) }); }
      if (didCue && !seg.trick && tk < C.ticks.length && left <= -C.ticks[tk]) { tk++; cardTick(); }
      if (left <= 2.2) stingAt(seg.cut);
      if (!didPose && left <= C.lead) { didPose = true; figIn(seg.s, seg.cut); }
      yield .01;
    }
    S.late = +((mt() - seg.cut) / BPS).toFixed(3); void game; if (i) speed(i); return 'cut';
  }
  /* the hold with the judge. Gives the verdict, or 'again' */
  function* holdIt(seg, i, prev) {
    const dur = (seg.end - seg.cut) / BPS, danced = seg.trick ? !!prev : didDance(seg); S.danced = danced; API.P('hold', i); S.phase = 'hold'; stingAt(seg.cut); cutNow(dur); K.turn('ice', i ? 'HOLD IT' : 'LIKE ME!');
    const hold = S.hold = new Hold(J, API.clock, dur, TJ); fire('freeze', { i, try: !i }); ev('cut', { i, danced, dancedS: +S.dancedS.toFixed(1), need: S.need, limb: S.limb, pics: S.danceN, late: S.late }); let cracked = false, pulsed = false, like = 0, seenN = 0, nearN = 0, legT = [0, 0], ICED = { arms: [0, 0], legs: [0, 0], body: [0, 0] }, skip = false, calmAt = 0; S.crackN = ''; KS.skip = KS.again = false;
    while (mt() < seg.end && API.clock - hold.t0 < dur + 1) { const t = API.clock - hold.t0; if (KS.skip) { KS.skip = false; skip = true; seek(seg.end); break; } if (KS.again) { KS.again = false; S.hold = null; S.res = null; thaw(); card(null); return 'again'; }
      if (!pulsed && t >= TJ.stopGraceS) { pulsed = true; ev('judging', { i }); if (!i) J.startSample(); }
      if (!cracked && hold.broke) { cracked = true; let n = '', m = 0; for (const j in J.st.joint) if (j !== 'head' && J.st.joint[j] > m) { m = J.st.joint[j]; n = j; } S.crackN = n; crack = { t: API.clock, n: n || 'lWrist', a: rp() * 6 }; sfx('snap', .7); ev('crack', { part: n, at: +t.toFixed(2) }); } if (!B || J.st.energy > .6 * Math.min(J.st.thr.move, Math.max(.45, S.danceN ? S.danceE / S.danceN : 9))) calmAt = 0; else calmAt = calmAt || API.clock; if (pulsed) { if (tooNear()) nearN++; if (hold.t0 + dur - API.clock < Math.max(1.3, dur * .45)) for (const [k, L] of [['arms', ['lWrist', 'rWrist', 'lElbow', 'rElbow']], ['legs', ['lAnkle', 'rAnkle', 'lKnee', 'rKnee']], ['body', ['lShoulder', 'rShoulder', 'lHip', 'rHip']]]) for (const n of L) if (YP[n]) { ICED[k][1]++; if (!(HOT[n] > .05)) ICED[k][0]++; if (k === 'legs') { legT[1]++; if ((YS[n] || 0) < .5) legT[0]++; } }   /* the last part of the hold, the same measure that draws the ice: what she says is what he sees */ seenN++; if (FIG.like(seg.s, B, S.base)) like++; } yield .01; }
    /* the try together is also the measure of his own stillness (the old game's 2 s of standing still, without the waiting) */
    if (!i && pl.src === 'cam' && J.st.sample) { { const a = J.st.sample.slice().sort((x, y) => x - y); S.own = a.length ? a[a.length >> 1] : 9; } if (hold.brokeAt == null && J.st.sample.length > 8 && S.own < .62 && S.own < .35 * (S.danceN ? S.danceE / S.danceN : 1) /* only a hold that is far calmer than his dance tells how still his still is: a shaky camera passes, a slow walker does not */) { S.calib = J.finishCalibration(); ev('calib', { still: +S.calib.still.toFixed(2), bar: +S.calib.move.toFixed(2), gold: +S.calib.tight.toFixed(2), pictures: S.calib.n }); } else J.st.sample = null; }
    if (S.base && !i) { const q = look(); if (q && q.w < S.base.w) S.base.w = q.w; }
    const v = verdict(i, seg.s, hold, danced, { skip, calmS: calmAt ? API.clock - calmAt : 0 }); { const f = k => ICED[k][1] > 12 ? ICED[k][0] / ICED[k][1] : null, a = f('arms'), l = f('legs'), b = f('body'); v.ice = { arms: a, legs: l, body: b }; const m = Math.min(a ?? 1, l ?? 1, b ?? 1); v.tip = m > .97 ? '' : m === a ? 'arms' : m === l ? 'legs' : 'body'; v.froze = l !== null && legT[0] > legT[1] * .9 ? /* praise asks for more than the ice: legs that were really quiet */ 'LEGS' : a !== null && a > .85 ? 'ARMS' : ''; } v.near = nearN > seenN * .3; if (i) { if (v.out === 'notyet' && danced && S.missRow >= 1 && v.froze && !v.near) { v.out = 'almost'; v.part = v.froze; } else if (v.out === 'notyet' && danced && S.missRow >= 1 && !v.near && v.mean < .55 * v.danceE) { v.out = 'almost'; v.slow = true; } S.missRow = /notyet/.test(v.out) ? S.missRow + 1 : 0; }   /* [n31] nobody waits for ever: after a miss, legs or arms that really wore their ice to the end are worth silver, and that is what it says */
    v.like = seenN > 10 && like > seenN * (seg.s === 'frog' ? .35 : .5); ev('ice', { i, ...v.ice, tip: v.tip }); S.hold = null; S.res = v.out === 'nodance' ? 'skip' : v.out === 'still' ? 'almost' : v.out; S.resT = API.clock; S.phase = 'result'; card(null); thaw(); return v;
  }
  /* what he sees at once for each answer, and which line may follow. Never a verdict against him */
  function answer(v, seg, i) {
    const vp = window.__vp || { w: innerWidth, h: innerHeight }, ux = Math.min(vp.w, vp.h) / 300, g = i > 0; K.turn(''); S.line = ''; API.go(API.mover('idle'), .1); if (seg.final && v.out === 'star') API.go(API.mover('cheer'), .22); else figOut(seg.s); API.smile = 1;
    const base = { i, m: v.maxE, danced: v.danced, try: !g };
    if (v.out === 'star') { if (g) { S.stars++; S.streak++; } const perfect = v.maxE < .5 * v.bar; fire('held', { ...base, good: true, grade: perfect ? 'perfect' : 'good' }); fire('lift', { part: 'freeze', grade: perfect ? 'perfect' : 'good', n: S.stars }); if (g) { fire('streak', { n: S.streak }); fire('stepdone', { id: 'freeze ' + i }); }
      sfx('shatter', .8); sfx('ding' + Math.max(0, Math.min(S.streak - 1, 7)), .5, API.AC ? API.AC.currentTime + .06 : 0); API.gold = 1; API.burst(46, 0, 1.0, .35, 1.25); big(seg.trick ? 'TRICK HELD!' : v.like ? 'JUST LIKE ME!' : 'YOU HELD IT!', '#ffd23f', 1.2);
      if (FY && !calm) { const m0 = FY, x0 = -(m0.W - 240) / 2, y0 = -(m0.H - 320) / 2; shards(PY, m0, x0, y0, GOLDC, 1); if (YP.nose) { starPos = [YP.nose[0], YP.nose[1] - sc * 1.75]; starFx = API.clock + .06; burstAt(PY, starPos[0], starPos[1], 26, 150, GOLDC, 1, 130); burstAt(PY, starPos[0], starPos[1], 20, 100, '125,240,255', .8, 60); } } if (FN && !calm) shards(PN, FN, 0, 0, GOLDC, ux * 2);
      if (v.like && !calm) { sfx('spark', .35, API.AC ? API.AC.currentTime + .22 : 0); for (const n of ['lWrist', 'rWrist', 'lElbow', 'rElbow']) if (YP[n]) burstAt(PY, YP[n][0], YP[n][1], 7, 70, '255,240,190', .7, 40); }   /* the copy: a small extra sparkle on his hands */
      if (g) S.line = seg.trick ? 'z_ptrick' : S.streak === 3 ? 'z_row' : !v.like && !S.told && i < 4 && B && pl.src === 'cam' && !KS.desk ? (S.told = 1, 'z_copy') /* once: "So still! Now copy my shape, too." The star is for the stillness */ : v.like && (S.nLike = (S.nLike || 0) + 1) % 3 === 1 ? 'z_like' : perfect ? ['z_p1', 'z_p2'][nPraise++ % 2] : 'z_p3'; if (S.streak >= C.fireFrom && !S.fire) { S.fire = true; ev('fire', { on: true }); } return; }
    if (g) { S.streak = 0; if (S.fire) { S.fire = false; ev('fire', { on: false }); } fire('streak', { n: 0 }); } const once = n => { nHelp[n] = (nHelp[n] || 0) + 1; return nHelp[n] <= (/^z_(arms|feet)/.test(n) ? 6 : 1) ? n : ''; };
    if (v.out === 'almost') { if (g) S.silvers++; fire('held', { ...base, good: false, almost: true, why: v.why }); fire('miss', { part: 'freeze', why: 'almost' }); sfx('shatter', .4); sfx('chime', .3); big(v.part ? v.part + ' FROZEN!' : 'SO CLOSE!', '#d8f1ff', 1.2); if (g) S.line = v.part ? S.tip === 'z_arms' ? '' : v.tip === 'arms' ? once('z_arms') : v.tip === 'legs' ? once('z_feet') : '' : v.slow ? once('t_stop2') : v.late ? once('t_stop') || once('t_stop2') : once('z_close'); if (FY && !calm) shards(PY, FY, -(FY.W - 240) / 2, -(FY.H - 320) / 2, SILV, .8); if (FN && !calm) shards(PN, FN, 0, 0, SILV, ux * 1.5); }
    else if (v.out === 'notyet') { fire('held', { ...base, good: false }); fire('miss', { part: 'freeze', why: 'moved' }); if (g && !seg.final) { if (v.near) { big('STEP BACK!', '#ffd23f', 1.4); S.line = ''; } else { big({ arms: 'LOCK YOUR ARMS!', legs: 'HEAVY FEET!' }[v.tip] || 'LIKE A STATUE!', '#fff3d6', 1.4); /* the reason in the big word itself: it needs no time, so it is there also before the trick */ const t = { arms: 'z_arms', legs: 'z_feet' }[v.tip] || ''; S.line = !t || S.tip === t && API.clock - (S.tipAt ?? -99) < 20 ? '' : once(t); if (S.line) { S.tip = t; S.tipAt = API.clock; } } } }
    else if (v.out === 'still') { if (g) S.calms = (S.calms || 0) + 1; fire('held', { ...base, good: null, danced: false, still: true }); fire('miss', { part: 'freeze', why: 'nodance' }); sfx('shatter', .4); sfx('chime', .35); API.burst(16, 0, 1, .35, 1); big('SO STILL!', '#d8f1ff', 1.3); if (g) { S.line = S.calms % 2 ? 'z_calm' : S.calms === 2 ? 'z_dance' : ''; S.more = true; } if (FY && !calm) shards(PY, FY, -(FY.W - 240) / 2, -(FY.H - 320) / 2, SILV, .8); if (FN && !calm) shards(PN, FN, 0, 0, SILV, ux * 1.5); if (YP.nose && !calm) burstAt(PY, YP.nose[0], YP.nose[1] - sc * 1.75, 18, 100, '190,236,255', .9, 60); }
    else if (v.out === 'nodance') { if (g) S.nodance++; fire('held', { ...base, good: null, danced: false }); fire('miss', { part: 'freeze', why: 'nodance' }); if (g && !seg.final) { S.line = (nHelp.nd = (nHelp.nd || 0) + 1) < 3 ? 'z_dance' : ''; if (S.line) big('DANCE!', '#ffd23f', 1.2); } }
    else { if (g) S.skips++; fire('held', { ...base, good: null, m: null }); fire('miss', { part: 'freeze', why: 'gone' }); }
  }
  /* ---------- the start: hello, the whole thing once with its two sentences, his place, one together ---------- */
  function* begin_() {
    S.phase = 'show'; yield* K.begin({ today: () => { API.shot = 'game'; API.go(API.mover('groove'), .5); } }); S.helloEnd = API.clock; K.ui.hidden = false; yield* songHere(); yield* smooth(); speed('start'); const brief = () => !!(window.LIVE && window.LIVE.brief), W = PLAN.show;
    if (API.clock - (S.heardAt ?? -99) < 14 && !brief()) { const t = API.clock; API.go(API.mover('groove'), .4); while (API.clock - t < 2.7 && !KS.skip) yield .05; }   /* he asked something in her hello and got an answer: a moment that belongs to him before she goes on */
    if (!brief()) for (; ;) { KS.skip = KS.again = false; K.turn('me'); API.P('show'); API.shot = 'dance'; let on = false; const start = () => { if (on) return; on = true; seek(W.start, .62); API.go(danceFn('hype'), .3); };
      yield* K.line('z_music', { pad: 0, marks: [['plays', start, .1]] }); if (!KS.skip && !KS.again) { start(); const L = API.LINES[K.twin('z_stop') || 'z_stop'], k = (L.k || {}).stops || .2; let inn = false; const tick = () => { if (!inn && W.cut - mt() < C.lead) { inn = true; figIn('star', W.cut); } };
        while (mt() < W.cut - k * BPS - .1 && !KS.skip && !KS.again) { tick(); yield .01; }   /* the word "stops" lies on the stop itself */
        if (!KS.skip && !KS.again) { let cut = false; const g = K.line('z_stop', { pad: 0, hold: k + 1.6 }); for (; ;) { const q = g.next(); tick(); if (!cut && mt() >= W.cut) { cut = true; const keep = API.shh; void keep; API.statue(true); API.ice = 1; S.cutAt = S.holdT0 = API.clock; S.holdDur = (W.end - W.cut) / BPS; S.show = true; S.res = null; } if (q.done) break; yield Math.min(q.value, .02); } if (!KS.skip && !KS.again) { $('say').style.opacity = 0; card('star'); cardE.classList.add('ice'); yield* K.line('z_like', { pad: .5 }); card(null); } }   /* "When it stops, we freeze! ... Just like me!": the card and what it is for, before the first try */
        S.show = null; thaw(); } hush(); if (KS.again) continue; break; }
    KS.skip = KS.again = false; API.ice = 0; API.statue(false); API.go(API.mover('idle'), .3); S.phase = 'look';
    K.turn(''); API.shot = 'game'; { const t = API.clock; if (!API.FILM && !API.tracking) { API.go(API.mover('groove'), .4); bed(.4); while (!API.tracking && API.clock - t < 15) yield .1; hush(); if (API.clock - t > .5) { const u = API.clock; while (!B && API.clock - u < 1.2) yield .05; } ev('eyes', { waited: +(API.clock - t).toFixed(1) }); } } const pt = API.clock, w = yield* K.place(seeNow); S.waited = API.clock - pt; KS.skip = false; KS.desk = w === 'desk' || !!KS.sit; S.base = look(); S.whole = w === 'ok'; ev('doctor', { ok: !!B, place: w, desk: !!KS.desk, waited: +S.waited.toFixed(1) }); if (w === 'along' && pl.src === 'cam' && !B) return 'gone';
    if (w === 'desk' && !API.talking && !KS.lines.some(l => l[1] === 'n_here')) yield* K.line('n_here');
    if (pl.src === 'finger') yield* K.line('u_sFingerF');
    const seg = { ...PLAN.tryy, s: 'star' }; for (; ;) { KS.again = false; API.P('ask'); let on = false; const go_ = () => { if (!on) { on = true; seek(seg.start, .72); K.turn('both', 'DANCE!'); API.shot = 'dance'; API.go(danceFn('hype'), .3); S.phase = 'dance'; } }; KS.skip = false; const g = K.line('z_try', { pad: 0, marks: [['dance', go_, .15]] });
      API.go(API.mover('talk'), .3); yield* g; if (KS.skip) { KS.skip = false; hush(); return; } go_(); if ((yield* toCut(seg, 0, { vol: .72 })) === 'gone') return 'gone'; const v = yield* holdIt(seg, 0, false); if (v === 'again') continue; API.songGain(.72, .02); answer(v, seg, 0); S.first = +API.clock.toFixed(1);
      yield .75; if (KS.again) continue; API.go(API.mover('groove'), .35); API.P('ask'); yield* K.line(v.out === 'star' ? 'z_got' : 'z_go', { pad: 0 }); if (KS.again) continue; break; }
    KS.again = false;
  }
  function* step() {
    Object.assign(S, { on: true, phase: 'look', round: 0, stars: 0, silvers: 0, skips: 0, nodance: 0, streak: 0, fire: false, holds: [], dancedS: 0, danced: false, danceE: 0, danceN: 0, hold: null, show: null, res: null, resT: -9, cutAt: -9, cueAt: -9, medal: null, end: null, lostT: API.clock, lost: false, calT: 0, base: null, nLike: 0, told: 0, whole: false, near: 0, nearOn: false, missRow: 0, nearAt: -99, cheers: 0, cheerR: 0, tip: '', first: 0, shape: '', fig: '', line: '', micOff: false, micLate: false, calms: 0, more: false, dp: [] });
    card(null); paintRow(); rowE.style.opacity = 0; sounds(); J.reset(); nPraise = 0; nHelp = {}; KS.desk = false; upT = 0; for (const n in still) delete still[n];
    let gone = (yield* begin_()) === 'gone', prev = false; if (!gone) { rowE.style.opacity = 1; document.body.classList.add('fzr'); K.ui.hidden = false; micSign(false);
      /* from the lesson into the real game: the piece of the song that still plays runs to its next "one", there his song begins from its first bar */
      KS.again = false; if (API.song()) { const b1 = Math.min(bar4(API.beat() + .3), PLAN.len - .1); while (API.song() && API.beat() < b1 - .03 && API.beat() >= PLAN.show.start && !KS.skip) yield .01; } KS.skip = false; seek(PLAN.game); S.gameAt = API.clock; }
    for (let i = 0; i < R.length && !gone; i++) {
      const r = R[i]; S.round = i + 1; paintRow(); fire('step', { id: 'freeze ' + (i + 1), i, of: R.length }); ev('round', { i: i + 1, shape: r.s, trick: r.trick });
      const g = toCut(r, i + 1); let res, sayAt = S.line && C.talk.includes(i) || S.line && i === 6 ? API.clock + .55 : 0; const word = S.line, last = r.final && !nHelp.last; let lastAt = last ? API.clock + .7 : 0; if (last && S.line && /^(z_arms|z_feet|z_close|t_stop)/.test(S.line)) { sayAt = API.clock + .5; lastAt = API.clock + 3.1; } else if (last) sayAt = 0;   /* after the slam, over the music; before the last round only "Last one", one line, never two */
      for (; ;) { const q = g.next(); if (q.done) { res = q.value; break; } if (sayAt && window.LISTEN && window.LISTEN.hearing) sayAt = 0; if (sayAt && API.clock > sayAt) { if (sayL(word) || API.clock > sayAt + 1.2) sayAt = 0; } if (lastAt && API.clock > lastAt) { if (K.say('z_last', 0)) { lastAt = 0; nHelp.last = 1; } else if (API.clock > lastAt + 2) lastAt = 0; } yield q.value; }
      S.line = ''; if (res === 'gone') { gone = true; break; }
      const v = yield* holdIt(r, i + 1, prev); if (v === 'again') { seek(Math.min(bar4(r.start), r.cut - 2)); i--; continue; } if (!r.trick) prev = v.danced; answer(v, r, i + 1); paintRow(); API.youLive = false;
    }
    /* the end: the slam back and the last run of the song are the fanfare, then the medal and one true thing [old: freeze-game.js:142-147; kp.js:47-51] */
    S.phase = 'end'; K.turn(''); K.ui.hidden = true; card(null); API.P('end'); const judged = S.holds.filter(h => h && h.out !== 'skip').length, m = gone && !S.stars ? null : medal(S.stars, judged, TJ); S.medal = m; speed('end'); S.end = { stars: S.stars, silvers: S.silvers, skips: S.skips, nodance: S.nodance, judged, medal: m, gone }; ev('end', S.end);
    if (S.stars > 0) fire('win', {}); if (gone) hush(); else yield 1.1; API.shot = 'game'; if (!gone) API.go(m ? API.mover('cheer') : API.mover('groove'), .3);
    const won = S.holds.filter(h => h && h.out === 'star'), real = won.filter(h => h.shape !== 'statue').sort((a, b) => a.mean - b.mean)[0], NTH = { 1: 'z_b1', 2: 'z_b2', 3: 'z_b3', 5: 'z_b5', 8: 'z_b6' }, LIKE = { 4: 'z_blow', 7: 'z_bleg' };
    const nameIt = h => NTH[h.i] || h.like && LIKE[h.i] || '', word = real ? nameIt(real) || (won.some(h => h.shape === 'statue') ? 'z_bstat' : S.holds.every(h => h && h.danced) ? 'z_bdance' : 'z_p3') : won.length ? 'z_bstat' : S.holds.length === R.length && S.holds.every(h => h && h.danced) ? 'z_bdance' : 'z_b0'; S.best = word;
    const head = m === 'gold' ? 'GOLD!' : m === 'silver' ? 'SILVER!' : m === 'bronze' ? 'BRONZE!' : '', MC = { gold: ['#ffd23f', '#e8a400'], silver: ['#dfe6f2', '#9aa7c0'], bronze: ['#f0a868', '#b86c2c'] }[m];
    if (m) { K.card(MEDAL(MC[0], MC[1]), head, (API.LINES[word] || {}).t || '', head + ' Gold stars: ' + S.stars); API.gold = m === 'gold' ? 1 : .6; API.smile = 1; API.burst(m === 'gold' ? 70 : 40, 0, 1.03, .38, 1.4); if (!calm) for (let i = 0; i < 40; i++) PN.add(rp() * nc.clientWidth, -10 - rp() * 60, (rp() - .5) * 40, 60 + rp() * 120, 1.6 + rp(), 2 + rp() * 3, rp() < .5 ? GOLDC : '125,240,255', 60, 1); } else API.smile = .8;
    { let k = 0; for (let i = 0; i < R.length; i++) if (S.holds[i] && S.holds[i].out === 'star') { yield .16; const d = dots[i]; d.classList.remove('star'); void d.offsetWidth; d.classList.add('star'); sfx('ding' + Math.min(k++, 7), .35); } }
    if (!gone) while (API.song() && mt() < PLAN.out - 1) yield .02; bed(.34); yield* K.finish(word); S.bedTill = API.clock + 14; S.on = false; S.phase = '';
  }
  API.on('say', d => { if (d && S.phase === 'end' && /^(s_again|l_again)$/.test(d.n) && (!API.FILM || Q.has('ends'))) { $('go').classList.add('fz3'); $('cam').textContent = 'Play again'; { const b = document.querySelector('#go .dgo'); if (b) b.textContent = 'Play another game'; } $('nocam').hidden = true; $('cam').disabled = false; $('go').hidden = false; } });
  API.on('heard', d => { if (d && d.text) S.heardAt = API.clock; });
  /* [n38] only one Nova at a time: on 31 Dec two tabs with the game were open and both used the graphics card. The newest one plays, the older one lets go of everything and shows one button */
  if (API.CFG.onetab && !API.FILM && window.BroadcastChannel) { const ch = new BroadcastChannel('nova-plays'), me = Math.random().toString(36).slice(2); API.on('start', () => { try { ch.postMessage({ me }); } catch (e) { } }); ch.onmessage = e => { if (!e.data || e.data.me === me || !API.started || S.rest) return; S.rest = true; ev('rest', { why: 'another tab plays' }); hush(); API.shh(); API.fire('stage.leave', {}); API.stop(); const v = API.vid; if (v && v.srcObject) for (const t of v.srcObject.getTracks()) t.stop(); try { API.AC && API.AC.suspend(); } catch (x) { }
      const d = document.createElement('div'); d.id = 'fzrest'; d.setAttribute('role', 'dialog'); d.style.cssText = 'position:fixed;inset:0;z-index:98;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:#231546f2;color:#fff;font:800 26px/1.2 "Baloo 2","Nunito",system-ui,sans-serif;text-align:center;padding:20px'; d.innerHTML = '<span>Nova plays in your other window.</span><button type="button" style="border:0;border-radius:999px;padding:16px 30px;font:inherit;font-size:22px;background:#ffd23f;color:#34205f;cursor:pointer">Play here</button>'; d.lastChild.onclick = () => location.reload(); document.body.append(d); d.lastChild.focus(); }; }
  const reset = () => { S.bedTill = 0; S.on = false; S.phase = ''; S.round = 0; S.hold = null; S.res = null; S.fire = false; S.show = null; S.fig = ''; API.youLive = false; unSting(); card(null); micSign(false); rowE.style.opacity = 0; document.body.classList.remove('fzr'); PY.a.length = PN.a.length = 0; lastK = null; B = null; fingP = null; lastSee = API.clock; };
  API.on('start', reset); API.on('done', unSting); API.on('pause', unSting);
  { const b = document.querySelector('#scard button'); if (b && b.firstChild) b.firstChild.textContent = 'Play close'; }
  const place3 = () => { const s = window.START; if (!s || s.step !== 'place') { if (S.bed) { S.bed = false; hush(); } S.placeT = 0; return; } if (!S.bed && S.on && S.placeT && API.clock - S.placeT > .6 && !API.song()) { S.bed = true; bed(.32); } if (!S.placeT) S.placeT = S.waveT = API.clock; if (API.clock - S.waveT > 6) { S.waveT = API.clock; if (API.cheer) API.cheer('wave'); API.snd('win', .12); } /* a long wait is not a dead one: the friends wave him back */ if (!wide()) return; const p = document.querySelector('#scard p'), t = s.see === 'nobody' ? 'Come into the picture!' : 'Stand up and step back, so I see your legs.'; if (p && p.textContent !== t && !/dark/.test(p.textContent)) p.textContent = t; if (S.on && !S.round && B && !s.stay && API.clock - S.placeT > C.closeS && !API.talking) s.stay = true; };   /* her words for a wide screen; after a long quiet wait she plays close by herself */
  return {
    name: 'freeze3', step,
    before(dt) { if (!fixed || API.bufOf('song') !== fixed) fix(); if (S.bedTill && API.clock > S.bedTill) { S.bedTill = 0; hush(); } see(dt); K.tick(); place3(); if (!micE.hidden && API.clock - micT > 15) micSign(false); },
    after() { if (S.fig && (S.hold || S.show) && S.fig !== 'statue') { const t = API.clock - S.figT; FIG.live(S.fig, t); if (S.fig === 'bear' && API.mo) { const k = clamp(1 - (t - 1.5) / .6); for (const [n, v] of [['jawOpen', .9], ['viseme_aa', 1], ['mouthOpen', 1], ['eyeBlinkLeft', .55], ['eyeBlinkRight', .55], ['browDownLeft', .9], ['browDownRight', .9]]) API.mo(n, v * k); API.mo('browInnerUp', 0); API.mo('smileSoft', .2 * (1 - k)); API.mo('eyeWideLeft', 0); API.mo('eyeWideRight', 0); } } novaDraw(); }
  };
}
