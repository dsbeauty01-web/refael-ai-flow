/* DOOR add-on (27 Dec 2026). Two jobs, chosen by the page json:
   1. "door": { "home": true, ... }  = the door page. Nova talks WITH the child: she asks the name and WAITS, reacts to the answer,
      offers the games by voice and with real buttons and WAITS, reacts to the pick, then opens the game page.
      No answer = she invites again kindly (a few different lines, spaced out), then waits quietly. She never picks, never moves on alone.
   2. "door": { "back": "home" }     = a game page. A way back to the door (start screen, end screen, a small button while playing)
      and the child's name on the start screen. The game itself is not touched.
   Two layers, same events (contract in mods/README.md):  name {name, by} · pick {game, by} · heard {text, final}
   - script layer (default): buttons + a typed name + her RECORDED lines. A recorded voice cannot say a child's name, so the name goes
     on the screen and her reaction line needs no name.
   - live layer: when the brain add-on is live (event voice {on:true}) the door says NO recorded line and runs no timer of its own. The voice
     service is the one boss (skill voice-first-avatar); the door only shows the buttons, the name box and the heard words, and turns
     taps into the same events. When live voice ends, the script layer carries on from the same step.
   Kept: the first name and the last game, in sessionStorage (this tab only, gone when the tab closes). Nothing is sent anywhere.
   A missing voice line = a red banner and the words in a bubble marked "text only" (no silent fallback). Debug handle: window.DOOR. */
