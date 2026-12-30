/* THE CONVERSATION KIT for games without a lesson file of their own (30 Dec 2026, lane n23): Freeze (mods/freeze.js) and Energy (mods/energy.js). Same rules, same signs, same lettering as the Up Groove (upscript.js).
   Script: tools/n3d/SCRIPT-freeze-energy.md. What is in here: one sign whose turn it is, her lines with the moves inside, AGAIN and NEXT (finger, typed, spoken = the same thing), the start (mods/start.js), the end ("Again, or a new game?" by voice too).
   Lines: n_ s_ = shared, z_ = Freeze, e_ = Energy; with live voice on the same line comes from its file in her live voice: l_<name> (l_z_today, l_you, l_there). A missing line = red banner. */
import { decide } from './decide.js';
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = x => { x = cl(x); return x * x * (3 - 2 * x); }, GOLD = '#ffd23f';
export const curve = pts => t => { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t < pts[i][0]) { const [a, u] = pts[i - 1], [b, v] = pts[i]; return u + (v - u) * ss((t - a) / (b - a)); } return pts[pts.length - 1][1]; };
export const banner = msg => { let b = document.getElementById('xerr'); if (!b) { b = document.createElement('div'); b.id = 'xerr'; b.setAttribute('role', 'alert'); b.style.cssText = 'position:fixed;left:8px;right:8px;top:8px;z-index:99;background:#c81e3a;color:#fff;font:700 14px/1.3 system-ui,sans-serif;padding:10px 14px;border-radius:12px;text-align:center'; document.body.append(b); } b.textContent = msg; };

