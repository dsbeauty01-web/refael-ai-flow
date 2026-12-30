/* THE START OF A GAME AS A CONVERSATION (29 Dec 2026, lane n18). The owner, after he stopped at the first move: "she is monologuing... she should ask name and explain the concept first."
   Page json: "mods": [..., "chat", "listen", "start", ...] and "start": { the names of the lines, the seconds }. Without the key "start" this file does nothing.
   It holds the three things that are the same in every game; the game itself keeps its own concept (what she shows and says about the move):
   1. HELLO     yield* API.starter.hello(o)   name known (door, or this phone) = greeted, no question; else she asks ONCE and waits, by voice or by typing; `wait` s of nothing, or a no = on without a name.
                                              Never asked more than twice. Ends with her line about today ("Today, the up groove. Watch!").
   2. PLACE     yield* API.starter.place(o)   before anything that needs his body: she says "Put the phone down...", ONE picture shows it, and she WAITS. After `offer` s one button and its spoken twin "Stay here".
                                              Gives 'ok' | 'desk' (he chose to stay close, or a laptop) | 'along' (no camera, or nobody came) | 'skip'.
   3. ONE MESSAGE  every picture the sign, card, bubble or note that matters most is shown and all others are hushed: what he must do now > whose turn it is > notes. All of them stand in HER half,
                   only YOUR TURN and the dots stand in his (above his head), so nothing lies on his face.
   The phone's screen stays on while the game runs (he stands two metres away and touches nothing).
   Kept: the first name only, only on this phone (the same place the live voice keeps it, "Forget me on this device" takes it away). Nothing is sent. Debug: window.START. */
const DOORK = 'nova.door.v1', MEM = 'nova.brain.v1', GOLD = '#ffd23f';
const DEF = { hi: 'n_hi', hi2: 'n_hi2', meet: 'n_meet', known: 'n_back', none: 'n_ok', today: '', down: 'n_down', there: 'n_there', stay: 'n_stay', here: 'n_here', dark: 'u_sDark', wide: 'u_sClose',
  wait: 8,            /* s of silence at the name question before she goes on without a name (owner) */
  nudge: 4.5,         /* [CLI-FILL] s of silence after which the name box moves once, with a soft sound: she is waiting for him, nothing is broken */
  type: 25,           /* [CLI-FILL] s after the last letter before a half typed name is given up */
  most: 45,           /* [CLI-FILL] s at the name question at most, whatever happens */
  grace: .9,          /* [CLI-FILL] s his body may be missing before she says anything: a blink of the tracker is not a sign */
  offer: 15,          /* s before "Stay here" is offered (owner) */
  again: 13,          /* [CLI-FILL] s after the offer she says "Put the phone down" once more; the offer once more after that, then she waits quietly */
  nobody: 60, close: 120, self: 0 };   /* self: s after the card in which somebody is seen all the time but stays close: she plays with the top half without being asked (92 s of silence before) [n23; page key "start": {"self": 40} in Freeze and Energy, 40 s as in the Wave; 0 = never: the Up Groove waits for his choice, the owner wants that] */   /* [CLI-FILL] s with nobody in the picture / with somebody who neither steps back nor chooses: she goes on as a dance-along, nothing judged, nothing praised */