import { canStage, stageGo, staged, stageShow } from '../shell.js';
const KEY = 'nova.door.v1';
const NOT_NAME = new Set(['nova', 'yes', 'yeah', 'no', 'hi', 'hello', 'hey', 'ok', 'okay', 'um', 'uh', 'what', 'me', 'my', 'name', 'is', 'im', 'i', 'the', 'it', 'you']);
/* a first name: letters only, one word, 2 to 16 letters (same rule as the brain add-on) */
export const cleanName = s => { const w = (String(s || '').trim().split(/\s+/)[0] || '').replace(/[^\p{L}'-]/gu, '').slice(0, 16); return w.length < 2 || NOT_NAME.has(w.toLowerCase()) ? '' : w[0].toUpperCase() + w.slice(1).toLowerCase(); };
const load = () => { try { const o = JSON.parse(sessionStorage.getItem(KEY)); if (o && typeof o === 'object') return { name: cleanName(o.name), played: /^[a-z0-9-]{1,20}$/.test(o.played || '') ? o.played : '', door: /^[a-z0-9-]{1,30}$/.test(o.door || '') ? o.door : '', skip: !!o.skip, src: o.src === 'cam' || o.src === 'finger' ? o.src : '', at: +o.at || 0 }; } catch (e) { } return { name: '', played: '', door: '', skip: false }; };
const save = o => { try { sessionStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { } };
const url = page => { const q = new URLSearchParams(location.search); q.set('c', page); return location.pathname + '?' + q.toString(); };
const ICON = {   /* drawn here, so no picture file and no emoji font is needed */
  up: '<path d="M12 21V8M6 13l6-6 6 6" /><path d="M5 4h14" />', wave: '<path d="M2 14c3-7 6-7 9 0s6 7 11 0" />', freeze: '<path d="M12 2v20M3.5 7l17 10M20.5 7l-17 10" />', energy: '<path d="M13 2 5 13h6l-1 9 9-12h-6z" />',
  home: '<path d="M4 11 12 4l8 7M6 10v9h12v-9" />' };
const svg = k => `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k] || ''}</svg>`;
const CSS = `
#dother{position:fixed;right:10px;top:max(10px,env(safe-area-inset-top));display:flex;align-items:center;gap:7px;border:0;border-radius:999px;padding:4px 13px 4px 4px;min-height:52px;background:#fffffff2;color:#34205f;font:800 15px/1 inherit;font-family:inherit;box-shadow:0 3px 0 #34205f40;z-index:5;cursor:pointer}#dother img{width:44px;height:44px;border-radius:50%;object-fit:cover;object-position:50% 20%;background:#e9defc}
#dchip{position:fixed;left:10px;top:max(10px,env(safe-area-inset-top));display:flex;align-items:center;gap:8px;border:0;border-radius:999px;padding:8px 15px 8px 9px;background:#fffffff2;color:#34205f;font:800 17px/1 inherit;font-family:inherit;box-shadow:0 3px 0 #34205f40;z-index:5;cursor:pointer;max-width:56vw}
#dchip i{width:26px;height:26px;border-radius:50%;background:#ffd23f;display:grid;place-items:center;font-style:normal;font-size:15px;flex:none}#dchip span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#dpan{position:fixed;left:0;right:0;bottom:0;padding:12px 14px max(16px,env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:10px;z-index:4;background:linear-gradient(#2a1b5200,#2a1b52cc 38%);transition:opacity .25s,transform .25s}
#dpan[data-on="0"]{opacity:0;transform:translateY(18px);pointer-events:none}
#dpan h2{margin:0;font-weight:800;font-size:20px;line-height:1.1;text-align:center;text-shadow:0 2px 0 #34205f}
#dname{display:flex;gap:8px}#dname input{flex:1;min-width:0;border:3px solid #fff;border-radius:18px;padding:13px 16px;font:800 22px/1.1 inherit;font-family:inherit;color:#34205f;background:#fff;outline:none;-webkit-user-select:text;user-select:text}
#dname input:focus{border-color:#ffd23f}#dname input.nudge{animation:dpulse 1.1s ease-in-out 3}
#dpan button{font-family:inherit;border:0;cursor:pointer;color:#34205f}#dok{border-radius:18px;padding:0 20px;font-weight:800;font-size:20px;line-height:1;background:#ffd23f;min-height:56px}#dok[disabled]{opacity:.55}
#dskip{align-self:center;background:none;color:#fff!important;font:600 14px/1 system-ui,sans-serif;text-decoration:underline;padding:8px}
#dgames{display:grid;grid-template-columns:1fr 1fr;gap:10px}#dgames button{display:flex;align-items:center;gap:10px;text-align:left;border-radius:20px;padding:12px 14px;min-height:68px;font-weight:800;font-size:20px;line-height:1.05;box-shadow:0 4px 0 #34205f66;transition:transform .12s,opacity .2s}
#dgames button small{display:block;font:600 12.5px/1.15 system-ui,sans-serif;opacity:.8;margin-top:3px}#dgames button svg{flex:none}
#dgames button:active{transform:translateY(3px);box-shadow:0 1px 0 #34205f66}#dgames[data-pick] button{opacity:.35}#dgames[data-pick] button.on{opacity:1;transform:scale(1.04);outline:4px solid #fff}
#dgames.nudge button{animation:dpulse 1.1s ease-in-out 2}#dgames.nudge button:nth-child(2){animation-delay:.12s}#dgames.nudge button:nth-child(3){animation-delay:.24s}#dgames.nudge button:nth-child(4){animation-delay:.36s}
#dpan button:focus-visible,#dchip:focus-visible,#dhome:focus-visible,#go .dgo:focus-visible{outline:4px solid #fff}
@keyframes dpulse{50%{transform:scale(1.05)}}@media (prefers-reduced-motion:reduce){#dname input.nudge,#dgames.nudge button{animation:none}#dpan{transition:none}}
#dheard{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(var(--dp,220px) + 10px);max-width:86vw;width:max-content;background:#34205fe6;color:#fff;font-weight:700;font-size:18px;line-height:1.2;padding:8px 16px;border-radius:18px;text-align:center;opacity:0;transition:opacity .2s;pointer-events:none;z-index:5}
#dheard b{font-weight:600;opacity:.7;font-size:13px;display:block}#dheard[data-f="0"]{font-style:italic}
#dtxt{position:fixed;left:50%;top:calc(max(18px,env(safe-area-inset-top)) + 52px);transform:translateX(-50%);max-width:88vw;width:max-content;background:#fff;color:#34205f;font-weight:700;font-size:clamp(18px,5vw,24px);line-height:1.2;padding:10px 18px;border-radius:20px;text-align:center;z-index:4;border:3px dashed #c8102e}
#dtxt b{display:block;font:700 11px/1.2 system-ui,sans-serif;color:#c8102e;letter-spacing:.04em;text-transform:uppercase}
#dred{position:fixed;left:8px;right:8px;top:max(8px,env(safe-area-inset-top));background:#c8102e;color:#fff;font:700 14px/1.3 system-ui,sans-serif;padding:9px 13px;border-radius:12px;text-align:center;z-index:9}
body.door #say,body.door #bcap{top:calc(max(10px,env(safe-area-inset-top)) + 52px)}body.door.dred #say,body.door.dred #bcap,body.door.dred #dtxt{top:calc(max(10px,env(safe-area-inset-top)) + 104px)}body.door.dred #dchip{top:calc(max(10px,env(safe-area-inset-top)) + 52px)}
body.door #you{right:10px;top:max(10px,env(safe-area-inset-top));bottom:auto;width:64px;border-width:2px;border-radius:12px}body.door #you b{display:none}
body.door #bb{left:10px;bottom:auto;top:calc(max(10px,env(safe-area-inset-top)) + 104px)}body.door #bkid{display:none}body.door #cr{display:none}
@media (min-aspect-ratio:1/1){
 #dpan{left:auto;right:22px;top:50%;bottom:auto;transform:translateY(-50%);width:min(36vw,400px);padding:18px;border-radius:26px;background:#2a1b52d9}#dpan[data-on="0"]{transform:translateY(-46%)}
 #dgames{grid-template-columns:1fr}#dgames button{min-height:64px}#dpan h2{font-size:22px}
 #dheard{left:auto;right:22px;transform:none;bottom:22px;max-width:min(36vw,400px)}
 body.door #you{right:auto;left:14px;top:auto;bottom:14px;width:120px}body.door #say,body.door #bcap{left:38%;max-width:44vw}#dtxt{left:38%;max-width:44vw}
}
#dhome{position:fixed;left:8px;top:calc(max(8px,env(safe-area-inset-top)) + 84px);width:40px;height:40px;border-radius:50%;border:0;background:#ffffffd9;color:#34205f;display:grid;place-items:center;cursor:pointer;z-index:3;box-shadow:0 2px 0 #34205f40;padding:0}#dhome svg{width:22px;height:22px}
@media (min-aspect-ratio:1/1){#dhome{top:max(8px,env(safe-area-inset-top))}}
#go .dgo{background:#ffffffe6;font-size:18px;padding:14px 28px}#go .dhi{font-weight:800;font-size:22px;line-height:1.1;text-align:center;text-shadow:0 2px 0 #34205f}
`;
const TEXT = {   /* the words of every door line, used only when its sound file is missing (then marked "text only") */
  d_hi: "Hi! I'm Nova, your dance teacher! What's your name?", d_hi2: "I'd love to know your name. You can type it right here.", d_hi3: "No rush. Tell me your name when you're ready.",
  d_name: "Ohh, I love that name! I'm so happy you're here.", d_name2: "Whoa, cool name! Okay, I'll remember it.", d_skip: "Okay okay! No name today. You're my dance buddy.",
  d_games: 'So, what do you want to play? Up Groove, Wave, Freeze, or Energy?', d_games2: 'Which one looks fun? Tap any game you like.', d_games3: "Take your time. I'm right here. Pick one when you're ready.", d_games4: "Hmm, they're all fun. You choose!",
  d_up: "Ohh, the Up Groove! Let's bounce!", d_wave: "The Wave! Ohh yes, let's go!", d_freeze: "Freeze! I love that one. Let's go!", d_energy: "Energy! Boom, let's fill the room!", d_back: "Hey, you're back! What do we play now?" };

export async function make(API) {
  const { $, CFG, on, fire } = API, D = CFG.door || {}, st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const el = (tag, id, html = '', parent = document.body) => { const e = document.createElement(tag); if (id) e.id = id; e.innerHTML = html; parent.appendChild(e); return e; };
  const go = page_ => { const page = window.SWITCH ? SWITCH.to(page_) : page_; /* [n64] live/games.json says which game a child really gets */ W.going = page; fire('door', { to: page }); { const m = load(); m.src = API.pl.src === 'cam' ? 'cam' : 'finger'; m.at = Date.now(); save(m); } /* [fix lane] the next page knows how the child plays (camera or finger) and that it comes straight from here */ const B = window.__brain; if (B && B.S && B.S.mode === 'live' && canStage(API)) { const g = (D.games || []).find(x => x.page === page_); W.staged = true; return stageGo(url(page), API, g ? g.label : 'The door'); } /* [n20] a live talk goes on over the change */ if (window.__doorGo) return window.__doorGo(url(page)); location.assign(url(page)); };
  const W = window.DOOR = { mode: D.home ? 'home' : 'game', step: 'idle', voice: 'script', log: [], going: '', mem: load() };
  W.go = go;
  /* this page came in under the old one: it is shown when it runs (her live talk is open, or 5 s after the start), or when it needs a tap */
  if (staged()) { document.documentElement.dataset.staged = '1'; let on_ = 0, shown = false; const show = () => { if (!shown) { shown = true; stageShow(); } }; on('start', () => { on_ = Date.now(); }); on('voice', () => { if (on_) setTimeout(show, 60); }); const iv = setInterval(() => { if (shown) return clearInterval(iv); if (on_ && Date.now() - on_ > (window.__brain && window.__brain.S && window.__brain.S.mode === 'connecting' ? 9000 : 2500)) show(); if (window.ready && !API.started) { W.idle = W.idle || Date.now(); if (Date.now() - W.idle > 4000) show(); } }, 100); }
  const note = (k, d) => { W.log.push([+API.clock.toFixed(2), k, d === undefined ? '' : d]); if (W.log.length > 200) W.log.shift(); };

  /* [fix lane 27 Dec] ONE TAP AT MOST between the door and a game. The page before this one saved how the child plays (camera or finger) a moment ago. When the browser lets sound
     start without a new tap (it does after a tap on the page before, on most browsers), the game begins by itself; if not, the start screen stays: one tap, as before.
     The camera question of the browser comes as always when the camera was chosen. Not in tests (film, robot). */
  /* [n13] ONE start. A tap while the page is already starting by itself (a slow phone, a big download) began the game twice: hello and music came again in the middle of the round */
  for (const id of ['cam', 'nocam']) if ($(id)) $(id).addEventListener('click', () => { W.tapped = true; for (const k of ['cam', 'nocam']) if ($(k)) $(k).disabled = true; }); on('start', () => { W.tapped = false; for (const k of ['cam', 'nocam']) if ($(k)) $(k).disabled = false; });
  { const m = W.mem; if (m.src && (staged() || Date.now() - m.at < 20000) && !API.FILM && !API.BOT) { const t0 = Date.now(), iv = setInterval(async () => { if (Date.now() - t0 > 90000) return clearInterval(iv); if (!window.ready) return; clearInterval(iv); if (API.started) return;
      if (staged()) { /* [n20c] made ready under the talk: he has tapped in this visit, it begins by itself, however long the loading took (after 20 s it used to wait for a tap) */ if (W.tapped) return; W.auto = m.src; for (const k of ['cam', 'nocam']) if ($(k)) $(k).disabled = true; return window.begin(m.src === 'cam'); }
      try { const K = window.AudioContext || window.webkitAudioContext, a = new K(); await Promise.race([a.resume(), new Promise(r => setTimeout(r, 400))]); const ok = a.state === 'running'; a.close(); if (ok && !API.started && !W.tapped) { W.auto = m.src; for (const k of ['cam', 'nocam']) if ($(k)) $(k).disabled = true; window.begin(m.src === 'cam'); } } catch (e) { } }, staged() ? 30 : 120); }
    if (m.at) { const k = load(); k.at = 0; save(k); } }
  /* ================= a game page: the way back, and the name ================= */
  if (!D.home) {
    const back = D.always && D.back /* [n82] page key door.always: this page has one home, whatever door he came from */ || W.mem.door || D.back || 'home', me = API.Q.get('c') || '';
    const leave = () => { const m = load(); m.played = me; save(m); go(back); };
    const b1 = document.createElement('button'); b1.className = 's dgo'; b1.textContent = 'All games'; b1.onclick = leave; $('go').appendChild(b1);
    let hi = null; if (W.mem.name) { hi = document.createElement('div'); hi.className = 'dhi'; hi.textContent = `Ready, ${W.mem.name}?`; $('go').insertBefore(hi, $('go').firstChild); }
    const home = el('button', 'dhome', svg('home')); home.setAttribute('aria-label', 'Back to all games'); home.title = 'All games'; home.hidden = true; home.onclick = leave;
    on('start', () => { home.hidden = false; const m = load(); m.played = me; save(m); });
    on('done', () => { b1.textContent = 'Play another game'; if (hi) hi.textContent = `That was fun, ${W.mem.name}!`; home.hidden = true; note('done'); });
    return {};
  }

  /* ================= the door page ================= */
  document.body.classList.add('door');
  const GAMES = (D.games || []).filter(g => g && /^[a-z0-9-]{1,20}$/.test(g.id || '') && /^[a-z0-9-]{1,30}$/.test(g.page || '')), byId = Object.fromEntries(GAMES.map(g => [g.id, g]));
  const LN = Object.assign({ hi: 'd_hi', nameAgain: ['d_hi2', 'd_hi3'], name: ['d_name', 'd_name2'], skip: 'd_skip', games: 'd_games', gamesAgain: ['d_games2', 'd_games3', 'd_games4'], pick: { up: 'd_up', wave: 'd_wave', freeze: 'd_freeze', energy: 'd_energy' }, back: 'd_back' }, D.lines);
  /* [CLI-FILL] the waits, in seconds after her last word. No spec gives them. Chosen: the first invite after 9 s (the brain's own nudge is 15 s, but there
     the child is mid-talk; here a still screen with a question feels stuck sooner), then longer each time so it never turns into nagging. QUESTION: tune with a real child. */
  const WAIT = Object.assign({ name: [9, 16], game: [9, 14, 20] }, D.wait);
  const ui = {}; ui.chip = el('button', 'dchip', '<i>★</i><span></span>'); ui.chip.hidden = true; ui.chip.setAttribute('aria-label', 'Change the name');
  ui.pan = el('div', 'dpan'); ui.pan.dataset.on = '0';
  /* [n51 SHOW, 1 Jan 2027] THE OTHER FRIEND. Page key "door": { "other": { "page", "who", "label", "img" } } = one small picture button on the door: the same games with the other teacher.
     The choice is kept on this device (localStorage "nova.friend.v1": "first" or "new"; no name, nothing sent), so the address of the door (c=home) opens the friend this family chose. New Nova is the first choice (play.html). */
  if (D.other && /^[a-z0-9-]{1,30}$/.test(D.other.page || '')) { const o = D.other, b = ui.other = el('button', 'dother', `<img alt="" width="44" height="44"><span></span>`); b.type = 'button'; b.querySelector('img').src = new URL(o.img || '', import.meta.url).href; b.querySelector('span').textContent = o.label || ''; b.setAttribute('aria-label', 'Play with ' + (o.label || 'the other friend'));
    b.onclick = () => { try { localStorage.setItem('nova.friend.v1', o.who === 'first' ? 'first' : 'new'); } catch (e) { } W.going = o.page; fire('door', { to: o.page }); location.href = url(o.page); }; }
  ui.nameBox = el('div', '', `<h2 id="dq">${D.askText || "What's your name?"}</h2><form id="dname" autocomplete="off"><input id="din" type="text" maxlength="16" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-labelledby="dq" placeholder="${D.typeText || 'Type it here'}"><button id="dok" type="submit" disabled>${D.okText || "That's me!"}</button></form>`, ui.pan);
  ui.skip = el('button', 'dskip', D.skipText || 'No name today', ui.pan); ui.skip.type = 'button';
  ui.gameBox = el('div', '', `<h2>${D.pickText || 'Pick a game'}</h2><div id="dgames"></div>`, ui.pan); ui.grid = ui.gameBox.lastChild;
  for (const g of GAMES) { const b = el('button', '', `${svg(g.id)}<span>${g.label}<small>${g.hint || ''}</small></span>`, ui.grid); b.type = 'button'; b.dataset.g = g.id; b.style.background = g.color || '#ffd23f'; b.onclick = () => fire('pick', { game: g.id, by: 'button' }); }
  ui.heard = el('div', 'dheard'); ui.heard.setAttribute('aria-live', 'polite'); ui.txt = el('div', 'dtxt'); ui.txt.hidden = true; ui.red = el('div', 'dred'); ui.red.hidden = true; ui.red.setAttribute('role', 'alert');
  if (API.HALF) ui.pan.querySelector('#din').placeholder = D.askText || "What's your name?";   /* half screen: the question stands in the box, no title over his picture */
  const inp = ui.pan.querySelector('#din'), ok = ui.pan.querySelector('#dok');
  const red = t => { if (!ui.red.textContent.includes(t)) ui.red.textContent = (ui.red.textContent ? ui.red.textContent + ' ' : '') + t; ui.red.hidden = false; document.body.classList.add('dred'); note('red', t); };
  if (!GAMES.length) red('The door page has no games in its settings ("door.games").');
  const panel = which => { ui.nameBox.hidden = which !== 'name'; ui.skip.hidden = which !== 'name'; ui.gameBox.hidden = which !== 'games'; ui.pan.dataset.on = which ? '1' : '0'; W.panel = which || ''; requestAnimationFrame(() => document.documentElement.style.setProperty('--dp', ui.pan.offsetHeight + 'px')); };
  panel('');
  /* the phone keyboard must not cover the name box */
  if (window.visualViewport) { const vv = visualViewport, fit = () => { const k = Math.max(0, innerHeight - vv.height - vv.offsetTop); ui.pan.style.marginBottom = matchMedia('(min-aspect-ratio:1/1)').matches && !(API.HALF && API.HALF.on) ? '' : k + 'px'; }; vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); }
  inp.addEventListener('input', () => { ok.disabled = !cleanName(inp.value); S.quiet = 0; });        /* typing = the child is answering: she does not invite again over it */
  ui.pan.querySelector('#dname').addEventListener('submit', e => { e.preventDefault(); const n = cleanName(inp.value); if (n) { inp.blur(); fire('name', { name: n, by: 'typed' }); } });
  ui.skip.onclick = () => fire('name', { name: '', by: 'skip' });
  ui.chip.onclick = () => { if (S.step === 'picked' || S.step === 'idle') return; S.q.length = 0; step('askName'); S.asks = WAIT.name.length; inp.value = ''; ok.disabled = true; };   /* "that's not me": the name box again, without a new spoken question */

  /* ---------- one mouth: her lines wait in ONE queue; a line starts only when she is silent ---------- */
  const S = W.S = { step: 'idle', t: 0, quiet: 0, asks: 0, q: [], until: 0, rot: {}, pickAt: 0, calm: 0, txtUntil: 0, moveBack: 0 };
  const lineOf = v => { if (!Array.isArray(v)) return v; const k = v.join(); const i = S.rot[k] = (S.rot[k] ?? -1) + 1; return v[i % v.length]; };
  const say = (n, then, o = {}) => S.q.push({ n, then, ...o });
  function play(item) {
    const n = item.n; let d = 0;
    if (API.LINES[n]) { d = API.say(n); }
    else { const t = TEXT[n] || (D.text && D.text[n]) || ''; red(`Voice line missing: ${n}.` + (t ? ' Its words are shown as text.' : '')); if (t) { ui.txt.innerHTML = '<b>text only, no voice</b>'; ui.txt.appendChild(document.createTextNode(t)); ui.txt.hidden = false; d = Math.max(1.6, t.length * .07); S.txtUntil = API.clock + d + .8; } }
    note('say', n); W.last = n; S.until = API.clock + d + (item.pad ?? .35); S.cur = item; S.quiet = 0;
    API.go(API.mover(item.move || 'talk'), .35); API.smile = item.smile ?? .85; S.moveBack = API.clock + Math.max(.6, d);
  }
  const busy = () => API.talking || API.clock < S.until;

  function step(s) { S.step = W.step = s; S.t = 0; S.quiet = 0; S.asks = 0; note('step', s);
    if (s === 'askName') { panel('name'); if (!API.phone && matchMedia('(hover:hover)').matches) setTimeout(() => inp.focus({ preventScroll: true }), 50); }
    else if (s === 'offer' || s === 'askGame') { panel('games'); delete ui.grid.dataset.pick; }
    else if (s === 'gotName') panel('');
  }
  const showName = () => { const n = W.mem.name; ui.chip.hidden = !n; document.body.classList.toggle('dnm', !!n); ui.chip.querySelector('span').textContent = n; };
  const live = () => W.voice === 'live';

  function begin() {
    S.q.length = 0; S.until = 0; W.going = ''; if (W.voice === 'script' && window.__brain && !window.__brain.off && !API.MUTE) W.voice = 'hold'; W.mem = load(); W.mem.door = API.Q.get('c') || 'home'; save(W.mem); showName(); API.shot = 'alive';
    if (W.voice === 'hold') { step('hold'); return; }                 /* the brain add-on is set up: wait for its yes or no before the first word (one mouth) */
    hello();
  }
  function hello() {
    const back = !!(W.mem.played && (W.mem.name || W.mem.skip));      /* "you're back" is said only when this tab really came back from a game */
    if (live()) { S.zoomAt = API.clock + .2; step(W.mem.name || W.mem.skip ? 'askGame' : 'askName'); return; }
    if (back) { step('offer'); S.zoomAt = API.clock + .2; if (W.mem.name) API.big(W.mem.name + '!', '#ffd23f', 1.4); say(LN.back, () => step('askGame'), { move: 'wave', smile: 1 }); }
    else if (W.mem.name || W.mem.skip) { step('offer'); S.zoomAt = API.clock + .2; say(LN.games, () => step('askGame')); }
    else { step('hello'); say(LN.hi, () => { step('askName'); }, { move: 'wave', smile: .9 }); S.zoomAt = API.clock + 1.1; }
  }
  on('start', begin);
  /* the brain add-on says whether live voice is on. Before its first answer the door holds its hello. */
  on('voice', d => { const was = W.voice; W.voice = d && d.on ? 'live' : 'script'; note('voice', W.voice + (d && d.why ? ': ' + d.why : ''));
    if (!API.started || S.step === 'idle') return; if (was === 'hold') return hello();
    if (W.voice === 'live') { S.q.length = 0; } else if (S.step !== 'picked') { S.quiet = 0; S.asks = 0; } });

  on('name', d => { if (S.step === 'picked') return; const by = d && d.by || 'typed', n = cleanName(d && d.name);
    if (!n && by !== 'skip') return note('name refused', String(d && d.name).slice(0, 20));
    const same = n && n === W.mem.name; W.mem.name = n; W.mem.skip = !n; save(W.mem); showName(); note('name', n + ' (' + by + ')'); if (by === 'session' || by === 'memory') { if (live() && S.step === 'askName') step('askGame'); return; }
    if (n && !same) { API.big(n + '!', '#ffd23f', 1.6); API.burst(26, 0, 1.25, .3, 1); API.smile = 1; }
    if (live()) { step('askGame'); return; }                             /* her live voice reacts; the buttons are simply there */
    S.q.length = 0; step('gotName'); say(n ? lineOf(LN.name) : LN.skip, () => { step('offer'); say(LN.games, () => step('askGame')); }, { smile: 1 }); });
  on('pick', d => { const g = byId[d && d.game]; if (!g || S.step === 'picked' || S.step === 'idle') return note('pick refused', String(d && d.game));
    S.q.length = 0; step('picked'); panel('games'); ui.grid.dataset.pick = g.id; for (const b of ui.grid.children) b.classList.toggle('on', b.dataset.g === g.id); W.pick = g.id; S.pickAt = API.clock; S.calm = 0; S.sawTalk = API.talking; note('pick', g.id + ' (' + (d.by || 'button') + ')');
    W.mem.played = ''; save(W.mem); API.burst(30, 0, 1.2, .3, 1.1); API.snd('win', .5);
    if (!live()) say(lineOf(LN.pick[g.id] || LN.pick.up), () => go(g.page), { move: 'cheer', smile: 1, pad: .45 }); });
  on('heard', d => { const t = String(d && d.text || '').slice(0, 120), f = !!(d && d.final); ui.heard.dataset.f = f ? '1' : '0'; ui.heard.innerHTML = '<b>You said</b>'; ui.heard.appendChild(document.createTextNode(t || '…')); ui.heard.style.opacity = 1; S.heardUntil = API.clock + (f ? 4 : 2.5); W.heard = t; if (f) note('heard', t); });

  return {
    before(dt) {
      if (!API.started || S.step === 'idle') return; S.t += dt; const c = API.clock;
      if (S.zoomAt && c >= S.zoomAt) { S.zoomAt = 0; API.shot = 'door'; }                       /* she waves hello in a wider picture, then the camera comes close for the talk */
      if (S.heardUntil && c > S.heardUntil) { S.heardUntil = 0; ui.heard.style.opacity = 0; }
      if (S.txtUntil && c > S.txtUntil) { S.txtUntil = 0; ui.txt.hidden = true; }
      if (S.moveBack && c >= S.moveBack && !busy()) { S.moveBack = 0; if (!live()) { API.go(API.mover('idle'), .5); API.smile = .7; } }
      if (S.step === 'hold') return;
      if (live()) {                                                                             /* live voice: no line, no timer from the door. After a pick the game opens when her line is over */
        if (S.step === 'picked' && !W.going && canStage(API)) return go(byId[W.pick].page);   /* [n20] the game is made ready at once, under her, while she says her line */
        if (S.step === 'picked' && !W.going) { const t = c - S.pickAt; if (API.talking) S.sawTalk = true; S.calm = API.talking ? 0 : S.calm + dt; if ((S.sawTalk && t > .8 && S.calm > .6) || t > 6) go(byId[W.pick].page); }   /* [CLI-FILL] she gets up to 6 s to say her line about the pick; the game opens .6 s after her last word */
        return; }
      /* a finished line hands over to what comes next */
      if (S.cur && !busy()) { const it = S.cur; S.cur = null; if (it.then) it.then(); }
      if (S.q.length && !busy() && !S.cur) return play(S.q.shift());
      if (S.cur || S.q.length) return;
      /* waiting for an answer: invite again a few times, each later than the one before, then wait quietly. Never pick, never move on. */
      const w = S.step === 'askName' ? 'name' : S.step === 'askGame' ? 'game' : '';
      if (!w || API.talking) return; S.quiet += dt;
      if (w === 'name' && document.activeElement === inp && inp.value) return;                 /* a child who is typing is answering */
      if (S.asks < WAIT[w].length && S.quiet >= WAIT[w][S.asks]) { S.asks++; S.quiet = 0; note('invite again', w + ' ' + S.asks);
        const tgt = w === 'name' ? inp : ui.grid; tgt.classList.remove('nudge'); void tgt.offsetWidth; tgt.classList.add('nudge'); say(lineOf(w === 'name' ? LN.nameAgain : LN.gamesAgain), null, { smile: .9 }); }
    }
  };
}
