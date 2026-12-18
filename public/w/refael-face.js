/* Refael.ai site assistant - a 96 px talking face that greets once, then stays quiet until tapped.
   No GPU: the lips are a small set of mouth pictures (face/v0..vN.webp + shapes.json) picked from her voice in the browser.
   Brain + voice: a hosted voice agent over one WebSocket (chat works with no microphone; voice mode adds the mic).
   Face pack contract (drop-in): face/poster.webp, face/v0..vN.webp, face/blink.webp, face/shapes.json {name, boost, shapes:[{id,open,width}]}.
   One file, no build step, no dependencies. Usage: <script src="/w/refael-face.js" defer></script>            (2026-12-17) */
/* Refael.ai site assistant "Lia" - a 96 px talking face that greets once, then stays quiet until tapped.
   Lips: a small in-browser face engine (dh/, loaded only when the visitor opens the panel) fed with her live voice.
         If it cannot run or is slow (>40 ms a picture) the mouth-pictures player below takes over by itself.
   Brain + voice: a hosted voice agent over one WebSocket (chat works with no microphone; voice mode adds the mic).
   Face pack contract (drop-in): face/poster.webp, face/v0..vN.webp, face/blink.webp, face/shapes.json {name, boost, shapes:[{id,open,width}]}.
   One file, no build step, no dependencies. Usage: <script src="/w/refael-face.js" defer></script>            (2026-12-18) */
