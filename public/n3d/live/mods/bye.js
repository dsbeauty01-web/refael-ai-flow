/* THE ENDING (31 Dec 2026, lane n40 MAGIC). Plan: tools/n3d/arrive/PLAN-MAGIC.md parts 5 to 7. Skill: arrival-and-comeback parts 3 and 4.
   Brought in by live/arrive/boot.js on a page whose json has "arrive": {...} (unless "arrive": {"bye": false}). It changes nothing in a game: it listens to what the games already announce
   (start, lift, streak, stepdone, level, held, win, done: the contract in live/mods/README.md) and begins when the game says `done`, after the game's own last line.
   The last 20 seconds, on the engine's clock (a tap anywhere jumps to the next beat, nobody is held):
     0.0  HIGH POINT   room lights, sparks, win sound, she cheers. Nothing counted = she waves, softer. Never a miss, never a fade.
     1.6  TRUE THING   one exact line from what was counted (arrive/facts.js). Nothing counted = "Thanks for playing with me!"
     4.2  CARD         at most 3 pictures with stars, NEW on what is new since last time, the sticker of this game lands in its spot
    10.0  PROMISE      a wrapped gift in the next empty spot and ONE promise; arrive.js keeps it on the next visit
    13.2  GOODBYE      she waves and says it herself
    15.8  EXIT         by the same magic she came with (boot.js `leave`, arrive.js `bodyLeave`)
    17.0  SLEEP        the room goes dark blue, stars come out, the card stays
    18.0  BUTTONS      "Again" once and small (gone at the day's play cap), "All games", "For grown-ups" (plain summary, what is kept, Forget)
   Never: streaks that can be lost, countdowns, sad faces, "don't go", rewards for more minutes, surprise boxes. Leaving in the middle is always fine: what was played is saved, nothing is lost.
   [n47 ENDINGS, 31 Dec 2026] A page that lists the add-on "ends" gets its game's own ending (mods/ends.js) and this file stays silent; `?end=old` brings this ending back.
   Settings (page json "arrive": {...}): cap (minutes a day, default guard.capMin or 15), game ('wave' | 'up' | 'energy' | 'freeze' | 'magic'; default from the page name). Debug: window.BYE. */
