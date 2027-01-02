/* LISTEN add-on (28 Dec 2026, owner: "she needs to hear. When the user speaks, the text shows live so I know").
   The free hearing layer: the browser's own speech recognition (Web Speech API) turns the player's words into text. No server of ours, no key, $0.
   Her recorded voice stays; nothing here makes a sound of its own.
   Page json: "mods": [..., "chat", "listen"]  and  "listen": { lang, tail, dunnoEvery, ... } (all optional, see DEF below). Needs the chat add-on on the page.
   What it puts on the page:
   1. A microphone button in the badge row, next to Chat. OFF until the player taps it. First tap: a short honest note. Tap again = off.
      The choice is kept for this tab only (sessionStorage). A browser with no speech recognition gets a kind line, and the buttons work as before.
   2. LIVE TEXT: the player's own speech bubble. Words come in as they are heard (lighter), the finished phrase is solid, and a small tag says what she
      took it for. The bubble looks for a free place: never on her face, the You box, the game buttons, the badge row or her own bubble.
   3. SHE ANSWERS with what exists: a finished phrase goes the same road as a typed line (CHAT.read / CHAT.input): on the door a name or a game,
      everywhere the chat buttons. No list of words lives here. Not understood = her recorded "I didn't get that one", at most once in 20 s.
   Rules: ONE MOUTH (while she talks, and 0.4 s after, what the microphone hears is dropped and the bubble shows "…"; her own voice from the speaker would
   come back as text) · in a dance round (music on) only stop / tired / all games / again / skip act, and only as a short phrase · hidden tab = not listening ·
   [n13, 29 Dec] NO LINE WITHOUT AN ANSWER: any other phrase in a round, and a phrase said while she talks that is not made of her own words, gets a short answer on the screen at once (in his bubble)
   and, when it fits, her recorded voice in the next safe gap (chat.js: soft, reply). Only her own echo stays without one ·
   live voice (brain add-on) on = this add-on steps back, the voice service is the one boss · no silent fallback (every stop has a line on the screen).
   Events fired: heard {text, final, by: 'listen'} for every update, listen {on, why}.   Debug handle: window.LISTEN.
   Tests put their own recognizer in window.__listenRec (null = "this browser has none"). */
const KEY = 'nova.listen.v1';
const DEF = {
  lang: 'en-US',          /* her lines are English. QUESTION: Hebrew ('he-IL') when she speaks Hebrew */
  tail: .4,               /* s after her last word during which the microphone is still ignored (owner's brief) */
  echo: 2.5,              /* [CLI-FILL] s after her line in which a phrase of 3 words or more, made of her own words (8 in 10), is taken for her echo */
  echoShort: 1.2,         /* [CLI-FILL] the same for one or two words that are all hers ("...or Energy?" coming back from the speaker must not pick Energy) */
  dunnoEvery: 20,         /* s between two "I didn't get that one" (owner's brief) */
  maxWords: 8,            /* [CLI-FILL] a longer phrase is not a clear command ("can you show me that one again" = 7 words) */
  roundWords: 4,          /* [CLI-FILL] in a dance round: "stop please Nova", "I'm tired", "all games" */
  minConf: .5,            /* [CLI-FILL] the recognizer's own sureness, when it gives one (0 = not given) */
  round: ['dance', 'hold', 'turn', 'low', 'swing', 'sky'],   /* parts that are a dance round even when the music is not on (the freeze hold) */
  roundOk: ['tired', 'back', 'again', 'skip'],               /* owner's brief: stop / I'm tired / all games / again / skip */
  settle: 1.8,            /* [CLI-FILL] s without a new word after which unfinished text counts as finished (Safari on iPhone often never says "final") */
  show: 4,                /* s a finished phrase stays on the screen (the door's own "You said" bubble uses 4) */
  note: 7                 /* [CLI-FILL] s a note stays in the badge row */
};
const NOTE = {
  off: "I can't hear you yet. Tap the mic, or use the buttons.",
  first: "Your browser's speech service writes your words. Grown-ups only for now.",
  none: "This browser can't listen. Use the buttons or type.",
  blocked: 'The microphone is blocked for this page. Use the buttons or type.',
  nomic: 'No microphone was found. Use the buttons or type.',
  net: 'Listening needs the internet. Use the buttons or type.',
  service: "This browser does not let pages use its speech service. Open the page in Chrome, or use the buttons or type.",
  lang: 'The speech service does not know this language. Use the buttons or type.',
  netOnce: 'The speech service did not answer (internet?). Trying again…',
  silent: 'I heard nothing. Talk a bit louder, close to the phone.',
  taken: 'Something else uses the microphone. Close other apps that record, then tap the mic.',
  talk: 'Listening. Talk now!',
  broke: 'Listening stopped. Tap the mic to try again.',
  again: 'Listening is off on this page. Tap the mic to turn it on again.',
  stops: 'Listening keeps stopping in this browser. Use the buttons or type.',
  live: '' };