export function makeTalk(X) {
  const { $ } = X, S = { live: false, noLive: false, skip: false, again: false, turn: '', want: '', stay: false, blind: false, t: 0, lines: [] };
  const css = document.createElement('style'); css.textContent = `
#uturn{position:fixed;left:calc(var(--hx,0px) + var(--hw,100vw)/2);transform:translateX(-50%);top:calc(var(--hy,50vh) + 5px);z-index:5;display:flex;align-items:center;gap:8px;padding:5px 16px 6px;border-radius:999px;font:800 clamp(16px,min(5vw,3.4vh),30px)/1.1 "Baloo 2","Nunito",system-ui,sans-serif;white-space:nowrap;pointer-events:none;background:${GOLD};color:#34205f;box-shadow:0 3px 0 #34205f66}
body.st1.split.fe #big#big{font-size:min(var(--bf,60px),9vh,84px)!important}
body.kc #nlog,body.kc #say#say,body.kc #big#big,body.kc #bcap#bcap{visibility:hidden}
#uturn[hidden],#uui[hidden],#uher[hidden]{display:none}#uturn[data-w=me]{background:#34205fe6;color:#fff}#uturn[data-w=ice]{background:#bfeaff}#uturn svg{width:.95em;height:.95em}#uturn.pop{transform:translateX(-50%) scale(1.14)}
body.split.uyou #you#you::after{border:6px solid ${GOLD}}body.split.ume #you#you::after{background:#1b123859}
#uher{position:fixed;left:0;top:0;width:var(--nw,100vw);height:var(--nh,50vh);box-sizing:border-box;border:6px solid ${GOLD};pointer-events:none;z-index:2}
#uui{position:fixed;left:0;right:0;bottom:max(70px,calc(env(safe-area-inset-bottom) + 64px));display:flex;justify-content:space-between;padding:0 12px;pointer-events:none;z-index:3}
#uui button{pointer-events:auto;width:clamp(66px,18.5vw,92px);aspect-ratio:1;border:0;border-radius:50%;font-family:inherit;font-weight:800;font-size:clamp(13px,3.7vw,17px);line-height:1.1;background:#ffffffe8;color:#34205f;box-shadow:0 4px 0 #34205f55;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px}
#uui button.n{background:${GOLD}}#uui svg{width:42%;height:auto}#uui button:focus-visible{outline:4px solid #34205f}
#kcard{position:fixed;z-index:6;left:calc(var(--nw,100vw)/2);bottom:var(--slot,18px);transform:translateX(-50%) scale(.6);display:flex;align-items:center;gap:12px;background:#fff;color:#34205f;border:4px solid #ffd23f;border-radius:22px;padding:8px 18px 8px 10px;opacity:0;pointer-events:none;transition:opacity .25s,transform .45s cubic-bezier(.34,1.56,.64,1);max-width:min(calc(var(--nw,100vw) - 16px),430px);width:max-content;box-sizing:border-box;font-family:"Baloo 2","Nunito",system-ui,sans-serif}
#kcard.on{opacity:1;transform:translateX(-50%) scale(1)}#kcard svg{width:clamp(48px,min(15vw,8vh),76px);height:auto;flex:none}#kcard b{display:block;font-weight:800;font-size:clamp(19px,min(5.6vw,3.4vh),28px);line-height:1.05}#kcard span{display:block;font-weight:700;font-size:clamp(15px,min(4.2vw,2.6vh),20px);line-height:1.15;margin-top:2px;color:#5b4a8a}
@media (prefers-reduced-motion:reduce){#kcard{transition:none}}
@media (min-aspect-ratio:1/1){#uturn{top:12px}#uturn[data-w=me]{left:calc(var(--nw,50vw)/2);top:auto;bottom:16px}}`; document.head.append(css); document.body.classList.add('fe');
  /* the big word always fits in her half, also at the top of its little jump */
  X.on('big', d => { const w = X.HALF && X.HALF.on ? parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nw')) || innerWidth : innerWidth; document.body.style.setProperty('--bf', Math.floor((w - 20) / (Math.max(5, (d.t || '').length) * .62 * 1.28)) + 'px'); });
  const el = id => { const e = document.createElement('div'); e.id = id; e.hidden = true; document.body.append(e); return e; }, her = el('uher'), sign = el('uturn'), ui = el('uui'); sign.setAttribute('role', 'status');
  const UPA = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3l9 11h-6v7H9v-7H3z"/></svg>';
  [['AGAIN', '', 'M12 5V1L6 6l6 5V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8z', 'again'], ['NEXT', 'n', 'M4 4l10 8L4 20zM16 4h4v16h-4z', 'skip']].forEach(([t, c, d, k]) => { const b = document.createElement('button'); b.className = c; b.onclick = () => { if (X.frozen) return; X.fire('tap', { k }); S[k] = true; X.shh(); }; b.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>${t}`; ui.append(b); });

  /* ---------- whose turn: one sign. who: me | you | both | ice | '' ---------- */
  function turn(who, words) { S.turn = who; S.was = ''; sign.classList.remove('pop'); document.body.classList.toggle('uyou', who === 'you' || who === 'both'); document.body.classList.toggle('ume', who === 'me'); her.hidden = who !== 'me'; sign.hidden = !who; sign.dataset.w = who; const t = words || { me: 'WATCH NOVA', you: 'YOUR TURN', both: 'TOGETHER', ice: 'HOLD IT' }[who] || ''; sign.innerHTML = who === 'me' ? UPA : ''; sign.append(t); if (who) X.fire('turn', { who: who === 'ice' ? 'you' : who }); }
  /* what he won, in the place of every other card: the bottom of her half. card() = away. It stands over the caption of her line: the same words are on it */
  const cardE = el('kcard'); cardE.hidden = false; cardE.setAttribute('role', 'img'); function card(svg, head, text, label) { document.body.classList.toggle('kc', !!svg); if (!svg) { cardE.classList.remove('on'); return; } cardE.innerHTML = `${svg}<div><b>${head}</b><span></span></div>`; cardE.querySelector('span').textContent = text; cardE.setAttribute('aria-label', label || head + ' ' + text); cardE.classList.add('on'); }
  /* nobody moves: the friends wave, two words on the same sign. An invitation, never a verdict */
  function join() { if (X.cheer) X.cheer('wave'); if (sign.hidden || !sign.lastChild || S.was) return; S.was = sign.lastChild.textContent; S.pop = X.clock; sign.lastChild.textContent = 'JOIN IN!'; sign.classList.add('pop'); X.fire('turn', { who: S.turn, invite: true }); }

  /* ---------- her lines, the moves in them ---------- */
  const LN = () => X.LINES, has = n => !!LN()[n], twin = n => { const l = /^[ze]_/.test(n) ? 'l_' + n : 'l_' + n.slice(2); return S.live && has(l) ? l : ''; }, red = n => banner('Voice line missing: ' + n), stop = () => S.skip || S.again;
  const file = l => { const b = window.__brain, L = LN()[l]; if (b && b.file) return b.file(l); X.snd(l, 1); X.setMouth(L.m, L.d); return L.d; };
  /* a remark: only into a free mouth, gives 0 when it was not said */
  function say(n, pr = 0) { const tw = twin(n), b = window.__brain; if (!has(n)) { red(n); return 0; } S.lines.push([+X.clock.toFixed(2), n]); if (S.live) { if (!tw || X.talking || b && (b.kid || b.line)) return 0; return file(tw); } return X.say(n, pr) || 0; }
  /* a line of the lesson: waits for its place, gives the move the seconds of its words. o: move(k, d) -> f(seconds) called with the time in the line; hold = s the move goes on after; until() = he has answered; pad */
  function* line(n, o = {}) {
    const tw = twin(n), L = LN()[tw || n]; if (!L) { red(n); return; } let t0;
    if (S.live && !tw) { const c = X.clock, d = X.say(n); yield .06; while (!X.talking && X.clock - c < 2.9 && !stop()) yield .03; const e = X.clock; if (o.move) o.move(L.k || {}, L.d, e); while (X.talking && X.clock - e < 7 && !stop()) yield .03; void d; }
    else { const w = X.clock; while (X.talking && X.clock - w < 5 && !stop()) yield .03; if (stop() && !o.sure) return; t0 = X.clock; tw ? file(tw) : X.say(n); S.lines.push([+t0.toFixed(2), n]); if (o.move) o.move(L.k || {}, L.d, t0); const M = (o.marks || []).filter(([m]) => L.k && L.k[m] != null).map(([m, f, lead = 0]) => [t0 + L.k[m] - lead, f]).sort((a, b) => a[0] - b[0]); let i = 0; const end = t0 + Math.max(L.d, o.hold || 0);
      while (X.clock < end && (!stop() || o.sure) && !(o.until && o.until())) { while (i < M.length && X.clock >= M[i][0]) M[i++][1](); yield .02; } }
    if (!stop()) yield o.pad ?? .12;
  }

  /* the music goes down by itself while she talks and comes back softly after her last word. music(k) = how loud the game wants it */
  S.mg = 1; S.duck = 1; const music = (k, sec = .1) => { S.mg = k; if (X.song()) X.songGain(k * S.duck, sec); };
  const ducks = () => { const d = X.song() && X.talking ? .5 : 1; if (d === S.duck) return; S.duck = d; if (X.song()) X.songGain(S.mg * d, d < 1 ? .12 : .45); };

  /* ---------- what he says or types ---------- */
  X.on('voice', d => { S.live = !!(d && d.on); S.noLive = !S.live; }); X.on('live.sit', () => { S.stay = S.sit = true; });
  const done = () => X.part.n === 'done' || X.part.n === 'ask' && S.ending;
  const wishOf = t => /\b(new|other|another|different|games?|else)\b/i.test(t) ? '.dgo' : /\b(again|yes|yeah|one more|once more|play)\b/i.test(t) ? '#cam' : '';
  X.on('heard', d => { if (!d || !d.final || !X.started) return; const t = String(d.text || ''); if (done()) { const w = wishOf(t); if (w) S.want = w; return; } if (!S.live) return;
    const D = decide(t); X.fire('decided', { text: t, act: D.act, ask: D.ask }); if (D.act === 'skip' || D.act === 'ready') { if (X.clock - (S.skipAt || -9) < 3 || X.frozen) return; S.skipAt = X.clock; S.skip = true; } if (D.act === 'again') S.again = true; });
  X.on('chat', d => { if (d && d.by === 'typed' && done()) { const w = wishOf(String(d.text || '')); if (w) S.want = w; } });
  let wrapped = false; const wrap = () => { const C = window.CHAT; if (wrapped || !C || !C.read) return; wrapped = true; const r0 = C.read; C.read = (t, by) => done() && wishOf(t) ? { pick: 'end', label: 'OK' } : r0(t, by); };
  const pressEnd = () => { if (!S.want || X.part.n !== 'done' || $('go').hidden) return; const e = document.querySelector('#go ' + S.want); S.want = ''; if (e && !e.disabled) e.click(); };

  /* ---------- the start ---------- */
  const T3 = () => ({ line: (n, until) => line(n, { until }), clear() { S.skip = S.again = false; } });
  /* name, hello, "Today, ...". o.today(k, d, t0) = the move inside the last line */
  function* begin(o = {}) { wrap(); const G = X.starter; if (!G) { banner('The start add-on is not in "mods" of this page'); return ''; } S.stay = S.sit || false; S.blind = false; S.ending = false; turn(''); ui.hidden = true; X.P('ask'); X.shot = 'alive'; X.go(X.mover('wave'), .35); X.smile = 1;
    let up = false; const g = { ...T3(), line: (n, until) => line(n, { until, move: (k, d, t0) => { if (n === X.CFG.start.today && o.today && !up) { up = true; o.today(k, d, t0); } } }) }; const name = yield* G.hello(g); S.skip = S.again = false; return name; }
  /* she waits until she sees enough of him. see() -> 'ok' | 'desk' | 'along' | 'dark' | 'nobody' | anything else */
  function* place(see, mid) { const w = S.turn, t = sign.textContent; let off = false; const r = yield* X.starter.place({ ...T3(), see: () => { const v = see(); if (!off && X.starter.S.step === 'place') { off = true; turn(''); } return v; }, stay() { S.stay = true; }, blind() { S.blind = true; }, skip: () => S.skip }); if (off && mid && w && r !== 'skip') turn(w, t); S.placed = off; return r; }
  function* finish(n) { S.ending = true; X.P('ask'); turn(''); ui.hidden = true; X.go(X.mover('talk'), .35); if (X.trying && /0$/.test(n || '')) yield* X.trying.bye(); /* [n22] no star, but he tried: that is said first */ if (n) yield* line(n, { sure: true, pad: .15 }); X.go(X.mover('wave'), .35); yield* line('s_again', { sure: true }); X.go(X.mover('idle'), .5); }
  /* was he here before? (this phone only) The two teaching sentences are for the first time */
  function known(k) { let b = false; try { b = !!localStorage.getItem(k); localStorage.setItem(k, '1'); } catch (e) { } return X.FILM && !X.Q.has('back') ? false : b; }
  X.on('start', () => { Object.assign(S, { skip: false, again: false, want: '', ending: false, stay: false, sit: false, blind: false }); S.lines.length = 0; turn(''); ui.hidden = true; card(); });
  return { S, card, music, turn, join, line, say, has, twin, file, begin, place, finish, known, ui, stop, sign,
    tick() { pressEnd(); ducks(); if (S.pop && X.clock - S.pop > 1.5) { S.pop = 0; sign.classList.remove('pop'); if (S.was && sign.lastChild && sign.lastChild.textContent === 'JOIN IN!') sign.lastChild.textContent = S.was; S.was = ''; } } };
}