import { MEM } from '../memory.js';
import { best, line as factLine, factId, tiles, grownUp, gameOf, counted, GAMES } from '../arrive/facts.js';
import { makeVoice } from './arrive.js';
let made = null;
const CSS = `
body.byeon #go>#cam,body.byeon #go>#nocam,body.byeon #go>.dgo,body.byeon #go>.dhi,body.byeon #go>#mggo,body.byeon #kcard,body.byeon #big{display:none!important}body.byeon #say{z-index:8}
/* the way back to all games is the door add-on's own button (live/mods/door.js, #go .dgo): it comes back, small, under the card, when the ending has been seen */
body.byeend #go{z-index:5;pointer-events:none;gap:6px;padding-bottom:max(8px,env(safe-area-inset-bottom))}body.byeend #go>*{pointer-events:auto}body.byeend #go>.dgo{display:block!important;min-width:0!important;font-size:16px!important;padding:10px 22px!important;background:#efe9ff!important;color:#34205f!important}
#byesleep{position:fixed;inset:0;z-index:4;background:linear-gradient(#10164ad9,#241a5cc7 60%,#2a1b52b8);opacity:0;transition:opacity 1.2s;pointer-events:none}#byesleep.on{opacity:1}
#byesleep i{position:absolute;width:8px;height:8px;border-radius:50%;background:#fff;box-shadow:0 0 10px 3px #fff9;animation:byetw 3s ease-in-out infinite}@keyframes byetw{0%,100%{opacity:.2}50%{opacity:1}}
#byec{position:fixed;z-index:6;left:50%;bottom:max(12px,env(safe-area-inset-bottom));width:min(94vw,420px);transform:translate(-50%,120%);transition:transform .55s cubic-bezier(.34,1.3,.64,1);background:#fff;color:#34205f;border:4px solid #ffd23f;border-radius:24px;padding:10px 12px 12px;box-sizing:border-box;font-family:"Baloo 2","Nunito",system-ui,sans-serif;text-align:center}
#byec.on{transform:translate(-50%,0)}
@media (min-aspect-ratio:1/1){#byec{left:auto;right:max(3vw,14px);bottom:50%;width:min(40vw,400px);transform:translate(130%,50%) scale(var(--bz,1));transform-origin:100% 50%}#byec.on{transform:translate(0,50%) scale(var(--bz,1))}}@media (min-aspect-ratio:1/1) and (min-height:700px){#byec{--bz:1.3}}
#byec h2{margin:0 0 6px;font-size:clamp(18px,min(5.2vw,3.2vh),24px);line-height:1.12;font-weight:800}
#byet{display:flex;justify-content:center;gap:8px;min-height:104px}
.byet{position:relative;flex:1;max-width:118px;background:#f3edff;border-radius:16px;padding:6px 4px 5px;transform:scale(0);transition:transform .4s cubic-bezier(.34,1.7,.64,1)}.byet.on{transform:scale(1)}
.byet svg{width:54px;height:54px;display:block;margin:0 auto}.byet b{display:block;font-size:22px;line-height:1;font-weight:800;margin-top:1px}.byet span{display:block;font-size:15px;line-height:1.1;font-weight:700;color:#5b4a8a}.byet em{display:block;font-style:normal;color:#f5a800;font-size:21px;line-height:1;letter-spacing:1px;height:21px}
.byet u{position:absolute;left:-4px;top:-6px;text-decoration:none;background:#ff5c8a;color:#fff;font-size:11.5px;font-weight:800;line-height:1;padding:4px 7px;border-radius:999px;transform:rotate(-8deg)}
#byes{display:flex;justify-content:center;gap:5px;margin-top:9px}#byes i{position:relative;display:block;flex:1;max-width:40px;aspect-ratio:1;border-radius:50%;border:2.5px dashed #cdbff0;box-sizing:border-box}
#byes i svg{position:absolute;inset:-2.5px;width:calc(100% + 5px);height:calc(100% + 5px)}#byes i.on{border-color:transparent}#byes i.pop svg{animation:byepop .6s cubic-bezier(.34,1.9,.64,1)}@keyframes byepop{0%{transform:scale(0) rotate(-40deg)}}
#byes i.gift{border-color:#ffd23f;border-style:solid;background:#fff7d6;animation:byegl 1.6s ease-in-out infinite}@keyframes byegl{50%{box-shadow:0 0 0 5px #ffd23f55}}
#byep{margin:8px 0 0;font-size:clamp(15px,min(4.3vw,2.7vh),19px);line-height:1.15;font-weight:800;color:#b0127a;min-height:0;max-height:0;overflow:hidden;transition:max-height .4s}#byep.on{max-height:60px}#byep{display:flex;align-items:center;justify-content:center;gap:8px}#byep svg{width:30px;height:30px;flex:none}
#byeb{display:flex;justify-content:center;align-items:center;gap:10px;margin-top:10px;max-height:0;overflow:hidden;transition:max-height .4s}#byeb.on{max-height:60px}
#byeb button{border:0;border-radius:999px;font:inherit;font-weight:800;color:#34205f;cursor:pointer;line-height:1}#byeb .a{background:#ffd23f;font-size:16px;padding:8px 18px 8px 12px;display:flex;align-items:center;gap:6px}#byeb .a svg{width:22px;height:22px}#byeb .g{background:#efe9ff;font-size:16px;padding:10px 16px}#byeb .p{background:none;font:600 12.5px/1 system-ui,sans-serif;color:#5b4a8a;text-decoration:underline;padding:8px 2px}
#byeb button:focus-visible,#byeg button:focus-visible{outline:3px solid #34205f}
#byeg{position:fixed;inset:0;z-index:20;background:#1b1238e6;display:flex;align-items:center;justify-content:center;padding:14px}#byeg[hidden]{display:none}
#byeg div{background:#fff;color:#2a1b52;border-radius:18px;max-width:440px;width:100%;max-height:92vh;overflow:auto;padding:16px 18px;font:500 15px/1.4 system-ui,sans-serif;text-align:left;-webkit-user-select:text;user-select:text}
#byeg h3{margin:0 0 8px;font-size:18px}#byeg p{margin:0 0 9px}#byeg small{display:block;color:#5b4a8a;font-size:12.5px;line-height:1.35;margin-bottom:9px}#byeg button{border:0;border-radius:999px;padding:10px 18px;font:700 15px/1 system-ui,sans-serif;cursor:pointer;margin:4px 8px 0 0}#byeg .x{background:#34205f;color:#fff}#byeg .f{background:none;color:#5b4a8a;font-weight:600;font-size:13px;text-decoration:underline;padding:10px 6px}
@media (prefers-reduced-motion:reduce){#byec,.byet,#byesleep{transition:none}#byes i.pop svg,#byes i.gift,#byesleep i{animation:none}}
@media (max-height:520px){#byet{min-height:70px}.byet svg{width:28px;height:28px}}`;
const w = 'fill="none" stroke="#7c5cff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"';
const ARM = j => `<svg viewBox="0 0 48 48"><path d="M8 14l13 9 12-7 8 6" fill="none" stroke="#c9b8f5" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${[33, 21, 8][j]}" cy="${[16, 23, 14][j]}" r="7.5" fill="#ffd23f" stroke="#fff" stroke-width="2.5"/><path d="M10 37c5-6 9-6 14 0s9 6 14 0" fill="none" stroke="#7c5cff" stroke-width="3.5" stroke-linecap="round"/></svg>`;
const ICON = { wrist: ARM(0), elbow: ARM(1), shoulder: ARM(2), wave: `<svg viewBox="0 0 48 48"><path d="M6 28c6-12 11-12 18 0s12 12 18 0" ${w}/></svg>`, send: `<svg viewBox="0 0 48 48"><path d="M8 30c5-9 9-9 14 0M40 14l-12 2 8 8z" ${w}/><path d="M22 30c4-6 8-10 14-12" ${w}/></svg>`,
  up: `<svg viewBox="0 0 48 48"><path d="M24 40V12M12 23l12-12 12 12" ${w}/></svg>`, row: `<svg viewBox="0 0 48 48"><path d="M8 34l8-10 8 10 8-10 8 10" ${w}/></svg>`,
  energy: `<svg viewBox="0 0 48 48"><path d="M27 6L11 28h10l-2 14 17-22H26z" fill="#ff7a59"/></svg>`, freeze: `<svg viewBox="0 0 48 48"><path d="M24 6v36M9 15l30 18M39 15L9 33" ${w.replace('#7c5cff', '#4aa8f0')}/></svg>`,
  heart: `<svg viewBox="0 0 48 48"><path d="M24 41S7 30 7 18a9 9 0 0 1 17-3 9 9 0 0 1 17 3c0 12-17 23-17 23z" fill="#ff5c8a"/></svg>`,
  gift: `<svg viewBox="0 0 48 48"><path d="M10 22h28v18H10z" fill="#ff8fc7"/><path d="M7 15h34v8H7z" fill="#ff5c8a"/><path d="M21 15h6v25h-6z" fill="#ffd23f"/><path d="M24 15c-9-11-14 0 0 0c14 0 9-11 0 0" fill="none" stroke="#ffd23f" stroke-width="4" stroke-linejoin="round"/></svg>` };