const CSS = `
#lmic{border:0;display:flex;align-items:center;gap:5px;padding:7px 11px 7px 8px;border-radius:999px;background:#fffffff2;color:#34205f;font-family:inherit;font-weight:800;font-size:15px;line-height:1;box-shadow:0 3px 0 #34205f40;cursor:pointer;margin-left:auto;white-space:nowrap}
#lmic svg{flex:none}#lmic .x{display:block}#lmic[data-s=on] .x{display:none}#lmic[data-s=on]{background:#ff5c8a;color:#fff}#lmic[data-s=none]{background:#ffffffb3;color:#34205fb3}
#lmic[data-s=on][data-h="1"]{box-shadow:0 3px 0 #34205f40,0 0 0 4px #ff5c8a66}#lmic+#copen{margin-left:0}
#lnote{order:3;flex:0 0 auto;max-width:100%;padding:6px 11px;border-radius:14px;background:#34205fe6;color:#fff;font:600 12px/1.25 system-ui,sans-serif;text-align:left}#lnote[hidden]{display:none}
#lsay{position:fixed;left:var(--lx,50%);bottom:var(--lb,300px);transform:translateX(-50%);width:max-content;max-width:var(--lw,330px);background:#34205ff2;color:#fff;font-weight:700;font-size:18px;line-height:1.2;padding:7px 14px 8px;border-radius:18px 18px 18px 6px;text-align:left;pointer-events:none;z-index:5;box-shadow:0 3px 0 #1c123866;overflow-wrap:anywhere}
#lsay[hidden]{display:none}#lsay b{display:block;font:800 11px/1.3 system-ui,sans-serif;letter-spacing:.05em;text-transform:uppercase;color:#8df5c8}
#lsay .i{color:#ffffff8c}#lsay em{display:inline-flex;align-items:center;gap:3px;font-style:normal;font:800 12px/1 system-ui,sans-serif;margin-left:8px;padding:3px 8px 3px 6px;border-radius:999px;background:#ffd23f;color:#34205f;vertical-align:2px;white-space:nowrap}#lsay em[data-k=no]{background:#ffffff33;color:#fff}
#lsay[data-c="1"]{font-size:15px;padding:5px 11px 6px;white-space:nowrap}#lsay[data-c="1"] b{display:none}
#lsay s{display:block;text-decoration:none;color:#ffd23f}#lsay.a b{display:none}#lsay.a span{display:block;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}body.split #lsay#lsay.a{font-size:17px;padding:5px 12px 6px}#lsay[data-c="1"] s{margin-top:1px}
body.listen #dheard{display:none}
@media (max-width:350px){#lmic span{display:none}#lmic{padding:7px}#lnote{font-size:11.5px}body.door #cst,body.door #copen{font-size:13px;padding:6px 10px 6px 8px}}   /* a 320 px door: badge, mic and Chat stay in one row beside the You box */
@media (max-aspect-ratio:1/1) and (max-height:640px){body.chat:not(.door) #lmic{padding:5px;font-size:13px}body.chat:not(.door) #lnote{font-size:11px;padding:4px 9px}}
@media (max-aspect-ratio:1/1){body.door #lmic span{display:none}body.door #lmic{padding:7px}}   /* the door on a phone: the row shares its width with the You box, so the button is the picture only */
/* a wide screen: the first row stays as it was (badge, Chat), so her bubble keeps its width; the mic button sits under the badge, the note under that, no wider than the first row */
@media (min-aspect-ratio:1/1){#lmic{margin-left:0;order:2}#cbar::after{content:'';order:1;flex-basis:100%;height:0;margin-top:-6px}#lnote{max-width:226px}#lsay{font-size:19px}}
@media (prefers-reduced-motion:no-preference){#lmic[data-s=on][data-h="1"]{animation:lpulse 1s ease-in-out infinite}@keyframes lpulse{50%{box-shadow:0 3px 0 #34205f40,0 0 0 7px #ff5c8a33}}}`;
const SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/><path class="x" d="M3 3l18 18"/></svg>';
const TICK = '<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 13l5 5L20 6"/></svg>';