(() => {
  if (window.__refaelFace) return; window.__refaelFace = true;
  const me = document.currentScript, BASE = (me && me.src ? me.src : location.href).replace(/[^/]*$/, '');
  const D = (me && me.dataset) || {}, QS = new URLSearchParams(location.search);
  const CFG = {
    agent: D.agent || 'agent_8301ma2camr8ep68d2r3z19fdthb',
    wa: D.wa || '972533217125',
    hook: D.hook || 'https://rafa5555.app.n8n.cloud/webhook/lead-email',
    face: D.face || BASE + 'face/', dh: BASE + 'dh/frame.html',
    idleChatMs: 75000, idleVoiceMs: 240000, totalMs: 600000,       // quiet chat line closes after 75 s (reopens by itself); voice 4 min idle; 10 min per visit
    HOLD: 110, FADE: 110, MAXHZ: 8, DH_LEAD: 0.3, DH_SLOW: 40,
  };
  const langNow = () => /^he/i.test(D.lang || QS.get('lang') || document.documentElement.lang || 'en');
  const darkNow = () => { const t = D.theme || QS.get('rf-theme'); if (t) return t === 'dark'; const h = document.documentElement, b = document.body;
    return h.classList.contains('dark') || (b && b.classList.contains('dark')) || h.dataset.theme === 'dark'; };
  const L = { he: {
    nm: 'ליה', hi: n => `היי, אני ${n}, עוזרת ה-AI של Refael.ai. אפשר לשאול אותי כל דבר`, ai: 'עוזרת AI', open: n => `לדבר עם ${n}`, close: 'סגירה', mute: 'השתקה', unmute: 'הפעלת קול',
    p: [['store', 'לחנות אונליין'], ['services', 'לקליניקה / עסק שירות'], ['videos', 'סרטוני מגיש AI'], ['live', 'מכירה בלייב']],
    ps: { store: 'יש לי חנות אונליין. מה זה נותן וכמה זה עולה?', services: 'יש לי קליניקה או עסק שירות. מה זה נותן וכמה זה עולה?', videos: 'מעניין אותי סרטונים עם מגיש AI. כמה זה עולה?', live: 'יש לי מכירות בלייב. איך עובדת מנחת AI?' },
    ph: 'אפשר לכתוב כאן שאלה…', send: 'שליחה', mic: 'דיבור בקול', micOff: 'סיום שיחה קולית', wa: 'וואטסאפ ל-Refael', lead: 'נשמר. Refael יחזור אליכם.', leadWa: 'לשלוח ל-Refael בוואטסאפ', leadFail: 'עוד לחיצה אחת כדי ש-Refael יקבל את הפרטים:',
    think: 'כותבת…', listening: 'מקשיבה…', talking: 'מדברת…', down: 'לא מצליחה להתחבר כרגע. אפשר להשאיר הודעה ו-Refael יחזור אליכם.', note: 'ההודעה שלכם + טלפון או מייל', noteSend: 'שליחה', noteOk: 'נשלח. תודה!',
    micNo: 'אין גישה למיקרופון. אפשר לכתוב כאן.', intro: n => `אני ${n}, עוזרת AI. אפשר לשאול כל דבר, או לבחור:`, waText: 'היי Refael, דיברתי עם העוזרת באתר.', asked: 'מה שכתבתי:', cap: 'דיברנו הרבה :) להמשך אפשר לכתוב ל-Refael בוואטסאפ.',
  }, en: {
    hi: n => `Hi, I'm ${n}, Refael.ai's AI assistant. I'm here if you need me.`, ai: 'AI assistant', open: n => `Talk to ${n}`, close: 'Close', mute: 'Mute her voice', unmute: 'Turn her voice on',
    p: [['store', 'My online store'], ['services', 'My clinic or service business'], ['videos', 'AI presenter videos'], ['live', 'Live selling']],
    ps: { store: 'I have an online store. What does it do and what does it cost?', services: 'I run a clinic or service business. What does it do and what does it cost?', videos: 'I want AI presenter videos. What does it cost?', live: 'I sell on live video. How does the AI host work?' },
    ph: 'Type a question…', send: 'Send', mic: 'Talk by voice', micOff: 'End voice chat', wa: 'WhatsApp Refael', lead: 'Saved. Refael will get back to you.', leadWa: 'Send it to Refael on WhatsApp', leadFail: 'One more tap so Refael gets your details:',
    think: 'Typing…', listening: 'Listening…', talking: 'Speaking…', down: "I can't connect right now. Leave a note and Refael will get back to you.", note: 'Your message + a phone or email', noteSend: 'Send', noteOk: 'Sent. Thank you!',
    micNo: 'No microphone access. You can type here instead.', intro: n => `I'm ${n}, an AI assistant. Ask me anything, or pick one:`, waText: 'Hi Refael, I was chatting with your site assistant.', asked: 'What I asked:', cap: 'We have talked a lot :) To keep going, message Refael on WhatsApp.',
  } };
  let HE = langNow(), T = L[HE ? 'he' : 'en'];
  const S = { name: 'Lia', shapes: [], imgs: {}, boost: 1.2, cur: 'v0', since: 0, lastSwap: 0, open: false, muted: false, ws: null, ready: false, voice: false, mic: null,
    turns: [], interest: '', lead: null, t0: 0, lastAct: 0, idleT: 0, pendingText: [], down: false, capped: false, track: [], talkUntil: 0, dh: 'idle', dhMs: 0, dhWhy: '' };
  const nm = () => T.nm || S.name;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ── DOM (shadow root: the host page's CSS cannot touch it, and it cannot touch the page) ── */
  const host = document.createElement('div'); host.id = 'refael-face'; host.style.cssText = 'position:fixed;z-index:2147483000;bottom:0;right:0';
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>
:host{all:initial}*{box-sizing:border-box;font-family:Inter,"Inter Tight",Heebo,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}
.wrap{--bg:#fff;--soft:hsl(220 20% 97%);--ink:hsl(214 17% 8%);--mut:hsl(215 12% 38%);--line:hsl(220 13.6% 91.4%);--pri:hsl(174.32 76% 24.51%);--pri-ink:#fff;--glow:hsl(174 76% 30% / .45);--shadow:0 18px 60px rgba(15,23,42,.22),0 2px 8px rgba(15,23,42,.08);
  position:fixed;bottom:max(16px,env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:10px;color:var(--ink)}
.wrap.dark{--bg:hsl(228 32% 10%);--soft:hsl(228 40% 6%);--ink:hsl(220 20% 96%);--mut:hsl(220 12% 70%);--line:hsl(228 20% 20%);--pri:hsl(40 90% 60%);--pri-ink:hsl(228 40% 6%);--glow:hsl(40 90% 60% / .5);--shadow:0 18px 60px rgba(0,0,0,.6),0 0 0 1px hsl(228 20% 20%)}
.wrap.ltr{right:max(16px,env(safe-area-inset-right));align-items:flex-end;direction:ltr}.wrap.rtl{left:max(16px,env(safe-area-inset-left));align-items:flex-end;direction:rtl}
.wrap.rtl *{font-family:Heebo,Inter,system-ui,-apple-system,"Segoe UI",Arial,sans-serif}
button{-webkit-tap-highlight-color:transparent}
.fab{width:96px;height:96px;border-radius:50%;border:0;padding:0;cursor:pointer;background:var(--soft);box-shadow:0 0 0 3px var(--bg),0 0 0 5px var(--pri),0 10px 30px rgba(15,23,42,.28);position:relative;transition:transform .2s}
.fab:hover{transform:scale(1.04)}.fab:focus-visible,button:focus-visible,a:focus-visible{outline:3px solid var(--pri);outline-offset:3px}input:focus-visible,textarea:focus-visible{outline:2px solid var(--pri);outline-offset:0;border-color:var(--pri)}
.face{position:absolute;inset:0;border-radius:50%;overflow:hidden;background:var(--soft)}
.face img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.face .a{z-index:1}.face .b{z-index:2;opacity:0}.face .bl{z-index:3;opacity:0}
.breath{animation:br 4.6s ease-in-out infinite}@keyframes br{0%,100%{transform:scale(1)}50%{transform:scale(1.018) translateY(-.6%)}}
.dot{position:absolute;bottom:4px;inset-inline-end:6px;width:16px;height:16px;border-radius:50%;background:#16a34a;border:3px solid var(--bg);z-index:5}
.bubble{max-width:250px;background:var(--bg);color:var(--ink);font-size:14.5px;line-height:1.45;padding:11px 14px;border-radius:16px;box-shadow:var(--shadow);opacity:0;transform:translateY(6px);transition:opacity .35s,transform .35s;pointer-events:none}
.bubble.on{opacity:1;transform:none}.sheet .bubble{display:none}
.panel{width:min(384px,calc(100vw - 24px));max-height:min(640px,calc(100vh - 32px));max-height:min(640px,calc(100dvh - 32px));background:var(--bg);color:var(--ink);border-radius:20px;box-shadow:var(--shadow);display:none;flex-direction:column;overflow:hidden}
.panel.on{display:flex;animation:in .22s ease-out}@keyframes in{from{opacity:0;transform:translateY(10px)}}
.head{display:flex;align-items:center;gap:14px;padding:16px 12px 14px 16px;border-bottom:1px solid var(--line)}.rtl .head{padding:16px 16px 14px 12px}
.pic{width:96px;height:96px;flex:none;position:relative;border-radius:50%;box-shadow:0 0 0 3px var(--bg),0 0 0 5px var(--line);transition:box-shadow .3s}
.pic.talk{box-shadow:0 0 0 3px var(--bg),0 0 0 5px var(--pri),0 0 22px 7px var(--glow);animation:gl 1.5s ease-in-out infinite}@keyframes gl{50%{box-shadow:0 0 0 3px var(--bg),0 0 0 5px var(--pri),0 0 30px 11px var(--glow)}}
.pic iframe{position:absolute;inset:0;width:100%;height:100%;border:0;border-radius:50%;z-index:4;opacity:0;transition:opacity .35s;pointer-events:none;background:transparent}.pic iframe.on{opacity:1}
.who{flex:1;min-width:0}.who b{display:block;font-size:19px;font-weight:700;letter-spacing:-.01em;line-height:1.2}
.tag{display:inline-flex;align-items:center;gap:6px;margin-top:5px;font-size:12.5px;color:var(--mut);font-weight:500}.tag i{width:8px;height:8px;border-radius:50%;background:#16a34a;box-shadow:0 0 0 3px rgba(22,163,74,.18)}
.state{display:block;margin-top:5px;font-size:12.5px;color:var(--pri);min-height:17px;font-weight:500}
.ibs{display:flex;flex-direction:column;gap:2px;align-self:flex-start}
.ib{width:44px;height:44px;border-radius:50%;border:0;background:transparent;color:var(--mut);cursor:pointer;display:grid;place-items:center;flex:none}.ib:hover{background:var(--soft);color:var(--ink)}.ib svg{width:20px;height:20px}
.log{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:8px;background:var(--soft);min-height:150px;overscroll-behavior:contain}
.m{max-width:86%;padding:10px 13px;border-radius:16px;font-size:15px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere}
.m.h{align-self:flex-start;background:var(--bg);border:1px solid var(--line);border-start-start-radius:6px}.m.u{align-self:flex-end;background:var(--pri);color:var(--pri-ink);border-end-end-radius:6px}.m.s{align-self:center;background:transparent;color:var(--mut);font-size:13px;padding:2px;text-align:center}
.presets{display:flex;flex-wrap:wrap;gap:8px;margin-top:2px}.presets button{border:1px solid var(--line);background:var(--bg);color:var(--ink);border-radius:999px;padding:10px 14px;font-size:14px;font-weight:500;cursor:pointer;min-height:44px;transition:border-color .15s,color .15s}.presets button:hover{border-color:var(--pri);color:var(--pri)}
.lead{align-self:stretch;background:var(--bg);border:1px solid var(--pri);border-radius:14px;padding:12px;font-size:14px;display:flex;flex-direction:column;gap:10px}
.wa{display:flex;align-items:center;justify-content:center;gap:8px;text-decoration:none;font-weight:600;font-size:14.5px;border-radius:999px;padding:10px 14px;min-height:44px;cursor:pointer}
.lead .wa{background:#0e7c5a;color:#fff}.foot .wa{color:var(--ink);border:1px solid var(--line);background:var(--bg)}.foot .wa svg{color:#16a34a}.foot .wa:hover{border-color:#16a34a}
.foot{padding:12px;border-top:1px solid var(--line);display:flex;flex-direction:column;gap:10px;background:var(--bg);padding-bottom:max(12px,env(safe-area-inset-bottom))}
.row{display:flex;gap:8px;align-items:center}
.row input,.note textarea{flex:1;min-width:0;font-size:16px;padding:11px 14px;border:1px solid var(--line);border-radius:14px;color:var(--ink);background:var(--soft);min-height:44px}
.row input::placeholder,.note textarea::placeholder{color:var(--mut)}
.sb{flex:none;width:44px;height:44px;border-radius:50%;border:0;background:var(--pri);color:var(--pri-ink);cursor:pointer;display:grid;place-items:center}.sb svg{width:20px;height:20px}.rtl .sb[type=submit] svg{transform:scaleX(-1)}
.sb.mic{background:var(--soft);color:var(--ink);border:1px solid var(--line)}.sb.mic.on{background:#dc2626;color:#fff;border-color:#dc2626;animation:pl 1.4s infinite}@keyframes pl{50%{box-shadow:0 0 0 8px #dc262633}}
.note{display:none;flex-direction:column;gap:8px}.note.on{display:flex}.note textarea{min-height:74px;resize:vertical}
.note button{align-self:flex-start;border:0;background:var(--pri);color:var(--pri-ink);border-radius:999px;padding:10px 20px;font-size:14.5px;font-weight:600;cursor:pointer;min-height:44px}
@media(max-width:479px){.wrap.sheet{left:0;right:0;bottom:0;align-items:stretch}.panel{width:100%;border-radius:20px 20px 0 0;max-height:88vh;max-height:88dvh}
  .panel::before{content:"";width:40px;height:4px;border-radius:4px;background:var(--line);align-self:center;margin-top:8px;flex:none}.head{padding-top:10px}}
@media(prefers-reduced-motion:reduce){.breath,.pic.talk,.panel.on,.sb.mic.on{animation:none}.fab,.bubble,.pic,.pic iframe{transition:none}}
[hidden]{display:none!important}
</style>
<div class="wrap">
  <div class="panel" role="dialog">
    <div class="head"><div class="pic"><div class="face breath" data-f="p"></div></div>
      <div class="who"><b class="nm"></b><span class="tag"><i aria-hidden="true"></i><span class="ai"></span></span><span class="state" aria-live="polite"></span></div>
      <div class="ibs"><button class="ib x"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button><button class="ib mute" aria-pressed="false"></button></div></div>
    <div class="log" aria-live="polite"></div>
    <div class="foot">
      <div class="note"><textarea></textarea><button type="button"></button></div>
      <form class="row"><input type="text" autocomplete="off" maxlength="500" id="rf-in">
        <button class="sb mic" type="button" aria-pressed="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/></svg></button>
        <button class="sb" type="submit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form>
      <a class="wa" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.5 8.5 0 01-12.6 7.4L3 20.5l1.7-5A8.5 8.5 0 1121 11.5z"/></svg><span class="wal"></span></a>
    </div>
  </div>
  <div class="bubble" role="status"></div>
  <button class="fab" aria-haspopup="dialog" aria-expanded="false"><div class="face breath" data-f="f"></div><span class="dot" aria-hidden="true"></span></button>
</div>`;
  const $ = s => root.querySelector(s);
  const wrap = $('.wrap'), panel = $('.panel'), fab = $('.fab'), bubble = $('.bubble'), log = $('.log'), input = $('#rf-in'), micB = $('.mic'), muteB = $('.mute'), stateEl = $('.state'), waA = $('.foot .wa'), noteBox = $('.note'), pic = $('.pic');
  const SPK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 010 7"/></svg>';
  const SPKX = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
  muteB.innerHTML = SPK;
  /* words + side + colours follow the page (Hebrew = right-to-left, widget on the left) */
  function applyLook(){ T = L[HE ? 'he' : 'en']; wrap.className = 'wrap ' + (HE ? 'rtl' : 'ltr') + (darkNow() ? ' dark' : '') + (S.open ? ' sheet' : ''); wrap.lang = HE ? 'he' : 'en';
    host.style.right = HE ? 'auto' : '0'; host.style.left = HE ? '0' : 'auto';
    panel.setAttribute('aria-label', nm() + ' - ' + T.ai); $('.ai').textContent = T.ai; $('.nm').textContent = nm(); $('.wal').textContent = T.wa; $('.x').setAttribute('aria-label', T.close);
    muteB.setAttribute('aria-label', S.muted ? T.unmute : T.mute); micB.setAttribute('aria-label', S.mic ? T.micOff : T.mic); $('.sb[type=submit]').setAttribute('aria-label', T.send);
    input.placeholder = T.ph; input.setAttribute('aria-label', T.ph); const ta = noteBox.querySelector('textarea'); ta.placeholder = T.note; ta.setAttribute('aria-label', T.note); noteBox.querySelector('button').textContent = T.noteSend;
    fab.setAttribute('aria-label', T.open(nm())); }
  new MutationObserver(() => { const h = langNow(); if (h !== HE && !S.turns.length){ HE = h; log.textContent = ''; if (S.open) intro(); } applyLook(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'class', 'data-theme'] });

  /* ── the face: two stacked pictures per view; the new mouth fades in ON TOP of the old one (never see-through = no flash) ── */
  const views = [...root.querySelectorAll('.face')].map(el => {
    el.innerHTML = '<img class="a" alt=""><img class="b" alt=""><img class="bl" alt="">'; const [a, b, bl] = el.children;
    a.src = CFG.face + 'poster.webp'; return { a, b, bl, pending: null, ft: 0 };
  });
  function setMouth(id){
    if (id === S.cur || !S.imgs[id]) return; const now = performance.now();
    S.cur = id; S.since = S.lastSwap = now;
    for (const v of views){ clearTimeout(v.ft); if (v.pending) v.a.src = v.pending;
      v.b.style.transition = 'none'; v.b.src = S.imgs[id].src; v.b.style.opacity = '0'; void v.b.offsetWidth;
      v.b.style.transition = `opacity ${CFG.FADE}ms linear`; v.b.style.opacity = '1'; v.pending = v.b.src;
      v.ft = setTimeout(() => { v.a.src = v.pending; v.pending = null; requestAnimationFrame(() => { v.b.style.transition = 'none'; v.b.style.opacity = '0'; }); }, CFG.FADE + 15); }
  }
  function pick(o, w){
    if (o < 0.08) return 'v0'; let best = 'v0', bd = 1e9, curd = 1e9;
    for (const s of S.shapes){ const d = (o - s.open) ** 2 + 0.35 * (w - s.width) ** 2; if (d < bd){ bd = d; best = s.id; } if (s.id === S.cur) curd = d; }
    return curd < bd * 1.15 ? S.cur : best;
  }
  async function loadFace(){
    try { const j = await (await fetch(CFG.face + 'shapes.json')).json(); S.name = j.name || S.name; S.boost = j.boost || 1.15; S.shapes = j.shapes || [];
    } catch (e) { /* the poster stays; she still chats */ }
    applyLook();
  }

  /* ── the live face engine: its own small page in a frame over the header picture; we only send it her voice ── */
  let dhFrame = null, dhBad = 0, seg = null;
  const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  function dhOff(why){ if (S.dh === 'off') return; S.dh = 'off'; S.dhWhy = why || ''; if (seg){ clearTimeout(seg.timer); seg = null; } if (dhFrame){ dhFrame.remove(); dhFrame = null; } }
  function dhStart(){ if (S.dh !== 'idle') return; if ((D.dh || QS.get('rf-dh')) === 'off' || typeof WebAssembly !== 'object' || reduced()){ dhOff('not available'); return; }
    S.dh = 'loading'; dhFrame = document.createElement('iframe'); dhFrame.title = ''; dhFrame.setAttribute('aria-hidden', 'true'); dhFrame.tabIndex = -1; dhFrame.onerror = () => dhOff('load'); dhFrame.src = CFG.dh; pic.appendChild(dhFrame);
    setTimeout(() => { if (S.dh === 'loading') dhOff('timeout'); }, 20000); }
  window.addEventListener('message', e => { if (!dhFrame || e.source !== dhFrame.contentWindow || !e.data || e.data.rf !== 'dh') return; const m = e.data;
    if (m.t === 'ready' && S.dh === 'loading'){ S.dh = 'on'; dhFrame.classList.add('on'); setMouth('v0'); }
    else if (m.t === 'perf'){ S.dhMs = m.ms; dhBad = m.ms > CFG.DH_SLOW ? dhBad + 1 : 0; if (dhBad >= 2) dhOff('slow ' + Math.round(m.ms) + ' ms'); }
    else if (m.t === 'error' || (m.t === 'slow' && S.dh !== 'on')) dhOff(m.t + ' ' + (m.msg || '')); });
  function wav(parts, n){ const b = new Uint8Array(44 + n), v = new DataView(b.buffer), w = (o, t) => { for (let i = 0; i < t.length; i++) b[o + i] = t.charCodeAt(i); };
    w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n, true);
    let o = 44; for (const p of parts){ b.set(p, o); o += p.length; } return b.buffer; }
  /* her voice reaches the engine in pieces: each piece is handed over just as it starts to play, so lips and sound share one clock */
  function dhFeed(pcm, t){ if (S.dh !== 'on' || S.muted || !dhFrame) return; if (seg && !seg.sent){ seg.parts.push(pcm); seg.n += pcm.length; return; }
    const s = seg = { parts: [pcm], n: pcm.length, sent: false, timer: 0 };
    s.timer = setTimeout(() => { s.sent = true; if (S.dh !== 'on' || !dhFrame) return; const buf = wav(s.parts, s.n); try { dhFrame.contentWindow.postMessage({ rf: 'dh', t: 'wav', buf }, location.origin, [buf]); } catch (e) {} }, Math.max(0, (t - AC.currentTime) * 1000 - 40)); }
  function dhClear(){ if (seg){ clearTimeout(seg.timer); seg = null; } if (S.dh === 'on' && dhFrame) try { dhFrame.contentWindow.postMessage({ rf: 'dh', t: 'clear' }, location.origin); } catch (e) {} }
  /* the mouth pictures are fetched only when the visitor opens her (a closed widget costs one small picture) */
  let mouthsLoaded = false;
  function loadMouths(){ if (mouthsLoaded) return; mouthsLoaded = true; for (const s of S.shapes){ const im = new Image(); im.src = CFG.face + s.id + '.webp'; S.imgs[s.id] = im; }
    const bl = new Image(); bl.onload = () => views.forEach(v => v.bl.src = bl.src); bl.src = CFG.face + 'blink.webp'; }
  /* blink only while she is quiet (the blink picture has a closed mouth) */
  (function blink(){ setTimeout(() => { if (S.dh !== 'on' && performance.now() > S.talkUntil + 300 && S.cur === 'v0') views.forEach(v => { if (v.bl.src){ v.bl.style.opacity = '1'; setTimeout(() => v.bl.style.opacity = '0', 150); } }); blink(); }, 2600 + Math.random() * 3400); })();

  /* ── her voice: 16 kHz PCM chunks -> gapless playback; the same samples make the mouth track (10 ms steps, on the audio clock) ── */
  let AC = null, gain = null, playAt = 0, srcs = [];
  const audio = () => { if (!AC){ AC = new (window.AudioContext || window.webkitAudioContext)(); gain = AC.createGain(); gain.connect(AC.destination); gain.gain.value = S.muted ? 0 : 1; } if (AC.state === 'suspended') AC.resume().catch(() => {}); return AC; };
  let so = 0, sw = 0.5;
  function playChunk(b64){
    const ac = audio(), bin = atob(b64), n = bin.length >> 1; if (!n) return;
    const raw = new Uint8Array(n * 2); for (let i = 0; i < n * 2; i++) raw[i] = bin.charCodeAt(i);
    const f = new Float32Array(n); for (let i = 0; i < n; i++){ let v = raw[2 * i] | (raw[2 * i + 1] << 8); if (v > 32767) v -= 65536; f[i] = v / 32768; }
    const buf = ac.createBuffer(1, n, 16000); buf.getChannelData(0).set(f);
    const src = ac.createBufferSource(); src.buffer = buf; src.connect(gain);
    const t = Math.max(ac.currentTime + (S.dh === 'on' && !S.muted ? CFG.DH_LEAD : 0.06), playAt); src.start(t); dhFeed(raw, t); playAt = t + n / 16000; srcs.push(src); src.onended = () => { srcs = srcs.filter(x => x !== src); };
    S.talkUntil = performance.now() + (playAt - ac.currentTime) * 1000;
    /* mouth track for this chunk: loudness -> how open; bright vs dark sound (zero crossings) -> how wide */
    for (let s = 0; s + 160 <= n; s += 160){ let e = 0, z = 0; for (let i = s; i < s + 160; i++){ e += f[i] * f[i]; if (i > s && (f[i] >= 0) !== (f[i - 1] >= 0)) z++; }
      const db = 10 * Math.log10(e / 160 + 1e-9), voiced = db > -45;
      const to = voiced ? Math.min(1, Math.max(0, (db + 42) / 26)) : 0; so += (to - so) * (to > so ? 0.45 : 0.22);
      const tw = voiced ? Math.min(1, Math.max(0, (z - 6) / 34)) : 0.5; sw += (tw - sw) * 0.3;
      S.track.push([t + s / 16000, Math.min(1, so * S.boost), sw]); }
  }
  function stopAudio(){ for (const s of srcs){ try { s.stop(); } catch (e) {} } srcs = []; playAt = 0; S.track = []; S.talkUntil = 0; so = 0; dhClear(); }
  let talkOn = false;
  (function lips(){ requestAnimationFrame(lips); const pn = performance.now(), talk = S.open && !S.muted && !!AC && playAt - AC.currentTime > 0 && pn < S.talkUntil + 80;
    if (talk !== talkOn){ talkOn = talk; pic.classList.toggle('talk', talk); if (!S.mic) setState(talk ? T.talking : ''); }
    if (!AC || !S.shapes.length) return; const now = AC.currentTime; let cur = null;
    while (S.track.length && S.track[0][0] <= now) cur = S.track.shift();
    if (!cur){ if (!S.track.length && S.cur !== 'v0' && pn - S.since > CFG.HOLD) setMouth('v0'); return; }
    if (S.muted || S.dh === 'on') return; const id = pick(cur[1], cur[2]);
    if (id !== S.cur && pn - S.since >= CFG.HOLD && pn - S.lastSwap >= 1000 / CFG.MAXHZ) setMouth(id); })();

  /* ── the conversation ── */
  const setState = t => { stateEl.textContent = t; };
  function add(cls, text){ const d = document.createElement('div'); d.className = 'm ' + cls; d.textContent = text; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; }
  function waLink(extra){ const said = S.turns.filter(t => t[0] === 'u').slice(-4).map(t => '- ' + t[1]).join('\n');
    const txt = [T.waText, extra || (S.lead && S.lead.summary) || '', said ? T.asked + '\n' + said : ''].filter(Boolean).join('\n').slice(0, 900);
    return 'https://wa.me/' + CFG.wa + '?text=' + encodeURIComponent(txt); }
  const refreshWa = () => { waA.href = waLink(); };
  async function postLead(p){ const body = { name: p.name || 'Site visitor (no name given)', phone: p.contact || '', company: p.business || '', place: 'site assistant chat', source: 'site-assistant', language: p.language || (HE ? 'he' : 'en'),
      interest: p.interest || S.interest || 'unsure', summary: p.summary || '', page: location.href, conversation: S.turns.slice(-12).map(t => (t[0] === 'u' ? 'Visitor: ' : S.name + ': ') + t[1]).join('\n') };
    try { const r = await fetch(CFG.hook, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); return r.ok; } catch (e) { return false; } }
  function leadCard(p, ok){ S.lead = p; refreshWa(); const c = document.createElement('div'); c.className = 'lead';
    const s = document.createElement('span'); s.textContent = ok ? T.lead : T.leadFail; const a = document.createElement('a'); a.className = 'wa'; a.target = '_blank'; a.rel = 'noopener noreferrer';
    a.href = waLink([p.name, p.contact, p.business, p.summary].filter(Boolean).join(' | ')); a.textContent = T.leadWa; c.append(s, a); log.appendChild(c); log.scrollTop = log.scrollHeight; }
  function touch(){ S.lastAct = Date.now(); clearTimeout(S.idleT); S.idleT = setTimeout(checkIdle, 5000); }
  function checkIdle(){ if (!S.ws) return; const idle = Date.now() - S.lastAct, lim = S.voice ? CFG.idleVoiceMs : CFG.idleChatMs;
    if (Date.now() - S.t0 > CFG.totalMs){ hangup(); stopAudio(); if (!S.capped){ S.capped = true; add('s', T.cap); } return; }
    if (idle > lim){ hangup(); return; } S.idleT = setTimeout(checkIdle, 5000); }
  function hangup(){ stopMic(); const w = S.ws; S.ws = null; S.ready = false; if (w){ try { w.onclose = null; w.close(); } catch (e) {} } setState(''); }
  function fail(){ hangup(); if (S.down) return; S.down = true; add('h', T.down); noteBox.classList.add('on'); }
  function connect(){ if (S.ws) return; let got = false; S.t0 = S.t0 || Date.now();
    let w; try { w = new WebSocket('wss://api.elevenlabs.io/v1/convai/conversation?agent_id=' + encodeURIComponent(CFG.agent)); } catch (e) { fail(); return; }
    S.ws = w; const guard = setTimeout(() => { if (!got && S.ws === w) fail(); }, 12000);
    w.onopen = () => w.send(JSON.stringify(HE ? { type: 'conversation_initiation_client_data', conversation_config_override: { agent: { language: 'he' } } } : { type: 'conversation_initiation_client_data' }));
    w.onerror = () => { if (!got && S.ws === w){ clearTimeout(guard); fail(); } };
    w.onclose = () => { clearTimeout(guard); if (S.ws === w){ S.ws = null; S.ready = false; stopMic(); if (!got) fail(); } };
    w.onmessage = ev => { let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
      switch (m.type){
        case 'conversation_initiation_metadata': got = true; clearTimeout(guard); S.ready = true;
          if (S.turns.length) w.send(JSON.stringify({ type: 'contextual_update', text: 'Earlier in this same chat (you are continuing it, do not greet again):\n' + S.turns.slice(-10).map(t => (t[0] === 'u' ? 'Visitor: ' : 'You: ') + t[1]).join('\n') }));
          w.send(JSON.stringify({ type: 'contextual_update', text: 'The visitor is on the page ' + location.pathname + (HE ? '. The site is in Hebrew: answer only in Hebrew.' : '.') + (S.voice ? ' They are talking to you by voice.' : ' They are typing; your reply is also spoken aloud.') }));
          for (const t of S.pendingText.splice(0)) w.send(JSON.stringify({ type: 'user_message', text: t })); break;
        case 'ping': w.send(JSON.stringify({ type: 'pong', event_id: m.ping_event.event_id })); break;
        case 'audio': if (m.audio_event && m.audio_event.audio_base_64) playChunk(m.audio_event.audio_base_64); break;
        case 'interruption': stopAudio(); break;
        case 'agent_response': { const t = (m.agent_response_event.agent_response || '').trim(); if (t){ S.turns.push(['h', t]); add('h', t); refreshWa(); } setState(''); touch(); break; }
        case 'user_transcript': { const t = (m.user_transcription_event.user_transcript || '').trim(); if (t){ S.turns.push(['u', t]); add('u', t); refreshWa(); setState(T.think); touch(); } break; }
        case 'client_tool_call': { const c = m.client_tool_call; if (c.tool_name === 'save_lead'){ const p = c.parameters || {};
            postLead(p).then(ok => { leadCard(p, ok); if (S.ws === w) w.send(JSON.stringify({ type: 'client_tool_result', tool_call_id: c.tool_call_id, result: ok ? 'Saved. Refael has it.' : 'NOT delivered automatically. Do not say Refael has it. Tell the visitor to tap the WhatsApp button in the card that just appeared so Refael gets their details.', is_error: false })); });
          } else w.send(JSON.stringify({ type: 'client_tool_result', tool_call_id: c.tool_call_id, result: 'unknown tool', is_error: true })); break; }
      } };
  }
  function say(text){ text = String(text || '').trim().slice(0, 500); if (!text || S.down) return; if (S.capped){ add('s', T.cap); return; } audio();
    S.turns.push(['u', text]); add('u', text); refreshWa(); setState(T.think); touch(); stopAudio();
    if (S.ready && S.ws) S.ws.send(JSON.stringify({ type: 'user_message', text })); else { S.pendingText.push(text); connect(); } }

  /* ── voice mode: the mic as 16 kHz PCM chunks ── */
  async function startMic(){ if (S.mic || S.down || S.capped) return; audio();
    let stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } }); } catch (e) { add('s', T.micNo); return; }
    const mc = new (window.AudioContext || window.webkitAudioContext)(), node = mc.createMediaStreamSource(stream), proc = mc.createScriptProcessor(2048, 1, 1), mute = mc.createGain(); mute.gain.value = 0;
    const ratio = mc.sampleRate / 16000; let acc = 0, prev = 0;
    proc.onaudioprocess = e => { if (!S.ready || !S.ws) return; const x = e.inputBuffer.getChannelData(0), out = [];
      for (let i = 0; i < x.length; i++){ acc += 1; if (acc >= ratio){ acc -= ratio; out.push((x[i] + prev) / 2); } prev = x[i]; }      // simple average-of-two down-sample
      const b = new Uint8Array(out.length * 2); for (let i = 0; i < out.length; i++){ const v = Math.max(-1, Math.min(1, out[i])) * 32767 | 0; b[2 * i] = v & 255; b[2 * i + 1] = (v >> 8) & 255; }
      let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); S.ws.send(JSON.stringify({ user_audio_chunk: btoa(s) })); };
    node.connect(proc); proc.connect(mute); mute.connect(mc.destination);
    S.mic = { stream, mc, proc }; S.voice = true; micB.classList.add('on'); micB.setAttribute('aria-pressed', 'true'); micB.setAttribute('aria-label', T.micOff); setState(T.listening); touch();
    if (S.muted) toggleMute(); if (!S.ws) connect(); }
  function stopMic(){ const m = S.mic; if (!m) return; S.mic = null; S.voice = false; try { m.proc.disconnect(); m.stream.getTracks().forEach(t => t.stop()); m.mc.close(); } catch (e) {}
    micB.classList.remove('on'); micB.setAttribute('aria-pressed', 'false'); micB.setAttribute('aria-label', T.mic); setState(''); }
  function toggleMute(){ S.muted = !S.muted; if (gain) gain.gain.value = S.muted ? 0 : 1; muteB.innerHTML = S.muted ? SPKX : SPK; muteB.setAttribute('aria-pressed', String(S.muted)); muteB.setAttribute('aria-label', S.muted ? T.unmute : T.mute); if (S.muted) setMouth('v0'); }

  /* ── open / close, greeting ── */
  function intro(){ if (log.childElementCount) return; add('h', T.intro(nm())); const p = document.createElement('div'); p.className = 'presets';
    for (const [k, label] of T.p){ const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.dataset.k = k; b.onclick = () => { S.interest = k; p.remove(); say(T.ps[k]); }; p.appendChild(b); } log.appendChild(p); }
  function openPanel(){ if (S.open) return; S.open = true; panel.classList.add('on'); fab.hidden = true; bubble.classList.remove('on'); fab.setAttribute('aria-expanded', 'true'); applyLook(); audio(); refreshWa(); intro(); loadMouths(); dhStart();
    if (matchMedia('(min-width:480px)').matches) setTimeout(() => input.focus(), 50); }
  function closePanel(){ if (!S.open) return; S.open = false; panel.classList.remove('on'); fab.hidden = false; fab.setAttribute('aria-expanded', 'false'); applyLook(); stopAudio(); hangup(); fab.focus(); }
  fab.onclick = openPanel; $('.x').onclick = closePanel; muteB.onclick = toggleMute;
  micB.onclick = () => { if (S.mic){ stopMic(); hangup(); } else startMic(); };
  $('form.row').addEventListener('submit', e => { e.preventDefault(); const v = input.value; input.value = ''; say(v); });
  root.addEventListener('keydown', e => { if (e.key === 'Escape') closePanel(); });
  noteBox.querySelector('button').onclick = async () => { const ta = noteBox.querySelector('textarea'), v = ta.value.trim(); if (!v) return; const p = { contact: '', summary: v, interest: S.interest || 'unsure' };
    const ok = await postLead(p); noteBox.classList.remove('on'); add('s', ok ? T.noteOk : ''); leadCard(p, ok); };
  document.addEventListener('visibilitychange', () => { if (document.hidden && S.ws && !S.voice) hangup(); });
  window.addEventListener('pagehide', hangup);
  function greet(){ let seen = false; try { seen = sessionStorage.getItem('rf-hi') === '1'; sessionStorage.setItem('rf-hi', '1'); } catch (e) {}
    if (seen || S.open) return; applyLook(); bubble.textContent = T.hi(nm()); bubble.classList.add('on'); setTimeout(() => bubble.classList.remove('on'), 6500); }
  const boot = () => { document.body.appendChild(host); HE = langNow(); applyLook(); loadFace().then(() => setTimeout(greet, 2000));
    try { const s = document.createElement('style'); s.id = 'rf-hide-wa';   // Lia sits where the floating WhatsApp/LINE pill was (Refael 2026-12-18)
      s.textContent = 'a[aria-label="Talk to us on WhatsApp"],a[aria-label="\u05d3\u05d1\u05e8\u05d5 \u05d0\u05d9\u05ea\u05e0\u05d5 \u05d1\u05d5\u05d5\u05d0\u05d8\u05e1\u05d0\u05e4"],a[aria-label="\u0e04\u0e38\u0e22\u0e01\u0e31\u0e1a\u0e40\u0e23\u0e32\u0e17\u0e32\u0e07 LINE"]{display:none!important}';
      document.head.appendChild(s); } catch (e) {} };
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
  window.RefaelFace = { open: openPanel, close: closePanel, state: S };
})();
