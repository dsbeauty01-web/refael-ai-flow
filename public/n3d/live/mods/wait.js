/* WAIT: NOBODY THERE (1 Jan 2027, lane n50 WAIT). The same law that lane n46 built for Rio (rioup.js), as ONE helper for Nova's and New Nova's games.
   Page json: "mods": [..., "wait"] (a page made with "as" gets it from its base page); settings "wait": { ... } are optional. It changes nothing in a game: it only uses the engine's own
   hold() / release() (the game's clock stands still, exactly as when a child talks to her) and listens to what the engine announces.
   THE LAW, with the camera on and NOBODY in the picture:
     - she does not teach an empty room: after her hello (and the name question) the game stands still; a child who leaves in the middle gets the same after `grace` s;
     - the sign STEP IN stands in the child's half and she invites, warm and playful, `n` times, `every` s apart (3 times, 15 s: the nudge rule of novapython/CLAUDE.md, as for Rio);
     - nobody came: one quiet friendly line, then the start button "Play again". No praise, no stars, nothing counted, and the game's ending show is not played to an empty room;
     - a child who PLAYED and then left for good loses nothing: after the same wait the game's own ending runs (mods/ends.js, mods/bye.js), which saves what the game counted;
     - somebody steps in: she greets ("There you are!" / "You're back with me!") and the game goes on exactly where it stood;
     - NOBODY IS STUCK: any tap, NEXT, AGAIN or key = somebody is there: the game goes on at once and she waits again only after she has seen somebody and lost them again.
   SOMEBODY = any body the tracker finds: only a face, cut at the knees, standing still as a statue (Freeze), too close. The games' own placing help looks after those; they are never sent away.
   A dark room is not "nobody" either (where the page can tell: API.dark). Finger play and robots without a camera: this file does nothing.
   Lines: live/wait/lines.json (older recordings where they exist; spot, peek, here are new, in her free voice). A missing file = a red banner, never a silent fallback.
   Events: wait { k: 'gone' | 'invite' | 'back' | 'skip' | 'end', ... }; the quiet end fires the engine's `done` with { why: 'nobody' }. Debug: window.WAIT. */
const DEF = {
  start: 2,      /* [CLI-FILL] s with nobody after her first line before the game stands still at the start */
  hello: 8,      /* [CLI-FILL] s after which it stands still even when she has said nothing yet (a game that loads long) */
  grace: 1.5,    /* [CLI-FILL] s nobody may be found in the middle of a game before she waits (on top of the tracker's own .9 s): a blink, a spin or a bend is not leaving */
  first: 3,      /* [CLI-FILL] s of waiting before the first invitation (Rio: 5 s at the start, .6 s in the middle) */
  every: 15,     /* s between invitations: novapython/CLAUDE.md "silent 15s" */
  n: 3,          /* invitations: novapython/CLAUDE.md "3 nudges, graceful goodbye" */
  after: 4,      /* [CLI-FILL] s of quiet after anybody's last line before an invitation: the game's own "I can't see you" is not followed at once by hers */
  see: .25,      /* [CLI-FILL] s somebody must be found before she greets: one wrong picture of the tracker is not a child */
  l: 0,          /* 1 = this page's lines are in her live voice (the Wave): the l_ recordings are used */
  down: 'down',  /* the first invitation at the start. The Wave needs arms, not knees: "place" */
  end: 'quiet',  /* 'game' = after the last wait the game's own ending is shown (mods/ends.js, mods/bye.js) */
  lines: { start: ['down', 'come', 'spot'], mid: ['peek', 'come', 'spot'], there: 'there', back: 'back', bye: 'here' } };
const GOLD = '#ffd23f';
const CSS = `#wsign{position:fixed;left:calc(var(--hx,0px) + var(--hw,100vw)/2);top:calc(var(--hy,50vh) + var(--hh,50vh)*.42);transform:translate(-50%,-50%);z-index:5;pointer-events:none;display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 22px 14px;border-radius:26px;background:#34205fe6;color:${GOLD};border:4px solid ${GOLD};font:800 clamp(24px,min(8vw,5.2vh),44px)/1 "Baloo 2","Nunito",system-ui,sans-serif;white-space:nowrap;box-shadow:0 4px 0 #34205f66}
#wsign[hidden]{display:none}#wsign svg{width:1.5em;height:1.5em}#wsign svg{animation:wsg 1.2s ease-in-out infinite}@keyframes wsg{50%{transform:translateY(5px)}}@media (prefers-reduced-motion:reduce){#wsign svg{animation:none}}
body.waiton #usign,body.waiton #c2sign{display:none!important}   /* one sign: the game's own "I can't see you" gives way to STEP IN */
body.waitend #uturn,body.waitend #uui,body.waitend #uher,body.waitend #usign,body.waitend #scard,body.waitend #sname,body.waitend #sarr,body.waitend #big,body.waitend #fzs,body.waitend #fzn,body.waitend #en,body.waitend #ent,body.waitend #enr,body.waitend #isign,body.waitend #isoc,body.waitend #w3c,body.waitend #w3s,body.waitend #w3near,body.waitend #ui,body.waitend #fzcard,body.waitend #enh{display:none!important}   /* after the quiet end: the signs and meters of a game that stopped in the middle (until "Play again") */`;
const PIC = '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="24" cy="9" r="5" fill="currentColor" stroke="none"/><path d="M24 17v14M24 20l-9 7M24 20l9 7M24 31l-6 12M24 31l6 12"/></svg>';

