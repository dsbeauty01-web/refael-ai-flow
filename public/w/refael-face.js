/* Refael.ai site assistant - a 96 px talking face that greets once, then stays quiet until tapped.
   No GPU: the lips are a small set of mouth pictures (face/v0..vN.webp + shapes.json) picked from her voice in the browser.
   Brain + voice: a hosted voice agent over one WebSocket (chat works with no microphone; voice mode adds the mic).
   Face pack contract (drop-in): face/poster.webp, face/v0..vN.webp, face/blink.webp, face/shapes.json {name, boost, shapes:[{id,open,width}]}.
   One file, no build step, no dependencies. Usage: <script src="/w/refael-face.js" defer></script>            (2026-12-17) */
(() => {
  if (window.__refaelFace) return; window.__refaelFace = true;
  const me = document.currentScript, BASE = (me && me.src ? me.src : location.href).replace(/[^/]*$/, '');
  const D = (me && me.dataset) || {};
  const CFG = {
    agent: D.agent || 'agent_8301ma2camr8ep68d2r3z19fdthb',
    wa: D.wa || '972533217125',
    hook: D.hook || 'https://rafa5555.app.n8n.cloud/webhook/lead-email',
    face: D.face || BASE + 'face/',
    idleChatMs: 75000, idleVoiceMs: 240000, totalMs: 600000,
    HOLD: 110, FADE: 110, MAXHZ: 8,
  };
  const HE = /^he/i.test(D.lang || new URLSearchParams(location.search).get('lang') || document.documentElement.lang || 'en');
  const RTL = HE || document.documentElement.dir === 'rtl';
  const T = HE ? {
    hi: n => `היי, אני ${n}, העוזרת הדיגיטלית של Refael. אני כאן אם צריך.`, ai: 'עוזרת AI', open: n => `לדבר עם ${n}`, close: 'סגירה', mute: 'השתקה', unmute: 'הפעלת קול',
    p: [['store', 'לחנות אונליין שלי'], ['services', 'לקליניקה / עסק שירות'], ['videos', 'סרטוני מגיש AI'], ['live', 'מכירה בלייב']],
    ps: { store: 'יש לי חנות אונליין. מה זה נותן וכמה זה עולה?', services: 'יש לי קליניקה או עסק שירות. מה זה נותן וכמה זה עולה?', videos: 'אני רוצה סרטונים עם מגיש AI. כמה זה עולה?', live: 'אני מוכר בלייב. איך עובדת מנחת AI?' },
    ph: 'כתבו שאלה…', send: 'שליחה', mic: 'דיבור (אנגלית)', micOff: 'סיום שיחה קולית', wa: 'וואטסאפ ל-Refael', lead: 'נשמר. Refael יחזור אליכם.', leadWa: 'לשלוח ל-Refael בוואטסאפ',
    think: '…', listening: 'מקשיבה…', down: 'אני לא מצליחה להתחבר כרגע. השאירו הודעה ו-Refael יחזור אליכם.', note: 'ההודעה שלכם + טלפון או מייל', noteSend: 'שליחה', noteOk: 'נשלח. תודה!',
    micNo: 'אין גישה למיקרופון. אפשר לכתוב כאן.', intro: n => `אני ${n}. שאלו אותי כל דבר, או בחרו:`, waText: 'היי Refael, דיברתי עם העוזרת באתר.',
  } : {
    hi: n => `Hi, I'm ${n}, Refael's AI assistant. I'm here if you need me.`, ai: 'AI assistant', open: n => `Talk to ${n}`, close: 'Close', mute: 'Mute her voice', unmute: 'Turn her voice on',
    p: [['store', 'For my online store'], ['services', 'For my clinic or service business'], ['videos', 'AI presenter videos'], ['live', 'Live selling']],
    ps: { store: 'I have an online store. What does it do and what does it cost?', services: 'I run a clinic or service business. What does it do and what does it cost?', videos: 'I want AI presenter videos. What does it cost?', live: 'I sell on live video. How does the AI host work?' },
    ph: 'Type a question…', send: 'Send', mic: 'Talk by voice', micOff: 'End voice chat', wa: 'WhatsApp Refael', lead: 'Saved. Refael will get back to you.', leadWa: 'Send it to Refael on WhatsApp',
    think: '…', listening: 'Listening…', down: "I can't connect right now. Leave a note and Refael will get back to you.", note: 'Your message + a phone or email', noteSend: 'Send', noteOk: 'Sent. Thank you!',
    micNo: 'No microphone access. You can type here instead.', intro: n => `I'm ${n}. Ask me anything, or pick one:`, waText: 'Hi Refael, I was chatting with your site assistant.',
  };
  const S = { name: 'Maya', shapes: [], imgs: {}, boost: 1.15, cur: 'v0', since: 0, lastSwap: 0, open: false, muted: false, ws: null, ready: false, voice: false, mic: null,
    turns: [], interest: '', lead: null, t0: 0, lastAct: 0, idleT: 0, pendingText: [], down: false, track: [], talkUntil: 0 };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ── DOM (shadow root: the host page's CSS cannot touch it, and it cannot touch the page) ── */
  const host = document.createElement('div'); host.id = 'refael-face'; host.style.cssText = 'position:fixed;z-index:2147483000;bottom:0;' + (RTL ? 'left:0' : 'right:0');
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>
:host{all:initial}*{box-sizing:border-box;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}
.wrap{position:fixed;bottom:max(16px,env(safe-area-inset-bottom));${RTL ? 'left' : 'right'}:max(16px,env(safe-area-inset-${RTL ? 'left' : 'right'}));display:flex;flex-direction:column;align-items:${RTL ? 'flex-start' : 'flex-end'};gap:10px;direction:${RTL ? 'rtl' : 'ltr'}}
.fab{width:96px;height:96px;border-radius:50%;border:3px solid #fff;padding:0;cursor:pointer;background:#e9edf2;box-shadow:0 8px 28px rgba(15,23,42,.28);position:relative;overflow:hidden;transition:transform .2s}
.fab:hover{transform:scale(1.04)}.fab:focus-visible,button:focus-visible,input:focus-visible,textarea:focus-visible{outline:3px solid #2563eb;outline-offset:2px}
.face{position:absolute;inset:0;border-radius:50%;overflow:hidden;background:#e9edf2}
.face img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.face .a{z-index:1}.face .b{z-index:2;opacity:0}.face .bl{z-index:3;opacity:0}
.breath{animation:br 4.6s ease-in-out infinite}@keyframes br{0%,100%{transform:scale(1)}50%{transform:scale(1.018) translateY(-.6%)}}
@media(prefers-reduced-motion:reduce){.breath{animation:none}.fab{transition:none}}
.dot{position:absolute;bottom:6px;${RTL ? 'left' : 'right'}:8px;width:14px;height:14px;border-radius:50%;background:#22c55e;border:2px solid #fff;z-index:5}
.bubble{max-width:240px;background:#fff;color:#0f172a;font-size:14.5px;line-height:1.4;padding:10px 13px;border-radius:14px;box-shadow:0 6px 22px rgba(15,23,42,.2);opacity:0;transform:translateY(6px);transition:opacity .35s,transform .35s;pointer-events:none}
.bubble.on{opacity:1;transform:none}
.panel{width:min(360px,calc(100vw - 24px));max-height:min(600px,calc(100vh - 32px));max-height:min(600px,calc(100dvh - 32px));background:#fff;color:#0f172a;border-radius:18px;box-shadow:0 18px 60px rgba(15,23,42,.35);display:none;flex-direction:column;overflow:hidden}
.panel.on{display:flex}
.head{display:flex;align-items:center;gap:12px;padding:12px;background:#0f172a;color:#fff}
.head .pic{width:96px;height:96px;flex:none;position:relative;border-radius:50%;border:2px solid #fff3;overflow:hidden}
.head .who{flex:1;min-width:0}.head b{display:block;font-size:17px}.tag{display:inline-block;margin-top:4px;font-size:11.5px;background:#fff2;border-radius:999px;padding:2px 8px}
.state{display:block;margin-top:5px;font-size:12px;color:#cbd5e1;min-height:15px}
.ib{width:40px;height:40px;border-radius:50%;border:0;background:#fff1;color:#fff;cursor:pointer;display:grid;place-items:center;flex:none}.ib:hover{background:#fff3}.ib svg{width:20px;height:20px}
.log{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px;background:#f8fafc;min-height:120px}
.m{max-width:86%;padding:9px 12px;border-radius:14px;font-size:14.5px;line-height:1.42;white-space:pre-wrap;overflow-wrap:anywhere}
.m.h{align-self:flex-start;background:#fff;border:1px solid #e2e8f0}.m.u{align-self:flex-end;background:#2563eb;color:#fff}.m.s{align-self:center;background:transparent;color:#64748b;font-size:12.5px;padding:2px}
.presets{display:flex;flex-wrap:wrap;gap:6px}.presets button{border:1px solid #cbd5e1;background:#fff;color:#0f172a;border-radius:999px;padding:9px 12px;font-size:13.5px;cursor:pointer;min-height:40px}.presets button:hover{border-color:#2563eb;color:#2563eb}
.lead{align-self:stretch;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:12px;padding:10px;font-size:13.5px;display:flex;flex-direction:column;gap:8px}
.wa{display:flex;align-items:center;justify-content:center;gap:8px;background:#25d366;color:#fff;text-decoration:none;font-weight:700;font-size:14.5px;border-radius:999px;padding:11px 14px;min-height:44px;border:0;cursor:pointer}
.foot{padding:10px 12px;border-top:1px solid #e2e8f0;display:flex;flex-direction:column;gap:8px;background:#fff}
.row{display:flex;gap:8px;align-items:center}
.row input,.note textarea{flex:1;min-width:0;font-size:16px;padding:11px 12px;border:1px solid #cbd5e1;border-radius:12px;color:#0f172a;background:#fff}
.sb{flex:none;width:44px;height:44px;border-radius:50%;border:0;background:#0f172a;color:#fff;cursor:pointer;display:grid;place-items:center}.sb svg{width:20px;height:20px}
.sb.mic.on{background:#dc2626;animation:pl 1.4s infinite}@keyframes pl{50%{box-shadow:0 0 0 8px #dc262633}}
.note{display:none;flex-direction:column;gap:8px}.note.on{display:flex}.note textarea{min-height:74px;resize:vertical;font-family:inherit}
.note button{align-self:flex-start;border:0;background:#0f172a;color:#fff;border-radius:999px;padding:10px 18px;font-size:14.5px;cursor:pointer;min-height:44px}
[hidden]{display:none!important}
</style>
<div class="wrap">
  <div class="panel" role="dialog" aria-label="${esc(T.ai)}">
    <div class="head"><div class="pic"><div class="face breath" data-f="p"></div></div>
      <div class="who"><b class="nm"></b><span class="tag">${esc(T.ai)}</span><span class="state" aria-live="polite"></span></div>
      <button class="ib mute" aria-label="${esc(T.mute)}" aria-pressed="false"></button><button class="ib x" aria-label="${esc(T.close)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
    <div class="log" aria-live="polite"></div>
    <div class="foot">
      <div class="note"><textarea aria-label="${esc(T.note)}" placeholder="${esc(T.note)}"></textarea><button type="button">${esc(T.noteSend)}</button></div>
      <form class="row"><input type="text" aria-label="${esc(T.ph)}" placeholder="${esc(T.ph)}" autocomplete="off" maxlength="500" id="rf-in">
        <button class="sb mic" type="button" aria-label="${esc(T.mic)}" aria-pressed="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/></svg></button>
        <button class="sb" type="submit" aria-label="${esc(T.send)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form>
      <a class="wa" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.5 8.5 0 01-12.6 7.4L3 20.5l1.7-5A8.5 8.5 0 1121 11.5z"/></svg><span>${esc(T.wa)}</span></a>
    </div>
  </div>
  <div class="bubble" role="status"></div>
  <button class="fab" aria-haspopup="dialog" aria-expanded="false"><div class="face breath" data-f="f"></div><span class="dot" aria-hidden="true"></span></button>
</div>`;
  const $ = s => root.querySelector(s);
  const panel = $('.panel'), fab = $('.fab'), bubble = $('.bubble'), log = $('.log'), input = $('#rf-in'), micB = $('.mic'), muteB = $('.mute'), stateEl = $('.state'), waA = $('.wa'), noteBox = $('.note');
  const SPK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 010 7"/></svg>';
  const SPKX = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
  muteB.innerHTML = SPK;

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
      for (const s of S.shapes){ const im = new Image(); im.src = CFG.face + s.id + '.webp'; S.imgs[s.id] = im; }
      const bl = new Image(); bl.onload = () => views.forEach(v => v.bl.src = bl.src); bl.src = CFG.face + 'blink.webp';
      if (S.imgs.v0) views.forEach(v => v.a.src = S.imgs.v0.src);
    } catch (e) { /* the poster stays; she still chats */ }
    $('.nm').textContent = S.name; fab.setAttribute('aria-label', T.open(S.name));
  }
  /* blink only while she is quiet (the blink picture has a closed mouth) */
  (function blink(){ setTimeout(() => { if (performance.now() > S.talkUntil + 300 && S.cur === 'v0') views.forEach(v => { if (v.bl.src){ v.bl.style.opacity = '1'; setTimeout(() => v.bl.style.opacity = '0', 150); } }); blink(); }, 2600 + Math.random() * 3400); })();

  /* ── her voice: 16 kHz PCM chunks -> gapless playback; the same samples make the mouth track (10 ms steps, on the audio clock) ── */
  let AC = null, gain = null, playAt = 0, srcs = [];
  const audio = () => { if (!AC){ AC = new (window.AudioContext || window.webkitAudioContext)(); gain = AC.createGain(); gain.connect(AC.destination); gain.gain.value = S.muted ? 0 : 1; } if (AC.state === 'suspended') AC.resume().catch(() => {}); return AC; };
  let so = 0, sw = 0.5;
  function playChunk(b64){
    const ac = audio(), bin = atob(b64), n = bin.length >> 1; if (!n) return;
    const f = new Float32Array(n); for (let i = 0; i < n; i++){ let v = bin.charCodeAt(2 * i) | (bin.charCodeAt(2 * i + 1) << 8); if (v > 32767) v -= 65536; f[i] = v / 32768; }
    const buf = ac.createBuffer(1, n, 16000); buf.getChannelData(0).set(f);
    const src = ac.createBufferSource(); src.buffer = buf; src.connect(gain);
    const t = Math.max(ac.currentTime + 0.06, playAt); src.start(t); playAt = t + n / 16000; srcs.push(src); src.onended = () => { srcs = srcs.filter(x => x !== src); };
    S.talkUntil = performance.now() + (playAt - ac.currentTime) * 1000;
    /* mouth track for this chunk: loudness -> how open; bright vs dark sound (zero crossings) -> how wide */
    for (let s = 0; s + 160 <= n; s += 160){ let e = 0, z = 0; for (let i = s; i < s + 160; i++){ e += f[i] * f[i]; if (i > s && (f[i] >= 0) !== (f[i - 1] >= 0)) z++; }
      const db = 10 * Math.log10(e / 160 + 1e-9), voiced = db > -45;
      const to = voiced ? Math.min(1, Math.max(0, (db + 42) / 26)) : 0; so += (to - so) * (to > so ? 0.45 : 0.22);
      const tw = voiced ? Math.min(1, Math.max(0, (z - 6) / 34)) : 0.5; sw += (tw - sw) * 0.3;
      S.track.push([t + s / 16000, Math.min(1, so * S.boost), sw]); }
    setState('');
  }
  function stopAudio(){ for (const s of srcs){ try { s.stop(); } catch (e) {} } srcs = []; playAt = 0; S.track = []; S.talkUntil = 0; so = 0; }
  (function lips(){ requestAnimationFrame(lips); if (!AC || !S.shapes.length) return; const now = AC.currentTime, pn = performance.now(); let cur = null;
    while (S.track.length && S.track[0][0] <= now) cur = S.track.shift();
    if (!cur){ if (!S.track.length && S.cur !== 'v0' && pn - S.since > CFG.HOLD) setMouth('v0'); return; }
    if (S.muted) return; const id = pick(cur[1], cur[2]);
    if (id !== S.cur && pn - S.since >= CFG.HOLD && pn - S.lastSwap >= 1000 / CFG.MAXHZ) setMouth(id); })();

  /* ── the conversation ── */
  const setState = t => { stateEl.textContent = t; };
  function add(cls, text){ const d = document.createElement('div'); d.className = 'm ' + cls; d.textContent = text; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; }
  function waLink(extra){ const said = S.turns.filter(t => t[0] === 'u').slice(-4).map(t => '- ' + t[1]).join('\n');
    const txt = [T.waText, extra || (S.lead && S.lead.summary) || '', said ? (HE ? 'מה שכתבתי:' : 'What I asked:') + '\n' + said : ''].filter(Boolean).join('\n').slice(0, 900);
    return 'https://wa.me/' + CFG.wa + '?text=' + encodeURIComponent(txt); }
  const refreshWa = () => { waA.href = waLink(); };
  async function postLead(p){ const body = { name: p.name || '', phone: p.contact || '', company: p.business || '', place: 'site assistant chat', source: 'site-assistant', language: p.language || (HE ? 'he' : 'en'),
      interest: p.interest || S.interest || 'unsure', summary: p.summary || '', page: location.href, conversation: S.turns.slice(-12).map(t => (t[0] === 'u' ? 'Visitor: ' : 'Maya: ') + t[1]).join('\n') };
    try { const r = await fetch(CFG.hook, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); return r.ok; } catch (e) { return false; } }
  function leadCard(p, ok){ S.lead = p; refreshWa(); const c = document.createElement('div'); c.className = 'lead';
    const s = document.createElement('span'); s.textContent = ok ? T.lead : T.leadWa + ':'; const a = document.createElement('a'); a.className = 'wa'; a.target = '_blank'; a.rel = 'noopener noreferrer';
    a.href = waLink([p.name, p.contact, p.business, p.summary].filter(Boolean).join(' | ')); a.textContent = T.leadWa; c.append(s, a); log.appendChild(c); log.scrollTop = log.scrollHeight; }
  function touch(){ S.lastAct = Date.now(); clearTimeout(S.idleT); S.idleT = setTimeout(checkIdle, 5000); }
  function checkIdle(){ if (!S.ws) return; const idle = Date.now() - S.lastAct, lim = S.voice ? CFG.idleVoiceMs : CFG.idleChatMs;
    if (idle > lim || Date.now() - S.t0 > CFG.totalMs){ hangup(); return; } S.idleT = setTimeout(checkIdle, 5000); }
  function hangup(){ stopMic(); const w = S.ws; S.ws = null; S.ready = false; if (w){ try { w.onclose = null; w.close(); } catch (e) {} } setState(''); }
  function fail(){ hangup(); if (S.down) return; S.down = true; add('h', T.down); noteBox.classList.add('on'); }
  function connect(){ if (S.ws) return; let got = false; S.t0 = S.t0 || Date.now();
    let w; try { w = new WebSocket('wss://api.elevenlabs.io/v1/convai/conversation?agent_id=' + encodeURIComponent(CFG.agent)); } catch (e) { fail(); return; }
    S.ws = w; const guard = setTimeout(() => { if (!got && S.ws === w) fail(); }, 12000);
    w.onopen = () => w.send(JSON.stringify({ type: 'conversation_initiation_client_data' }));
    w.onerror = () => { if (!got && S.ws === w){ clearTimeout(guard); fail(); } };
    w.onclose = () => { clearTimeout(guard); if (S.ws === w){ S.ws = null; S.ready = false; stopMic(); if (!got) fail(); } };
    w.onmessage = ev => { let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
      switch (m.type){
        case 'conversation_initiation_metadata': got = true; clearTimeout(guard); S.ready = true;
          if (S.turns.length) w.send(JSON.stringify({ type: 'contextual_update', text: 'Earlier in this same chat (you are continuing it, do not greet again):\n' + S.turns.slice(-10).map(t => (t[0] === 'u' ? 'Visitor: ' : 'You: ') + t[1]).join('\n') }));
          w.send(JSON.stringify({ type: 'contextual_update', text: 'The visitor is on the page ' + location.pathname + (HE ? ' in Hebrew.' : '.') + (S.voice ? ' They are talking to you by voice.' : ' They are typing; your reply is also spoken aloud.') }));
          for (const t of S.pendingText.splice(0)) w.send(JSON.stringify({ type: 'user_message', text: t })); break;
        case 'ping': w.send(JSON.stringify({ type: 'pong', event_id: m.ping_event.event_id })); break;
        case 'audio': if (m.audio_event && m.audio_event.audio_base_64) playChunk(m.audio_event.audio_base_64); break;
        case 'interruption': stopAudio(); break;
        case 'agent_response': { const t = (m.agent_response_event.agent_response || '').trim(); if (t){ S.turns.push(['h', t]); add('h', t); refreshWa(); } setState(''); touch(); break; }
        case 'user_transcript': { const t = (m.user_transcription_event.user_transcript || '').trim(); if (t){ S.turns.push(['u', t]); add('u', t); refreshWa(); setState(T.think); touch(); } break; }
        case 'client_tool_call': { const c = m.client_tool_call; if (c.tool_name === 'save_lead'){ const p = c.parameters || {};
            postLead(p).then(ok => { leadCard(p, ok); if (S.ws === w) w.send(JSON.stringify({ type: 'client_tool_result', tool_call_id: c.tool_call_id, result: ok ? 'Saved. Refael has it.' : 'Saved in the chat; ask them to tap the WhatsApp button so Refael gets it.', is_error: false })); });
          } else w.send(JSON.stringify({ type: 'client_tool_result', tool_call_id: c.tool_call_id, result: 'unknown tool', is_error: true })); break; }
      } };
  }
  function say(text){ text = String(text || '').trim().slice(0, 500); if (!text || S.down) return; audio();
    S.turns.push(['u', text]); add('u', text); refreshWa(); setState(T.think); touch(); stopAudio();
    if (S.ready && S.ws) S.ws.send(JSON.stringify({ type: 'user_message', text })); else { S.pendingText.push(text); connect(); } }

  /* ── voice mode: the mic as 16 kHz PCM chunks ── */
  async function startMic(){ if (S.mic || S.down) return; audio();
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
  function openPanel(){ if (S.open) return; S.open = true; panel.classList.add('on'); fab.hidden = true; bubble.classList.remove('on'); fab.setAttribute('aria-expanded', 'true'); audio(); refreshWa();
    if (!log.childElementCount){ add('h', T.intro(S.name)); const p = document.createElement('div'); p.className = 'presets';
      for (const [k, label] of T.p){ const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.dataset.k = k; b.onclick = () => { S.interest = k; p.remove(); say(T.ps[k]); }; p.appendChild(b); } log.appendChild(p); }
    setTimeout(() => input.focus(), 50); }
  function closePanel(){ if (!S.open) return; S.open = false; panel.classList.remove('on'); fab.hidden = false; fab.setAttribute('aria-expanded', 'false'); stopAudio(); hangup(); fab.focus(); }
  fab.onclick = openPanel; $('.x').onclick = closePanel; muteB.onclick = toggleMute;
  micB.onclick = () => { if (S.mic){ stopMic(); hangup(); } else startMic(); };
  $('form.row').addEventListener('submit', e => { e.preventDefault(); const v = input.value; input.value = ''; say(v); });
  root.addEventListener('keydown', e => { if (e.key === 'Escape') closePanel(); });
  noteBox.querySelector('button').onclick = async () => { const ta = noteBox.querySelector('textarea'), v = ta.value.trim(); if (!v) return; const p = { contact: '', summary: v, interest: S.interest || 'unsure' };
    const ok = await postLead(p); noteBox.classList.remove('on'); add('s', ok ? T.noteOk : ''); leadCard(p, ok); };
  document.addEventListener('visibilitychange', () => { if (document.hidden && S.ws && !S.voice) hangup(); });
  window.addEventListener('pagehide', hangup);
  function greet(){ let seen = false; try { seen = sessionStorage.getItem('rf-hi') === '1'; sessionStorage.setItem('rf-hi', '1'); } catch (e) {}
    if (seen || S.open) return; bubble.textContent = T.hi(S.name); bubble.classList.add('on'); setTimeout(() => bubble.classList.remove('on'), 6500); }
  const boot = () => { document.body.appendChild(host); loadFace().then(() => setTimeout(greet, 2000)); };
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
  window.RefaelFace = { open: openPanel, close: closePanel, state: S };
})();
