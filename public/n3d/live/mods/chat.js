/* CHAT add-on (27 Dec 2026, owner: "I'm talking to her, she is not listening. Add along the whole game a chat box and some buttons").
   Page json: "mods": [..., "chat"], optional "chat": { "at": "mid" | "top", "buttons": [...], "help": "k_help2", "voice": "./voice-chat/" }.
   What it puts on the page, through every game:
   1. A state badge near her: Talking / Watching / Listening, and, while nobody listens, the honest line "I can't hear you yet. Use the buttons or type."
   2. A chat button. Open = quick buttons (Again, Slower, Skip, What do I do?, I'm tired, Hi Nova, All games), a box to type in, and the last lines of the talk.
   Two layers, same box:
   A. script layer (default, $0, nothing leaves the phone). The buttons are real controls: Again and Skip press the game's own AGAIN and NEXT
      buttons (the games are not edited), "I'm tired" and "All games" go back to the door. Typed words are matched to the same buttons by a short
      word list (English, a little Hebrew). No match = she says kindly that she did not get it and points at the buttons. She never pretends.
      Her answers are text in the box; a recorded line is added only when she is silent and no game action was started (one voice).
   B. live layer (the brain add-on is live, event voice {on:true}): typed text goes to her live brain as the child's words (event chat {text}),
      heard speech (event heard) and her answers (event told) show as text. No recorded line and no word list then: the voice service is the one boss.
   Events fired: chat {intent, text, by: 'button' | 'typed'}.  Events read: voice {on}, heard {text, final}, told {text}, start, done.
   A missing chat voice file = red banner, the answer stays as text marked "text only". Debug handle: window.CHAT. */