const NO = /^(?:no|nope|no name|no thanks|no thank you|skip|i don'?t want to|not telling|secret)\b|^לא\b/i;
const NOT_NAME = new Set('nova yes yeah yep no nope hi hello hey ok okay um uh hmm what who why how where when me my name is im i the it you a an and so well ready go start play stop wait again next can hear this that here please thanks good fine nothing today dance up let lets'.split(' '));
export const cleanName = s => { const w = (String(s || '').trim().split(/\s+/)[0] || '').replace(/[^\p{L}'-]/gu, '').slice(0, 16); return w.length < 2 || NOT_NAME.has(w.toLowerCase().replace(/'/g, '')) ? '' : w[0].toUpperCase() + w.slice(1).toLowerCase(); };
/* the first name in what he said: "I'm Rafi", "my name is Rafi", "Rafi", "Hi Nova, I'm Rafi", "it's Rafi" */
export function nameIn(text) { const t = String(text || '').trim(), m = /(?:my name(?:'s| is)?|i am|i'm|im|call me|it's|its|this is|they call me|קוראים לי|שמי|אני)\s+([\p{L}'-]{2,16})/iu.exec(t); if (m) { const n = cleanName(m[1]); if (n) return n; }
  const w = t.replace(/[.,!?]/g, ' ').split(/\s+/).filter(Boolean).filter(x => !NOT_NAME.has(x.toLowerCase().replace(/'/g, ''))); return w.length && w.length <= 2 && !/\?/.test(t) && t.split(/\s+/).length <= 4 ? cleanName(w[0]) : ''; }
const CSS = `
body.st1{--slot:calc(100% - var(--nh,50vh) + 18px)}
/* one place for every message: the bottom of HER half. Only YOUR TURN and the dots stand in his half */
[data-hush]{visibility:hidden!important}
#scard,#sname{position:fixed;left:calc(var(--nw,100vw)/2);transform:translateX(-50%);bottom:var(--slot);width:min(calc(var(--nw,100vw) - 16px),430px);z-index:7;color:#34205f;font-family:"Baloo 2","Nunito",system-ui,sans-serif;box-sizing:border-box}
#scard[hidden],#sname[hidden],#sarr[hidden]{display:none}
#scard{display:grid;grid-template-columns:minmax(96px,34%) 1fr;gap:4px 12px;align-items:center;background:#fff;border:4px solid ${GOLD};border-radius:22px;padding:8px 12px 8px 8px}
#scard svg{width:100%;height:auto;display:block}#scard p{margin:0;font-weight:800;font-size:clamp(18px,min(5.4vw,3.4vh),25px);line-height:1.12}
#scard button{grid-column:1/-1;border:0;border-radius:999px;padding:11px 16px;background:${GOLD};color:#34205f;font:inherit;font-weight:800;font-size:18px;line-height:1.1;cursor:pointer}#scard button[hidden]{display:none}#scard button small{display:block;font-weight:700;font-size:13px;opacity:.85}
#sname{background:#34205ff0;border-radius:22px;padding:10px}
#sname form{display:flex;gap:8px;margin:0}#sname input{flex:1;min-width:0;border:3px solid #fff;border-radius:16px;padding:9px 13px;font:800 19px/1.1 "Baloo 2","Nunito",system-ui,sans-serif;color:#34205f;background:#fff;outline:none;-webkit-user-select:text;user-select:text}#sname input:focus{border-color:${GOLD}}
#sname button{border:0;font-family:inherit;font-weight:800;color:#34205f;cursor:pointer}#sok{border-radius:16px;padding:0 18px;font-size:18px;background:${GOLD};min-height:46px}#sok[disabled]{opacity:.55}
#srow{display:flex;gap:10px;align-items:center;margin-top:8px}#smic{flex:none;display:flex;align-items:center;gap:7px;border-radius:999px;padding:9px 15px 9px 11px;background:#fff;font-size:17px;line-height:1}#smic[data-on="1"]{background:#ff5c8a;color:#fff}#smic[hidden]{display:none}
#srow small{flex:1;font:600 11.5px/1.25 system-ui,sans-serif;color:#fff;opacity:.92}#sno{flex:none;background:none!important;color:#fff!important;text-decoration:underline;font:600 14px/1 system-ui,sans-serif!important;padding:9px 4px}
#sname.nudge{animation:stn .5s ease-in-out 2}@keyframes stn{50%{transform:translateX(-50%) scale(1.04)}}@media (prefers-reduced-motion:reduce){#sname.nudge{animation:none}}
#sname button:focus-visible,#scard button:focus-visible{outline:4px solid #fff}
#sarr{position:fixed;left:calc(var(--nw,100vw)*.84);top:calc(var(--nh,50vh)*.40);transform:translate(-50%,-50%);width:clamp(46px,14vw,84px);z-index:4;pointer-events:none;color:#c9bdf0}#sarr[data-d=up]{color:${GOLD}}#sarr svg{width:100%;height:auto;display:block;filter:drop-shadow(0 3px 0 #34205f)}
body.st1 #uturn#uturn[data-w=me],body.st1 #lnote#lnote,body.st1 #usign#usign,body.st1 #lsay#lsay,body.st1 #bmic#bmic{top:auto!important;right:auto;left:calc(var(--nw,100vw)/2)!important;transform:translateX(-50%);bottom:var(--slot)!important}
body.st1 #lnote#lnote,body.st1 #usign#usign,body.st1 #lsay#lsay,body.st1 #bmic#bmic{max-width:min(calc(var(--nw,100vw) - 20px),430px);width:max-content}
body.st1 #lnote#lnote{font-size:15px;font-weight:700;padding:9px 14px}body.st1 #usign#usign{font-size:clamp(16px,min(4.6vw,3vh),22px);padding:9px 14px;border:4px solid ${GOLD};border-radius:18px}
body.st1.split #big#big{left:0!important;width:var(--nw)!important;top:auto!important;bottom:calc(var(--slot) + 2px)!important;font-size:clamp(36px,min(14vw,9vh),84px)!important}
body.st1.split #nrq{display:none}   /* the question about the video belongs to the start screen; it waits there for the next visit */
body.stbox #nlog{display:none}
/* the open chat line needs the bottom of her half: his words go back to his half, WATCH NOVA waits */
body.st1.split.copen #lsay#lsay{left:calc(var(--hx) + var(--hw)/2)!important;bottom:var(--lb)!important}body.st1.copen #uturn#uturn[data-w=me]{display:none}
@media (min-aspect-ratio:1/1){body.st1{--slot:18px}}`;
const PIC = `<svg viewBox="0 0 150 104" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="150" height="104" rx="14" fill="#efe9ff"/><path d="M0 78h150v12a14 14 0 0 1-14 14H14A14 14 0 0 1 0 90z" fill="#d8ccf7"/>
<path d="M36 88l14 6M36 88l-15 6" stroke="#34205f" stroke-width="4"/><rect x="21" y="30" width="33" height="58" rx="7" transform="rotate(-6 37 59)" fill="#34205f"/><rect x="25" y="36" width="25" height="45" rx="3" transform="rotate(-6 37 59)" fill="#8df5c8"/>
<path d="M66 84h34" stroke="#ff5c8a" stroke-width="5" stroke-dasharray="1 9"/><path d="M97 77l9 7-9 7" stroke="#ff5c8a" stroke-width="5"/>
<circle cx="125" cy="27" r="8" fill="#ffb27a"/><path d="M125 38v20M125 42l-10 11M125 42l10 11" stroke="#7a52e8" stroke-width="7"/><path d="M125 59l-6 13M125 59l6 13M119 72l1 13M131 72l-1 13" stroke="#34205f" stroke-width="6"/><circle cx="119.5" cy="72" r="4.4" fill="${GOLD}"/><circle cx="130.5" cy="72" r="4.4" fill="${GOLD}"/></svg>`;
const MIC = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
const ARR = d => `<svg viewBox="0 0 60 78" fill="none" aria-hidden="true"><path d="${d === 'up' ? 'M30 72V14M8 34L30 10l22 24' : 'M30 6v58M8 44l22 24 22-24'}" stroke="currentColor" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

export async function make(API) {
  const C0 = API.CFG.start; if (!C0) return {}; const C = Object.assign({}, DEF, C0), { $, on, fire } = API;
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); document.body.classList.add('st1');
  const el = (id, html) => { const e = document.createElement('div'); e.id = id; e.innerHTML = html; e.hidden = true; document.body.append(e); return e; };
  const S = window.START = { step: '', name: '', got: null, asks: 0, live: false, stay: false, offer: false, log: [], max: 0 }, note = (k, d) => { S.log.push([+API.clock.toFixed(2), k, d === undefined ? '' : String(d).slice(0, 60)]); if (S.log.length > 200) S.log.shift(); fire('start.step', { k, d: d === undefined ? '' : d }); };
  const store = (b, k) => { try { const o = JSON.parse(b.getItem(k)); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } };
  const door = () => store(sessionStorage, DOORK), kept = () => store(localStorage, MEM);
  const keep = n => { try { sessionStorage.setItem(DOORK, JSON.stringify({ ...door(), name: n, skip: !n })); } catch (e) { } if (n) try { const m = kept(); localStorage.setItem(MEM, JSON.stringify(m.v === 1 ? { ...m, name: n } : { v: 1, name: n, visits: 0, lastGame: '', favouriteMove: '', best: [] })); } catch (e) { } };
  S.keep = keep;
  const CAME = !!(window.DOOR && window.DOOR.mem && window.DOOR.mem.at && Date.now() - window.DOOR.mem.at < 30000);   /* straight from the door: she has said hello there a moment ago */
  const brain = () => window.__brain && !window.__brain.off ? window.__brain : null;

  /* ---------- the card: put the phone down ---------- */
  const card = el('scard', PIC + '<p></p><button type="button" hidden>Stay here<small>' + (C.stayText || 'chest, shoulders and head only') + '</small></button>'), cP = card.querySelector('p'), cB = card.querySelector('button'); card.setAttribute('role', 'status'); cB.onclick = () => { S.stay = true; note('stay', 'button'); };
  /* ---------- the name: one line to type in, one button to talk ---------- */
  const pan = el('sname', `<form autocomplete="off"><input id="sin" type="text" maxlength="16" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="Your first name" placeholder="Type your name"><button id="sok" type="submit" disabled>OK</button></form><div id="srow"><button id="smic" type="button">${MIC}<span>Say it</span></button><small></small><button id="sno" type="button">No name</button></div>`);
  const inp = pan.querySelector('#sin'), ok = pan.querySelector('#sok'), mic = pan.querySelector('#smic'), small = pan.querySelector('small'); let typed = -99;
  inp.addEventListener('input', () => { ok.disabled = !cleanName(inp.value); typed = API.clock; });
  pan.querySelector('form').addEventListener('submit', e => { e.preventDefault(); const n = cleanName(inp.value); if (n) { inp.blur(); fire('name', { name: n, by: 'typed' }); } });
  pan.querySelector('#sno').onclick = () => fire('name', { name: '', by: 'skip' });
  /* the words of the browser's speech service stand under the button before it is ever tapped, so the first tap may listen at once */
  const NOTE = "Your browser's speech service writes your words. Grown-ups only for now.";
  mic.onclick = () => { const L = window.LISTEN, b = $('lmic'); if (!L || !b) return; try { const k = 'nova.listen.v1', o = store(sessionStorage, k); sessionStorage.setItem(k, JSON.stringify({ ...o, told: 1 })); } catch (e) { } S.act = API.clock; b.click(); };
  const panel = v => { pan.hidden = !v; const L = window.LISTEN; mic.hidden = S.live || !L || !L.can; small.textContent = S.live ? 'Say it, or type it.' : mic.hidden ? '' : NOTE; if (v) { inp.value = ''; ok.disabled = true; } };
  const arrow = el('sarr', ''); let arrT = 0;

  /* ---------- his answer ---------- */
  on('name', d => { if (S.step !== 'name' || !d) return; const n = cleanName(d.name); if (!n && d.by !== 'skip') return; S.got = { name: n, by: d.by }; });
  let wrapped = false; const wrap = () => { const H = window.CHAT; if (wrapped || !H || !H.read) return; wrapped = true; const r0 = H.read; H.read = (t, by) => {   /* typed in the chat line, or heard by the free hearing layer: while she asks, it is an answer and not a command */
    if (S.offer && /\b(stay|here|close|sitting|can'?t|top)\b/i.test(t)) return { pick: 'stay', label: 'Stay here' };
    if (S.step === 'name') { if (NO.test(t.trim())) return { skip: true, label: 'No name' }; const n = nameIn(t); if (n) return { name: n, label: n }; const r = r0(t, by); if (r.intent === 'tired' || r.intent === 'back') return r; S.odd = API.clock; return { pick: 'name?', label: '?' }; }
    return r0(t, by); }; };
  on('pick', d => { if (d && d.game === 'stay' && S.offer) { S.stay = true; note('stay', 'words'); } });
  on('heard', d => { if (!d) return; S.act = API.clock; if (d.final && S.step === 'place' && /\p{L}/u.test(d.text || '')) S.asked = API.clock; if (d.final && S.live && S.offer && /\b(stay|here|close)\b/i.test(d.text || '')) { S.stay = true; note('stay', 'words'); } });
  on('heard', d => { if (d && d.final && S.live && S.step === 'name' && !S.got && NO.test(String(d.text || '').trim())) S.got = { name: '', by: 'skip' }; });   /* live: he said no. She answers that herself, the page goes on */
  on('voice', d => { S.live = !!(d && d.on); });
  const told = []; on('told', d => { if (d && d.text) told.push([API.clock, d.text]); if (told.length > 12) told.shift(); });
  const plain = function* (n) { const d = API.say(n); yield d + .1; };

  /* ---------- 1. hello ---------- */
  function* hello(o = {}) {
    const line = o.line || plain, clear = o.clear || (() => { }), c = () => API.clock, ln = function* (n, u) { if (!n) return; clear(); yield* line(n, u); }; S.got = null; S.asks = 0; S.odd = 0; S.stay = false; wrap();
    /* live voice is being asked for, or is on its way: one mouth, so the recorded voice waits for the answer */
    { const b = brain(); let t = c(); while (b && b.pending) { if ($('bok')) t = c(); else if (c() - t > 25) { b.skip && b.skip('the microphone question was not answered'); break; } yield .05; } }
    const mem = door(); S.name = cleanName(mem.name) || cleanName(kept().name); const fromDoor = CAME;
    if (S.live) { yield* helloLive(ln, c, mem); S.step = ''; return S.name; }
    if (S.name) { note('known', fromDoor ? 'door' : 'phone'); keep(S.name); API.smile = 1; API.big('Hi ' + S.name + '!', GOLD, fromDoor ? 1.5 : 2.6); API.snd('win', .3); if (fromDoor) yield .9; else yield* ln(C.known); }
    else if (!mem.skip) {
      S.step = 'name'; S.asks = 1; note('ask', 1); panel(true); yield* ln(C.hi, () => !!S.got); const t0 = c(); let t = c(), nud = false; S.act = -9;
      while (!S.got) {
        mic.dataset.on = window.LISTEN && LISTEN.on ? '1' : '0'; const s = mic.lastChild, w = mic.dataset.on === '1' ? 'Listening' : 'Say it'; if (s.textContent !== w) s.textContent = w;
        if (S.odd) { S.odd = 0; if (S.asks >= 2) break; S.asks = 2; note('ask', 2); yield* ln(C.hi2); t = c(); continue; }          // words that hold no name: once more, never a third time
        if (!nud && c() - t > C.nudge && document.activeElement !== inp && !(window.LISTEN && LISTEN.hearing)) { nud = true; pan.classList.remove('nudge'); void pan.offsetWidth; pan.classList.add('nudge'); API.snd('win', .12); }
        if (S.act > t) t = S.act; if (API.talking) t = c(); const writing = document.activeElement === inp && inp.value;
        if (c() - t > (writing ? Math.max(C.wait, C.type) : document.activeElement === inp ? C.wait * 1.6 : C.wait) && c() - typed > (writing ? C.type : 0) || c() - t0 > C.most) break;
        yield .05;
      }
      panel(false); S.step = ''; S.name = S.got ? S.got.name : ''; note('name', S.got ? S.got.by + (S.name ? '' : ', none') : 'no answer'); keep(S.name); API.smile = 1; API.shh && API.talking && API.shh();
      if (S.name) { API.big(S.name + '!', GOLD, 1.9); API.burst(26, 0, 1.25, .3, 1); API.snd('win', .3); yield* ln(C.meet); } else yield* ln(C.none);
    }
    yield* ln(C.today); return S.name;
  }
  /* live: her first line comes by itself (brain.js, "hello" in the page json): the question, or "Hi Rafi! Today, ..." in one go. The page only watches who speaks and when to go on */
  function* helloLive(ln, c, mem) {
    const b = brain(), spoke = function* (start, max = 9) { const t = c(); while (!API.talking && c() - t < start) yield .04; if (!API.talking) return false; while (API.talking && c() - t < start + max) yield .04; return true; };
    S.name = cleanName(b && b.mem && b.mem.name) || S.name; const said0 = yield* spoke(4);
    if (S.name || mem.skip) { note('known', 'live'); if (!said0) yield* ln(C.today); return; }
    S.step = 'name'; S.asks = 1; note('ask', 'live'); panel(true); const t0 = c(); let t = c(); while (!S.got && c() - t < C.wait && c() - t0 < C.most) { if (API.talking || S.act > t || c() - typed < 2 && inp.value || b && b.busy) t = c(); yield .05; }
    panel(false); S.step = ''; const at = c(); S.name = S.got ? S.got.name : ''; note('name', S.got ? S.got.by + (S.name ? '' : ', none') : 'no answer'); keep(S.name); if (S.name) { API.burst(26, 0, 1.25, .3, 1); API.snd('win', .25); }
    if (S.got) { yield* spoke(4.5); if (!told.some(([w, x]) => w > at - 2.5 && /watch/i.test(x))) yield* ln(C.today); } else yield* ln(C.today);
  }

  /* ---------- 2. his place. o: see() -> 'ok' | 'desk' | 'along' | 'dark' | anything else = she cannot see enough; stay() = the game may play with the top half; line, clear, skip() ---------- */
  const TX = { down: 'Put the phone down. Step back until I see your knees.', dark: 'It is too dark to see you. Can you turn on a light?', wide: 'Move back a little, so I see your head and shoulders.' };   // wide = a laptop: there is no phone to put down
  function* place(o) {
    const line = o.line || plain, clear = o.clear || (() => { }), c = () => API.clock, t0 = c(); let shown = 0, good = 0, bad = 0, n = 0, dark = false, seenT = c(), res = ''; S.offer = S.stay = false; S.asked = -99;
    const say = function* (k) { if (!k) return; clear(); yield* line(k, () => { const w = o.see(); return S.stay || w === 'ok' || w === 'desk' || w === 'along'; }); };
    for (; ;) {
      const w = o.see(); S.see = w; /* brain.js tells her voice what the camera shows, so her words and the page's agree */ if (o.skip && o.skip()) { res = 'skip'; break; } if (w === 'along') { res = 'along'; break; }
      if (C.self && !S.stay && shown && w !== 'nobody' && w !== 'dark' && c() - shown > C.self && !API.talking && innerWidth < innerHeight) { S.stay = true; note('stay', 'by herself'); clear(); yield* line(API.LINES[C.here] ? C.here : C.stay); }
      if (S.stay) { o.stay(); res = 'desk'; break; }
      if (w === 'ok' || w === 'desk') { good = good || c(); if (c() - good > .3) bad = 0; /* he comes and goes at the edge of the picture: that is not "seen" */ if (c() - good > (shown ? .5 : bad ? .4 : .15)) { res = w; break; } yield .04; continue; }
      good = 0; bad = bad || c(); if (w !== 'nobody' && w !== 'dark') seenT = c();
      if (!shown) { if (c() - bad < C.grace) { yield .04; continue; } shown = c(); S.step = 'place'; note('place', w); }
      const dk = w === 'dark'; const wd = innerWidth > innerHeight; if (dk !== dark || card.hidden) { dark = dk; cP.textContent = dk ? TX.dark : wd ? TX.wide : C.downText || TX.down; card.firstElementChild.style.display = dk || wd ? 'none' : ''; card.style.gridTemplateColumns = dk || wd ? '1fr' : ''; card.hidden = false; }
      const t = c() - shown; if (n === 0) { n = 1; yield* say(dk && API.LINES[C.dark] ? C.dark : wd && API.LINES[C.wide] ? C.wide : C.down); continue; }
      if (n === 1 && t > C.offer) { n = 2; S.offer = true; cB.hidden = false; note('offer'); yield* say(C.stay); continue; }
      if (n === 2 && t > C.offer + C.again) { n = 3; yield* say(wd && API.LINES[C.wide] ? C.wide : C.down); continue; }
      if (n === 3 && t > C.offer + C.again + 28 && c() - seenT < 3) { n = 4; yield* say(C.stay); continue; }
      if (c() - seenT > C.nobody || t > C.close && c() - S.asked > 9) { /* [n20c] he asked "can you see me?" and she said "step back a little": he gets nine seconds to do it before she says "you're close" */ if (o.blind) o.blind(); res = 'along'; break; }
      yield .05;
    }
    S.see = res; card.hidden = cB.hidden = true; S.offer = false; S.step = ''; if (shown) note('placed', res + ' after ' + (c() - shown).toFixed(1)); clear();
    if (shown && res === 'ok') { API.snd('win', .3); API.smile = 1; if (API.talking) API.shh(); yield* say2(line, C.there); } else if (shown && API.talking && !S.live && res === 'desk') while (API.talking) yield .04;
    return res;
  }
  const say2 = function* (line, k) { if (k) yield* line(k); };

  /* ---------- 3. one message ---------- */
  let bigTo = 0; on('big', d => { bigTo = API.clock + (d.d || 1); });   /* a big word shows itself one picture later: it is known here at once, so two never stand together */
  const vis = e => { if (!e || e.hidden) return false; if (e.id === 'big' && API.clock < bigTo - .05) return !!e.textContent.trim(); const s = getComputedStyle(e); return s.display !== 'none' && +s.opacity > .05 && !!e.textContent.trim(); };
  const RANK = [   /* [element, how much it matters now]. The first that is there is shown, the rest are hushed. A caption is her voice in letters: it gives way to YOUR TURN and to a card, and it wins over WATCH NOVA (while she talks he looks at her anyway) */
    ['lnote', () => window.LISTEN && LISTEN.note === 'first' ? 9 : 2], ['bwake', () => 8], ['bx', () => $('bx').className === 'info' ? 2 : 8], ['scard', () => 7], ['usign', () => 7], ['big', () => 6], ['uword', () => 6], ['lsay', () => 5.5], ['bkid', () => 5.5], ['uturn', () => $('uturn').dataset.w === 'me' ? 3 : 5], ['say', () => 4], ['bcap', () => 4], ['bmic', () => 2.5], ['cmic', () => 2], ['cseam', () => 1]];
  function one() { let best = null, b = -1; const L = []; for (const [id, r] of RANK) { const e = $(id); if (!vis(e)) { if (e && e.dataset.hush) delete e.dataset.hush; continue; } const k = r(); L.push(e); if (k > b) { b = k; best = e; } } for (const e of L) { if (e === best) { if (e.dataset.hush) delete e.dataset.hush; } else if (!e.dataset.hush) e.dataset.hush = '1'; } S.top = best ? best.id : ''; }

  /* ---------- the screen stays on ---------- */
  let lock = null, playing = false; const wake = async () => { try { if (playing && !document.hidden && navigator.wakeLock && !lock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } } catch (e) { lock = null; } };
  on('start', () => { playing = true; wake(); }); on('done', () => { playing = false; if (lock) lock.release().catch(() => { }); }); document.addEventListener('visibilitychange', wake);

  let boxed = false, oneAt = 0;
  API.starter = { cfg: C, S, hello, place, arrow(d, sec = .7) { arrow.innerHTML = ARR(d); arrow.dataset.d = d; arrow.hidden = false; arrT = API.clock + sec; }, reset() { card.hidden = pan.hidden = arrow.hidden = true; S.step = ''; S.offer = false; } };
  on('start', () => API.starter.reset());
  return { after() { if (arrT && API.clock > arrT) { arrT = 0; arrow.hidden = true; } if (API.started && (API.FILM || performance.now() - oneAt > 60)) { oneAt = performance.now(); one(); } /* asking the browser how 16 things look costs more than her whole pose: 16 times a second is enough */ const bx = !card.hidden || !pan.hidden; if (bx !== boxed) { boxed = bx; document.body.classList.toggle('stbox', bx); } } };
}