export async function make(API) {
  const { $, CFG, on, fire } = API, L = Object.assign({}, DEF, CFG.listen), isDoor = !!(CFG.door && CFG.door.home), CH = window.CHAT, bar = $('cbar');
  if (!CH || !bar || !CH.read) { const r = document.createElement('div'); r.setAttribute('role', 'alert'); r.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;background:#c8102e;color:#fff;font:700 13px/1.3 system-ui,sans-serif;padding:8px 12px;border-radius:12px;text-align:center;z-index:9'; r.textContent = 'The listen add-on needs the chat add-on before it in "mods". She cannot hear on this page.'; document.body.appendChild(r); return {}; }
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); document.body.classList.add('listen');
  const Rec = '__listenRec' in window ? window.__listenRec : (window.SpeechRecognition || window.webkitSpeechRecognition || null);
  const mem = () => { try { return JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }, keep = o => { try { sessionStorage.setItem(KEY, JSON.stringify(Object.assign(mem(), o))); } catch (e) { } };
  const W = window.LISTEN = { can: !!Rec, on: false, live: false, hearing: false, text: '', final: false, tag: '', log: [], acts: [], dropped: 0, starts: 0, noroom: 0, note: '', pos: null, cfg: L };
  const note = (k, d) => { W.log.push([+API.clock.toFixed(2), k, d === undefined ? '' : String(d).slice(0, 80)]); if (W.log.length > 300) W.log.shift(); };

  /* ---------- the button and the note, in the chat add-on's badge row ---------- */
  const btn = document.createElement('button'); btn.id = 'lmic'; btn.type = 'button'; btn.innerHTML = SVG + '<span></span>'; bar.insertBefore(btn, $('copen'));
  const nt = document.createElement('div'); nt.id = 'lnote'; nt.hidden = true; nt.setAttribute('role', 'status'); bar.appendChild(nt);
  const bub = document.createElement('div'); bub.id = 'lsay'; bub.hidden = true; bub.setAttribute('aria-live', 'off'); /* the player's own words: a screen reader must not read every word back */ document.body.appendChild(bub);
  let noteUntil = 0, noteKey = '';
  const say = (k, sec = L.note) => { noteKey = k; W.note = k; nt.textContent = NOTE[k] || ''; nt.hidden = !nt.textContent; noteUntil = nt.textContent && sec ? API.clock + sec : 0; if (k && k !== 'off') note('note', k); };
  const paint = () => { const s = !W.can ? 'none' : W.on ? 'on' : 'off'; btn.dataset.s = s; btn.dataset.h = W.hearing ? '1' : '0'; btn.lastChild.textContent = s === 'on' ? 'On' : s === 'none' ? 'No mic' : 'Mic';   /* short: badge, button and Chat must fit one row on a 390 px phone even when the badge says "Looking for you" */
    btn.setAttribute('aria-pressed', String(W.on)); btn.setAttribute('aria-label', s === 'on' ? 'The microphone is on. Tap to turn it off.' : s === 'none' ? "This browser can't listen. Use the buttons or type." : 'The microphone is off. Tap so Nova can hear you.'); };

  /* ---------- the recognizer ---------- */
  let rec = null, sid = 0, startAt = 0, retryAt = 0, quick = 0, dumb = 0, gotAny = false, talkEnd = -9, lastLine = '', recent = [], lastDunno = -99, lastAct = ['', -9], hearUntil = 0;
  const taint = new Set(), done = new Set(), fresh = new Set(), used = new Map(); let cur = { key: '', text: '', at: 0, shown: 0 }, liveVoice = false;
  const clean = t => String(t || '').replace(/\s+/g, ' ').trim().replace(/^[\s.,!?;:…"]+|[\s.,!?;:…"]+$/g, '').slice(0, 120);
  const words = t => t.toLowerCase().split(/[^\p{L}\p{N}']+/u).filter(Boolean);
  const hers = () => API.talking || API.clock < talkEnd + L.tail;          /* her mouth is moving, or has only just stopped */
  function stop(why) { const r = rec; rec = null; W.live = false; W.hearing = false; if (r) { r.onresult = r.onend = r.onerror = r.onstart = r.onspeechstart = r.onspeechend = null; try { r.abort(); } catch (e) { } note('stop', why); } paint(); }
  function off(why, k, sec) { W.on = false; keep({ on: 0 }); stop(why); show('', false); if (k) say(k, sec); else if (noteKey !== 'off') say(''); fire('listen', { on: false, why }); paint(); }
  function start(why) {
    if (rec || !W.on || !Rec) return; let r; try { r = new Rec(); } catch (e) { return off('cannot start', 'none'); }
    const my = ++sid; rec = r; startAt = Date.now(); gotAny = false; W.starts++;
    r.lang = L.lang; r.interimResults = true; r.maxAlternatives = 1;
    r.continuous = L.continuous !== undefined ? !!L.continuous : !/Android/i.test(navigator.userAgent);   /* [CLI-FILL] Chrome on Android repeats every phrase in "continuous" mode (a known fault): one phrase at a time there, started again after each */
    r.onstart = () => { if (rec !== r) return; W.live = true; if (why === 'tap' && noteKey !== 'first') say('talk', 4); note('live', why); paint(); };
    r.onspeechstart = () => { if (rec === r && !hers()) { W.hearing = true; hearUntil = API.clock + 4; if (!cur.text) show('I hear you…', false, '', 4); } };
    r.onspeechend = () => { if (rec === r) hearUntil = Math.min(hearUntil, API.clock + .6); };
    r.onresult = e => { if (rec !== r) return; gotAny = true; quick = dumb = 0; if (noteKey === 'silent' || noteKey === 'netOnce' || noteKey === 'talk') say(''); const R = e.results; let part = '', first = -1, fkey = '';
      for (let i = e.resultIndex; i < R.length; i++) { let key = my + ':' + i, a = R[i][0] || {}, t = a.transcript || '';
        /* a phrase that was already counted after a silence (settle): only the words AFTER it are new. Safari keeps one growing text and may never say "final" */
        if (used.has(key)) { const u = used.get(key), tw = t.trim().split(/\s+/), k = words(u).length; if (words(tw.slice(0, k).join(' ')).join(' ') !== words(u).join(' ')) { if (R[i].isFinal) continue; } else { t = tw.slice(k).join(' '); if (!clean(t)) continue; } key += '+' + k; }
        if (hers() && !R[i].isFinal) taint.add(key);                                           /* words that come in while she speaks */
        if (R[i].isFinal) { if (!done.has(key)) { done.add(key); finished(clean(t), +a.confidence || 0, key); } }
        else { if (first < 0) { first = i; fkey = key; } part += t; } }
      if (first >= 0) partial(clean(part), fkey, my + ':' + first, R[first][0] ? R[first][0].transcript || '' : ''); };
    r.onerror = e => { if (rec !== r) return; const c = e && e.error || 'error'; note('error', c);
      /* [n6, 28 Dec] every error has a line on the screen, never silence. A line that turned listening OFF stays until the next tap (0 = no time limit) */
      if (c === 'not-allowed') off(c, why === 'tap' ? 'blocked' : 'again', 0);
      else if (c === 'service-not-allowed') off(c, 'service', 0);
      else if (c === 'audio-capture') { if (++quick >= 2) off(c, 'taken', 0); else say('taken'); }
      else if (c === 'network') { if (++quick >= 2) off(c, 'net', 0); else say('netOnce'); }
      else if (c === 'language-not-supported') off(c, 'lang', 0);
      else if (c === 'no-speech') { if (++dumb >= 2) say('silent'); }                          /* twice in a row: about 10 to 16 s of nothing */
      else if (c !== 'aborted') say('broke'); };
    r.onend = () => { if (rec !== r) return; rec = null; W.live = false; W.hearing = false; note('end', ''); if (cur.text) settle(); retryAt = API.clock + .3;
      if (!gotAny && Date.now() - startAt < 1000) { if (++quick >= 4) return off('keeps stopping', 'stops', 0); retryAt = API.clock + .6 * quick; } paint(); };   /* no storm of restarts: four dead starts in a row and it says so */
    try { r.start(); } catch (e) { rec = null; note('error', 'start: ' + (e && e.name)); if (++quick >= 4) off('cannot start', 'stops', 0); else retryAt = API.clock + .6; }
  }

  /* ---------- what was heard ---------- */
  function partial(text, key, real, full) {
    if (taint.has(key) || hers()) { taint.add(key); cur = { key, text, at: API.clock, real, full }; W.dropped++; const h = window.LIVE && LIVE.on ? LIVE.expects(text) ? text : his(text) : ''; if (h && LIVE.partial(h, true)) return show(h, false); return show('…', false); }   /* [n13] the words are kept: finished() looks whether they are his or her echo */
    if (!text) return; W.hearing = true; hearUntil = API.clock + 1.5;
    fresh.add(key); if (text !== cur.text || key !== cur.key) cur = { key, text, at: API.clock, real, full };
    if (window.LIVE && LIVE.on) LIVE.partial(text, false); fire('heard', { text, final: false, by: 'listen' }); show(text, false);
  }
  function settle() { const c = cur; cur = { key: '', text: '', at: 0 }; if (c.text && !done.has(c.key)) { done.add(c.key); if (c.real) used.set(c.real, clean(c.full)); note('settled', c.text); finished(c.text, 0, c.key, true); } }
  /* [n13] words that came in while she spoke: his, hers (the speaker), or both? Her words of the last 6 s are known. The longest run at the start or at the end in which more than 7 in 10 words are not
     hers is his line; none = her echo, '' */
  function his(text) { const t = text.split(/\s+/).filter(x => words(x).length), h = new Set(recent.filter(x => API.clock - x.end < 6).flatMap(x => x.w)), own = t.map(x => words(x).every(y => h.has(y)) ? 0 : 1), n = t.length; let best = ''; if (n > 1 && n < 8 && own.reduce((x, y) => x + y, 0) / n >= .5 || n > 1 && n < 10 && own[0] && /^(why|what|how|who|when|where|which|can|is|are|do|does|my|i|no)\b/i.test(text)) return text;   /* [n19] a short line that is half his own: small words like "you" are in every line of hers, his sentence stays whole */
    const good = (a, b) => { const k = own.slice(a, b); return k.length && k[0] && k.reduce((x, y) => x + y, 0) / k.length > .7; };
    for (let len = n; len && !best; len--) { if (good(n - len, n)) best = t.slice(n - len).join(' '); else if (good(0, len)) best = t.slice(0, len).join(' '); }
    return best && (best.split(' ').length > 1 || n <= 2) ? best : ''; }   /* one odd word inside a longer phrase of hers = a misheard echo */
  function finished(text, conf, key, settled) {
    if (cur.key === key || settled) cur = { key: '', text: '', at: 0 };
    if (!text) return; let over = taint.has(key) || (hers() && !fresh.has(key));   /* any part of it came in while she spoke; a phrase that was heard clean and only finished late still counts */
    if (over) { const mine = window.LIVE && LIVE.on && LIVE.expects(text) ? text : his(text); if (!mine && isDoor && words(text).length < 3 && !/\bor\b/i.test(text) && CH.read(text, 'voice').pick) { const a = CH.reply('t_louder', false); W.acts.push([+API.clock.toFixed(2), 'over her', text, a]); return show(text, true, '', 0, a); }   /* "Wave" while she lists the games: his pick or her echo? Never a pick; she asks once more, on the screen */
      if (!mine) { W.dropped++; note('own voice', text); return show('…', false, '', 1.2); } text = mine; }
    const w = words(text), mine = words(lastLine);                       /* her own line, heard back through the speaker a moment late */
    const same = w.filter(x => mine.includes(x)).length, ago = API.clock - talkEnd;
    if (!over && !(window.LIVE && LIVE.on && LIVE.expects(text)) && mine.length && w.length && (w.length >= 3 ? (ago < L.echo && same >= w.length * .8 || ago < L.echo * 2 && same === w.length && w.length >= mine.length * .8 /* [n23] her whole line, word for word, up to 5 s later: a slow recognizer, not him */) : ago < L.echoShort && same === w.length)) { W.dropped++; note('echo', text); return show('…', false, '', 1.2); }
    hearUntil = API.clock + .8; fire('heard', { text, final: true, by: 'listen' });
    if (window.LIVE && LIVE.on) { const a = LIVE.final(text, { over, weak: conf > 0 && conf < L.minConf, by: 'voice' }); if (a) { W.acts.push([+API.clock.toFixed(2), 'live ' + a.key, text, a.text || '']); note('final', 'live ' + a.key + ': ' + text); return show(text, true, '', 0, a.text || ''); } }   /* [n19] the talk itself (mods/live.js): she stops, answers, goes on. Gives nothing back = a command or a name, the old road */
    const r = CH.read(text, 'voice'), isAct = !!(r.pick || r.name || r.skip || r.intent), round = !isDoor && (API.song() || L.round.includes(API.part.n)), weak = conf > 0 && conf < L.minConf;
    let did = '', tag = '', ans = '';
    /* said over her: ONE lone word that leaves ("stop") or that would be a name could still be a misheard echo: she asks instead of acting */
    const risky = over && w.length < 2 && !!(r.name || r.intent === 'tired' || r.intent === 'back');
    if (isAct && !weak && !risky && w.length <= (round ? L.roundWords : L.maxWords) && (!round || L.roundOk.includes(r.intent))) {
      const k = r.pick || r.intent || (r.skip ? 'skip-name' : 'name');
      if (k === lastAct[0] && API.clock - lastAct[1] < 2.5) { did = 'twice'; ans = CH.said || ''; }                  /* some phones send the same phrase twice */
      else { lastAct = [k, API.clock]; did = k; tag = r.label || k; const n0 = CH.lines.length; CH.input('', text, 'voice', r); if (over || round || API.talking) { const a = CH.lines.slice(n0).reverse().find(x => x[0] === 'Nova'); if (a) ans = a[1]; } }
    } else if (weak && (round || over)) { did = 'weak'; ans = CH.reply('t_louder', false); }
    else if (risky && r.name) { did = 'over her'; ans = CH.reply('t_louder', false); }
    else { const k = CH.soft(text) || (isDoor ? '' : round || over ? 'k_ok' : ''); if (k && !(isDoor && (k === 'k_hard' || k === 'k_copy'))) { did = 'soft'; ans = CH.reply(k); } }
    if (did) { }   /* answered */
    else if (API.clock - lastDunno >= L.dunnoEvery) { lastDunno = API.clock; did = 'unknown'; tag = '?'; const busy = API.talking; CH.input('', text, 'voice', {}); if (busy) ans = CH.said; }   /* her recorded "I didn't get that one", and the buttons pulse */
    else { did = 'unknown quiet'; tag = '?'; ans = CH.reply('k_dunno', false); }   /* [n13] her voice at most once in 20 s, the words every time */
    W.acts.push([+API.clock.toFixed(2), did, text, ans]); note('final', did + ': ' + text); show(text, true, tag, 0, ans);
  }

  /* ---------- the player's bubble ---------- */
  let hideAt = 0;
  function show(text, final, tag = '', sec, ans = '') { W.ans = ans; bub.classList.remove('a');
    W.text = text; W.final = !!final; W.tag = tag; if (!text) { bub.hidden = true; hideAt = 0; W.pos = null; return; }
    bub.textContent = ''; const b = document.createElement('b'); b.textContent = 'You'; bub.appendChild(b); const s = document.createElement('span'); s.textContent = text; if (!final) s.className = 'i'; bub.appendChild(s);
    if (tag) { const e = document.createElement('em'); if (tag === '?') { e.dataset.k = 'no'; e.textContent = 'not sure'; } else { e.innerHTML = TICK; e.appendChild(document.createTextNode(tag)); } bub.appendChild(e); }
    if (isDoor && API.HALF && API.HALF.on) ans = '';   /* on the door her words always stand on the join of the halves; a taller bubble would reach his face */ bub.classList.toggle('a', !!ans);
    if (ans) { const e = document.createElement('s'); e.textContent = 'Nova: ' + ans; bub.appendChild(e); }
    bub.hidden = false; delete bub.dataset.c; hideAt = API.clock + (sec || (final ? L.show : 2.5)); place();
  }
  const rect = e => CH.seenEl(e), hit = (a, o, g) => a.left < o.right + g && a.right > o.left - g && a.top < o.bottom + g && a.bottom > o.top - g;
  function things() { const o = []; for (const id of ['say', 'big', 'you', 'cst', 'lmic', 'lnote', 'copen', 'cbox', 'dhome', 'dchip', 'dred', 'cred', 'uct', 'ucin', 'wct', 'en', 'ent', 'enr', 'xen', 'dtxt', 'cr']) { const e = $(id); if (e && ((id !== 'say' && id !== 'big') || e.textContent.trim())) { const r = rect(e); if (r) o.push(r); } }
    for (const e of document.querySelectorAll('#uui button,#ui button,#wb button,#go button,#dpan h2,#dname,#dskip,#dgames button')) { const p = e.closest('#dpan'); if (p && p.dataset.on === '0') continue; const r = rect(e); if (r) o.push(r); }
    const f = CH.faceBox(), hair = f ? { left: f.left - 6, right: f.right + 6, top: f.top - (f.bottom - f.top) * .25, bottom: f.top } : null; if (f) o.push({ left: f.left - 6, right: f.right + 6, top: f.top - 6, bottom: f.bottom + 8 }); return [o, hair]; }
  /* where the bubble goes. First choice: next to the player's own picture (above or under the You box). Then the lowest free place, looked for from the bottom up, in the You box's
     column, the middle, the left, the right. Never on her face, the You box, a button, the badge row, her own bubble, the open chat or the door panel. Her hair is kept free too
     as long as there is another place. No place at all: one short line with the newest words; still none: no bubble (the words are in the chat box). */
  function place() { if (bub.hidden) return; if (API.HALF && API.HALF.on) { W.pos = { half: 1 }; return; }   /* half screen: its place is fixed (split.js) */ const Wd = innerWidth, H = innerHeight, wide = Wd > H, wmax = Math.round(Math.min(wide ? Wd * .3 : Wd - 24, wide ? 400 : 340)); bub.style.setProperty('--lw', wmax + 'px');
    const h = bub.offsetHeight, wNow = bub.offsetWidth, [o, hair] = things(), g = 6;
    const ok = (cx, bot, w, hr) => cx - w / 2 >= 6 && cx + w / 2 <= Wd - 6 && bot - h >= 6 && bot <= H - 6 && ![...o, ...(hr && hair ? [hair] : [])].some(r => hit({ left: cx - w / 2, right: cx + w / 2, top: bot - h, bottom: bot }, r, g));
    const set = (cx, bot, hr) => { W.pos = { cx: Math.round(cx), bot: Math.round(bot), hair: hr }; bub.style.setProperty('--lx', W.pos.cx + 'px'); bub.style.setProperty('--lb', (H - W.pos.bot) + 'px'); return true; };
    if (W.pos && ok(W.pos.cx, W.pos.bot, wNow, W.pos.hair)) return;                             /* stay where it is while the words come */
    const you = rect($('you')), mid = x => Math.max(6 + wmax / 2, Math.min(Wd - 6 - wmax / 2, x)), xs = [...new Set([you ? mid((you.left + you.right) / 2) : -1, mid(Wd / 2), mid(0), mid(Wd)].filter(x => x >= 0).map(Math.round))];
    if (you) for (const bot of [you.top - 8, you.bottom + 8 + h]) if (ok(xs[0], bot, wmax, true)) return set(xs[0], bot, true);
    for (const [w, hr] of [[wmax, true], [wNow, true], [wNow, false]]) for (const x of xs) for (let bot = H - 10; bot - h >= 6; bot -= 8) if (ok(x, bot, w, hr)) return set(x, bot, hr);
    if (!bub.dataset.c) { bub.dataset.c = '1'; const s = bub.querySelector('span'), e = bub.querySelector('em'), n = bub.querySelector('s'); if (e) e.remove(); if (n && s) { s.textContent = n.textContent; n.remove(); return place(); }   /* no room for both: her answer matters more than his own words */ if (s && s.textContent.length > 24) s.textContent = '…' + s.textContent.slice(-22); return place(); }
    W.noroom++; note('no room', W.text); bub.hidden = true; W.pos = null; }

  /* ---------- the tap ---------- */
  let tapped = false;
  btn.onclick = () => {
    if (!W.can) { say('none'); if (CH.input && !API.talking) { /* her own recorded honest line, as before */ const m = $('cmic'); if (m) m.click(); } return note('tap', 'no recognition'); }
    if (W.on) { note('tap', 'off'); return off('tap'); }
    if (L.ask && window.__brain && __brain.askEars) { /* [n82] page key listen.ask */ const q = __brain.askEars(); if (q) { note('tap', 'asks a grown-up'); q.then(y => { note('tap', y ? 'a grown-up said yes' : 'no'); if (y && !W.on) { keep({ told: 1 }); btn.onclick(); } }); return; } }
    W.on = true; quick = 0; keep({ on: 1 }); note('tap', 'on'); if (!mem().told) { keep({ told: 1 }); say('first', L.first || 9); if (L.before) { fire('listen', { on: true, why: 'tap' }); tapped = true; retryAt = API.clock + L.before; paint(); return; } /* [n18] the note stands alone for a moment, then she listens (started below, in the picture loop) */ } else say(''); fire('listen', { on: true, why: 'tap' }); start('tap'); paint(); };   /* the browser's own microphone question comes from this tap */
  on('start', () => { paint(); if (!W.can) return say('none', 12); if (mem().on && !liveVoice) { W.on = true; note('kept', 'on'); fire('listen', { on: true, why: 'kept' }); start('kept'); paint(); } else if (!W.on && !L.quiet) say('off', 12); });   /* [n18] quiet: the start of the game has its own microphone button */
  on('done', () => stop('game over'));
  on('say', d => { if (d && d.t) { lastLine = d.t; recent.push({ w: words(d.t), end: API.clock + (d.d || 2) }); if (recent.length > 6) recent.shift(); } });
  on('big', () => { if (!nt.hidden && (noteKey === 'off' || innerWidth > innerHeight || (API.HALF && API.HALF.on))) say(''); });                           /* a big game word needs the room under the row */
  on('pause', () => stop('pause')); document.addEventListener('visibilitychange', () => { if (document.hidden) stop('hidden'); });
  on('voice', d => { liveVoice = !!(d && d.on); btn.hidden = liveVoice; if (liveVoice) { if (W.on) { W.on = false; stop('live voice'); show('', false); fire('listen', { on: false, why: 'live voice' }); } say(''); } paint(); });   /* live voice hears by itself: one boss */
  paint();

  return {
    before() {
      if (!API.started) return; const c = API.clock;
      if (API.talking) talkEnd = c;
      if (W.hearing && (c > hearUntil || hers())) { W.hearing = false; paint(); } else if (btn.dataset.h !== (W.hearing ? '1' : '0')) paint();
      if (noteUntil && c > noteUntil) say('');
      const hid = CH.open ? 'none' : ''; if (nt.style.display !== hid) nt.style.display = hid;   /* the open chat box needs the room under the row */
      if (cur.text && c - cur.at > L.settle) settle();                               /* a browser that never says "final" */
      if (hideAt && c > hideAt && !cur.text) show('', false);
      if (!bub.hidden) place();
      /* one place starts it again: after the service ended by itself, after a hidden tab, after a pause */
      if (W.on && !rec && !document.hidden && !API.away && c >= retryAt && API.part.n !== 'done') { const w = tapped ? 'tap' : 'again'; tapped = false; start(w); }
    }
  };
}
