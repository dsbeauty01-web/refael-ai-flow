/* RIO HEARS AND ANSWERS (2 Jan 2027, lane n74). The same free road as Nova's page t-wave3:
     mods/listen.js  the browser's own speech recognition (after a tap on the microphone, nothing of ours leaves the phone, nothing is stored)
     mods/live.js    he stops, closes his mouth, the game stands still, he answers, he goes on from the sentence that was cut
     here            what the words mean for HIS game, his own recordings (riotalk/voice), the microphone with its sign, the picture buttons, how he looks when he listens
   The words of the child stay in the page's memory: they are taken out of every event, so the log never gets them. Live voice with an AI is not here.
   Debug: window.RTALK (acts = what was asked and answered, with times). */
import { mean, leaving, norm } from '../meaning.js';
const ICON = (p, x = '') => `<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="#34205f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${p}</svg>${x}`;
/* twelve pictures: the same words as by voice. [id, what it says, colour, picture] */
const PICS = [
  ['hi', 'Hi Rio', '#ffd23f', '<path d="M17 26V12a3 3 0 0 1 6 0v10V8a3 3 0 0 1 6 0v14V11a3 3 0 0 1 6 0v17c0 8-5 13-12 13-6 0-9-3-12-8l-4-7c-1-3 3-5 5-2l5 5z" fill="#fff"/><path d="M8 13l-4-3M11 7L9 3"/>'],
  ['ready', "I'm ready", '#8df5c8', '<circle cx="24" cy="24" r="18" fill="#fff"/><path d="M15 25l6 7 13-15" stroke-width="5"/>'],
  ['again', 'Again', '#9ee0ff', '<path d="M39 24a15 15 0 1 1-5-11"/><path d="M36 4v10H26"/>'],
  ['slow', 'Slower', '#c9f0a0', '<path d="M8 38h27c5 0 8-4 8-9v-7"/><circle cx="21" cy="25" r="12" fill="#fff"/><path d="M21 25a4 4 0 1 1 4 4 8 8 0 0 1-8-8"/><path d="M43 22v-7M38 22l-2-6"/>'],
  ['help', 'What do I do?', '#ffc2e2', '<circle cx="24" cy="24" r="18" fill="#fff"/><path d="M18 19c0-9 13-8 12 0 0 5-6 5-6 10" stroke-width="5"/><path d="M24 36v.1" stroke-width="6"/>'],
  ['whose', 'Whose turn?', '#d8c8ff', '<circle cx="13" cy="15" r="6" fill="#fff"/><circle cx="35" cy="15" r="6" fill="#fff"/><path d="M6 32c0-10 14-10 14 0M28 32c0-10 14-10 14 0M15 41h18M29 37l5 4-5 4"/>'],
  ['tired', "I'm tired", '#c7d2ff', '<path d="M34 31A16 16 0 1 1 20 8a13 13 0 0 0 14 23z" fill="#fff"/><path d="M32 8h9l-9 10h9"/>'],
  ['name', 'Your name?', '#ffe39a', '<rect x="6" y="14" width="36" height="26" rx="6" fill="#fff"/><path d="M20 14V8h8v6M13 32c0-7 10-7 10 0M29 25h7M29 32h7"/><circle cx="18" cy="23" r="2.5"/>'],
  ['who', 'Who are you?', '#a8ecdf', '<circle cx="20" cy="17" r="8" fill="#fff"/><path d="M6 41c0-15 28-15 28 0"/><path d="M36 9c1-6 9-4 7 1-1 2-4 3-4 6M39 22v.1"/>'],
  ['like', 'I like it', '#ffb3b3', '<path d="M24 40C4 27 7 9 17 9c4 0 6 3 7 6 1-3 3-6 7-6 10 0 13 18-7 31z" fill="#fff"/>'],
  ['stop', 'Stop', '#ff9d8a', '<path d="M16 6h16l10 10v16L32 42H16L6 32V16z" fill="#fff"/><path d="M17 24h14" stroke-width="6"/>'],
  ['back', 'All games', '#e6e0f5', '<path d="M7 23L24 8l17 15v17H7z" fill="#fff"/><path d="M20 40V28h8v12"/>']];