import { easy } from '../keep.js';
import { leaving } from '../meaning.js';
const DKEY = 'nova.door.v1';
const WORDS = {   /* [CLI-FILL] the word list: the owner's seven buttons, plus the plain words a child would type for them */
  again: /\b(again|repeat|one more|once more|replay)\b|עוד פעם|שוב|חזור|תחזרי/i,
  slow: /\b(slow|slower|slowly|too fast)\b|לאט|מהר מדי|יותר לאט/i,
  skip: /\b(skip|next|pass)\b|הבא|דלג|תדלגי|לדלג/i,
  help: /\b(help|how|what do i do|what now|don'?t (get|understand|know)|confused|show me)\b|\?$|מה עושים|עזרה|לא הבנתי|איך|מה לעשות/i,
  tired: /\b(tired|stop|enough|bye|goodbye|quit|rest|done)\b|עייף|עייפה|די|מספיק|להפסיק|ביי|נמאס/i,
  hi: /\b(hi|hello|hey|yo|hiya)\b|שלום|היי|אהלן/i,
  back: /\b(back|games|menu|home|other game|another game)\b|חזרה|משחקים|תפריט|משחק אחר/i };
const ORDER = ['back', 'tired', 'again', 'slow', 'skip', 'help', 'hi'];
const LABEL = { whose: 'Whose turn?', ready: "I'm ready", again: 'Again', slow: 'Slower', skip: 'Skip', help: 'What do I do?', tired: "I'm tired", hi: 'Hi Nova', back: 'All games' };
const TEXT = { k_hi: "Hey! I'm right here.", k_cant: "I can't hear you yet. Use the buttons, or type to me.", k_dunno: "Hmm, I didn't get that one. Try a button!", k_slow: "I can't go slower yet. But I'll show it again.",
  k_help: 'Watch me first, then copy me. Tap again to see it once more.', k_help2: 'Just move with me. Any way you like!', k_door: 'Pick a game, and we play!', k_stop: "Okay! Rest time. Come back whenever, I'll be here.", k_back: 'Okay! Back to the games.', k_none: 'Hmm, not right now. Keep going with me!',
  k_hard: "That's okay! Try it slow with me.", k_ok: 'I hear you! Keep going!', k_copy: 'Watch me, and copy me!', k_fun: 'Yay! Me too!', k_wait: "Okay, I'm listening!",   /* [n13] words said while the music plays or while she talks */
  t_louder: 'Say that once more?', t_leave: 'Want to stop? Say it once more, or tap the little house.',
  t_again: 'Okay okay! One more time.', t_skip: 'Okay, next one!', t_slow0: "I can't go slower yet." };
/* [n13, 29 Dec 2026] what a line is ABOUT when it is no command: a small kind answer that is always true. Nothing fits = "I hear you! Keep going!" (in a game) */
const SOFT = [['k_wait', /\b(wait|hold on|one (second|sec|moment)|listen)\b|רגע|חכי/i], ['k_hard', /\b(hard|difficult|tricky|can'?t|cannot|can not|too fast|slow|slower|not fun|boring|don'?t (like|know))\b|קשה|לא מצליח/i], ['k_fun', /\b(fun|funny|love|yay|yes|yeah|cool|awesome|wow|great|like (it|this|that))\b|כיף|איזה יופי/i]];
const CSS = `
#cbar{position:fixed;left:56px;right:8px;top:calc(max(8px,env(safe-area-inset-top)) + 84px);display:flex;flex-wrap:wrap;align-items:flex-start;gap:6px;z-index:5;pointer-events:none}
#cbar>*{pointer-events:auto}#cst{display:flex;align-items:center;gap:7px;padding:8px 12px 8px 10px;border-radius:999px;background:#fffffff2;color:#34205f;font-weight:800;font-size:15px;line-height:1;box-shadow:0 3px 0 #34205f40;white-space:nowrap}
#cst i{width:12px;height:12px;border-radius:50%;background:#8f86b8;flex:none}#cst[data-s=Talking] i{background:#19a35b}#cst[data-s=Listening] i{background:#ff5c8a}#cst[data-s=Thinking] i{background:#ffb020}#cst[data-s=Watching] i{background:#4b8bff}
#cmic{border:0;display:flex;align-items:center;gap:6px;padding:6px 11px 6px 8px;border-radius:14px;background:#34205fe6;color:#fff;font:600 12px/1.2 system-ui,sans-serif;text-align:left;cursor:pointer;max-width:250px;order:3}#cmic svg{flex:none}
#cmic[data-short="1"] span{display:none}#cmic[data-short="1"]{padding:8px;border-radius:50%;order:0}
#copen{margin-left:auto;border:0;display:flex;align-items:center;gap:6px;padding:8px 13px 8px 10px;border-radius:999px;background:#ffd23f;color:#34205f;font-family:inherit;font-weight:800;font-size:15px;line-height:1;box-shadow:0 3px 0 #34205f40;cursor:pointer}
#cbox{position:fixed;left:8px;right:8px;bottom:282px;z-index:6;background:#2a1b52f2;border-radius:20px;padding:10px;display:flex;flex-direction:column;gap:8px;box-shadow:0 6px 0 #1c123866;max-height:236px}
#cbox[hidden]{display:none}#cbox[data-at=top]{bottom:auto;top:calc(max(8px,env(safe-area-inset-top)) + 128px);max-height:206px}#clog div{flex:none}#chint{display:flex;align-items:center;gap:6px;color:#fff;font:600 12.5px/1.2 system-ui,sans-serif;opacity:.9}#chint[hidden]{display:none}
#cbox[data-c="1"] #cq{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}#cbox[data-c="1"] #cq button{flex:none}#cbox[data-c="1"] #clog div:not(:last-child){display:none}#cbox[data-c="1"] #clog div:last-child{white-space:nowrap}#cbox[data-c="1"]{max-height:146px}#cbox[data-s="1"] #chint,#cbox[data-s="1"] #clog{display:none}#cbox[data-s="1"]{padding:6px;gap:5px}
#cform{display:flex;gap:6px}#cin{flex:1;min-width:0;border:0;border-radius:14px;padding:10px 13px;font:700 17px/1.1 inherit;font-family:inherit;color:#34205f;background:#fff;outline:none;-webkit-user-select:text;user-select:text}#cin:focus{box-shadow:0 0 0 3px #ffd23f}
#cbox button{font-family:inherit;border:0;cursor:pointer}#csend{border-radius:14px;padding:0 14px;font-weight:800;font-size:16px;background:#ffd23f;color:#34205f;min-height:42px}#cx{border-radius:50%;width:42px;height:42px;background:#ffffff26;color:#fff;font:800 18px/1 system-ui,sans-serif;flex:none}
#cq{display:flex;flex-wrap:wrap;gap:6px}#cq button{border-radius:999px;padding:9px 13px;font-weight:800;font-size:15px;line-height:1;background:#fff;color:#34205f;min-height:38px}#cq button[data-i=back],#cq button[data-i=tired]{background:#ece8f7}
#cq.nudge button{animation:cpulse .9s ease-in-out 2}@keyframes cpulse{50%{transform:scale(1.07);background:#ffd23f}}
#clog{display:flex;flex-direction:column;gap:3px;overflow:hidden;font:600 14px/1.25 system-ui,sans-serif;color:#fff;min-height:0}#clog div{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#clog div:last-child{white-space:normal}
#clog b{font-weight:800;color:#ffd23f}#clog .me b{color:#8df5c8}#clog em{font-style:normal;font-size:11px;color:#ffb3b3;margin-left:6px}#clog .dim{opacity:.6;font-style:italic}
#cred{pointer-events:none;position:fixed;left:8px;right:8px;bottom:8px;background:#c8102e;color:#fff;font:700 13px/1.3 system-ui,sans-serif;padding:8px 12px;border-radius:12px;text-align:center;z-index:9}
#cbar button:focus-visible,#cbox button:focus-visible{outline:3px solid #fff}body.chat #bb{display:none!important}body.chat #bkid{display:none}
body.door #cbar{left:10px;right:84px;top:calc(max(10px,env(safe-area-inset-top)) + 48px)}body.door.dred #cbar{top:calc(max(10px,env(safe-area-inset-top)) + 100px)}
body.door.chat #say,body.door.chat #bcap,body.door.chat #dtxt{top:calc(max(10px,env(safe-area-inset-top)) + 138px)}body.door.chat.dred #say,body.door.chat.dred #bcap,body.door.chat.dred #dtxt{top:calc(max(10px,env(safe-area-inset-top)) + 190px)}body.door.chat #big{top:27%}
body.door #cbox[data-at=top]{top:calc(max(10px,env(safe-area-inset-top)) + 92px)}
@media (min-aspect-ratio:1/1){
 #cbar{left:58px;right:auto;top:max(8px,env(safe-area-inset-top));max-width:30vw;flex-wrap:wrap}#copen{margin-left:0}#cmic{max-width:210px}
 #cbox,#cbox[data-at=top]{left:10px;right:auto;width:min(30vw,340px);top:calc(max(8px,env(safe-area-inset-top)) + 92px);bottom:auto;max-height:min(52vh,300px)}
 body.door #cbar{left:12px;right:auto;top:calc(max(10px,env(safe-area-inset-top)) + 50px);max-width:26vw}body.door #cbox,body.door #cbox[data-at=top]{top:calc(max(10px,env(safe-area-inset-top)) + 140px);width:min(26vw,320px)}
 body.door.chat #say,body.door.chat #bcap,body.door.chat #dtxt{top:max(14px,env(safe-area-inset-top))}body.door.chat #big{top:10%}
}
/* QA 27 Dec: on an upright phone the big words (YOUR TURN, UP!, 1 2 3) were drawn across the badge row; they now start under it. On a wide screen a long line in the bubble ran under the Chat button and the You box; it now wraps between them. */
@media (max-aspect-ratio:1/1){body.chat:not(.door) #big{top:var(--cb,calc(max(8px,env(safe-area-inset-top)) + 128px))}}
/* [fix lane 27 Dec] one layout for every game. Phone: the bubble is made to fit above the badge row (fitSay), the big word starts under the row whatever its height (--cb),
   the open chat is a strip just above the You box (place()), under her face. Wide screen: the bubble sits between the chat row and the You box, the big word stands in the free
   column left of her (never on her face, the row or the bubble), the open chat is a strip at the bottom left. */
@media (max-aspect-ratio:1/1){body.chat:not(.door) #big{transform-origin:50% 0}body.chat:not(.door) #cmic:not([data-short="1"]){max-width:none;font-size:11.5px;white-space:nowrap}body.chat.copen #ent{visibility:hidden}}   /* the word pops in bigger for a moment: it grows downwards, not up into the badge row */
@media (max-aspect-ratio:1/1) and (max-height:640px){body.chat:not(.door) #say{top:max(6px,env(safe-area-inset-top));padding:5px 12px;border-radius:14px;font-size:15px}body.chat:not(.door) #cbar{top:calc(max(6px,env(safe-area-inset-top)) + 50px)}
 body.chat:not(.door) #big{font-size:clamp(28px,12vw,42px)!important}body.chat:not(.door) #dhome{top:calc(max(6px,env(safe-area-inset-top)) + 48px)!important}body.chat:not(.door) #cst,body.chat:not(.door) #copen{font-size:13px;padding:6px 10px 6px 8px}}   /* a short phone (320 x 568): everything at the top is smaller and closer together */
@media (max-aspect-ratio:1/1){body.chat:not(.door) #cbox{bottom:var(--cy,282px);top:var(--ct,auto)!important;max-height:var(--ch,236px);overflow:hidden}}
@media (min-aspect-ratio:1/1){
 body.chat:not(.door):not(.wfair) #big{left:1%!important;right:65%!important;top:17%!important;font-size:clamp(28px,4.6vw,64px)!important;white-space:normal;line-height:1.02}
 body.chat:not(.door) #cbox,body.chat:not(.door) #cbox[data-at=top]{left:var(--cl,150px);top:auto;bottom:10px;width:min(30vw,340px);max-height:150px}
 body.door #cbox,body.door #cbox[data-at=top]{width:min(22vw,290px)}
}
@media (min-aspect-ratio:1/1){body.chat:not(.door) #say{max-width:min(88vw,calc(100vw - 620px))}}
@media (prefers-reduced-motion:reduce){#cq.nudge button{animation:none}}`;
const MIC = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M3 3l18 18"/></svg>';
const BUB = '<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H10l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/></svg>';

export async function make(API) {
  const { $, CFG, on, fire } = API, C = CFG.chat || {}, isDoor = !!(CFG.door && CFG.door.home), st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); document.body.classList.add('chat');
  const el = (tag, id, html = '', parent = document.body) => { const e = document.createElement(tag); if (id) e.id = id; e.innerHTML = html; parent.appendChild(e); return e; };
  const W = window.CHAT = { mode: 'script', open: false, log: [], lines: [], did: [], state: '' }, VO = new URL(C.voice || './voice-chat/', new URL('../', import.meta.url)).href;   /* like the page's own "voice": a folder next to the page json */
  const BTN = (C.buttons || ['again', 'slow', 'skip', 'help', 'tired', 'hi', 'back']).filter(k => LABEL[k] && !(isDoor && (k === 'back' || k === 'again' || k === 'slow' || k === 'skip')));
  const bar = el('div', 'cbar'), badge = el('div', 'cst', '<i></i><span></span>', bar), mic = el('button', 'cmic', MIC + '<span>I can\'t hear you yet. Use the buttons or type.</span>', bar), open = el('button', 'copen', BUB + '<span>Chat</span>', bar);
  badge.setAttribute('role', 'status'); mic.setAttribute('aria-label', "Nova can't hear you yet. Use the buttons or type."); open.setAttribute('aria-expanded', 'false'); bar.hidden = true;
  const box = el('div', 'cbox'); box.hidden = true; box.dataset.at = C.at || 'mid'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Chat with Nova');
  const form = el('form', 'cform', '<input id="cin" type="text" maxlength="80" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="send" aria-label="Type to Nova" placeholder="Type to Nova"><button id="csend" type="submit">Send</button><button id="cx" type="button" aria-label="Close the chat">✕</button>', box); form.autocomplete = 'off';
  const hint = el('div', 'chint', MIC + '<span>I can\'t hear you yet. Use the buttons or type.</span>', box), quick = el('div', 'cq', '', box), logEl = el('div', 'clog', '', box), red = el('div', 'cred'); red.hidden = true; red.setAttribute('role', 'alert'); logEl.setAttribute('aria-live', 'polite');
  /* half screen: the talk stands as two small lines on the join of the two halves, always readable, on nobody's face; the Chat button becomes a small "Type" button that opens one line to write in */
  const seam = API.HALF ? el('div', 'cseam') : null, OPEN = API.HALF ? 'Type' : 'Chat'; if (seam) { seam.appendChild(logEl); open.lastChild.textContent = OPEN; }
  for (const k of BTN) { const b = el('button', '', LABEL[k], quick); b.type = 'button'; b.dataset.i = k; b.onclick = () => input(k, LABEL[k], 'button'); }
  const inp = form.querySelector('#cin');
  const setOpen = v => { W.open = v; box.hidden = !v; document.body.classList.toggle('copen', v); if (v) queueMicrotask(() => place()); open.setAttribute('aria-expanded', String(v)); open.lastChild.textContent = v ? 'Close' : OPEN; if (v && !API.phone && matchMedia('(hover:hover)').matches) inp.focus({ preventScroll: true }); };
  open.onclick = () => setOpen(!W.open); form.querySelector('#cx').onclick = () => setOpen(false);
  mic.onclick = () => { setOpen(true); answer('k_cant', { voice: true }); };
  form.addEventListener('submit', e => { e.preventDefault(); const t = inp.value.trim().slice(0, 80); if (!t) return; inp.value = ''; input('', t, 'typed'); });
  if (window.visualViewport) { const vv = visualViewport, fit = () => { const k = Math.max(0, innerHeight - vv.height - vv.offsetTop), wide = matchMedia('(min-aspect-ratio:1/1)').matches; if (API.HALF && API.HALF.on) { const his = innerWidth > innerHeight ? 0 : innerHeight - window.__vp.h, up = k - his; box.style.marginBottom = up > 0 ? up + 'px' : ''; return; } box.style.marginBottom = !wide && box.dataset.at !== 'top' && k > 274 ? (k - 274) + 'px' : ''; }; vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); }
  const redSay = t => { if (!red.textContent.includes(t)) red.textContent = (red.textContent ? red.textContent + ' ' : '') + t; red.hidden = false; };

  /* ---------- the talk, as text (the last lines) ---------- */
  function line(who, text, tag = '', dim = false) { W.lines.push([who, text, tag]); if (W.lines.length > 40) W.lines.shift(); const d = document.createElement('div'); if (who === 'You') d.className = 'me'; if (dim) d.classList.add('dim'); const b = document.createElement('b'); b.textContent = who + ': '; d.appendChild(b); d.appendChild(document.createTextNode(text)); if (tag) { const e = document.createElement('em'); e.textContent = tag; d.appendChild(e); } logEl.appendChild(d); while (logEl.children.length > (seam ? 2 : 3)) logEl.firstChild.remove(); W.lineAt = API.clock; return d; }

  /* ---------- her recorded chat lines: an own small folder, so every page has them ---------- */
  let LN = null, buf = {}, loading = null;
  const loadVoice = () => loading || (loading = (async () => { try { LN = await fetch(VO + 'lines.json').then(r => { if (!r.ok) throw 0; return r.json(); }); } catch (e) { LN = {}; redSay('Chat voice lines are missing (' + (C.voice || './voice-chat/') + 'lines.json). Her chat answers are text only.'); }
    const AC = API.AC; if (!AC || API.FILM) return; await easy(Object.keys(LN), n => fetch(VO + n + '.mp3').then(r => r.arrayBuffer()).then(b => AC.decodeAudioData(b)).then(b => { buf[n] = b; }).catch(() => { })); })());
  let voiceUntil = 0, cur = null;
  /* one voice: a game line that starts while a chat answer is still sounding ends the chat answer (a short fade); its words stay in the box */
  /* [fix lane] one voice: the engine's one mouth decides. A chat answer is said only when her mouth is free; a game line waits for its last 1.5 s or fades it out; its words stay in the box */
  on('saycut', d => { if (d && LN && LN[d.n]) { (W.cut = W.cut || []).push(+API.clock.toFixed(2)); voiceUntil = API.clock; } });
  /* her answer: always as text; with her recorded voice only when she is silent, live voice is off and this answer started no game action */
  /* [n13] THE NEXT SAFE GAP. An answer whose turn cannot be now (she is talking, a Freeze hold or its countdown is on) stands on the screen at once and is SAID in the next gap: her mouth free for
     .25 s, no hold, and with music on the start of a beat. No gap within 4 s = the words on the screen were the answer. One waits at most; a newer one takes its place. [CLI-FILL] .25 s, 4 s */
  let pend = null, freeAt = 0, hold = 0; on('fz', e => { if (!e) return; if (e.k === 'cue' || e.k === 'cut') hold = API.clock + 9; }); on('freeze', () => { hold = API.clock + 7; }); on('held', () => { hold = 0; }); on('done', () => { pend = null; hold = 0; });
  const shut = () => API.talking || API.clock < hold, gap = () => { if (!pend) return; const c = API.clock; if (W.mode === 'live' || c - pend.at > 4) { if (W.mode !== 'live') (W.late = W.late || []).push(pend.key); pend = null; return; } if (shut()) { freeAt = 0; return; } freeAt = freeAt || c; if (c - freeAt < .25) return; if (API.song() && c - freeAt < 1 && ((API.beat() % 1) + 1) % 1 > .2) return; const k = pend.key; pend = null; freeAt = 0; if (speak(k)) (W.gaps = W.gaps || []).push([+c.toFixed(2), k]); };
  const speak = key => { const l = LN && LN[key]; if (!l || !API.say(key, 0, { t: l.t, m: l.m, d: l.d, buf: buf[key], by: 'chat' })) return 0; voiceUntil = API.clock + l.d + .2; W.spoke = key; return l.d; };
  function answer(key, o = {}) { const t = TEXT[key] || key; let tag = ''; const l = LN && LN[key]; W.said = t;
    if (o.voice && W.mode !== 'live') { if (!l) { if (LN && key.startsWith('k_')) { tag = 'text only'; redSay('Chat voice line missing: ' + key + '.'); } }
      else { if (!API.MUTE && !API.FILM && !buf[key]) { tag = 'text only'; redSay('Chat voice file missing: ' + key + '.mp3.'); } if (!shut() && speak(key)) pend = null; else { pend = { key, at: API.clock }; freeAt = 0; } } }
    line('Nova', t, tag); W.last = key; return l ? l.d : Math.max(1.2, t.length * .06); }

  /* ---------- real game controls: the games' own AGAIN and NEXT buttons (uppulse.js #uui, wave.js #ui). Not there = she says so. ---------- */
  const gameBtn = next => { for (const id of ['uui', 'ui']) { const u = $(id); if (u && !u.hidden && getComputedStyle(u).display !== 'none') { const b = u.querySelector(next ? 'button.n' : 'button:not(.n)'); if (b) return b; } } return null; };
  const doorPage = () => { if (CFG.door && CFG.door.always && CFG.door.back) return CFG.door.back; /* [n82] */ let d = ''; try { d = (JSON.parse(sessionStorage.getItem(DKEY)) || {}).door || ''; } catch (e) { } return /^[a-z0-9-]{1,30}$/.test(d) ? d : (CFG.door && CFG.door.back) || 'home'; };
  const leave = () => { if (isDoor) return;   /* the door is already the place to be: "I'm tired" there must not load the page again in the middle of a talk */ try { const m = JSON.parse(sessionStorage.getItem(DKEY)) || {}; m.played = API.Q.get('c') || ''; sessionStorage.setItem(DKEY, JSON.stringify(m)); } catch (e) { } const q = new URLSearchParams(location.search); q.set('c', doorPage()); const u = location.pathname + '?' + q.toString(); W.going = u; if (!(window.DOOR && DOOR.go && window.__brain && window.__brain.S && window.__brain.S.mode === 'live' && !API.FILM && !API.BOT)) fire('door', { to: doorPage() });   /* [n13] the same event as the home button: live voice closes and leaves its note for the live door */ if (window.DOOR && DOOR.go && window.__brain && window.__brain.S && window.__brain.S.mode === 'live' && !API.FILM && !API.BOT) return DOOR.go(doorPage()); if (window.__doorGo) return window.__doorGo(u); location.assign(u); };
  let leaveAt = 0, tick = 0;
  /* [n23] live voice: "I want to stop" was understood and nothing happened (Up Groove, Freeze, Energy). She says goodbye in her own words, then the games come. Wave has its own way out (round.js) */
  on('decided', d => { if (!d || d.act !== 'tired' || W.mode !== 'live' || GA() || isDoor || leaveAt || API.part.n === 'done') return; leaveAt = API.clock + 3.6; W.stopping = true; API.hold(); API.smile = 1; API.go(API.mover('wave'), .35); const b = window.__brain; if (b && b.note) b.note('He wants to stop. The page goes back to the games in a moment. Say one short warm goodbye, no question, no new move.'); }); const v1 = new API.T.Vector3(), v2 = new API.T.Vector3();
  const match = t => { if (/\b(can|do|did) (you|u) hear me\b|\bare (you|u) (there|listening)\b|שומעת אותי/i.test(t)) return 'hi';   /* [n9 robots, 28 Dec] "Can you hear me?" is a hello, not a game question and not nonsense: she answers "Hey! I'm right here." (before: typed = the game's help line, spoken = "I didn't get that one") */
  for (const k of ORDER) if (WORDS[k].test(t) && !(k === 'tired' && !leaving(t))) return k; return ''; };   /* [n19] "I'm not tired", "when does it stop" closed the game: only a clear short wish ends a visit (meaning.js) */

  /* [n16] a game with clear rounds (round.js) does the wish itself; button, typed word and spoken word all end here */
  const GA = () => API.game && API.game.act ? API.game : null, G_TEXT = { again: 't_again', skip: 't_skip', slow: 'Okay, slower.', help: 'Watch me, then you.', whose: 'Look at the sign!', see: "I'm in the top half!", ready: 'Your turn!', play: 'Music!', left: 'Left side!', right: 'Right side!', tired: 'k_stop' };
  function act(intent, by = 'voice') { W.did.push(intent); const g = GA(), done = g && intent !== 'hi' && intent !== 'back' && g.act(intent, by); if (done) return done === 'twice' ? 0 : answer(G_TEXT[intent] || 't_again');
    switch (intent) {
      case 'again': { const b = gameBtn(false); if (b) { b.click(); return answer('t_again'); } return answer('k_none', { voice: true }); }
      case 'skip': { const b = gameBtn(true); if (b) { b.click(); return answer('t_skip'); } return answer('k_none', { voice: true }); }
      case 'slow': { const b = gameBtn(false); if (b) { const d = answer('k_slow', { voice: true }); setTimeout(() => { const x = gameBtn(false); if (x) x.click(); }, API.FILM ? 0 : d * 1000); return d; } return answer('t_slow0'); }   /* honest: no speed control exists yet; she shows it once more when the game can */
      case 'help': { const b = gameBtn(false); if (b) { const d = answer('k_help', { voice: true }); setTimeout(() => { const x = gameBtn(false); if (x) x.click(); }, API.FILM ? 0 : d * 1000); return d; } return answer(C.help || (isDoor ? 'k_door' : 'k_help2'), { voice: true }); }
      case 'hi': if (isDoor && !API.talking) API.go(API.mover('wave'), .3), setTimeout(() => { if (!API.talking) API.go(API.mover('idle'), .5); }, 1500); return answer('k_hi', { voice: true });
      case 'tired': { const d = answer('k_stop', { voice: true }); if (!isDoor) leaveAt = API.clock + d + .4; return d; }
      case 'back': { if (isDoor) return answer('k_door', { voice: true }); const d = answer('k_back', { voice: true }); leaveAt = API.clock + d + .3; return d; }
    } }
  /* what a typed or spoken line is: on the door an answer to her question (a game, the name, "no name"), anywhere one of the buttons, or nothing ({}) */
  function read(text, by) { const D = window.DOOR;
    if (isDoor && D && D.mode === 'home') {
      /* [n9 robots, 28 Dec] a game word is a pick only when the sentence is one. Proven by the robot players: "What is the freeze game?" opened Freeze, and so did "I didn't say freeze".
         A question about a game gets her door help line; "not / didn't / don't" is no pick; with two games in one sentence the LAST one named wins ("the wave. no wait, up groove" = Up Groove). */
      const ask = /^\s*(what|what's|whats|how|why|which|who|is|are|does|do|can|could|tell me|explain)\b|\?\s*$|^\s*(מה|איך|למה)/i.test(text), deny = /\b(not|didn'?t|did not|don'?t|do not|never)\b|(^|\s)לא\s/i.test(text);
      let g = null, at = -1; for (const x of (CFG.door.games || [])) { const re = new RegExp('\\b' + x.label.toLowerCase().split(' ')[0] + '\\b|\\b' + x.id + '\\b', 'ig'); let m; while ((m = re.exec(text))) if (m.index > at) { at = m.index; g = x; } }
      if (g && D.step !== 'idle' && (by !== 'voice' || D.panel === 'games')) { if (ask) return { intent: 'help', label: LABEL.help }; if (!deny) return { pick: g.id, label: g.label }; }   /* a spoken game word counts only while the games are offered ("up" is a common word) */
      if (D.step === 'askName') { if (/^(no|nope|no name|no name today|skip|לא)$/i.test(text)) return { skip: true, label: 'No name today' };
        const m = /(?:my name is|i am|i'm|im|call me|it's|קוראים לי|שמי|אני)\s+([\p{L}'-]{2,16})/iu.exec(text), n = m ? m[1] : (/^[\p{L}'-]{2,16}$/u.test(text) ? text : ''); if (n && !match(n)) return { name: n, label: 'Name' }; } }   /* "I'm tired" is not a name */
    const gr = GA() && !isDoor ? GA().read(text) : null; if (gr) return { intent: gr.intent, label: LABEL[gr.intent] || gr.label }; const i = match(text); return i ? { intent: i, label: LABEL[i] } : {}; }
  function input(intent, text, by, pre) {
    if (by !== 'voice') line('You', text); /* a spoken line is already in the box (event heard) */ fire('chat', { intent, text, by }); W.log.push([+API.clock.toFixed(2), by, intent || text]);
    if (W.mode === 'live' && GA() && intent && intent !== 'hi' && intent !== 'back') { GA().act(intent, by); return; }
    if (W.mode === 'live') { if (by === 'button' && (intent === 'again' || intent === 'skip' || intent === 'back' || intent === 'tired')) { if (intent === 'again' || intent === 'skip') { const b = gameBtn(intent === 'skip'); if (b) b.click(); } else leaveAt = API.clock + 4; } return; }   /* live: her brain answers; only the real controls still act */
    if (by === 'typed' || by === 'voice') { if (by === 'typed' && window.LIVE && LIVE.on) { const a = LIVE.final(text, { by }); if (a) { if (a.text && a.key !== 'leave' && a.key !== 'back') line('Nova', a.text); return; } }   /* [n19] a typed line is talk too */ const r = pre || read(text, by);   /* [listen lane] spoken words (the listen add-on) take the same road as typed words */
      if (r.pick) { fire('pick', { game: r.pick, by }); return; }
      if (r.name) { fire('name', { name: r.name, by }); return; }
      if (r.skip) { fire('name', { name: '', by: 'skip' }); return; }
      intent = r.intent; if (!intent) { quick.classList.remove('nudge'); void quick.offsetWidth; quick.classList.add('nudge'); W.did.push('unknown'); return answer('k_dunno', { voice: true }); } }
    return act(intent, by);
  }
  /* [n13] an answer to a line that is no command. voice: false = only on the screen (the same line was said a moment ago, or the recognizer was not sure). Gives back her words */
  const lastSoft = {}, soft = text => { const m = match(text); if (m === 'hi') return 'k_hi'; const s = SOFT.find(x => x[1].test(text)); return s ? s[0] : m === 'help' ? (isDoor ? 'k_door' : 'k_copy') : m === 'slow' ? 'k_hard' : m === 'tired' || m === 'back' ? 't_leave' : ''; };
  const reply = (key, voice = true) => { const v = voice && key.startsWith('k_') && API.clock - (lastSoft[key] ?? -99) > (key === 'k_ok' ? 12 : 6); if (v) lastSoft[key] = API.clock; answer(key, { voice: v }); return TEXT[key] || key; };
  W.TEXT = TEXT; W.shut = () => API.clock < hold; W.clip = key => LN && LN[key] ? { ...LN[key], buf: buf[key] } : null; W.input = input; W.match = match; W.read = read; W.soft = soft; W.reply = reply;

  /* [fix lane] the layout keepers (see the CSS note). Her face on the screen comes from her head bone. */
  const seenEl = e => { if (!e || e.hidden) return null; const c = getComputedStyle(e); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity < .05) return null; const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 ? r : null; };
  const faceBox = () => { try { const h = API.B.Head; if (!h) return null; const a = h.getWorldPosition(v1), t = v2.copy(a); t.y += .2; a.project(API.cam); t.project(API.cam); const vp = window.__vp || { w: innerWidth, h: innerHeight }, y = (1 - a.y) / 2 * vp.h, r = Math.abs(y - (1 - t.y) / 2 * vp.h) * .9, x = (a.x + 1) / 2 * vp.w; return { left: x - r, right: x + r, top: y - r * 1.3, bottom: y + r * .6 }; } catch (e) { return null; } };
  const half = () => !!(API.HALF && API.HALF.on);
  /* half screen: her words stand above her hair; a long line gets smaller letters */
  function fitHalf(e) { e.style.fontSize = ''; e.style.left = ''; e.style.maxWidth = ''; if (!e.textContent) return; const f = faceBox(); if (!f) return; const lim = Math.max(f.top - (f.bottom - f.top) * .12, 60); let z = parseFloat(getComputedStyle(e).fontSize) || 18; const z0 = z, go = (l, m) => { z = z0; while (e.getBoundingClientRect().bottom > l && z > m) { z -= 1; e.style.fontSize = z + 'px'; } return e.getBoundingClientRect().bottom <= l; }; if (!go(lim, 14)) { e.style.fontSize = ''; go(f.top + (f.bottom - f.top) * .1, 13); } /* [n23] a long sentence: two readable lines over her hair, not one tiny line */ }
  function fitSay() { const e = $('say'); if (e && half()) return fitHalf(e); if (isDoor || !e) return; e.style.fontSize = ''; e.style.left = ''; e.style.maxWidth = ''; if (!e.textContent || bar.hidden) return; const rows = [badge, mic, open, $('dhome'), $('lmic'), $('lnote')].map(seenEl).filter(Boolean); if (!rows.length) return;
    if (innerWidth <= innerHeight) { const lim = Math.min(...rows.map(r => r.top)) - 4; let f = parseFloat(getComputedStyle(e).fontSize) || 20; e.style.maxWidth = '94vw'; while (e.getBoundingClientRect().bottom > lim && f > 12) { f -= 1; e.style.fontSize = f + 'px'; } }
    else { const L = Math.max(...rows.map(r => r.right)) + 14, y = seenEl($('you')), R = (y && y.top < 120 ? y.left : innerWidth) - 14; if (R - L > 200) { e.style.left = (L + R) / 2 + 'px'; e.style.maxWidth = (R - L) + 'px'; } } }
  function place() { if (half()) { const f = faceBox(), room = window.__vp.h - 44 - Math.max(f ? f.bottom + 8 : 0, 90); box.dataset.c = '1'; box.dataset.s = '1'; box.dataset.t = room < 86 ? '1' : '0'; for (const k of ['--cb', '--ct', '--cy', '--cl']) document.body.style.removeProperty(k); document.body.style.setProperty('--ch', Math.round(Math.max(56, Math.min(110, room))) + 'px'); return; } if (isDoor) return; const st = document.body.style, tall = innerWidth <= innerHeight, br = bar.hidden ? null : bar.getBoundingClientRect(); if (tall && br) st.setProperty('--cb', Math.round(Math.max(...[badge, mic, open, $('lmic'), $('lnote')].map(seenEl).filter(Boolean).map(r => r.bottom), br.top) + 6) + 'px'); else st.removeProperty('--cb');
    if (!W.open) return;
    if (!tall) { /* wide: a strip at the bottom left, to the right of whatever stands there (the game's own buttons, the energy meter) */ box.dataset.c = '1'; const band = innerHeight - 176, ob = [...document.querySelectorAll('#uui button,#ui button,#wb button,#en')].map(seenEl).filter(r => r && r.bottom > band && r.left < innerWidth * .3); st.setProperty('--cl', Math.round(Math.max(10, ...ob.map(r => r.right + (r.width < 60 ? 40 : 14)))) + 'px'); return; }
    /* phone: the strip sits just above the You box (or above the game's own buttons when there is no You box), under her face. In a close-up, when there is no room under her face,
       it sits above it, under the badge row. It never lies on her face, the You box or the game's buttons. */
    const y = seenEl($('you')), btn = [...document.querySelectorAll('#uui button,#ui button,#wb button')].map(seenEl).filter(Boolean), f = faceBox(), bottomY = Math.min(y ? y.top : innerHeight, ...(y ? [] : btn.map(r => r.top)), innerHeight - 4) - 8, rowB = br ? Math.max(br.bottom, ...[badge, mic, open, $('lmic'), $('lnote')].map(seenEl).filter(Boolean).map(r => r.bottom)) + 6 : 8;
    const under = bottomY - Math.max(f ? f.bottom + 22 : 0, rowB), over = f ? f.top - 12 - rowB : 0, up = under < 104 && over > under;
    st.setProperty('--ct', up ? Math.round(rowB) + 'px' : 'auto'); st.setProperty('--cy', up ? 'auto' : Math.round(innerHeight - bottomY) + 'px'); const room = up ? over : under; st.setProperty('--ch', Math.round(Math.max(98, Math.min(236, room))) + 'px'); box.dataset.c = room < 232 ? '1' : '0'; box.dataset.s = room < 150 ? '1' : '0'; }
  W.faceBox = faceBox; W.seenEl = seenEl;
  on('big', () => { if (mic.dataset.short === '0' && API.clock - W.t0 > 3) { mic.dataset.short = '1'; place(); } });   /* a big game word needs the room under the row: the long sentence has had its seconds, the crossed microphone stays */
  on('say', () => fitSay()); addEventListener('resize', () => { fitSay(); place(); });
  on('start', () => { W.stopping = false; bar.hidden = false; loadVoice(); W.t0 = API.clock; mic.dataset.short = '0'; });
  on('done', () => { bar.hidden = true; setOpen(false); });
  on('voice', d => { W.mode = d && d.on ? 'live' : 'script'; if (W.mode === 'live') { line('Nova', 'Live voice is on. I can hear you now.', '', true); } });
  on('heard', d => { if (d && d.final && d.text) line('You', d.text, 'voice'); });
  on('told', d => { if (d && d.text) line('Nova', d.text); });
  on('say', d => { if (W.open && d && d.t && d.d && d.by !== 'chat') line('Nova', d.t, '', true); });   /* her own game lines also land in the open box, so the talk reads as one */

  return {
    before() {
      if (!API.started) return; const c = API.clock, B = window.__brain, live = W.mode === 'live';
      if (half() && c - (W.fitAt || -9) > .25 && +$('say').style.opacity) { W.fitAt = c; const f = faceBox(); if (f && $('say').getBoundingClientRect().bottom > f.top + (f.bottom - f.top) * .14) fitHalf($('say')); }   /* she jumps while she talks: the bubble keeps clear of her face */
      const LS = window.LISTEN, s = live && B && B.S ? (B.S.state || 'Listening') : API.talking ? 'Talking' : LS && LS.hearing ? 'Listening' : API.pl.src === 'finger' ? 'Camera off' : API.pl.seen ? 'Watching' : 'Looking for you';
      if (s !== W.state) { W.state = s; badge.dataset.s = s; badge.lastChild.textContent = s; if (innerWidth > innerHeight) fitSay(); }
      mic.hidden = live || !!LS; if (!live && mic.dataset.short === '0' && c - W.t0 > 12 && !W.open) mic.dataset.short = '1';   /* the whole sentence for the first seconds, and inside the open box; otherwise the crossed microphone stays */
      if (W.open) mic.dataset.short = '1'; hint.hidden = live || !!(LS && LS.on);
      gap();
      if (W.stopping && !API.held && API.started) API.hold();   /* the game stands still until the games are there: no "Freeze!" over her goodbye */
      if (leaveAt && c >= leaveAt) { leaveAt = 0; leave(); }
      if (seam) { const v = half() && W.lines.length && (isDoor || W.open || c - (W.lineAt ?? -99) < 7) ? '1' : '0'; if (seam.dataset.on !== v) seam.dataset.on = v; }   /* on the door always; in a game for 7 s after a line, so her feet are free again */
      if (W.open || tick++ % 6 === 0) place();   /* open: every picture (she moves), closed: now and then */
    }
  };
}
