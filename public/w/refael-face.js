/* Refael.ai site assistant - a 96 px talking face that greets once, then stays quiet until tapped.
   No GPU: the lips are a small set of mouth pictures (face/v0..vN.webp + shapes.json) picked from her voice in the browser.
   Brain + voice: a hosted voice agent over one WebSocket (chat works with no microphone; voice mode adds the mic).
   Face pack contract (drop-in): face/poster.webp, face/v0..vN.webp, face/blink.webp, face/shapes.json {name, boost, shapes:[{id,open,width}]}.
   One file, no build step, no dependencies. Usage: <script src="/w/refael-face.js" defer></script>            (2026-12-17) */
/* Refael.ai site assistant "Lia" v3 - a small talking face (92 px laptop, 76 px phone) that greets once, then stays quiet until tapped.
   Order of things: her voice first, the words second, the lips last (the lips only follow the sound and can never hold it back).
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
    autoMs: +(D.autoMs || QS.get('rf-automs') || 8000), idleChatMs: 8000, idleVoiceMs: 45000, totalMs: 600000, hookMs: 3000, replyMs: 14000,       // the line closes 8 s after she finishes (reopens by itself in ~0.2 s); voice 45 s quiet; 10 min per visit
    HOLD: 110, FADE: 110, MAXHZ: 8, DH_LEAD: 0.14, DH_SLOW: 40,
  };
  /* Language (2026-12-20): an explicit choice wins (data-lang, ?lang=, or the site's own language toggle, which it keeps in
     localStorage 'refael_lang'); with no choice, visitors in Israel get Hebrew and everyone else English. Israel = the device's
     time zone is Asia/Jerusalem, or the browser's language is Hebrew. No network call, works offline, nothing leaves the browser. */
  const IN_IL = (() => { try { if (/^Asia\/(Jerusalem|Tel_Aviv)$/.test(Intl.DateTimeFormat().resolvedOptions().timeZone || '')) return true; } catch (e) {}
    try { return [].concat(navigator.languages || [], navigator.language || []).some(l => /^(he|iw)\b/i.test(l)); } catch (e) { return false; } })();
  const pickedLang = () => { const q = D.lang || QS.get('lang'); if (q) return q; try { return localStorage.getItem('refael_lang') || ''; } catch (e) { return ''; } };
  /* 2026-12-23 (Refael): the language follows the visitor's LOCATION, read from the address they connect from. The site's own host answers
     /cdn-cgi/trace with the country (loc=IL); no outside service, nothing stored about the address. Order: an explicit choice (toggle,
     ?lang=) > Israel or a Hebrew browser = Hebrew > everyone else English. If the country does not arrive in 1.5 s: the time-zone rule. ?rf-loc=IL tests it. */
  let LOC = (QS.get('rf-loc') || '').toUpperCase();
  const HE_BROWSER = (() => { try { return [].concat(navigator.languages || [], navigator.language || []).some(l => /^(he|iw)\b/i.test(l)); } catch (e) { return false; } })();
  const inIL = () => LOC ? LOC === 'IL' : IN_IL;
  const whereAmI = () => LOC ? Promise.resolve() : Promise.race([fetch('/cdn-cgi/trace', { cache: 'no-store' }).then(r => r.ok ? r.text() : '').then(x => { const m = /^loc=([A-Z]{2})$/m.exec(x); if (m && m[1] !== 'XX') LOC = m[1]; }).catch(() => {}), new Promise(r => setTimeout(r, 1500))]);
  const langNow = () => { const p = pickedLang(); return p ? /^he/i.test(p) : (inIL() || HE_BROWSER); };
  const thNow = () => { const p = pickedLang(); return p ? /^th/i.test(p) : (LOC === 'TH' && !HE_BROWSER); };      // Thailand = Thai (Refael 2026-12-23); a chosen language or a Hebrew browser wins
  /* Where the visitor came from (2026-12-20): ?src=, utm_campaign, utm_content or utm_source, kept for the whole visit.
     heygen = a post with an AI presenter video; avatar = a post about talking avatars for businesses; anything else = default. */
  const SEG = (() => { let s = ''; const raw = ['src', 'utm_campaign', 'utm_content', 'utm_source'].map(k => QS.get(k) || '').join(' ').toLowerCase();
    if (/heygen|presenter|video/.test(raw)) s = 'heygen'; else if (/avatar|face/.test(raw)) s = 'avatar';
    try { if (s) sessionStorage.setItem('rf-seg', s); else s = sessionStorage.getItem('rf-seg') || ''; } catch (e) {}
    return s || 'default'; })();
  const darkNow = () => { const t = D.theme || QS.get('rf-theme'); if (t) return t === 'dark'; const h = document.documentElement, b = document.body;
    return h.classList.contains('dark') || (b && b.classList.contains('dark')) || h.dataset.theme === 'dark'; };
  const L = { he: {
    nm: 'ליה', hi: n => `היי, אני ${n}, עוזרת AI. אפשר לשאול אותי כל דבר, אם בא לכם.`, ai: 'עוזרת AI', open: n => `לדבר עם ${n}`, close: 'סגירה', mute: 'השתקה', unmute: 'הפעלת קול',
    p: [['store', 'חנות אונליין'], ['services', 'קליניקה / עסק שירות']],
    seg: { heygen: { hi: n => `ראיתם את הסרטון? אני ${n}, ואפשר להכין לכם סרטון כזה. שאלו אותי איך.`, intro: n => `אני ${n}, עוזרת AI. סרטון עם מגיש AI, בשביל מה הוא?`, p: [['videos', 'סרטון עם מגיש AI'], ['store', 'חנות אונליין']] },
      avatar: { hi: n => `היי, אני ${n}. רוצים אווטאר מדבר לעסק שלכם? אפשר לשאול אותי הכול.`, intro: n => `אני ${n}, אווטאר AI כמו זה שתקבלו. איזה עסק יש לכם?` } },
    ps: { store: 'יש לי חנות אונליין. מה זה נותן וכמה זה עולה?', services: 'יש לי קליניקה או עסק שירות. מה זה נותן וכמה זה עולה?', videos: 'מעניין אותי סרטונים עם מגיש AI. כמה זה עולה?', live: 'יש לי מכירות בלייב. איך עובדת מנחת AI?' },
    ph: 'אפשר לשאול כל דבר…', send: 'שליחה', mic: 'דיבור בקול', micOff: 'סיום הקלטה', tapStop: '(לחיצה לסיום)', slow: 'זה לקח יותר מדי זמן. אפשר לנסות שוב, או לכתוב ל-Refael בוואטסאפ.', wa: 'וואטסאפ ל-Refael', lead: 'רשמתי. לחיצה אחת, וזה אצל Refael בוואטסאפ:', leadWa: 'לשלוח ל-Refael בוואטסאפ',
    think: 'כותבת…', listening: 'מקשיבה…', talking: 'מדברת…', down: 'לא מצליחה להתחבר כרגע. אפשר להשאיר הודעה ו-Refael יחזור אליכם.', note: 'ההודעה שלכם + טלפון או מייל', noteSend: 'שליחה', noteOk: 'נשלח. תודה!',
    hook: { heygen: 'רוצים סרטון כמו זה שראיתם? ספרו לי את הרעיון, ואגיד לכם מחיר.', avatar: 'רוצים אווטאר מדבר כמוני באתר שלכם? איזה עסק יש לכם?',
      stores: 'רוצים אותי גם בחנות שלכם? אני עונה לקונים ומוסיפה לעגלה. מה אתם מוכרים?', services: 'רוצים אותי באתר שלכם, עונה ללקוחות גם בערב? איזה עסק יש לכם?',
      live: 'מוכרים בלייב? אני יכולה להנחות איתכם. איפה אתם עושים לייב?', def: 'היי, אני ליה. איזה עסק יש לכם? אגיד לכם בשורה אחת מה מתאים.' },
    chips: [['price', 'מחיר', 'כמה זה עולה?'], ['show', 'תראי לי', 'תראי לי איך זה עובד.'], ['no', 'לא עכשיו']],
    micNo: 'אין גישה למיקרופון. אפשר לכתוב כאן.', intro: n => `אני ${n}, עוזרת AI. איזה עסק יש לכם?`, waText: 'היי Refael, דיברתי עם העוזרת באתר.', asked: 'מה שכתבתי:', cap: 'דיברנו הרבה :) להמשך אפשר לכתוב ל-Refael בוואטסאפ.',
  }, en: {
    hi: n => `Hi, I'm ${n}, an AI assistant. Ask me anything if you'd like.`, ai: 'AI assistant', open: n => `Talk to ${n}`, close: 'Close', mute: 'Mute her voice', unmute: 'Turn her voice on',
    p: [['store', 'Online store'], ['services', 'Clinic / service business']],
    seg: { heygen: { hi: n => `Saw the video? I'm ${n}, and I can get you one like it. Ask me how.`, intro: n => `I'm ${n}, an AI assistant. An AI presenter video: what is it for?`, p: [['videos', 'AI presenter video'], ['store', 'Online store']] },
      avatar: { hi: n => `Hi, I'm ${n}. Want a talking avatar for your business? Ask me anything.`, intro: n => `I'm ${n}, an AI avatar like the one you'd get. What kind of business do you have?` } },
    ps: { store: 'I have an online store. What does it do and what does it cost?', services: 'I run a clinic or service business. What does it do and what does it cost?', videos: 'I want AI presenter videos. What does it cost?', live: 'I sell on live video. How does the AI host work?' },
    ph: 'Ask anything…', send: 'Send', mic: 'Talk by voice', micOff: 'Stop listening', tapStop: '(tap to stop)', slow: 'That took too long. Please try again, or message Refael on WhatsApp.', wa: 'WhatsApp Refael', lead: 'Got it. One tap sends it to Refael on WhatsApp:', leadWa: 'Send to Refael on WhatsApp',
    think: 'Typing…', listening: 'Listening…', talking: 'Speaking…', down: "I can't connect right now. Leave a note and Refael will get back to you.", note: 'Your message + a phone or email', noteSend: 'Send', noteOk: 'Sent. Thank you!',
    hook: { heygen: "Want a video like the one you saw? Tell me your idea and I'll give you a price.", avatar: "Want a talking avatar like me on your site? What's your business?",
      stores: 'Want me on your store too? I answer shoppers and add to their cart. What do you sell?', services: 'Want me on your site, answering clients even in the evening? What kind of business is it?',
      live: 'Selling on live video? I can host it with you. Where do you go live?', def: "Hi, I'm Lia. What's your business? I'll tell you in one line what fits." },
    chips: [['price', 'Price', 'How much does it cost?'], ['show', 'Show me', 'Show me how it works.'], ['no', 'Not now']],
    micNo: 'No microphone access. You can type here instead.', intro: n => `I'm ${n}, an AI assistant. What kind of business do you have?`, waText: 'Hi Refael, I was chatting with your site assistant.', asked: 'What I asked:', cap: 'We have talked a lot :) To keep going, message Refael on WhatsApp.',
  } };
  L.th = Object.assign({}, L.en, { nm: 'เลีย', hi: n => `สวัสดีค่ะ ฉันชื่อ${n} ผู้ช่วย AI ค่ะ ถามได้เลยนะคะ (English is fine too)`, ai: 'ผู้ช่วย AI', open: n => `คุยกับ${n}`, close: 'ปิด', mute: 'ปิดเสียง', unmute: 'เปิดเสียง',
    p: [['store', 'ร้านค้าออนไลน์'], ['services', 'คลินิก / ธุรกิจบริการ']], seg: {},
    ps: { store: 'ฉันมีร้านค้าออนไลน์ ช่วยอะไรได้บ้าง และราคาเท่าไหร่', services: 'ฉันมีคลินิกหรือธุรกิจบริการ ช่วยอะไรได้บ้าง และราคาเท่าไหร่', videos: 'สนใจวิดีโอพิธีกร AI ราคาเท่าไหร่', live: 'ฉันไลฟ์ขายของ พิธีกร AI ทำงานยังไง' },
    ph: 'ถามได้เลย…', send: 'ส่ง', mic: 'คุยด้วยเสียง', micOff: 'หยุดฟัง', tapStop: '(แตะเพื่อหยุด)', slow: 'ใช้เวลานานเกินไป ลองใหม่อีกครั้ง หรือส่งข้อความหา Refael ทาง WhatsApp', lead: 'ได้แล้วค่ะ แตะครั้งเดียวเพื่อส่งให้ Refael ทาง WhatsApp:', leadWa: 'ส่งให้ Refael ทาง WhatsApp',
    think: 'กำลังพิมพ์…', listening: 'กำลังฟัง…', talking: 'กำลังพูด…', down: 'ตอนนี้เชื่อมต่อไม่ได้ ฝากข้อความไว้ แล้ว Refael จะติดต่อกลับค่ะ', note: 'ข้อความ + เบอร์โทรหรืออีเมล', noteSend: 'ส่ง', noteOk: 'ส่งแล้ว ขอบคุณค่ะ',
    hook: { def: 'สวัสดีค่ะ ฉันชื่อเลีย คุณทำธุรกิจอะไรคะ เดี๋ยวบอกสั้นๆ ว่าอะไรเหมาะกับคุณ', heygen: 'อยากได้วิดีโอแบบที่เพิ่งดูไหมคะ เล่าไอเดียมา เดี๋ยวบอกราคาให้ค่ะ', avatar: 'อยากมีอวาตาร์พูดได้แบบฉันบนเว็บของคุณไหมคะ คุณทำธุรกิจอะไรคะ', live: 'ไลฟ์ขายของอยู่ไหมคะ ฉันช่วยเป็นพิธีกรได้ คุณไลฟ์ที่ไหนคะ' },
    chips: [['price', 'ราคา', 'ราคาเท่าไหร่คะ'], ['show', 'ขอดูตัวอย่าง', 'ขอดูหน่อยว่าทำงานยังไง'], ['no', 'ไว้ก่อน']],
    micNo: 'เปิดไมโครโฟนไม่ได้ พิมพ์ที่นี่ได้เลยค่ะ', intro: n => `ฉันชื่อ${n} ผู้ช่วย AI ค่ะ คุณทำธุรกิจอะไรคะ` });
  let HE = langNow(), TH = thNow(), T = L[HE ? 'he' : TH ? 'th' : 'en'];
  const S = { name: 'Lia', shapes: [], imgs: {}, boost: 1.2, cur: 'v0', since: 0, lastSwap: 0, open: false, muted: false, ws: null, ready: false, voice: false, mic: null,
    turns: [], interest: '', lead: null, t0: 0, lastAct: 0, idleT: 0, pendingText: [], waitUntil: 0, replyT: 0, cid: '', leadEl: null, down: false, capped: false, track: [], talkUntil: 0, dh: 'idle', dhMs: 0, dhWhy: '' };
  const nm = () => T.nm || S.name;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ── DOM (shadow root: the host page's CSS cannot touch it, and it cannot touch the page) ── */
  const host = document.createElement('div'); host.id = 'refael-face'; host.style.cssText = 'position:fixed;z-index:2147483000;bottom:0;right:0';
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>
:host{all:initial}*{box-sizing:border-box;font-family:Inter,"Inter Tight",Heebo,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}
.wrap{--bg:#fff;--soft:hsl(220 20% 97%);--ink:hsl(214 17% 8%);--mut:hsl(215 12% 38%);--line:hsl(220 13.6% 91.4%);--pri:hsl(174.32 76% 24.51%);--pri-ink:#fff;--glow:hsl(174 76% 30% / .45);--shadow:0 16px 48px rgba(15,23,42,.2),0 2px 8px rgba(15,23,42,.08);
  position:fixed;bottom:max(16px,env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:10px;color:var(--ink)}
.wrap.dark{--bg:hsl(228 32% 10%);--soft:hsl(228 40% 6%);--ink:hsl(220 20% 96%);--mut:hsl(220 12% 70%);--line:hsl(228 20% 20%);--pri:hsl(40 90% 60%);--pri-ink:hsl(228 40% 6%);--glow:hsl(40 90% 60% / .5);--shadow:0 16px 48px rgba(0,0,0,.6),0 0 0 1px hsl(228 20% 20%)}
.wrap.ltr{right:max(16px,env(safe-area-inset-right));align-items:flex-end;direction:ltr}.wrap.rtl{left:max(16px,env(safe-area-inset-left));align-items:flex-end;direction:rtl}
.wrap.rtl *{font-family:Heebo,Inter,system-ui,-apple-system,"Segoe UI",Arial,sans-serif}
button,a{-webkit-tap-highlight-color:transparent}
.fab{width:92px;height:92px;border-radius:50%;border:0;padding:0;cursor:pointer;background:var(--soft);box-shadow:0 0 0 3px var(--bg),0 0 0 5px var(--pri),0 10px 28px rgba(15,23,42,.26);position:relative;transition:transform .2s}
.fab:hover{transform:scale(1.04)}.fab:focus-visible,button:focus-visible,a:focus-visible{outline:3px solid var(--pri);outline-offset:2px}
.face{position:absolute;inset:0;border-radius:50%;overflow:hidden;background:var(--soft)}
.face img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.face .a{z-index:1}.face .b{z-index:2;opacity:0}.face .bl{z-index:3;opacity:0}
.breath{animation:br 4.6s ease-in-out infinite}@keyframes br{0%,100%{transform:scale(1)}50%{transform:scale(1.018) translateY(-.6%)}}
.dot{position:absolute;bottom:3px;inset-inline-end:5px;width:15px;height:15px;border-radius:50%;background:#16a34a;border:3px solid var(--bg);z-index:5}
.bubble{max-width:236px;background:var(--bg);color:var(--ink);font-size:14px;line-height:1.45;padding:10px 13px;border-radius:16px;border-end-end-radius:6px;box-shadow:var(--shadow);opacity:0;transform:translateY(6px);transition:opacity .35s,transform .35s;pointer-events:none}
.bubble.on{opacity:1;transform:none}.sheet .bubble{display:none}
.hook{position:relative;width:min(300px,calc(100vw - 32px));background:var(--bg);color:var(--ink);border-radius:18px;border-end-end-radius:6px;box-shadow:var(--shadow);padding:12px 12px 12px 14px;display:flex;flex-direction:column;gap:10px;animation:in .25s ease-out}
.rtl .hook{border-end-end-radius:18px;border-end-start-radius:6px;padding:12px 14px 12px 12px}
.hook .hn{font-size:12.5px;font-weight:600;color:var(--mut);padding-inline-end:30px}.hook .hm{font-size:15px;line-height:1.45;cursor:pointer;padding-inline-end:22px}
.hook .hx{position:absolute;top:6px;inset-inline-end:6px;width:32px;height:32px;border:0;border-radius:50%;background:transparent;color:var(--mut);cursor:pointer;display:grid;place-items:center}.hook .hx svg{width:16px;height:16px}
.hook .hc{display:flex;flex-wrap:wrap;gap:6px}.hook .hc button{border:1px solid var(--line);background:var(--soft);color:var(--ink);border-radius:999px;padding:7px 13px;font-size:13.5px;font-weight:500;cursor:pointer;min-height:38px}.hook .hc button.p{background:var(--pri);color:var(--pri-ink);border-color:var(--pri)}
.sheet .hook{display:none}
.panel{width:min(340px,calc(100vw - 24px));max-height:min(560px,70vh);max-height:min(560px,70dvh);background:var(--bg);color:var(--ink);border-radius:18px;box-shadow:var(--shadow);display:none;flex-direction:column;overflow:hidden}
.panel.on{display:flex;animation:in .2s ease-out}@keyframes in{from{opacity:0;transform:translateY(10px)}}
.head{display:flex;align-items:center;gap:2px;padding:10px 6px 10px 12px;border-bottom:1px solid var(--line);flex:none}.rtl .head{padding:10px 12px 10px 6px}
.pic{width:64px;height:64px;flex:none;position:relative;border-radius:50%;box-shadow:0 0 0 2px var(--bg),0 0 0 4px var(--line);transition:box-shadow .3s;margin-inline-end:10px}
.pic.talk{box-shadow:0 0 0 2px var(--bg),0 0 0 4px var(--pri),0 0 16px 5px var(--glow);animation:gl 1.5s ease-in-out infinite}@keyframes gl{50%{box-shadow:0 0 0 2px var(--bg),0 0 0 4px var(--pri),0 0 22px 8px var(--glow)}}
.pic iframe{position:absolute;inset:0;width:100%;height:100%;border:0;border-radius:50%;z-index:4;opacity:0;transition:opacity .35s;pointer-events:none;background:transparent}.pic iframe.on{opacity:1}
.who{flex:1;min-width:0}.who b{display:block;font-size:16.5px;font-weight:700;letter-spacing:-.01em;line-height:1.2}
.tag{display:flex;align-items:center;gap:6px;margin-top:3px;font-size:12px;color:var(--mut);font-weight:500;white-space:nowrap;overflow:hidden}.tag i{flex:none;width:7px;height:7px;border-radius:50%;background:#16a34a;box-shadow:0 0 0 3px rgba(22,163,74,.18)}
.state{color:var(--pri);overflow:hidden;text-overflow:ellipsis}.state:not(:empty)::before{content:"· ";color:var(--mut)}
.ib{width:40px;height:44px;border-radius:12px;border:0;background:transparent;color:var(--mut);cursor:pointer;display:grid;place-items:center;flex:none;text-decoration:none}.ib:hover{background:var(--soft);color:var(--ink)}.ib svg{width:20px;height:20px}
.ib.waI{color:#16a34a}.ib.waI:hover{color:#15803d}.ib.waI svg{width:22px;height:22px}
.log{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px;background:var(--soft);min-height:132px;overscroll-behavior:contain}
.m{max-width:86%;padding:9px 12px;border-radius:16px;font-size:14.5px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere}
.m.h{align-self:flex-start;background:var(--bg);border:1px solid var(--line);border-start-start-radius:6px}.m.u{align-self:flex-end;background:var(--pri);color:var(--pri-ink);border-end-end-radius:6px}.m.s{align-self:center;background:transparent;color:var(--mut);font-size:12.5px;padding:2px;text-align:center}
.typing{align-self:flex-start;background:var(--bg);border:1px solid var(--line);border-radius:16px;border-start-start-radius:6px;padding:13px 14px;display:flex;gap:4px}
.typing i{width:6px;height:6px;border-radius:50%;background:var(--mut);animation:ty 1.1s infinite}.typing i:nth-child(2){animation-delay:.15s}.typing i:nth-child(3){animation-delay:.3s}@keyframes ty{0%,60%,100%{opacity:.3;transform:none}30%{opacity:1;transform:translateY(-3px)}}
.presets{display:flex;flex-wrap:wrap;gap:8px}.presets button{border:1px solid var(--line);background:var(--bg);color:var(--ink);border-radius:999px;padding:9px 14px;font-size:14px;font-weight:500;cursor:pointer;min-height:44px;transition:border-color .15s,color .15s}.presets button:hover{border-color:var(--pri);color:var(--pri)}
.lead{align-self:stretch;background:var(--bg);border:1px solid var(--pri);border-radius:14px;padding:11px;font-size:13.5px;line-height:1.45;display:flex;flex-direction:column;gap:9px}
.wa{display:flex;align-items:center;justify-content:center;gap:8px;text-decoration:none;font-weight:600;font-size:14.5px;border-radius:999px;padding:10px 14px;min-height:44px;cursor:pointer;background:#0e7c5a;color:#fff}.wa svg{width:18px;height:18px;flex:none}
.foot{padding:10px 12px;border-top:1px solid var(--line);display:flex;flex-direction:column;gap:8px;background:var(--bg);padding-bottom:max(10px,env(safe-area-inset-bottom));flex:none}
.row{display:block;margin:0}
.field{display:flex;align-items:center;gap:4px;background:var(--soft);border:1px solid var(--line);border-radius:24px;padding:3px;padding-inline-start:14px;min-height:48px;transition:border-color .15s,box-shadow .15s}
.field:focus-within{border-color:var(--pri);box-shadow:0 0 0 3px var(--glow)}.field.rec{border-color:#dc2626;box-shadow:0 0 0 3px #dc262626}
.field input{flex:1;min-width:0;font-size:16px;border:0;background:transparent;color:var(--ink);outline:0;padding:0;height:40px}.field input::placeholder{color:var(--mut)}
.note textarea{font-size:16px;padding:11px 14px;border:1px solid var(--line);border-radius:14px;color:var(--ink);background:var(--soft);min-height:70px;resize:vertical;outline:0}.note textarea:focus-visible{border-color:var(--pri)}.note textarea::placeholder{color:var(--mut)}
.wave{flex:1;min-width:0;display:none;align-items:center;gap:10px;height:40px;font-size:14px;color:var(--mut);--lv:0}.field.rec .wave{display:flex}.field.rec input{display:none}
.bars{display:flex;align-items:center;gap:3px;height:24px;flex:none}.bars i{width:3px;border-radius:3px;background:#dc2626;height:calc(5px + var(--lv) * var(--k) * 19px);transition:height .09s linear}
.bars i:nth-child(1){--k:.5}.bars i:nth-child(2){--k:.85}.bars i:nth-child(3){--k:1}.bars i:nth-child(4){--k:.7}.bars i:nth-child(5){--k:.45}
.wl{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.act{flex:none;width:42px;height:42px;border-radius:50%;border:0;background:transparent;color:var(--ink);cursor:pointer;display:grid;place-items:center;position:relative;transition:background .15s,color .15s}
.act::after{content:"";position:absolute;inset:-3px}.act svg{width:21px;height:21px;grid-area:1/1;transition:opacity .12s,transform .12s}
.act .i-send,.act .i-stop{opacity:0;transform:scale(.6)}.act:hover{background:var(--line)}
.act.send{background:var(--pri);color:var(--pri-ink)}.act.send .i-send{opacity:1;transform:none}.act.send .i-mic{opacity:0;transform:scale(.6)}.rtl .act.send .i-send{transform:scaleX(-1)}
.act.on{background:#dc2626;color:#fff;animation:pl 1.4s infinite}.act.on .i-stop{opacity:1;transform:none}.act.on .i-mic,.act.on .i-send{opacity:0}@keyframes pl{50%{box-shadow:0 0 0 7px #dc262633}}
.note{display:none;flex-direction:column;gap:8px}.note.on{display:flex}
.note button{align-self:flex-start;border:0;background:var(--pri);color:var(--pri-ink);border-radius:999px;padding:10px 20px;font-size:14.5px;font-weight:600;cursor:pointer;min-height:44px}
@media(max-width:479px){.fab{width:76px;height:76px}.dot{width:14px;height:14px;bottom:2px;inset-inline-end:3px}
  .wrap.sheet{left:0;right:0;bottom:0;align-items:stretch}.panel{width:100%;border-radius:18px 18px 0 0;max-height:70vh;max-height:70dvh}
  .panel::before{content:"";width:36px;height:4px;border-radius:4px;background:var(--line);align-self:center;margin-top:7px;flex:none}.head{padding-top:7px}.rtl .head{padding-top:7px}}
@media(prefers-reduced-motion:reduce){.breath,.pic.talk,.panel.on,.act.on,.typing i{animation:none}.fab,.bubble,.pic,.pic iframe,.bars i{transition:none}}
[hidden]{display:none!important}
</style>
<div class="wrap">
  <div class="panel" role="dialog">
    <div class="head"><div class="pic"><div class="face breath" data-f="p"></div></div>
      <div class="who"><b class="nm"></b><span class="tag"><i aria-hidden="true"></i><span class="ai"></span><span class="state" aria-live="polite"></span></span></div>
      <a class="ib waI" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg></a>
      <button class="ib mute" aria-pressed="false"></button>
      <button class="ib x"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
    <div class="log" aria-live="polite"></div>
    <div class="foot">
      <div class="note"><textarea></textarea><button type="button"></button></div>
      <form class="row"><div class="field"><input type="text" autocomplete="off" enterkeyhint="send" maxlength="500" id="rf-in">
        <div class="wave" aria-hidden="true"><span class="bars"><i></i><i></i><i></i><i></i><i></i></span><span class="wl"></span></div>
        <button class="act" type="button" aria-pressed="false"><svg class="i-mic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/></svg><svg class="i-send" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg><svg class="i-stop" viewBox="0 0 24 24" fill="currentColor"><rect x="7" y="7" width="10" height="10" rx="2"/></svg></button></div></form>
    </div>
  </div>
  <div class="hook" role="dialog" hidden><div class="hn"></div><div class="hm" role="button" tabindex="0"></div><div class="hc"></div><button class="hx" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
  <div class="bubble" role="status"></div>
  <button class="fab" aria-haspopup="dialog" aria-expanded="false"><div class="face breath" data-f="f"></div><span class="dot" aria-hidden="true"></span></button>
</div>`;
  const $ = s => root.querySelector(s);
  const wrap = $('.wrap'), panel = $('.panel'), fab = $('.fab'), bubble = $('.bubble'), log = $('.log'), input = $('#rf-in'), micB = $('.act'), field = $('.field'), waveEl = $('.wave'), muteB = $('.mute'), stateEl = $('.state'), waA = $('.waI'), noteBox = $('.note'), pic = $('.pic');
  const SPK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 010 7"/></svg>';
  const SPKX = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
  muteB.innerHTML = SPK;
  /* words + side + colours follow the page (Hebrew = right-to-left, widget on the left) */
  function applyLook(){ T = L[HE ? 'he' : TH ? 'th' : 'en']; wrap.className = 'wrap ' + (HE ? 'rtl' : 'ltr') + (darkNow() ? ' dark' : '') + (S.open ? ' sheet' : ''); wrap.lang = HE ? 'he' : TH ? 'th' : 'en';
    host.style.right = HE ? 'auto' : '0'; host.style.left = HE ? '0' : 'auto';
    panel.setAttribute('aria-label', nm() + ' - ' + T.ai); $('.ai').textContent = T.ai; $('.nm').textContent = nm(); waA.setAttribute('aria-label', T.wa); waA.title = T.wa; $('.x').setAttribute('aria-label', T.close);
    muteB.setAttribute('aria-label', S.muted ? T.unmute : T.mute); muteB.title = S.muted ? T.unmute : T.mute; syncAct();
    input.placeholder = T.ph; input.setAttribute('aria-label', T.ph); const ta = noteBox.querySelector('textarea'); ta.placeholder = T.note; ta.setAttribute('aria-label', T.note); noteBox.querySelector('button').textContent = T.noteSend;
    fab.setAttribute('aria-label', T.open(nm())); }
  new MutationObserver(() => { const h = langNow(), th = thNow(); if ((h !== HE || th !== TH) && !S.turns.length){ HE = h; TH = th; log.textContent = ''; if (S.open) intro(); } applyLook(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'class', 'data-theme'] });
  /* DODGE (2026-12-22, docs/WIDGET-RULES.md rule 1): never cover buy/cart/checkout/WhatsApp buttons or any fixed/sticky bottom bar.
     Lift the face (and the open sheet) above any fixed/sticky bar found under it. data-dodge="0" on the script = off. */
  (function dodge(){
    const me = document.currentScript || document.querySelector('script[src*="refael-face"]');
    if (me && me.getAttribute('data-dodge') === '0') return;
    const st = document.createElement('style');
    st.textContent = '.wrap{transition:transform .25s ease;transform:translateY(calc(-1 * var(--lift,0px))) scale(var(--dz,1));transform-origin:bottom right}.wrap.rtl{transform-origin:bottom left}.wrap.sheet .panel{max-height:min(70dvh,calc(100dvh - var(--lift,0px) - 24px))}';
    root.appendChild(st);
    const GAP = 10; let lift = 0, busy = false;
    function barOf(el){ for (let e = el; e && e !== document.documentElement; e = e.parentElement){ if (e === host) return null; const cs = getComputedStyle(e);
      if (cs.position === 'fixed' || cs.position === 'sticky'){ if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) return null; const r = e.getBoundingClientRect(), vh = innerHeight;
        return (r.height > 0 && r.height < vh * 0.45 && r.bottom > vh * 0.55) ? r : null; } } return null; }
    function measure(){ busy = false; const vh = innerHeight, kb = window.visualViewport ? Math.max(0, vh - visualViewport.height - visualViewport.offsetTop) : 0;
      if (kb > 60){ wrap.style.setProperty('--lift', '0px'); return; }
      const tgt = S.open ? panel : fab; if (!tgt || tgt.hidden) return; const r = tgt.getBoundingClientRect(); if (!r.width) return;
      const hTop = r.top + lift, hBot = Math.min(vh, r.bottom + lift); let need = 0; const pe = host.style.pointerEvents; host.style.pointerEvents = 'none';
      for (let i = 0; i < 5; i++){ const x = r.left + (r.width * (i + 0.5)) / 5; for (let j = 0; j < 7; j++){ const y = hTop + ((vh - 2 - hTop) * j) / 6;
        const els = document.elementsFromPoint(x, Math.max(0, Math.min(vh - 1, y))); for (const el of els){ if (el === host) continue; const b = barOf(el); if (b){ need = Math.max(need, vh - b.top + GAP); break; } } } }
      host.style.pointerEvents = pe; lift = Math.max(0, Math.round(need - (vh - hBot)));
      const dz = (!S.open && lift > 0 && hTop - lift < vh * 0.35) ? 0.7 : 1;
      wrap.style.setProperty('--lift', lift + 'px'); wrap.style.setProperty('--dz', dz); window.RF_DODGE = { lift, dz, need }; }
    let last = 0; function soon(){ if (busy) return; busy = true; const w = Math.max(0, 150 - (Date.now() - last)); setTimeout(() => { last = Date.now(); requestAnimationFrame(measure); }, w); }
    addEventListener('scroll', soon, { passive: true }); addEventListener('resize', soon); if (window.visualViewport) visualViewport.addEventListener('resize', soon);
    const mo = new MutationObserver(soon); const startMo = () => mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style', 'hidden'] });
    if (document.body) startMo(); else addEventListener('DOMContentLoaded', startMo);
    new MutationObserver(soon).observe(panel, { attributes: true, attributeFilter: ['class'] }); new MutationObserver(soon).observe(fab, { attributes: true, attributeFilter: ['hidden'] });
    let n = 0; const iv = setInterval(() => { soon(); if (++n > 12) clearInterval(iv); }, 1000); soon(); window.RF_REDODGE = soon;
  })();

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
  (function lips(){ requestAnimationFrame(lips); const pn = performance.now(), talk = !!(S.open || S.hiOn) && !S.muted && !!AC && playAt - AC.currentTime > 0 && pn < S.talkUntil + 80;
    if (talk !== talkOn){ talkOn = talk; pic.classList.toggle('talk', talk); setState(talk ? T.talking : S.mic ? T.listening : Date.now() < S.waitUntil ? T.think : ''); }
    if (!AC || !S.shapes.length) return; const now = AC.currentTime; let cur = null;
    while (S.track.length && S.track[0][0] <= now) cur = S.track.shift();
    if (!cur){ if (!S.track.length && S.cur !== 'v0' && pn - S.since > CFG.HOLD) setMouth('v0'); return; }
    if (S.muted || S.dh === 'on') return; const id = pick(cur[1], cur[2]);
    if (id !== S.cur && pn - S.since >= CFG.HOLD && pn - S.lastSwap >= 1000 / CFG.MAXHZ) setMouth(id); })();

  /* ── the conversation ── */
  const setState = t => { stateEl.textContent = t; };
  function add(cls, text){ const d = document.createElement('div'); d.className = 'm ' + cls; d.textContent = text; d.dir = 'auto'; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; }
  function waLink(extra){ const said = S.turns.filter(t => t[0] === 'u').slice(-4).map(t => '- ' + t[1]).join('\n');
    const txt = [T.waText, extra || (S.lead && S.lead.summary) || '', said ? T.asked + '\n' + said : ''].filter(Boolean).join('\n').slice(0, 900);
    return 'https://wa.me/' + CFG.wa + '?text=' + encodeURIComponent(txt); }
  const refreshWa = () => { waA.href = waLink(); };
  /* a lead reaches Refael two ways: the one-tap WhatsApp card (always shown), and the log webhook (best effort, 3 s cap, never waited for) */
  function postLead(p){ const body = { time: new Date().toISOString(), name: p.name || 'Site visitor (no name given)', phone: p.contact || '', contact: p.contact || '', company: p.business || '', business: p.business || '', place: 'site assistant chat', source: 'site-assistant', language: p.language || (sessHe() ? 'he' : 'en'),
      interest: p.interest || S.interest || 'unsure', summary: p.summary || '', page: location.href, conversation_id: S.cid || '', conversation: S.turns.slice(-12).map(t => (t[0] === 'u' ? 'Visitor: ' : S.name + ': ') + t[1]).join('\n') };
    let ctl = null, t = 0; try { ctl = new AbortController(); t = setTimeout(() => ctl.abort(), CFG.hookMs); } catch (e) {}
    try { return fetch(CFG.hook, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), keepalive: true, signal: ctl ? ctl.signal : undefined }).then(r => r.ok, () => false).then(ok => { clearTimeout(t); S.hookOk = ok; return ok; }); } catch (e) { return Promise.resolve(false); } }
  const WA_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.5 8.5 0 01-12.6 7.4L3 20.5l1.7-5A8.5 8.5 0 1121 11.5z"/></svg>';
  function leadCard(p){ S.lead = Object.assign({}, S.lead || {}, p); refreshWa(); let c = S.leadEl;
    if (!c){ c = S.leadEl = document.createElement('div'); c.className = 'lead'; const s = document.createElement('span'); s.textContent = T.lead; const a = document.createElement('a'); a.className = 'wa'; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.innerHTML = WA_SVG; a.appendChild(document.createTextNode(T.leadWa)); c.append(s, a); }
    const L0 = S.lead; c.querySelector('a').href = waLink([L0.name, L0.contact, L0.business, L0.summary].filter(Boolean).join(' | ')); log.appendChild(c); log.scrollTop = log.scrollHeight; }
  /* "she is writing" dots: on screen the instant a message is sent */
  let typEl = null;
  function typing(on){ if (on){ if (!typEl){ typEl = document.createElement('div'); typEl.className = 'typing'; typEl.innerHTML = '<i></i><i></i><i></i>'; } typEl.setAttribute('aria-label', T.think); log.appendChild(typEl); log.scrollTop = log.scrollHeight; } else if (typEl && typEl.parentNode) typEl.remove(); }
  function gotReply(){ clearTimeout(S.replyT); typing(false); }
  function slow(){ typing(false); S.waitUntil = 0; hangup(); add('s', T.slow); }
  /* the line is billed by the second, so it stays open only while it is needed: it closes a few seconds after she stops talking and reopens by itself (about 0.2 s) on the next message */
  function touch(){ S.lastAct = Date.now(); clearTimeout(S.idleT); S.idleT = setTimeout(checkIdle, 1000); }
  function checkIdle(){ if (!S.ws) return; const now = Date.now();
    if (now - S.t0 > CFG.totalMs){ hangup(); stopAudio(); typing(false); if (!S.capped){ S.capped = true; add('s', T.cap); } return; }
    if (now < S.waitUntil || performance.now() < S.talkUntil) S.lastAct = now;
    if (now - S.lastAct > (S.mic ? CFG.idleVoiceMs : CFG.idleChatMs)){ hangup(); return; } S.idleT = setTimeout(checkIdle, 1000); }
  function hangup(){ stopMic(); const w = S.ws; S.ws = null; S.ready = false; if (w){ try { w.onclose = null; w.close(); } catch (e) {} } setState(''); }
  function fail(){ hangup(); typing(false); clearTimeout(S.replyT); if (S.down) return; S.down = true; add('h', T.down); noteBox.classList.add('on'); }
  const sessHe = () => HE || S.turns.some(t => t[0] === 'u' && /[\u0590-\u05FF]/.test(t[1]));
  /* the first note she gets on every line: page, language, voice or text, and (2026-12-20) the visitor's country and the post they came from */
  const SEG_NOTE = { heygen: ' The visitor came from a post that showed an AI presenter video (HeyGen-style). Lead with the AI presenter video service and its price; mention the other products only if they ask.',
    avatar: ' The visitor came from a post about talking AI avatars for businesses. Lead with the talking avatar assistant for their site, store or lobby, and ask what business they have.' };
  function ctxText(he, txt){ return 'The visitor is on the page ' + location.pathname + (he ? '. The visitor uses Hebrew: answer only in Hebrew.' : TH ? '. The visitor is Thai: answer in simple, polite Thai (female speaker, ค่ะ), short sentences; if they write in English or another language, answer in that language.' : '. The visitor uses English: answer in English unless they write in another language.')
    + (inIL() ? ' They seem to be in Israel.' : ' They seem to be outside Israel' + (LOC ? ' (country code ' + LOC + ')' : '') + '.') + (SEG_NOTE[SEG] || '')
    + (S.mic ? ' They are talking to you by voice.' : txt ? ' They are typing and reading your reply.' : ' They are typing; your reply is also spoken aloud.'); }
  function connect(){ if (S.ws) return; let got = false; S.t0 = S.t0 || Date.now(); const he = sessHe(), txt = S.muted && !S.mic; S.wsHe = he; S.wsTxt = txt;
    let w; try { w = new WebSocket('wss://api.elevenlabs.io/v1/convai/conversation?agent_id=' + encodeURIComponent(CFG.agent)); } catch (e) { fail(); return; }
    S.ws = w; const guard = setTimeout(() => { if (!got && S.ws === w) fail(); }, 8000);
    w.onopen = () => { const o = {}; if (he) o.agent = { language: 'he' }; if (txt) o.conversation = { text_only: true };      // voice off = text-only line (no voice is made at all)
      w.send(JSON.stringify(Object.keys(o).length ? { type: 'conversation_initiation_client_data', conversation_config_override: o } : { type: 'conversation_initiation_client_data' })); };
    w.onerror = () => { if (!got && S.ws === w){ clearTimeout(guard); fail(); } };
    w.onclose = () => { clearTimeout(guard); if (S.ws === w){ S.ws = null; S.ready = false; stopMic(); if (!got) fail(); else if (Date.now() < S.waitUntil) slow(); } };
    w.onmessage = ev => { let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
      switch (m.type){
        case 'conversation_initiation_metadata': got = true; clearTimeout(guard); S.ready = true; try { S.cid = m.conversation_initiation_metadata_event.conversation_id || ''; } catch (e) {}
          { const past = S.turns.slice(0, S.turns.length - S.pendingText.length).slice(-10);
            if (past.length) w.send(JSON.stringify({ type: 'contextual_update', text: 'Earlier in this same chat (you are continuing it, do not greet again):\n' + past.map(t => (t[0] === 'u' ? 'Visitor: ' : 'You: ') + t[1]).join('\n') })); }
          w.send(JSON.stringify({ type: 'contextual_update', text: ctxText(he, txt) }));
          for (const t of S.pendingText.splice(0)) w.send(JSON.stringify({ type: 'user_message', text: t })); touch(); break;
        case 'ping': w.send(JSON.stringify({ type: 'pong', event_id: m.ping_event.event_id })); break;
        case 'audio': gotReply(); if (m.audio_event && m.audio_event.audio_base_64) playChunk(m.audio_event.audio_base_64); break;      // her voice plays the moment each piece arrives; the lips only follow
        case 'interruption': stopAudio(); break;
        case 'agent_response': { gotReply(); const t = (m.agent_response_event.agent_response || '').trim().replace(/^(Lia|ליה)\s*:\s*/i, ''); if (t){ S.turns.push(['h', t]); add('h', t); refreshWa(); } S.waitUntil = 0; if (S.mic) setState(T.listening); else setState(''); touch(); break; }
        case 'user_transcript': { const t = (m.user_transcription_event.user_transcript || '').trim(); if (t){ S.turns.push(['u', t]); add('u', t); refreshWa(); typing(true); setState(T.think); S.waitUntil = Date.now() + CFG.replyMs; touch(); } break; }
        case 'client_tool_call': { const c = m.client_tool_call; S.waitUntil = Date.now() + CFG.replyMs; touch();
          if (c.tool_name === 'save_lead'){ const p = c.parameters || {};
            if (!String(p.contact || '').trim() && !String(p.business || '').trim()){ w.send(JSON.stringify({ type: 'client_tool_result', tool_call_id: c.tool_call_id, result: 'Nothing saved: the visitor gave no contact detail or business yet. Do not mention saving. Just answer their question.', is_error: false })); break; }
            postLead(p); leadCard(p);      // never waits for the log: the chat goes on at once
            w.send(JSON.stringify({ type: 'client_tool_result', tool_call_id: c.tool_call_id, result: 'Noted. A green WhatsApp button with their details already written is now on the screen. In ONE short sentence: say you noted it, and that one tap on that WhatsApp button sends it to Refael right now.', is_error: false }));
          } else w.send(JSON.stringify({ type: 'client_tool_result', tool_call_id: c.tool_call_id, result: 'unknown tool', is_error: true })); break; }
      } };
  }
  function say(text){ text = String(text || '').trim().slice(0, 500); if (!text || S.down) return; if (S.capped){ add('s', T.cap); return; } audio();
    if (S.ws && !S.mic && (S.wsHe !== (sessHe() || /[\u0590-\u05FF]/.test(text)) || S.wsTxt !== S.muted)) hangup();      // language or voice setting changed: a fresh line (0.2 s)
    log.querySelectorAll('.presets').forEach(x => x.remove()); S.turns.push(['u', text]); add('u', text); refreshWa(); stopAudio(); typing(true); setState(T.think);
    S.waitUntil = Date.now() + CFG.replyMs; clearTimeout(S.replyT); S.replyT = setTimeout(slow, CFG.replyMs); touch();
    if (S.ready && S.ws) S.ws.send(JSON.stringify({ type: 'user_message', text })); else { S.pendingText.push(text); connect(); } }

  /* ── voice mode: the mic as 16 kHz PCM chunks. One line for typing and talking: the mic never restarts the chat ── */
  const canMic = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  function syncAct(){ const rec = !!S.mic, send = !rec && (!canMic || !!input.value.trim()); micB.classList.toggle('on', rec); micB.classList.toggle('send', send); field.classList.toggle('rec', rec);
    micB.setAttribute('aria-pressed', String(rec)); micB.setAttribute('aria-label', rec ? T.micOff : send ? T.send : T.mic); micB.title = rec ? T.micOff : send ? T.send : T.mic; $('.wl').textContent = T.listening + ' ' + T.tapStop; }
  async function startMic(){ if (S.mic || S.down || S.capped) return; audio();
    let stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } }); } catch (e) { add('s', T.micNo); return; }
    const mc = new (window.AudioContext || window.webkitAudioContext)(), node = mc.createMediaStreamSource(stream), proc = mc.createScriptProcessor(2048, 1, 1), mute = mc.createGain(); mute.gain.value = 0;
    const ratio = mc.sampleRate / 16000; let acc = 0, prev = 0, lv = 0;
    proc.onaudioprocess = e => { const x = e.inputBuffer.getChannelData(0), out = [];
      const hers = performance.now() < S.talkUntil + 250;      // while she talks the mic sends silence, so her own voice from the speakers can never cut her off
      let en = 0; for (let i = 0; i < x.length; i++){ en += x[i] * x[i]; acc += 1; if (acc >= ratio){ acc -= ratio; out.push(hers ? 0 : (x[i] + prev) / 2); } prev = x[i]; }
      lv += ((hers ? 0 : Math.min(1, Math.sqrt(en / x.length) * 9)) - lv) * 0.5; waveEl.style.setProperty('--lv', lv.toFixed(2));
      if (!S.ready || !S.ws) return;
      const b = new Uint8Array(out.length * 2); for (let i = 0; i < out.length; i++){ const v = Math.max(-1, Math.min(1, out[i])) * 32767 | 0; b[2 * i] = v & 255; b[2 * i + 1] = (v >> 8) & 255; }
      let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); S.ws.send(JSON.stringify({ user_audio_chunk: btoa(s) })); };
    node.connect(proc); proc.connect(mute); mute.connect(mc.destination);
    S.mic = { stream, mc, proc }; S.voice = true; input.value = ''; syncAct(); setState(T.listening); touch();
    if (S.muted) toggleMute();
    if (S.ws && (S.wsTxt || S.wsHe !== sessHe())){ const m = S.mic; S.mic = null; hangup(); S.mic = m; syncAct(); setState(T.listening); }      // the open line was text-only or in the other language
    if (!S.ws) connect(); else if (S.ready) S.ws.send(JSON.stringify({ type: 'contextual_update', text: 'The visitor is now talking to you by voice.' })); }
  function stopMic(){ const m = S.mic; if (!m) return; S.mic = null; S.voice = false; try { m.proc.disconnect(); m.stream.getTracks().forEach(t => t.stop()); m.mc.close(); } catch (e) {}
    syncAct(); setState(''); touch(); }
  function toggleMute(){ S.muted = !S.muted; if (gain) gain.gain.value = S.muted ? 0 : 1; muteB.innerHTML = S.muted ? SPKX : SPK; muteB.setAttribute('aria-pressed', String(S.muted)); muteB.setAttribute('aria-label', S.muted ? T.unmute : T.mute); muteB.title = S.muted ? T.unmute : T.mute; if (S.muted){ setMouth('v0'); stopAudio(); if (S.mic) stopMic(); } }

  /* ── open / close, greeting ── */
  const sg = () => (T.seg && T.seg[SEG]) || {};
  function intro(){ if (log.childElementCount) return; add('h', (sg().intro || T.intro)(nm())); const p = document.createElement('div'); p.className = 'presets';
    for (const [k, label] of (sg().p || T.p)){ const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.dataset.k = k; b.onclick = () => { S.interest = k; p.remove(); say(T.ps[k]); }; p.appendChild(b); } log.appendChild(p); }
  /* phone: the sheet rides above the on-screen keyboard, so the typing row is never covered */
  function fit(){ const vv = window.visualViewport; if (!vv || !S.open || !matchMedia('(max-width:479px)').matches){ wrap.style.bottom = ''; panel.style.maxHeight = ''; return; }
    const kb = Math.max(0, window.innerHeight - vv.height - vv.offsetTop); wrap.style.bottom = kb > 60 ? kb + 'px' : ''; panel.style.maxHeight = kb > 60 ? Math.max(220, vv.height - 8) + 'px' : ''; if (kb > 60) log.scrollTop = log.scrollHeight; }
  if (window.visualViewport){ visualViewport.addEventListener('resize', fit); visualViewport.addEventListener('scroll', fit); }
  /* HER SPOKEN HELLO (2026-12-23, Refael: "she should greet by voice"; until today it was only a written bubble).
     One recorded line per language (voice/hi-en.mp3, hi-he.mp3, hi-th.mp3), so it costs nothing per visitor. Browsers forbid sound before the
     visitor touches the page: she tries at once, and if blocked she speaks at the first tap, click or key anywhere on the page.
     Once per visit: again after 30 quiet minutes, or when the country changes. Never over another sound, a chat, the mic, or after "x". ?hi=1 forces it. */
  const HI_GAP = 30 * 60000; let hiState = 'idle', hiPcm = null;
  const hiHeard = () => { if (QS.get('hi') === '1') return false; try { const o = JSON.parse(localStorage.getItem('rf-vhi') || 'null'); return !!o && Date.now() - o.t < HI_GAP && (!LOC || !o.loc || o.loc === LOC); } catch (e) { return false; } };
  const hiMark = () => { try { localStorage.setItem('rf-vhi', JSON.stringify({ t: Date.now(), loc: LOC })); } catch (e) {} };
  /* counted for Refael: one tiny page per language (/w/hello/he.html ...) opened out of sight when the hello really plays, so the site's own
     visitor numbers show how many people heard her. Only on refael.ai's own site, no personal data. */
  const hiCount = l => { if (!/(^|\/\/)refael-ai-flow\./.test(location.origin) || QS.get('hi') === '1') return; try { const f = document.createElement('iframe'); f.src = BASE + 'hello/' + l + '.html'; f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1; f.style.cssText = 'position:fixed;width:1px;height:1px;opacity:0;border:0;pointer-events:none'; document.body.appendChild(f); setTimeout(() => f.remove(), 8000); } catch (e) {} };
  const hiBusy = () => S.muted || S.dismissed || S.mic || S.turns.some(t => t[0] === 'u') || Date.now() < S.waitUntil || document.hidden;
  const pageSound = () => [...document.querySelectorAll('video,audio')].some(m => !m.paused && !m.muted && m.volume > 0 && !m.ended);
  async function hiLoad(){ const l = HE ? 'he' : TH ? 'th' : 'en'; if (hiPcm && hiPcm.l === l) return hiPcm; const b = await (await fetch(BASE + 'voice/hi-' + l + '.mp3')).arrayBuffer();
    const oc = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 16000, 16000), d = await new Promise((ok, no) => { const p = oc.decodeAudioData(b, ok, no); if (p && p.then) p.then(ok, no); });
    const f = d.getChannelData(0), u = new Uint8Array(f.length * 2); for (let i = 0; i < f.length; i++){ const v = Math.max(-1, Math.min(1, f[i])) * 32767 | 0; u[2 * i] = v & 255; u[2 * i + 1] = (v >> 8) & 255; } return hiPcm = { l, u }; }
  function hiPlay(){ if (hiState === 'done' || !hiPcm || hiBusy() || pageSound() || !AC || AC.state !== 'running') return false;
    hiState = 'done'; hiMark(); hiOff(); hiCount(hiPcm.l); loadMouths(); S.hiOn = true; const u = hiPcm.u;
    for (let o = 0; o < u.length; o += 16000){ let s = ''; const c = u.subarray(o, o + 16000); for (let i = 0; i < c.length; i += 8192) s += String.fromCharCode.apply(null, c.subarray(i, i + 8192)); playChunk(btoa(s)); }
    if (!S.open && hookEl.hidden){ applyLook(); bubble.textContent = (sg().hi || T.hi)(nm()); bubble.classList.add('on'); }
    const w = setInterval(() => { if (performance.now() > S.talkUntil + 400){ clearInterval(w); S.hiOn = false; setTimeout(() => bubble.classList.remove('on'), 2500); } }, 200); return true; }
  const HI_EV = ['pointerup', 'touchend', 'click', 'keydown'];
  function hiTouch(){ if (hiState !== 'armed') return; audio(); setTimeout(hiPlay, 280); }      // the sound is unlocked inside the tap; 280 ms so a tap on a button acts first (a question to her wins over the hello)
  function hiOff(){ HI_EV.forEach(e => window.removeEventListener(e, hiTouch, true)); }
  async function voiceHi(){ if (hiState !== 'idle' || QS.get('rf-voice') === '0' || D.voice === 'off' || hiHeard()) return; hiState = 'armed'; HI_EV.forEach(e => window.addEventListener(e, hiTouch, { capture: true, passive: true }));
    try { await hiLoad(); } catch (e) { hiState = 'done'; hiOff(); return; }
    if (navigator.userActivation ? navigator.userActivation.hasBeenActive : false) hiTouch(); else { audio(); setTimeout(hiPlay, 200); } }      // allowed right away in some browsers
  function openPanel(auto){ if (S.open) return; S.open = true; hookEl.hidden = true; panel.classList.add('on'); fab.hidden = true; bubble.classList.remove('on'); fab.setAttribute('aria-expanded', 'true'); applyLook(); audio(); refreshWa(); intro(); loadMouths(); setTimeout(dhStart, 250); fit();
    if (auto !== true && matchMedia('(min-width:480px)').matches) setTimeout(() => input.focus(), 50); }
  function closePanel(){ if (!S.open) return; S.open = false; S.dismissed = true; try { sessionStorage.setItem('rf-x', '1'); } catch (e) {} panel.classList.remove('on'); fab.hidden = false; fab.setAttribute('aria-expanded', 'false'); applyLook(); stopAudio(); typing(false); clearTimeout(S.replyT); S.waitUntil = 0; hangup(); fit(); fab.focus(); }
  fab.onclick = () => openPanel(); $('.x').onclick = closePanel; muteB.onclick = toggleMute;
  const send = () => { const v = input.value; input.value = ''; syncAct(); say(v); };
  micB.onclick = () => { if (S.mic) stopMic(); else if (!canMic || input.value.trim()) send(); else startMic(); };
  input.addEventListener('input', syncAct);
  $('form.row').addEventListener('submit', e => { e.preventDefault(); if (S.mic) stopMic(); send(); });
  root.addEventListener('keydown', e => { if (e.key === 'Escape') closePanel(); });
  noteBox.querySelector('button').onclick = () => { const ta = noteBox.querySelector('textarea'), v = ta.value.trim(); if (!v) return; const p = { contact: '', summary: v, interest: S.interest || 'unsure' };
    postLead(p); noteBox.classList.remove('on'); leadCard(p); };
  document.addEventListener('visibilitychange', () => { if (document.hidden && S.ws && !S.mic && Date.now() > S.waitUntil) hangup(); });
  window.addEventListener('pagehide', hangup);
  /* once per visit (tab session); ?hi=1 forces it for testing; 10 s on screen */
  function greet(){ let seen = false; try { seen = sessionStorage.getItem('rf-hi') === '1'; sessionStorage.setItem('rf-hi', '1'); } catch (e) {}
    if (QS.get('hi') === '1') seen = false;
    if (seen || S.open) return; applyLook(); bubble.textContent = (sg().hi || T.hi)(nm()); bubble.classList.add('on'); setTimeout(() => bubble.classList.remove('on'), 10000); }
  /* she starts the talk (2026-12-21, Refael): ~8 s after load, once per visit, Lia opens with ONE hook that fits the post they came from
     or the page. Text only (no voice before a tap). Laptop: her panel opens. Phone: a card with the hook + chips above her face, so the
     page stays usable. Skipped if the visitor already opened her, closed her, or is typing in a form on the page. ?hi=1 forces it again. */
  const hookEl = $('.hook'), PG = { content: 'heygen', 'ai-presenters': 'heygen', 'avatar-videos': 'heygen', stores: 'stores', services: 'services', live: 'live', 'live-avatar': 'live', 'ai-avatar': 'avatar', 'brand-character': 'avatar' };
  const hookKey = () => (SEG === 'heygen' || SEG === 'avatar') ? SEG : (PG[(location.pathname.split('/')[1] || '').toLowerCase()] || 'def');
  const hookText = () => (T.hook[hookKey()] || T.hook.def).replace('ליה', nm()).replace("I'm Lia", "I'm " + nm());
  function seedHook(t){ if (log.childElementCount || S.turns.length) return; add('h', t); S.turns.push(['h', t]); S.hooked = true; }      // her hook is turn 1: the line is told "you said this, do not greet again"
  function chips(box, done){ box.textContent = ''; for (const [k, label, msg] of T.chips){ const b = document.createElement('button'); b.type = 'button'; b.textContent = label; if (k === 'price') b.className = 'p';
      b.onclick = () => { if (k === 'no'){ S.dismissed = true; try { sessionStorage.setItem('rf-x', '1'); } catch (e) {} hookEl.hidden = true; if (S.open) closePanel(); return; } done(); S.interest = S.interest || hookKey(); say(msg); }; box.appendChild(b); } }
  function busyTyping(){ const a = document.activeElement; return !!a && a !== document.body && a !== host && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable); }
  let hookTries = 0;
  function autoHook(){ let done = false; try { done = sessionStorage.getItem('rf-auto') === '1' || sessionStorage.getItem('rf-x') === '1'; } catch (e) {}
    if (QS.get('hi') === '1' && !S.forced){ S.forced = true; done = false; }
    if (done || S.open || S.dismissed || S.turns.length || QS.get('rf-auto') === '0') return;
    if (busyTyping()){ if (++hookTries < 4) setTimeout(autoHook, 5000); return; }
    try { sessionStorage.setItem('rf-auto', '1'); } catch (e) {}
    applyLook(); bubble.classList.remove('on'); const t = hookText(); seedHook(t); S.autoOpened = true;
    if (matchMedia('(min-width:480px)').matches){ openPanel(true); const p = document.createElement('div'); p.className = 'presets'; chips(p, () => p.remove()); log.appendChild(p); return; }
    $('.hook .hn').textContent = nm() + ' · ' + T.ai; $('.hook .hm').textContent = t; $('.hook .hx').setAttribute('aria-label', T.close); hookEl.setAttribute('aria-label', nm());
    chips($('.hook .hc'), () => { hookEl.hidden = true; openPanel(true); }); hookEl.hidden = false; }
  function hookOpen(){ hookEl.hidden = true; openPanel(); if (!S.turns.some(t => t[0] === 'u')){ const p = document.createElement('div'); p.className = 'presets'; chips(p, () => p.remove()); log.appendChild(p); } }
  $('.hook .hm').onclick = hookOpen;
  $('.hook .hm').onkeydown = e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); hookOpen(); } };
  $('.hook .hx').onclick = () => { hookEl.hidden = true; S.dismissed = true; try { sessionStorage.setItem('rf-x', '1'); } catch (e) {} };
  const where = whereAmI(); const boot = () => { document.body.appendChild(host); HE = langNow(); TH = thNow(); applyLook(); loadFace().then(() => { Promise.resolve(where).then(() => { HE = langNow(); TH = thNow(); applyLook(); setTimeout(greet, 1200); setTimeout(voiceHi, 1400); setTimeout(autoHook, CFG.autoMs); }); });
    try { const s = document.createElement('style'); s.id = 'rf-hide-wa';   // Lia sits where the floating WhatsApp/LINE pill was (Refael 2026-12-18)
      s.textContent = 'a[aria-label="Talk to us on WhatsApp"],a[aria-label="\u05d3\u05d1\u05e8\u05d5 \u05d0\u05d9\u05ea\u05e0\u05d5 \u05d1\u05d5\u05d5\u05d0\u05d8\u05e1\u05d0\u05e4"],a[aria-label="\u0e04\u0e38\u0e22\u0e01\u0e31\u0e1a\u0e40\u0e23\u0e32\u0e17\u0e32\u0e07 LINE"]{display:none!important}';
      document.head.appendChild(s); } catch (e) {} };
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
  window.RefaelFace = { hook: autoHook, open: openPanel, close: closePanel, state: S, segment: SEG, get inIsrael(){ return inIL(); }, get country(){ return LOC; }, get hello(){ return hiState; }, context: () => ctxText(sessHe(), S.muted && !S.mic) };
})();