const YES = '<path d="M9 25l10 11 20-24" stroke-width="7"/>', NO = '<path d="M12 12l24 24M36 12L12 36" stroke-width="7"/>';
const WORDS = { hi: 'hello rio', ready: "i'm ready", again: 'again', slow: 'slower', help: 'what do i do', whose: 'whose turn is it', tired: "i'm tired", name: 'what is your name', who: 'who are you', like: 'i like it', stop: 'stop', back: 'all games' };
const EAR = '<svg class="me" viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"><path d="M13 21c0-17 25-17 25 0 0 10-10 10-10 18 0 6-9 7-11 1"/><path d="M20 21c0-8 11-8 11 0 0 4-5 4-5 8"/></svg>', MIC = '<svg class="mm" viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"><rect x="17" y="5" width="14" height="23" rx="7"/><path d="M9 22a15 15 0 0 0 30 0M24 37v6"/></svg>', FACES = '<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="6" width="16" height="16" rx="5"/><rect x="27" y="6" width="16" height="16" rx="5"/><rect x="5" y="27" width="16" height="16" rx="5"/><path d="M35 42c-9-6-9-14-4-14 2 0 3 1 4 3 1-2 2-3 4-3 5 0 5 8-4 14z"/></svg>';
const CSS = `
#cbar#cbar#cbar{position:fixed;left:auto;right:calc(100vw - var(--nw,100vw) + 8px);top:max(8px,env(safe-area-inset-top));width:74px;display:flex;flex-direction:column;flex-wrap:nowrap;align-items:stretch;gap:8px;z-index:6;pointer-events:none}#cbar#cbar#cbar[hidden]{display:none}#cbar#cbar#cbar::after{display:none}
body #cbar#cbar#cbar button{pointer-events:auto;margin:0;border:0;border-radius:20px;padding:7px 2px 7px;min-height:62px;width:74px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;background:#fffffff2;color:#34205f;font:800 13px/1.05 "Baloo 2","Nunito",system-ui,sans-serif;text-align:center;box-shadow:0 3px 0 #34205f55;cursor:pointer;order:0;white-space:normal;animation:none}
#cbar button svg{width:28px;height:28px;flex:none}#cbar button:focus-visible{outline:4px solid #fff}#lmic#lmic#lmic>svg:not(.mm):not(.me),#lmic#lmic#lmic>span{display:none}#lmic .me{display:none}#lmic::after{content:attr(data-w)}
body #cbar#cbar#cbar #lmic[data-s=on]{background:#ff5c8a;color:#fff}#lmic[data-s=on] .me{display:block}#lmic[data-s=on] .mm{display:none}body #cbar#cbar#cbar #lmic[data-q=rio]{background:#8a6fc4}body #cbar#cbar#cbar #lmic[data-q=ear]{box-shadow:0 3px 0 #34205f55,0 0 0 5px #ffd23f}body #cbar#cbar#cbar #lmic[data-s=none]{display:none}
#lnote#lnote#lnote{position:fixed;left:calc(var(--hx,0px) + var(--hw,100vw)/2);top:calc(var(--hy,50vh) + 32px);transform:translateX(-50%);width:max-content;max-width:calc(var(--hw,100vw) - 24px);background:#34205ff2;color:#fff;border-radius:14px;padding:8px 13px;font:700 15px/1.25 system-ui,sans-serif;text-align:center;z-index:8}
#lsay#lsay#lsay{z-index:6;bottom:calc(max(54px,calc(env(safe-area-inset-bottom) + 50px)) + 58px);max-width:calc(var(--hw,100vw) - 110px)}
#rpic{position:fixed;left:calc(var(--hx,0px) + var(--hw,100vw)/2);bottom:max(8px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(calc(var(--hw,100vw) - 12px),560px);background:#2a1b52f5;border-radius:22px;padding:9px;display:grid;grid-template-columns:repeat(4,1fr);gap:7px;z-index:9;box-sizing:border-box}#rpic[hidden]{display:none}#rpic.yn{grid-template-columns:1fr 1fr;width:min(calc(var(--hw,100vw) - 40px),400px);bottom:max(30px,env(safe-area-inset-bottom))}
#rpic button{border:0;border-radius:16px;padding:6px 2px 7px;min-height:72px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;color:#34205f;font:800 clamp(12.5px,3.5vw,16px)/1.05 "Baloo 2","Nunito",system-ui,sans-serif;cursor:pointer;box-shadow:0 3px 0 #0005}#rpic button svg{width:36px;height:36px;flex:none}#rpic button:active{transform:translateY(2px)}#rpic button:focus-visible{outline:4px solid #fff}#rpic.yn button{min-height:104px;font-size:20px}#rpic.yn button svg{width:48px;height:48px}
body.rpic #rui#rui{visibility:hidden}body.rpic #ryou#ryou,body.rpic #lsay#lsay#lsay{visibility:hidden}
body.rpic #lnote#lnote#lnote{top:calc(var(--hy,50vh) + 6px)}body.rtend #lsay#lsay#lsay{bottom:auto;top:calc(var(--hy,50vh) + 10px)}
#rname{position:fixed;left:calc(var(--nw,100vw)/2);top:calc(var(--nh,50vh) - 104px);transform:translateX(-50%) rotate(-3deg);background:#ffd23f;color:#34205f;font:800 clamp(26px,9vw,44px)/1 "Baloo 2","Nunito",system-ui,sans-serif;padding:8px 20px 9px;border-radius:18px;z-index:7;pointer-events:none;box-shadow:0 4px 0 #34205f66}#rname[hidden]{display:none}
@media (min-aspect-ratio:1/1){#rpic button{font-size:15px}#cbar#cbar#cbar,body #cbar#cbar#cbar button{width:92px}body #cbar#cbar#cbar button{font-size:15px;min-height:74px}#cbar button svg{width:34px;height:34px}}
@media (prefers-reduced-motion:no-preference){#lmic#lmic[data-q=ear] .me{animation:rtear 1.1s ease-in-out infinite}@keyframes rtear{50%{transform:scale(1.16)}}#cbar button.call{animation:rtcall 1.3s ease-in-out 4!important}@keyframes rtcall{50%{transform:scale(1.09);background:#ffd23f}}}`;
const FOLLOW = /^(?:(?:yeah|yea|yep|yup|uh|um|er|huh|uh-huh|mm|mmm|mhm|hm|hmm|right|wow|whoa|cool|nice|great|sure|aha|ah|oh|ooh|haha|ha|lol|good|alright|all|got|it|i|see|so|really|awesome|amazing|ok|okay|yes)[\s,.!-]*){1,4}$/i;
/* single words that stop him in the middle of a line. Any other single word over his voice waits for the end of the phrase: it may be his own voice out of the speaker */
const ONE = /^(?:hi|hello|help|again|slower|slow|ready|tired|stop|next|skip|back|who|what|whose|nova|i'm|my|can|could|no|please|mom|why|how)$/i;
/* several takes of one thought: never the same one twice in a row */
const VAR = { k_hi: 3, v_name: 2, v_who: 2, r_name: 2, v_ready: 2, v_once: 2, r_slow: 2, k_fun: 3, r_yeah: 3, v_more: 4, v_again: 2, v_dunno: 2, r_bye: 2 };
const ABOUT = { care: ["I'm okay", 'It hurts'], care2: ["I'm okay", 'It hurts'], give: ['Yes', 'Not yet'] };

export async function makeTalk(API, body) {
  const { $ } = API, O = Object.assign({ after: 12 }, API.CFG.riotalk), RIO = window.RIO, game = API.game, RUP = window.RUP, c = () => API.clock, el = (t, id, p = document.body) => { const e = document.createElement(t); e.id = id; p.append(e); return e; };
  const S = window.RTALK = { acts: [], name: '', open: false, state: '', lines: [], yn: '' }, style = document.createElement('style'); style.textContent = CSS; document.head.append(style); document.body.classList.add('rtalk');
  let doneAt = -99, said = '', endAfter = null, after = [], slowT = 0, picT = 0, picWhy = '', lastText = ['', -9], rio = '', askName = -99, nameT = 0, posed = '', quiet = -9;
  const ended = () => API.part.n === 'done', song = () => !!(API.song() && RUP.step === 'dance' && !ended()), partId = () => API.part.n;

  /* ---------- the microphone and the button for the pictures ---------- */
  const bar = el('div', 'cbar'), open = el('button', 'copen', bar); open.type = 'button'; open.innerHTML = FACES + '<span>Pictures</span>'; open.setAttribute('aria-expanded', 'false'); open.setAttribute('aria-label', 'Talk to Rio with pictures');
  const nm = el('div', 'rname'); nm.hidden = true; const showName = n => { if (!n) return; nm.textContent = n + '!'; nm.hidden = false; nameT = c() + 2.6; };
  const pic = el('div', 'rpic'); pic.hidden = true; pic.setAttribute('role', 'group'); pic.setAttribute('aria-label', 'Tell Rio');
  function pics(v, why = '', yn = '') { S.open = v; picWhy = v ? why : ''; picT = c() + (why === 'tap' ? 14 : 8); open.setAttribute('aria-expanded', String(v)); document.body.classList.toggle('rpic', v); pic.hidden = !v; if (!v) { S.yn = ''; return; } if (S.yn === yn && pic.firstChild && pic.dataset.y === yn) return; S.yn = pic.dataset.y = yn; pic.className = yn ? 'yn' : ''; pic.textContent = '';
    const add = (txt, col, p, say, id) => { const b = document.createElement('button'); b.type = 'button'; b.style.background = col; b.innerHTML = ICON(p); const s = document.createElement('span'); s.textContent = txt; b.append(s); b.dataset.i = id; b.onclick = () => { API.snd('k-tick', .8); pics(false); heard(say, { by: 'button' }); }; pic.append(b); };
    if (yn) { const w = ABOUT[yn] || ['Go on', 'Stop']; add(w[0], '#8df5c8', YES, 'yes', 'yes'); add(w[1], '#ff9d8a', NO, 'no', 'no'); } else for (const [id, txt, col, p] of PICS) add(txt, col, p, WORDS[id], id); }
  open.onclick = () => pics(!S.open, 'tap');

  /* ---------- what the two files of Nova's page need of a chat ---------- */
  const TXT = {}, lines = [], clip = k => API.LINES[k] ? { ...API.LINES[k], buf: API.bufOf(k) } : null;
  window.START = { name: '', step: '', keep: n => { S.name = window.START.name = n; showName(n); askName = -99; } };   /* his name: only in this page, gone with it */
  window.CHAT = { TEXT: TXT, lines, open: false, said: '', clip, shut: () => false, read: () => ({}), soft: () => '', reply: k => text(k), seenEl: () => null, faceBox: () => null, input: (i, t, by, r) => { const k = i || (r && r.intent); if (k === 'back') return leave(); if (k === 'tired') return bye(); } };

  /* the same page for both files, with four differences: music counts only in the dance, no word of the child leaves in an event, no `done` for the ears until he may answer "Want to go again?", his own recordings */
  const mine = { start: [] }, CFG = { ...API.CFG, door: undefined, listen: { lang: 'en-US', tail: .4, before: 0, quiet: true, settle: .7, ...(O.listen || {}) }, live: { voice: 'riotalk/voice/', about: 'r_helpshow', turn: '', long: 999, breath: .22, finish: .35, word: .2, cap: 25, ...(O.live || {}) } };
  const PX = new Proxy(API, { get: (o, k) => k === 'CFG' ? CFG : k === 'song' ? song : k === 'songGain' ? gain : k === 'part' ? (ended() && c() - doneAt < O.after ? { n: 'after' } : o.part) : k === 'fire' ? fire : k === 'on' ? on : o[k], set: (o, k, v) => { o[k] = v; return true; } });
  function gain(k, s) { API.songGain(k, s); API.fire('under', { k }); }   /* his song has layers of its own: they get quieter with it */
  function fire(n, d = {}) { if (n === 'heard' || n === 'live') { const { text: _, ...x } = d; d = x; } API.fire(n, d); }
  function on(n, f) { if (n === 'start') mine.start.push(f); if (n === 'done') return after.push(f); API.on(n, f); }
  const [M1, M2] = await Promise.all([import('../mods/listen.js'), import('../mods/live.js')]); try { const k = 'nova.listen.v1', o = JSON.parse(sessionStorage.getItem(k) || '{}'); sessionStorage.setItem(k, JSON.stringify({ ...o, on: 0 })); } catch (e) { }   /* a microphone that was on with Nova does not open here by itself */
  const live = await M2.make(PX), ears = await M1.make(PX), L = window.LIVE, E = window.LISTEN; for (const f of mine.start) f({}); L.load(); const mic = $('lmic'); mic.prepend(Object.assign(document.createElement('i'), { style: 'display:contents', innerHTML: MIC + EAR })); { const i = mic.firstChild; mic.prepend(...i.childNodes); i.remove(); }
  const text = k => (L.clip(k) || {}).t || '';
  (E.can ? mic : open).classList.add('call');   /* a soft nod of the button, four times: here you can talk to him */

  /* ---------- his takes ---------- */
  const turn = {}; function pick(k) { const n = VAR[k]; if (!n) return k; let i = turn[k] === undefined ? 0 : (turn[k] + 1) % n, q = () => k + (i ? i + 1 : ''); if (q() === said) i = (i + 1) % n; turn[k] = i; return q(); }
  const about = () => { const p = RUP.step; if (ended()) return 'r_helpgo'; if (p === 'dance') return 'r_helpdance'; if (RUP.copy) return API.LINES['h_' + p] && Math.random() < .5 ? 'h_' + p : 'r_helpcopy'; if (p === 'hello' || p === 'place') return 'r_helpstart'; return 'r_helpshow'; };
  let at = ['', -1]; L.vary = (k, t) => { if (k === at[0] && at[1] === c()) return k; /* asked twice in one moment: the same take */ if (k === '@about') k = about(); if (k === 'k_hi' || k === 'v_yes' && /\b(hi|hey|hello)\b/i.test(t || '')) k = 'k_hi'; if (k === 'v_lost') k = 'v_more'; k = pick(k); if (/^v_(more|again)/.test(k)) pics(true, 'unclear'); said = k; at = [k, c()]; return k; };
  L.keys = Object.keys(TXT);

  /* ---------- answers ---------- */
  const note = (k, t, a, by) => { S.acts.push([+c().toFixed(2), k, t, a, by]); if (S.acts.length > 200) S.acts.shift(); };
  /* say it: the game stands still for it (live.js), in the dance over the softer music, after the end simply now */
  function answer(k, t, o = {}) { if (ended()) { k = pick(k === '@about' ? about() : k); said = k; if (API.talking) API.shh(); L.utter(k); doneAt = Math.max(doneAt, c() - O.after + 9); return { key: k, text: text(k) }; } const a = L.ask([{ k, act: o.act || '' }], t, { by: o.by }); if (a && a.key) said = a.key; return a; }
  const later = (s, f) => { slowT = c() + s; endAfter = f; };
  const cut = () => { L.drop(); if (API.held) API.release(true); };
  function replay() { const b = $('cam'); note('replay', '', '', ''); if (b && !$('go').hidden) b.click(); }
  function bye() { if (ended()) return; const k = pick('r_bye'), d = L.utter(k) || 1.5; said = window.CHAT.said = k; API.hold(); later(d + .3, () => { API.quit(); L.drop(); if (API.held) API.release(false); API.halt(); try { game.reset(); game.body.calm(); } catch (e) { } API.P('done'); doneAt = -99; API.fire('done', { why: 'stop' }); if (API.CFG.start !== 'auto') { $('go').hidden = false; $('cam').textContent = 'Play again'; $('nocam').hidden = true; } }); return { key: k, text: text(k) }; }
  function leave() { const d = L.utter('k_back') || 1.5; said = 'k_back'; window.CHAT.said = text('k_back'); if (!ended()) API.hold(); later(d + .2, () => { let to = ''; try { to = (JSON.parse(sessionStorage.getItem('nova.door.v1')) || {}).door || ''; } catch (e) { } if (!/^[a-z0-9-]{1,30}$/.test(to)) to = (API.CFG.door && API.CFG.door.back) || 'home'; const q = new URLSearchParams(location.search); q.set('c', to); S.going = location.pathname + '?' + q; API.fire('door', { to }); if (!API.FILM) location.assign(S.going); }); return { key: 'k_back', text: text('k_back') }; }
  /* slower, really: the music rests, he shows the part at half speed, then the part begins again */
  function slow(t) { const p = RUP.step, mv = { hands: 'arms', all: 'up' }[p] || p; if (RUP.step === 'dance') return answer('r_slowdance', t); if (ended() || !RIO.api.META || !RIO.api.META[mv] || !/^(knees|hips|chest|shoulders|head|hands|all)$/.test(p)) return answer('v_hard', t); cut(); API.hold(); const k = pick('r_slow'); L.utter(k); said = k; S.demo = c() + 5.2; body.mine = true; RIO.play(mv, { free: 1, speed: .5, fade: .45, look: .6 }); body.mine = false; posed = 'demo'; return { key: k, text: text(k) }; }
  const undemo = go => { if (!S.demo) return; S.demo = 0; posed = ''; if (go) { back(); if (API.held) API.release(true); if (!ended()) RUP.redo = 'again'; } };
  const DO = { hi: t => !S.name && askName < 0 && !ended() ? (askName = c(), answer('r_askname', t, { act: 'more' })) : answer('k_hi', t),
    ready: t => { if (ended()) { const a = answer('v_ready', t); later(1.2, replay); return a; } if (song()) return answer('r_helpdance', t); const k = pick('v_ready'); cut(); later(.1, () => { L.utter(k); }); said = k; return { key: k, text: text(k) }; },
    again: t => { if (ended()) { const a = answer('v_once', t); later(1.3, replay); return a; } if (song() || !/^(knees|hips|chest|shoulders|head|hands|all)$/.test(RUP.step)) return song() ? answer('r_both', t) : answer('v_once', t); const k = pick('v_once'); cut(); RUP.redo = 'again'; later(.1, () => { L.utter(k); }); said = k; return { key: k, text: text(k) }; },
    skip: t => { if (ended()) return answer('r_yesno', t); cut(); game.skip(); later(.1, () => { L.utter('r_skip'); }); said = 'r_skip'; return { key: 'r_skip', text: text('r_skip') }; },
    slow, help: t => answer('@about', t), whose: t => answer(ended() ? 'r_helpgo' : song() ? 'r_both' : RUP.copy ? 'r_yours' : 'r_mine', t), name: t => answer('r_name', t), who: t => answer('v_who', t), like: t => answer('k_fun', t), dislike: t => answer(ended() ? 'v_ohh' : 'r_dislike', t), here: t => answer('k_hi', t), tell: t => answer('v_yes', t, { act: 'more' }), back: () => { cut(); return leave(); },
    tired: t => ended() ? endBye(t) : answer('r_tired', t, { act: 'shall' }), stop: t => ended() ? endBye(t) : answer('v_stop', t, { act: 'shall' }) };
  const endBye = t => { const a = answer('r_bye', t); doneAt = c() - O.after + 4; return a; };
  const no = /\b(not|don't|doesn't|didn't|never|can't|isn't|won't)\b/;
  /* what he means, when it is about the game. '' = the big list of meanings (meaning.js): hurt, sad, questions about him, the sound ... */
  function want(x) { const t = norm(x).replace(/[.,!?]+$/g, '').replace(/^(?:(?:hey|hi|hello|ok|okay|please|um|uh|so|yo) )*(?:nova[, ]+)?(?:please )?(?=\S)/, m => /^(hey|hi|hello|yo) $/.test(m) ? '' : ''), raw = norm(x).replace(/[.,!?]+/g, ''), n = raw.split(/\s+/).length;
    if (/^(?:(?:hi|hello|hey|yo|hiya|good|morning|afternoon|evening|there|nova|hallo|helo)\s*)+$/.test(raw) && !/^(good|there|nova)+$/.test(raw.replace(/\s/g, ''))) return 'hi'; if (/\b(?:can|do|did) you hear me\b|\bare you (?:there|listening)\b/.test(t)) return 'here'; if (/^wait(?: please)?$|\b(?:want to|wanna|can i|let me|have to|need to) (?:say|tell|ask)\b|\bi have a question\b/.test(raw)) return 'tell';
    if (/\bwho'?s? turn\b|\bwhose turn\b|\bwho(?:'s| is| goes)? (?:next|first|now)\b|\b(?:is it )?(?:my|your) turn\b/.test(t)) return 'whose';
    if (/\bwhat(?:'s| is|s)? your name\b|\byour name\b/.test(t)) return 'name'; if (/\bwho (?:are|r) you\b|\bwho you are\b|\babout you(?:rself)?$|\bwho is (?:that|this)\b/.test(t)) return 'who';
    if (/\b(?:slow|slower|slowly|too fast|slow motion)\b/.test(t) && !/\b(?:too|so) slow\b|\bnot slow/.test(t) && n <= 8) return 'slow';
    if (/\b(?:don't|didn't|not) (?:really )?(?:like|love)\b|\bnot fun\b|\bi hate (?:it|this)\b/.test(t)) return 'dislike';
    if (!no.test(t) && n <= 8 && /\b(?:again|repeat|one more|once more|replay)\b/.test(t)) return 'again'; if (!no.test(t) && n <= 5 && /^(?:skip|next|pass)\b|\b(?:skip (?:it|this|that)|next one)\b/.test(t)) return 'skip';
    if (/^help\b|\bhelp me\b|\bwhat (?:do|should|can) (?:i|we) do\b|\bwhat now\b|\bhow do (?:i|we)\b|\bshow me how\b/.test(t)) return 'help';
    if (/\b(?:tired|exhausted|sleepy|need a (?:break|rest)|want to rest)\b/.test(t) && !no.test(t)) return 'tired'; if (/^(?:nova )?(?:please )?stop(?: (?:it|please|now|nova|the game))*$/.test(raw) || leaving(x)) return 'stop';
    if (n <= 5 && !no.test(t) && !/\bi'm back\b/.test(t) && (/^(?:go )?back$|\bgo (?:back|home)\b/.test(t) || /\b(?:all|other|another|different|more) games?\b|\bmenu\b/.test(t))) return 'back';
    if (!no.test(t) && n <= 5 && /\b(?:i'm|we're|i am|we are|all) ready\b|^ready\b|^let's (?:go|dance|start|play)\b|^(?:go|start)$/.test(t)) return 'ready';
    if (!no.test(t) && /\b(?:i|we) (?:really |so )?(?:like|love) (?:it|this|that|dancing|the)\b|\b(?:this|that|it)(?:'s| is| was) (?:so |very |really )?(?:fun|cool|great|awesome|good|nice)\b|^(?:so )?fun\b/.test(t)) return 'like'; return ''; }
  const final0 = L.final, partial0 = L.partial, fix = t => String(t || '').replace(/\b(rio|ryo|reo|ria|rio's|mario)\b/gi, 'Nova').trim();
  function heard(x, o = {}) { const t = fix(x), q = norm(t); if (!t) return { key: 'nothing', text: '' }; quiet = c(); undemo(false); if (o.by !== 'button' && q === lastText[0] && c() - lastText[1] < 2) return { key: 'twice', text: '' }; lastText = [q, c()]; if (S.open) pics(false);
    const a = reply(t, q, o) || { key: '', text: '' }; note(a.key, x, a.text, o.by || 'voice'); if (a.key && a.key !== 'follows') { lines.push(['Nova', a.text]); if (lines.length > 20) lines.shift(); } return a; }
  function reply(t, q, o) { const m = mean(t, { name: S.name, up: true, game: 'up', lifts: RUP.hits || Object.keys(RUP.good || {}).length }), hurt = m.strong && m.list[0] && /^(care|talk|sad|sit)$/.test(m.list[0].act), w = want(t);
    if (ended()) { if (hurt) return answer(m.list[0].k, t); if (/^(yes|yeah|yep|yup|sure|ok|okay|please)\b/.test(q)) return DO.again(t); if (/^(no|nope|nah)\b|\bbye\b/.test(q) || leaving(t)) return endBye(t); if (w) return DO[w](t); const k = m.list[0] && m.list[0].k; return answer(k && k !== '@about' && text(k) ? k : 'r_yesno', t); }
    if (hurt) return final0(t, o); if (L.kind && L.st && L.st !== 'yield') { if (w && !/^(stop|tired|ready|hi|here)$/.test(w) && !/^(care|talk|help|sad)/.test(L.kind)) { return DO[w](t); } const a = final0(t, o); if (a) return a; }
    /* a lone word after "What's your name?" is a name */
    if (askName > 0 && c() - askName < 14 && !S.name && !w && q.split(' ').length <= 2 && !FOLLOW.test(t) && /^[\p{L}' -]{2,24}$/u.test(t) && !/^(no|nope|nothing|what|why|who|nova)\b/.test(q)) { const n = t.split(' ')[0]; window.START.keep(n[0].toUpperCase() + n.slice(1).toLowerCase()); return answer('v_name', t); }
    if (o.weak && /^(stop|back|skip|tired)$/.test(w)) return answer('v_again', t, { act: 'more' });
    if (w) return DO[w](t); if (/\bbye\b|\bsee you\b/.test(q)) return DO.stop(t);
    if (FOLLOW.test(t) || /^(?:yes|no)$/.test(q)) { const a = final0(t, o); if (a && a.key !== 'follows') return a; if (!API.talking && !L.st) { const k = pick('r_yeah'); if (L.utter(k, 0)) { said = k; return { key: k, text: text(k) }; } } return { key: 'follows', text: '' }; }   /* "cool!" while he talks: he goes on. In a pause: a small word back, never silence */
    return final0(t, o) || answer('v_more', t, { act: 'more' }); }
  L.final = (t, o) => heard(t, o);
  L.partial = (x, over) => { quiet = c(); const t = fix(x), n = t.split(/\s+/).filter(Boolean).length; if (!t || ended()) return true; undemo(false); if (FOLLOW.test(t)) return partial0(t, over); if (song()) { const l = API.lineNow(); if (l && !over || l && n > 1) API.shh(); return true; } return over && n === 1 && ONE.test(t) ? partial0('wait ' + t, over) : partial0(t, over); };

  /* ---------- the game counts exactly as before: while it stands still nothing is measured and no time runs ---------- */
  const EY = game.EY, cam0 = game.cam, feed0 = EY.feed, tick0 = EY.tick; game.cam = (...a) => { if (!API.held) return cam0(...a); }; EY.feed = (...a) => { if (!API.held) return feed0(...a); }; EY.tick = d => { if (!API.held) tick0(d); };
  /* in the dance a small line of the game waits while the child talks or while an answer is due. The praise is counted, only not spoken */
  /* the child has begun to make a sound and no word of it is here yet: a line of the game that wants to start just now waits (at most .8 s). Words come = live.js listens, answers and says the line after it; none = he says it now */
  let pre = 0; const say0 = API.say; API.say = (n, pr, x) => { if (!x && song() && (c() - quiet < 1.2 || L.late)) return 0; const d = say0(n, pr, x); if (!x && d && E.on && E.hearing && !song() && !ended() && !L.st && !API.held && API.lineNow() && API.lineNow().n === n) { API.hold(); pre = c(); } return d; };
  const unpre = () => { if (!pre) return; if (L.st || !API.held) { pre = 0; return; } if (c() - pre < .8) return; pre = 0; const l = API.held.line; API.release(true); if (l) say0(l.n, 2); };

  /* ---------- his body: a look that listens ---------- */
  const row = new Float32Array(109), s5 = RIO.api.s5, q1 = new API.T.Quaternion(), q2 = new API.T.Quaternion(); let earK = 0;
  const film = (r, m) => { const f = RIO.film; if (f && f.ready) f.row(r, c(), m); else r.set(RIO.api.STAND); };
  const pose = (n, f) => { if (posed === n) return; posed = n; body.mine = true; RIO.src(f, { n: 'talk ' + n, look: 1, fade: .4 }); body.mine = false; };
  const listen = () => { const t0 = c(); pose('ear', r => { film(r, 'rest'); const a = RIO.api, k = a.s5((c() - t0) / .45); a.bend(r, 1, .07 * k, 0, 0); a.bend(r, 4, .03 * k, 0, .09 * k); a.bend(r, 5, .02 * k + .025 * k * Math.sin((c() - t0) * 2.3), 0, .07 * k);
    /* one hand behind his ear */ const e = O.ear || [[.72, -.30, .50], [-.40, .85, -.15], [-.30, .95, -.05], .2, .9, 1.1]; row.set(r); a.arm(row, 1, ...e); a.curl(row, 1, .18, .25); for (const j of [11, 12, 13]) { q1.fromArray(r, j * 4); q2.fromArray(row, j * 4); q1.slerp(q2, k).toArray(r, j * 4); } for (let i = 96; i < 101; i++) r[i] += (row[i] - r[i]) * k; r[102] = .25 * k; }); };
  const talk = () => pose('talk', r => film(r, 'talk'));
  const back = () => { if (!posed) return; posed = ''; if (body.game) { body.mine = true; RIO.src(body.game[0], { ...body.game[1], fade: .4 }); body.mine = false; } };

  API.on('start', () => { doneAt = -99; posed = ''; S.demo = 0; endAfter = null; lastText = ['', -9]; pics(false); document.body.classList.remove('rtend'); });
  API.on('done', () => { doneAt = c(); after.on = true; document.body.classList.add('rtend'); pics(false); }); API.on('pause', () => { pics(false); undemo(false); });
  API.on('say', d => { rio = d && d.n; }); let bad = '';
  const WORD = { off: 'Talk to me', ear: 'I hear you', rio: 'Rio talks', on: 'Listening', wait: 'Opening' };
  return { before(dt) {
      if (API.held) RUP.c -= dt;   /* his own clock of waiting stands still too */
      ears.before(dt); live.before(dt); const t = c();
      if (after.on && t - doneAt > O.after) { after.on = false; if (E.on) mic.click(); for (const f of after) f({}); }   /* the visit is over: the microphone goes off, a new tap opens it */
      if (endAfter && t >= slowT) { const f = endAfter; endAfter = null; f(); }
      unpre(); if (S.demo) { if (L.st || !API.held) { S.demo = 0; posed = ''; } else if (t > S.demo) undemo(true); }
      if (nameT && t > nameT) { nameT = 0; nm.hidden = true; }
      /* two pictures when he asks yes or no; the twelve when he did not understand; they go away by themselves */
      if (/^(shall|sure|rush|care|care2|sad)$/.test(L.kind) && (L.st === 'ask' || L.st === 'answer')) { if (!S.open || S.yn !== L.kind) pics(true, 'ask', L.kind); picT = t + 1; } else if (S.yn) pics(false); else if (S.open && t > picT) pics(false); else if (S.open && picWhy === 'unclear' && !L.st && !song()) picT = Math.min(picT, t + 1.5);   /* the lesson goes on: the child must see himself again */
      /* no microphone: say so once and put the pictures there */
      const k = E.note; if (k !== bad) { bad = k; if (k === 'none') open.classList.add('call'); if (/^(blocked|nomic|net|service|lang|stops|taken|again)$/.test(k)) pics(true, 'no mic'); } const nt = $('lnote'); if (nt && / or type/.test(nt.textContent)) nt.textContent = nt.textContent.replace(/the buttons or type|the buttons, or type/, 'the pictures').replace('Use the pictures.', 'Tap the pictures!');
      const st = !E.on ? 'off' : E.hearing || L.st === 'floor' || E.text && !E.final && t - quiet < 1 ? 'ear' : API.talking ? 'rio' : E.live ? 'on' : t - (S.onAt || 0) > 4 ? 'on' : 'wait'; if (E.on !== !!S.was) { S.was = E.on; S.onAt = t; mic.classList.remove('call'); if (E.on) pics(false); } if (st !== S.state) { S.state = st; mic.dataset.q = st; mic.dataset.w = WORD[st]; }
      if (E.cfg) E.cfg.settle = /\b(my|name|is|the|a|an|i|i'm|im|to|want|and|you|your|what|who|how|can|do|are|it|this|call|me)$/i.test(E.text || '') && !/\b(who are you|do it|like (it|this)|what do i do)$/i.test(E.text) ? 1.7 : .7;   /* an open sentence gets time, a whole one an answer within a second */
      if (API.held && pre && !L.st) listen(); else if (API.held && !S.demo) { if (L.st === 'floor' || L.st === 'ask' || L.st === 'think' || L.st === 'open' && L.act === 'more') listen(); else if (L.st === 'answer' || L.st === 'bridge' || L.st === 'again' || !L.st) talk(); } else if (!S.demo && posed) back();
      if (L.st === 'floor' && window.AFACE && AFACE.look) AFACE.look('face', .5, 1);   /* his eyes stay on the child */
      RIO.ask = L.st === 'floor' ? 1 : RIO.ask && !RUP.out && posed === '' && S.ak ? 0 : RIO.ask; S.ak = L.st === 'floor'; },
    after() { } };
}