export async function make(API) {
  if (API.Q.get('wait') === 'off') return {};   /* the page as it was before, to compare */
  const O = Object.assign({}, DEF, API.CFG.wait), LS = Object.assign({}, DEF.lines, O.lines), { on, fire, $, pl } = API, c = () => API.clock;
  const S = window.WAIT = { st: '', kind: '', inv: 0, t0: 0, gone: 0, ever: false, skip: false, ended: '', said: 0, log: [] };
  const lg = (k, d = {}) => { S.log.push([+c().toFixed(2), k, d]); if (S.log.length > 200) S.log.shift(); fire('wait', { k, ...d }); };
  const red = t => { let e = document.getElementById('waiterr'); if (!e) { e = document.createElement('div'); e.id = 'waiterr'; e.setAttribute('role', 'alert'); e.style.cssText = 'position:fixed;left:8px;right:8px;top:8px;background:#c8102e;color:#fff;font:700 13px/1.3 system-ui,sans-serif;padding:8px 12px;border-radius:12px;text-align:center;z-index:9'; document.body.append(e); } e.textContent = t; };
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
  const sign = document.createElement('div'); sign.id = 'wsign'; sign.hidden = true; sign.setAttribute('role', 'status'); sign.innerHTML = PIC + '<span>STEP IN</span>'; document.body.append(sign);
  const show = v => { if (sign.hidden === !v) return; sign.hidden = !v; document.body.classList.toggle('waiton', v); if (v) fire('sign', { t: 'STEP IN', by: 'wait' }); };

  /* ---------- her lines ---------- */
  const BASE = new URL('../wait/', import.meta.url).href; let LN = {}, buf = {}, loading = null;
  try { LN = await fetch(BASE + 'lines.json').then(r => { if (!r.ok) throw 0; return r.json(); }); } catch (e) { red('Her waiting lines (wait/lines.json) are missing. She waits without words.'); }
  const load = () => loading || (loading = (async () => { const AC = API.AC; if (!AC || API.FILM || API.MUTE) return; for (const k in LN) if (LN[k].file) await fetch(new URL(LN[k].file, BASE)).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => AC.decodeAudioData(b)).then(b => { buf[k] = b; }).catch(() => red('Voice file missing: ' + LN[k].file)); })());
  const liveNow = () => { const b = window.__brain; return !!(b && b.S && b.S.mode === 'live'); };
  const key = id => (O.l || liveNow()) && LN['l_' + id] ? 'l_' + id : id;
  function say(id, pr = 1) { const k = key(id), l = LN[k]; if (!l) return 0; return API.say('wait_' + id, pr, { t: l.t, m: l.m, d: l.d, buf: buf[k], by: 'wait', show: true }) || 0; }

  /* ---------- who is there ---------- */
  const cam = () => pl.src === 'cam', trk = () => API.tracker, ready = () => { const t = trk(), v = API.vid; return !!t && !!v && v.readyState >= 2 && (!t.worker || t.n > 0); };
  const here = () => pl.seen || !!pl.pts || !!(API.dark && API.dark());
  const busy = () => { const W = window.START, b = window.__brain, L = window.LIVE; return !!(W && W.step === 'name' || b && b.pending || L && L.st); };   /* the name question, the microphone question, a talk: not now */

  let gone = 0, seenT = 0, begun = 0, lastEnd = -9, pose = null, moveTill = 0, endAt = 0, counted = 0;
  /* what a game announces when it has counted something of his (the contract in mods/README.md) */
  for (const k of ['lift', 'stepdone', 'win', 'level']) on(k, () => { counted++; }); on('magic', d => { if (d && (d.k === 'go' || d.k === 'jump')) counted++; }); on('held', d => { if (d && d.good) counted++; }); on('streak', d => { if (d && d.n > 0) counted++; });
  on('say', d => { if (d) { lastEnd = c() + (d.d || 1); if (d.by !== 'wait') S.said++; } });
  const reset = () => { Object.assign(S, { st: '', kind: '', inv: 0, t0: 0, gone: 0, ever: false, skip: false, ended: '', said: 0 }); S.log.length = 0; gone = seenT = moveTill = endAt = counted = 0; begun = c(); lastEnd = -9; pose = null; show(false); document.body.classList.remove('waitend'); };
  on('start', () => { reset(); load(); });
  /* the game ended by itself, the camera is gone, the tab is hidden: she stops waiting and keeps nothing still */
  for (const k of ['done', 'camlost', 'pause']) on(k, () => { if (S.st === 'over' || S.st === 'closing') return; if (S.st) { S.st = ''; show(false); if (API.held) API.release(false); } gone = 0; });

  function begin() { const h = API.hold(); pose = h.f; S.kind = S.ever ? 'mid' : 'start'; S.st = 'wait'; S.t0 = c(); S.inv = 0; seenT = 0; show(true); try { API.go(API.mover('idle'), .4); } catch (e) { } API.smile = .8; lg('gone', { kind: S.kind, part: API.part.n }); }
  function goOn(why, line) { const kind = S.kind; S.st = ''; show(false); gone = 0; moveTill = 0; if (line) { API.smile = 1; say(line, 2); } if (pose) try { API.go(pose, .3); } catch (e) { } pose = null; if (API.held) API.release(true); lg(why, { kind, line: line || '', after: +(c() - S.t0).toFixed(1) }); }
  function close() { const own = O.end === 'game' || counted > 0, why = counted > 0 ? 'left' : 'nobody'; S.st = 'closing'; show(false); document.body.classList.add('waitend'); if (API.quit) API.quit();
    if (!own) try { const g = API.game; if (g && g.reset) g.reset(); } catch (e) { } /* the show is over: its signs go away, as at every new start (a game whose ending still reads what it counted is left as it is) */ try { API.go(API.mover('idle'), .5); } catch (e) { } API.P('done'); S.ended = why; lg('end', { why, counted, after: +(c() - S.t0).toFixed(1) });
    /* the game's ending is a show for a child who played, and it saves what he did. He played and left: it runs. Nobody played: it stays away (its own switch "the ending is on" is held for the moment of `done`) */
    const E = own ? [] : [window.ENDS, window.BYE].filter(Boolean).map(o => [o, o.on]); for (const e of E) e[0].on = true; try { fire('done', { why }); } finally { for (const e of E) e[0].on = e[1]; }
    if (!API.FILM && API.CFG.start !== 'auto') { const g = $('go'), b = $('cam'), n = $('nocam'); if (g) g.hidden = false; if (b) b.textContent = 'Play again'; if (n) n.hidden = true; const hi = g && g.querySelector('.dhi'); if (hi) hi.textContent = hi.textContent.replace(/^That was fun, (.*)!$/, 'Ready, $1?'); /* the door's "That was fun" is for a child who played */ }
    S.st = 'over'; if (!API.held) API.hold(); }

  /* a finger or a key: somebody is there */
  const touch = e => { if (S.st !== 'wait' && S.st !== 'bye') return; if (e && e.target && e.target.closest && e.target.closest('#go')) return; S.skip = true; goOn('skip', ''); };
  addEventListener('pointerdown', touch, true); addEventListener('keydown', touch, true); on('tap', () => touch()); on('intent', d => { if (d && d.by === 'button') touch(); });

  return { before(dt = .03) {
    if (!API.started || API.away) return; const t = c();
    if (S.st === 'over') { if (!API.held) API.hold(); return; }   /* the game stays where it stopped until "Play again" starts it new */
    if (!cam() || S.ended || API.part.n === 'done') { if (S.st) { S.st = ''; show(false); if (API.held) API.release(true); } return; }
    if (moveTill && t > moveTill) { moveTill = 0; if (S.st) try { API.go(API.mover('idle'), .4); } catch (e) { } }
    const h = here(); if (h) { S.ever = true; S.skip = false; gone = 0; } else if (ready()) gone += dt; S.gone = +gone.toFixed(1);
    if (!S.st) {
      if (h || S.skip || busy() || API.held) return; const L = API.lineNow(), edge = !L || L.left <= .045 + dt * 1.4;   /* she finishes her sentence: the game stops between two lines */
      if (S.ever ? gone > O.grace && edge : gone > O.start && edge && (S.said > 0 || t - begun > O.hello)) begin(); return; }
    /* waiting */
    if (h) { seenT += dt; if (seenT > O.see) return goOn('back', S.kind === 'start' ? LS.there : LS.back); } else seenT = 0;
    if (!API.held) { if (busy()) return; API.hold(); }   /* a talk let the game go: it stands still again */
    const w = t - S.t0;
    if (S.st === 'bye') { if (t >= endAt) close(); return; }
    if (S.inv < O.n && w > O.first + S.inv * O.every && !API.talking && t - lastEnd > O.after) { const n = S.inv === 0 && S.kind === 'start' ? O.down : (LS[S.kind] || [])[S.inv] || 'come', d = say(n); S.inv++; API.smile = 1; try { API.go(API.mover('wave'), .3); } catch (e) { } moveTill = t + Math.max(1.6, d) + .2; lg('invite', { n: S.inv, line: n, said: d > 0 }); return; }
    if (w > O.first + O.n * O.every) { const d = counted ? 0 : say(LS.bye);   /* he played: the game's own ending has the last word */ try { API.go(API.mover('wave'), .4); } catch (e) { } moveTill = 0; S.st = 'bye'; endAt = t + Math.max(1.2, d) + .5; lg('bye', { line: LS.bye }); }
  } };
}