const STK_OF = { wave: 'wave', up: 'up', freeze: 'freeze', energy: 'energy', magic: 'magic' }, PLAY = ['wave', 'up', 'energy', 'freeze', 'magic'];

export async function make(API) {
  if (made) return null; made = {};
  const A = window.ARRIVE; if (!A) return {};
  if ((API.CFG.mods || []).includes('ends') && API.Q.get('end') !== 'old' && !(API.CFG.ends && API.CFG.ends.on === false && API.Q.get('end') !== 'new')) return {};   /* [n47 ENDINGS] this page has its game's own ending (mods/ends.js); ?end=old = this one */
  const O = A.cfg || {}, who = A.who, $ = API.$, body = document.body, D = document, CFG = API.CFG, page = API.Q.get('c') || '', game = O.game || gameOf(page);
  const st = D.createElement('style'); st.textContent = CSS; D.head.append(st);
  let V = A.voice || null; const voice = async () => V = V || A.voice || await makeVoice(API, who).catch(() => null);
  const el = (tag, id, html) => { const e = D.createElement(tag); if (id) e.id = id; if (html) e.innerHTML = html; return e; };
  const CAP = O.cap || CFG.guard && CFG.guard.capMin || 15;   /* minutes a day: the page's own cap; 15 = guard.js default */
  const S = window.BYE = { on: false, step: '', t: 0, facts: null, sess: null, prev: null, res: null, again: 0, skip: 0, log: [] };
  /* ---------- during the game: only listening ---------- */
  let F = null, t0 = 0, seen = [0, 0], dirty = 0, playing = false;
  const mins = () => +((Date.now() - t0) / 60000).toFixed(2), save = (p = {}) => { if (S.sess) MEM.note(Object.assign({ min: mins(), facts: Object.assign({}, F, { seen: seen[1] ? +(seen[0] / seen[1]).toFixed(2) : 0 }) }, p)); dirty = 0; };
  const startNow = e => { if (S.on) closeEnd(); S.prev = MEM.last(game); S.sess = MEM.begin({ game, who }); F = { parts: [], sent: 0, lifts: 0, row: 0, levels: 0, of: CFG.energy && CFG.energy.levels || 0, held: 0, src: e && e.src || API.pl.src }; S.facts = F; t0 = Date.now(); seen = [0, 0]; playing = true; S.won = false; save(); };
  API.on('start', startNow); if (CFG.start === 'auto') startNow({ src: 'finger' });   /* a page that starts by itself fires no `start` */
  API.on('lift', e => { if (!F || !e) return; const p = e.part; if (game === 'wave') { if (['wrist', 'elbow', 'shoulder'].includes(p)) { if (!F.parts.includes(p)) F.parts.push(p); } else if (/^(catch|back|wave|row)$/.test(p)) F.sent++; } else if (game === 'up') F.lifts++; else if (game === 'freeze' && p === 'freeze') F.heldL = (F.heldL || 0) + 1; if (++dirty >= 5) save(); });
  API.on('streak', e => { if (F && e && e.n > F.row && game === 'up') F.row = e.n; });
  API.on('stepdone', e => { if (!F || !e) return; const id = String(e.id || ''); if (game === 'wave' && ['wrist', 'elbow', 'shoulder'].includes(id) && !F.parts.includes(id)) F.parts.push(id); const m = /^level (\d+)/.exec(id); if (m && game === 'energy') F.levels = Math.max(F.levels, +m[1]); save(); });
  API.on('level', e => { if (F && e && game === 'energy') { F.levels = Math.max(F.levels, e.n | 0); save(); } });
  API.on('held', e => { if (F && e && e.good === true && game === 'freeze') { F.heldE = (F.heldE || 0) + 1; save(); } });
  API.on('win', () => { S.won = true; if (F) save({ won: true }); });
  addEventListener('pagehide', () => { if (playing && S.sess && !S.on) { F.held = Math.max(F.heldL || 0, F.heldE || 0); save({ left: true }); MEM.stat('leftInGame'); } });
  API.on('pause', () => { if (playing) save(); });

  /* ---------- the ending ---------- */
  let card = null, sleep = null, gate = null, seq = [], si = 0, tEnd = 0, armed = 0, endWait = 0;
  const say = async (id, o) => { const v = await voice(); return v ? v.say(id, o) : 0; };
  const stars = n => n ? '★'.repeat(n) : '';
  function buildCard(res) { const have = MEM.stickers(), ORDER = A.ORDER, STK = A.STK; card = el('div', 'byec', `<h2></h2><div id="byet"></div><div id="byes"></div><p id="byep"></p><div id="byeb"></div>`); card.setAttribute('role', 'group'); card.setAttribute('aria-label', 'What you did today');
    card.querySelector('h2').textContent = res.said; const tr = card.querySelector('#byet'); for (const t of res.tiles) { const d = el('div', '', `${ICON[t.icon] || ICON.heart}${t.n ? `<b>${t.n}</b>` : ''}<span></span><em>${stars(t.stars)}</em>${t.isNew ? '<u>NEW</u>' : ''}`); d.className = 'byet'; d.querySelector('span').textContent = t.label; tr.append(d); }
    const sr = card.querySelector('#byes'); for (const id of ORDER) { const i = el('i', '', have.includes(id) && !res.newStk.includes(id) ? STK[id].svg : ''); i.dataset.id = id; if (i.innerHTML) i.className = 'on'; i.title = STK[id].name; sr.append(i); }
    D.body.append(card); }
  function buildSleep() { sleep = el('div', 'byesleep'); for (let i = 0; i < 12; i++) { const s = el('i'); s.style.left = (6 + (i * 37) % 88) + '%'; s.style.top = (4 + (i * 23) % 52) + '%'; s.style.animationDelay = (-i * .41) + 's'; sleep.append(s); } D.body.append(sleep); }
  function promise(res) { const seenM = MEM.get('moves', []), MOVES = (O.moves || Object.keys(V && V.L.moves || {})).filter(m => API.MV[m] && !seenM.includes(m)), have = MEM.stickers(), spot = PLAY.find(g => !have.includes(g) && g !== game);
    if (MOVES.length) return { kind: 'move', id: MOVES[0], line: seenM.length ? 'b_next_move2' : 'b_next_move', slot: 'move', more: seenM.length }; if (spot) return { kind: 'spot', id: spot, line: 'b_next_spot', slot: spot }; return { kind: 'pal', id: 'pom', line: 'b_next_pal', slot: '' }; }
  function result() { F.held = Math.max(F.heldL || 0, F.heldE || 0); const s = Object.assign({}, S.sess, { facts: Object.assign({}, F, { seen: seen[1] ? seen[0] / seen[1] : 0 }), won: S.won }), b = best(s), L = V ? V.L : null, some = counted(s), there = F.src !== 'cam' || !seen[1] || seen[0] / seen[1] >= .3;
    const said = L ? factLine(L.facts, b, 'end') : 'Thanks for playing with me!', tl = tiles(s, S.prev), have = MEM.stickers(), newStk = [];
    if (there && !have.includes('hello')) newStk.push('hello'); if ((some || S.won) && STK_OF[game] && !have.includes(STK_OF[game])) newStk.push(STK_OF[game]);
    if (there && !have.includes('back') && MEM.dump().first && new Date(MEM.dump().first).toDateString() !== new Date().toDateString()) newStk.push('back');
    const anyNew = tl.some(t => t.isNew), capped = MEM.minutesToday() >= CAP;
    return { b, said, some, there, tiles: tl, newStk, anyNew, capped, sess: s, min: mins() }; }
  const at = () => { try { return A.at3(); } catch (e) { return [innerWidth / 2, innerHeight * .45]; } };
  async function begin() { await voice(); const res = S.res = result(), big = res.some || S.won; S.on = true; body.classList.add('byeon'); MEM.note({ min: res.min, facts: res.sess.facts, won: S.won, said: res.said, stars: res.tiles.reduce((n, t) => n + (t.stars || 0), 0) });
    const prom = promise(res); S.prom = prom;
    seq = [
      [0, 'peak', () => { if (big && A.calm) { API.go(API.mover('cheer'), .25); A.chord(true); } else if (big) { if (API.party) API.party(7); if (API.cheer) API.cheer('party'); API.go(API.mover('cheer'), .25); API.burst(70, 0, 1.0, .2, 1.7); API.snd('win', .8); A.chord(true); API.gold = 1; } else { API.go(API.mover('wave'), .3); A.chord(false); } API.smile = 1; if (!A.calm) { A.fxLayer(); A.sparks(big ? 10 : 5, 'side'); } }],
      [1.4, 'true', () => { say({ id: 'b_true_' + factId(res.b), t: res.said }, { pr: 1 }); }],
      [3.4, 'card', () => { buildCard(res); requestAnimationFrame(() => requestAnimationFrame(() => card.classList.add('on'))); [...card.querySelectorAll('.byet')].forEach((d, i) => setTimeout(() => { d.classList.add('on'); A.chime(i + 1); }, 200 + i * 260)); if (API.started !== undefined && big) API.go(API.mover('idle'), .6); }],
      [5.2, 'sticker', () => { for (const id of res.newStk) { MEM.stick(id); const i = card && card.querySelector(`#byes i[data-id="${id}"]`); if (i) { i.innerHTML = A.STK[id].svg; i.className = 'on pop'; } } if (res.newStk.length) { A.chime(4); if (res.anyNew) say('b_new', { pr: 0 }); } else if (res.anyNew) say('b_new', { pr: 0 }); }],
      [7.4, 'promise', () => { MEM.promise({ kind: prom.kind, id: prom.id, text: V ? V.text(prom.line) : '', game }); const i = card && prom.slot && card.querySelector(`#byes i[data-id="${prom.slot}"]:not(.on)`); if (i) { i.innerHTML = ICON.gift; i.className = 'gift pop'; } const p = card && card.querySelector('#byep'); if (p) { p.innerHTML = ICON.gift + '<span></span>'; p.querySelector('span').textContent = prom.kind === 'move' ? (prom.more ? 'Next time: a NEW secret move' : 'Next time: my secret move') : prom.kind === 'spot' ? 'Next time: the ' + A.STK[prom.id].name + ' sticker' : 'Next time: Pom dances too'; p.classList.add('on'); } A.chime(2); say(prom.line); }],
      [10.2, 'bye', () => { API.go(API.mover('wave'), .3); say(res.capped ? 'b_cap' : S.won && who !== 'rio' ? 'b_bye_win' : 'b_bye'); }],
      [12.8, 'exit', () => { A.sparks(0); A.leave(at()); if (A.bodyLeave) A.bodyLeave(A.way, .9); }],
      [13.9, 'sleep', () => { if ((A.calm || A.simple) && A.bodyHide) A.bodyHide(); buildSleep(); requestAnimationFrame(() => requestAnimationFrame(() => sleep.classList.add('on'))); API.gold = 0; }],
      [14.6, 'buttons', () => { buttons(res); MEM.end({ min: res.min }); S.sess = null; playing = false; MEM.stat('endingSeen'); API.fire('log', { k: 'magic.end', text: `ending seen to the end · said "${res.said}" · promise ${prom.kind} ${prom.id} · stickers new ${res.newStk.join(',') || 'none'}${res.capped ? ' · play cap reached' : ''}` }); }]];
    if (A.calm) seq = seq.filter(x => x[1] !== 'exit');
    si = 0; tEnd = 0; armed = 1; MEM.stat('endings'); }
  function buttons(res) { const b = card.querySelector('#byeb'), mk = (c, t, f) => { const x = el('button'); x.className = c; x.textContent = t; x.onclick = e => { e.stopPropagation(); f(); }; b.append(x); return x; }, dgo = $('go') && $('go').querySelector('.dgo');
    if (!res.capped && S.again < 1) { const x = mk('a', '', again); x.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5V1L6 6l6 5V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8z" fill="#34205f"/></svg>Again'; } mk('p', 'For grown-ups', () => grown(res)); body.classList.add('byeend'); if (dgo) dgo.textContent = 'All games'; /* whatever stands in the bottom strip (the way back, the test builds' Send log) keeps its place: on a tall screen the card moves up above it */ if (innerWidth <= innerHeight) { let top = innerHeight; for (const c of $('go') ? $('go').children : []) { const r = c.getBoundingClientRect(); if (r.height > 0 && r.top < top) top = r.top; } if (top < innerHeight) card.style.bottom = (innerHeight - top + 6) + 'px'; } if (A.demo) { const d = el('small', '', 'Demo: pretend play'); d.style.cssText = 'font:600 11px/1 system-ui,sans-serif;color:#8a7bb5'; b.append(d); } b.classList.add('on'); }
  function closeEnd() { S.on = false; armed = 0; body.classList.remove('byeon', 'byeend'); if (card) card.remove(); if (sleep) sleep.remove(); if (gate) gate.remove(); card = sleep = gate = null; A.fxOff(); if (A.bodyBack) A.bodyBack(); const s = $('say'); if (s) s.style.opacity = 0; }
  function again() { S.again++; MEM.stat('again'); const cam = S.facts && S.facts.src === 'cam'; closeEnd(); A.chord(false); A.pop && A.pop(...at(), 20, 1.4); (cam ? $('cam') : $('nocam') || $('cam')).click(); }
  function grown(res) { const g = grownUp(res.sess, S.prev), today = MEM.minutesToday(), t = MEM.get('times', null); gate = gate || el('div', 'byeg'); gate.hidden = false;
    gate.innerHTML = `<div role="dialog" aria-label="For grown-ups"><h3>For grown-ups</h3>${A.demo ? '<p><b>This is the demo:</b> there was no camera and no game. The play below is pretended, to show the card.</p>' : ''}<p><b>Today:</b> about ${Math.max(1, Math.ceil(res.min))} min of ${GAMES[game] || 'play'} with ${who === 'rio' ? 'Rio' : 'Nova'}. Play time today: about ${Math.max(1, Math.ceil(today))} of ${CAP} min.</p><p><b>Practised:</b> ${g.practised.join(' ')}</p><p><b>Compared with last time:</b> ${g.better}</p><p><b>What the camera cannot see:</b> ${g.blind}</p>
<small><b>Kept on this device only:</b> the dates and minutes of play, what was counted, the stickers, and the one promise for next time. No name, no picture, no sound. None of it is sent anywhere.</small><small>There are no streaks to lose and no rewards for playing longer. After ${CAP} minutes in a day ${who === 'rio' ? 'Rio' : 'Nova'} says goodbye without offering another round.</small>${t ? `<small>For the builders: first picture ${t.picture || '?'} ms, first word ${t.word || '?'} ms, play ${t.play || '?'} ms, entrance ${t.way}, sparks tapped ${t.taps}.</small>` : ''}<button class="x">Close</button><button class="f">Forget everything</button></div>`;
    gate.querySelector('.x').onclick = () => { gate.hidden = true; }; const f = gate.querySelector('.f'); f.onclick = () => { if (f.dataset.sure) { MEM.forget(); f.textContent = 'Forgotten'; f.disabled = true; } else { f.dataset.sure = 1; f.textContent = 'Tap again to forget'; } }; if (!gate.parentNode) D.body.append(gate); MEM.stat('grownUpOpened'); }
  API.on('done', () => { if (!S.sess || S.on || armed) return; if (A.demo) { /* the demo has no camera and no game: PRETEND play, said so on its card */ F.src = 'cam'; seen = [1, 1]; if (game === 'up') { F.lifts = S.prev ? 18 : 14; F.row = S.prev ? 7 : 5; } else F.parts = S.prev ? ['wrist', 'elbow', 'shoulder'] : ['wrist', 'elbow']; S.won = true; } armed = 2; endWait = 0; });
  addEventListener('pointerdown', e => { if (armed === 1 && S.on && si < seq.length && !(e.target.closest && e.target.closest('#byeg,#byeb'))) { tEnd = Math.max(tEnd, seq[si][0]); S.skip++; } }, true);
  return {
    before(dt) { if (playing && !S.on && API.pl.src === 'cam') { seen[1] += dt; if (API.pl.seen) seen[0] += dt; }
      if (armed === 2) { endWait += dt; if (!API.talking && endWait > .35 || endWait > 6) { armed = 3; begin().catch(e => { console.error('bye', e); armed = 0; body.classList.remove('byeon'); }); } }   /* the game's own last line first; never more than 6 s [CLI-FILL] */
      if (armed === 1) { tEnd += dt; while (si < seq.length && tEnd >= seq[si][0]) { const [, n, f] = seq[si++]; S.step = n; S.log.push([+tEnd.toFixed(2), n]); try { f(); } catch (e) { console.warn('bye', n, e); } } } }
  };
}
