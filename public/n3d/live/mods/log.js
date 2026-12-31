/* log.js: A FULL LOG AND A VIDEO OF EVERY GAME, THAT THE PLAYER CAN SEND (28 Dec 2026, lane n7-log).
   Owner: "u need to add a log", "and record? each game, all full logs and even record the mp4".
   Page json: "mods": [..., "log"] (after chat / listen, before brain). Optional "log": { rec: {w, fps, kbit}, off: true }.
   1. LOG. Every game event, her lines, the live voice, camera / microphone / tracker state, errors, red banners, frame rate. Text lines with seconds since the visit began.
      Kept in sessionStorage while the visit lasts (so the door page and the game it opens are ONE log) and copied to IndexedDB (the last 5 visits stay on the device).
   2. VIDEO. Only after a yes on the start screen (asked once, remembered; "no" is remembered too). What the player sees is painted into one small canvas
      (her 3D picture, the camera picture with the cue lights, words and buttons drawn again from the page), plus the page's sound, recorded by the browser's MediaRecorder.
      Pieces go to IndexedDB every 2 s; the last 3 recordings stay on the device. A red dot with REC shows while it records.
   3. SENDING. A small Log button, a sheet with the last lines and the buttons Send log / Send video / Copy log / Delete, and the two send buttons on the end screen.
   The page itself uploads NOTHING: sending is the phone's own share sheet (navigator.share), a download, or the clipboard.
   Other add-ons can write lines: API.fire('log', {k: 'voice.socket', ...}) or window.NLOG.add('kind', {...}). A microphone the page already opened is mixed
   into the video when an add-on fires `mic {stream}`; this file never opens a microphone itself.
   [n26, 30 Dec 2026] The owner's test link (mods/qa.js, window.NQA, only with a code on this device): the same log and film send themselves; every `QA` below is a hook for it and does nothing without it.
   Debug handle: window.NLOG. Test: tools/n3d/log/rec.cjs. Notes: tools/n3d/log/README.md. */
const BUILD = 'n7-log 2026-12-28 b1';
const SKEY = 'nova.log.v1', CKEY = 'nova.rec.v1', DBN = 'nova-log', KEEP_VISITS = 5, KEEP_RECS = 3;
const CSS = `
#nlog{position:fixed;z-index:7;left:8px;top:42%;display:flex;align-items:center;gap:5px;border:1px solid #ffffff70;border-radius:999px;padding:6px 11px;background:#2a1b52d9;color:#fff;font:700 13px/1 system-ui,sans-serif;cursor:pointer}
#nlog i{display:none;width:9px;height:9px;border-radius:50%;background:#ff2d2d;box-shadow:0 0 0 2px #ffffff55}#nlog.rec i{display:block;animation:nlb 1.2s steps(2) infinite}#nlog.rec{border-color:#ff6b6b}@keyframes nlb{50%{opacity:.25}}
body.split.nplay #nlog:not(.rec){display:none}body.split.nplay #cr#cr{display:none}   /* [n23] while a game runs only the game is on the screen; the Log button and the credits stand on the start and the end screen (a running recording keeps its red sign) */
body.split #nlog{left:auto;right:calc(100vw - var(--nw) + 6px);top:calc(var(--nh) - 48px)}
#nlog:focus-visible,#nsheet button:focus-visible,#nrq button:focus-visible,#nend button:focus-visible{outline:3px solid #ffd23f}
#nrq{position:fixed;z-index:8;left:50%;transform:translateX(-50%);top:max(10px,env(safe-area-inset-top));width:min(92vw,400px);background:#fffffff5;color:#34205f;border-radius:16px;padding:10px 12px;font:700 14px/1.25 system-ui,sans-serif;text-align:center;box-shadow:0 4px 14px #0005}
#nrq div{display:flex;gap:8px;justify-content:center;margin-top:8px}#nrq button,#nend button{border:0;border-radius:999px;padding:10px 16px;font:800 15px/1 system-ui,sans-serif;cursor:pointer;background:#34205f;color:#fff}#nrq button.n{background:#e6e0f5;color:#34205f}
body.split #nrq{left:calc(var(--hx) + var(--hw)/2);top:calc(var(--hy) + 8px);width:min(calc(var(--hw) - 16px),400px)}
#nend{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}#nend button{background:#ffffffe6;color:#34205f;font-size:14px;padding:10px 14px;min-width:0!important}
#nsheet{position:fixed;inset:0;z-index:85;background:#150c2ccc;display:flex;align-items:flex-end;justify-content:center;font-family:system-ui,sans-serif;-webkit-user-select:text;user-select:text}#nsheet[hidden]{display:none}
#nsheet>div{width:min(100vw,560px);max-height:92%;overflow:auto;background:#fff;color:#241544;border-radius:18px 18px 0 0;padding:12px 14px max(14px,env(safe-area-inset-bottom))}
#nsheet h3{margin:0 40px 6px 0;font:800 18px/1.2 system-ui,sans-serif}#nsheet p{margin:4px 0;font:500 13px/1.3 system-ui,sans-serif}
#nsheet pre{margin:8px 0;padding:8px;background:#f1edf9;border-radius:10px;font:11px/1.35 ui-monospace,Menlo,Consolas,monospace;white-space:pre-wrap;word-break:break-word;max-height:30vh;overflow:auto}
#nsheet .g{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}#nsheet .g button{border:0;border-radius:14px;padding:15px 8px;font:800 17px/1.1 system-ui,sans-serif;background:#ffd23f;color:#34205f;cursor:pointer}
#nsheet .g button.q{background:#e6e0f5;font-size:15px;padding:12px 8px}#nsheet .g button.d{background:#fbe1e1;color:#8e1c1c;font-size:15px;padding:12px 8px}#nsheet .g button[disabled]{opacity:.45}
#nsx{position:absolute;right:max(8px,calc(50% - 272px));margin-top:-2px;width:38px;height:38px;border:0;border-radius:50%;background:#e6e0f5;color:#34205f;font:800 18px/1 system-ui;cursor:pointer}
#nsheet .r{display:flex;align-items:center;gap:8px;font:600 13px/1.2 system-ui,sans-serif;padding:5px 0;border-top:1px solid #e6e0f5}#nsheet .r span{flex:1}#nsheet .r button{border:0;border-radius:999px;padding:8px 12px;font:800 13px/1 system-ui;background:#34205f;color:#fff;cursor:pointer}
#nsmsg{min-height:18px;font:700 13px/1.3 system-ui,sans-serif;color:#1b6b3a}`;

/* ---------- small helpers ---------- */
const pad = (n, w = 2) => String(n).padStart(w, '0');
const num = v => typeof v === 'number' ? (Number.isInteger(v) ? String(v) : String(+v.toFixed(3))) : null;
function fmt(d) { /* an event's data as short text: key=value, words in quotes */
  if (d == null) return ''; if (typeof d !== 'object') return String(d).slice(0, 400);
  const out = []; for (const k in d) { let v = d[k]; if (v == null || typeof v === 'function') continue;
    if (typeof MediaStream !== 'undefined' && v instanceof MediaStream) v = 'stream(' + v.getTracks().map(t => t.kind + ':' + t.readyState).join(',') + ')';
    else if (typeof v === 'number') v = num(v); else if (typeof v === 'string') v = /[\s=]/.test(v) || !v ? JSON.stringify(v.slice(0, 300)) : v.slice(0, 300);
    else if (typeof v === 'object') { try { v = JSON.stringify(v, (kk, x) => typeof x === 'number' ? +x.toFixed(3) : x).slice(0, 300); } catch (e) { v = '[object]'; } }
    out.push(k + '=' + v); } return out.join(' '); }
const idb = { db: null,
  open() { return this.db || (this.db = new Promise((ok, no) => { let r; try { r = indexedDB.open(DBN, 1); } catch (e) { return no(e); }
    r.onupgradeneeded = () => { const d = r.result; if (!d.objectStoreNames.contains('visits')) d.createObjectStore('visits', { keyPath: 'id' }); if (!d.objectStoreNames.contains('recs')) d.createObjectStore('recs', { keyPath: 'id' });
      if (!d.objectStoreNames.contains('chunks')) d.createObjectStore('chunks', { autoIncrement: true }).createIndex('rec', 'rec'); };
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); r.onblocked = () => no(new Error('blocked')); })); },
  async tx(stores, mode, fn) { const d = await this.open(); return new Promise((ok, no) => { const t = d.transaction(stores, mode); let res; t.oncomplete = () => ok(res); t.onerror = t.onabort = () => no(t.error || new Error('idb')); res = fn(t); }); },
  put(s, v) { return this.tx([s], 'readwrite', t => { t.objectStore(s).put(v); }); },
  all(s) { return this.tx([s], 'readonly', t => { const q = t.objectStore(s).getAll(), o = { v: [] }; q.onsuccess = () => o.v = q.result; return o; }).then(o => o.v); },
  chunks(rec) { return this.tx(['chunks'], 'readonly', t => { const q = t.objectStore('chunks').index('rec').getAll(rec), o = { v: [] }; q.onsuccess = () => o.v = q.result; return o; }).then(o => o.v.sort((a, b) => a.n - b.n)); },
  delRec(id) { return this.tx(['recs', 'chunks'], 'readwrite', t => { t.objectStore('recs').delete(id); const q = t.objectStore('chunks').index('rec').openKeyCursor(id); q.onsuccess = () => { const c = q.result; if (c) { t.objectStore('chunks').delete(c.primaryKey); c.continue(); } }; }); },
  del(s, id) { return this.tx([s], 'readwrite', t => { t.objectStore(s).delete(id); }); },
  clear() { return this.tx(['visits', 'recs', 'chunks'], 'readwrite', t => { for (const s of ['visits', 'recs', 'chunks']) t.objectStore(s).clear(); }); } };
const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
const ss = { get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); return true; } catch (e) { return false; } }, del(k) { try { sessionStorage.removeItem(k); } catch (e) { } } };

export async function make(API) {
  API.on('start', () => { if (API.CFG.split && !(API.CFG.door && API.CFG.door.home)) document.body.classList.add('nplay'); }); API.on('done', () => document.body.classList.remove('nplay'));
  const CF = API.CFG.log || {}; if (CF.off || API.Q.get('log') === 'off') return {};
  const QA = window.NQA || null, $ = API.$, PAGE = API.Q.get('c') || 'nova', now = () => Date.now();
  try { const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); } catch (e) { }

  /* ================= 1. THE LOG ================= */
  let V = null; try { V = JSON.parse(ss.get(SKEY)); } catch (e) { }
  if (!V || !V.id || now() - (V.last || 0) > 30 * 60000) { if (V && V.id) for (let i = 0; i <= (V.seq || 0); i++) ss.del(SKEY + '.p' + i); V = { id: 'v' + now().toString(36), t0: now(), seq: -1, pages: [], sum: {} }; }   /* [CLI-FILL] 30 min without a page = a new visit */
  V.seq++; V.pages.push(PAGE); const PKEY = SKEY + '.p' + V.seq, lines = [], SUM = V.sum = Object.assign({ hit: {}, near: {}, miss: {}, steps: 0, stepsDone: 0, wins: 0, said: 0, live: 0, heard: 0, chat: 0, err: [], ban: [], warn: 0, warn1: '', fps: [], fpsLow: 999, pose: [], poseLow: 999, camS: 0, seenS: 0, fullS: 0, dist: [], cam: '', mic: '', voiceOn: 0, sockO: 0, sockC: [], tools: 0, rec: [], ended: '', lastStep: '', starts: 0 }, V.sum || {});
  let dirty = true, full = false; if (QA) QA.start(V, V.seq);
  const T = () => (now() - V.t0) / 1000;
  function add(kind, data) { const t = T(), s = typeof data === 'string' ? data : fmt(data); lines.push(t.toFixed(1).padStart(7) + ' ' + String(kind).padEnd(9) + ' ' + s); dirty = true; if (QA) QA.line(lines[lines.length - 1]); if (lines.length > 9000) lines.splice(0, lines.length - 9000, '        (older lines of this page were dropped: more than 9000)'); }
  function flush() { if (!dirty) return; dirty = false; V.last = now(); let body = lines.join('\n'); if (!ss.set(PKEY, body)) { /* the phone's small store is full: keep the game events, drop the once-a-second lines */ if (!full) { full = true; add('log', 'storage full: the once-a-second lines of this page are not kept'); } body = lines.filter(l => !/^ *[\d.]+ (pose|fps) /.test(l)).join('\n'); ss.set(PKEY, body); } if (!newer()) ss.set(SKEY, JSON.stringify(V)); }
  const newer = () => { try { const o = JSON.parse(ss.get(SKEY)); return !!o && o.id === V.id && o.seq > V.seq; } catch (e) { return false; } };   /* [n26] the door stays alive under the game it opened (shell.js): it must not write the visit back to its own page number */
  const cnt = (o, k) => { o[k] = (o[k] || 0) + 1; }, med = a => { if (!a.length) return 0; const b = a.slice().sort((x, y) => x - y); return b[b.length >> 1]; };
  const SP = { worst: 0, over: 0, gap: 0, gaps: 0, tool: 0, ans: [], fps: [], lv: 0 };
  function header() { const s = SUM, P = V.pages.join(' > '), d = new Date(V.t0), hits = Object.entries(s.hit), near = Object.entries(s.near), miss = Object.entries(s.miss), nHit = hits.reduce((a, e) => a + e[1], 0);
    const ok = [], bad = []; (s.cam.startsWith('on') ? ok : /^FAILED/.test(s.cam) ? bad : []).push('camera ' + (s.cam || '')); if (s.pose.length) (med(s.pose) >= 8 ? ok : bad).push('body tracker ' + med(s.pose) + '/s'); if (s.said || s.live) ok.push('her voice'); if (s.voiceOn) ok.push('live voice'); else if (s.sockC.length) bad.push('live voice (socket ' + s.sockC.join(',') + ')');
    if (s.wins) ok.push('game won'); else if (s.ended) (s.steps && !nHit ? bad : ok).push('game ended (' + s.ended + ')'); if (s.steps && !nHit) bad.push('no hit counted'); if (s.err.length) bad.push(s.err.length + ' JS error(s)'); if (s.ban.length) bad.push('red banner'); if (s.fpsLow < 15) bad.push('slow picture (' + s.fpsLow + ' fps)');
    const sec = s.camS || 0;
    return ['NOVA LOG  visit ' + V.id + '  ' + d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ' local (' + d.toISOString().slice(11, 16) + ' UTC)  build ' + BUILD + '  pages ' + P + '  length ' + Math.round(T()) + ' s',
      ' 1 WORKED: ' + (ok.join(', ') || 'nothing yet'),
      ' 2 FAILED: ' + (bad.join(', ') || 'nothing seen'),
      ' 3 Device: ' + dev(),
      ' 4 Camera: ' + (s.cam || 'not asked') + ' | microphone: ' + (s.mic || 'not opened by the page'),
      ' 5 Body tracker: ' + (s.pose.length ? 'median ' + med(s.pose) + ' pictures/s, worst ' + s.poseLow + '; body seen ' + (sec ? Math.round(100 * s.seenS / sec) : 0) + '% of ' + sec + ' s, whole body (head to ankles) ' + (sec ? Math.round(100 * s.fullS / sec) : 0) + '%; distance guess ' + (s.dist.length ? med(s.dist) + ' m' : 'none') : 'not running'),
      ' 6 Game: ' + s.starts + ' start(s), steps ' + s.stepsDone + ' done of ' + s.steps + ' begun, last step "' + (s.lastStep || '-') + '", win ' + (s.wins ? 'YES' : 'no') + ', ended: ' + (s.ended || 'not ended (left or still playing)'),
      ' 7 Hits: ' + (hits.map(e => e[0] + ' ' + e[1]).join(', ') || 'none') + ' (total ' + nHit + ')',
      ' 8 Almost: ' + (near.map(e => e[0] + ' ' + e[1]).join(', ') || 'none') + ' | misses: ' + (miss.map(e => e[0] + ' ' + e[1]).join(', ') || 'none'),
      ' 9 Talk: she said ' + s.said + ' recorded line(s) and ' + s.live + ' live line(s); heard ' + s.heard + ' phrase(s); chat ' + s.chat + '; live voice on ' + s.voiceOn + 'x, sockets opened ' + s.sockO + ', closed ' + (s.sockC.join(',') || 'none') + ', tool calls ' + s.tools,
      '10 Picture: ' + (s.fps.length ? 'median ' + med(s.fps) + ' fps, worst 5-second low ' + s.fpsLow + ' fps' : 'not measured') + ' | problems: ' + s.err.length + ' JS error(s), ' + s.ban.length + ' red banner(s), ' + s.warn + ' warning(s)' + (s.err[0] ? ' | first error: ' + s.err[0] : s.ban[0] ? ' | banner: ' + s.ban[0] : s.warn1 ? ' | first warning: ' + s.warn1 : '') + (s.rec.length ? ' | video: ' + s.rec.join('; ') : ' | video: none'),
      '11 Speed: ' + (SP.fps.length ? med(SP.fps) + ' pictures/s' : 'not measured') + ' at step ' + SP.lv + ' of 4 | page stood still at most ' + Math.round(SP.worst) + ' ms, ' + SP.over + 'x over 200 ms | mic gaps ' + SP.gaps + ', worst ' + Math.round(SP.gap) + ' ms | tools at most ' + Math.round(SP.tool) + ' ms | her answers ' + (SP.ans.length ? 'middle ' + med(SP.ans).toFixed(1) + ' s, slowest ' + Math.max(...SP.ans).toFixed(1) + ' s' : 'none') + (window.PERF && window.PERF.soft ? ' | THE BROWSER DRAWS WITHOUT A GRAPHICS CARD' : ''),
      '--------'].join('\n'); }
  function dev() { const u = navigator.userAgent, m = /Android [\d.]+|iPhone OS [\d_]+|Windows NT [\d.]+|Mac OS X [\d_.]+|Linux/.exec(u), b = /(Edg|OPR|SamsungBrowser|Chrome|Firefox|Version)\/[\d.]+/.exec(u), mo = /Android [\d.]+; ([^)]+)\)/.exec(u); return (m ? m[0] : '?') + (mo ? ' ' + mo[1] : '') + ' · ' + (b ? b[0] : '?') + ' · window ' + innerWidth + 'x' + innerHeight + ' @' + (devicePixelRatio || 1) + ' · screen ' + screen.width + 'x' + screen.height + ' · cores ' + (navigator.hardwareConcurrency || '?') + ' · memory ' + (navigator.deviceMemory || '?') + ' GB'; }
  function text() { flush(); const parts = []; for (let i = 0; i <= V.seq; i++) { const b = i === V.seq ? lines.join('\n') : ss.get(SKEY + '.p' + i); if (b) parts.push(b); } return header() + '\n' + parts.join('\n') + '\n'; }
  const lastLines = n => lines.filter(l => !/^ *[\d.]+ (pose|fps|beat) /.test(l)).slice(-n).join('\n');
  async function keepVisit() { try { await idb.put('visits', { id: V.id, t0: V.t0, pages: V.pages, text: text() }); const all = (await idb.all('visits')).sort((a, b) => b.t0 - a.t0); for (const v of all.slice(KEEP_VISITS)) await idb.del('visits', v.id); } catch (e) { } }

  /* ---- the page ---- */
  add('page', { c: PAGE, build: BUILD, url: location.pathname + location.search.replace(/([?&](?:token|key|sig)[^=]*=)[^&]*/gi, '$1…'), title: document.title, mods: (API.CFG.mods || []).join(','), split: API.HALF ? 1 : 0, film: API.FILM ? 1 : 0, bot: API.BOT ? 1 : 0 });
  add('device', dev() + ' · ' + navigator.userAgent); add('screen', { win: innerWidth + 'x' + innerHeight, dpr: devicePixelRatio || 1, screen: screen.width + 'x' + screen.height, orient: (screen.orientation || {}).type || '', lang: navigator.language, online: navigator.onLine, level: API.level, phone: API.phone });
  try { fetch(new URL('../engine.js', import.meta.url), { method: 'HEAD', cache: 'no-store' }).then(r => add('build', { engine: r.headers.get('last-modified') || '', etag: (r.headers.get('etag') || '').slice(0, 40), status: r.status }), () => { }); } catch (e) { }
  if (navigator.permissions && navigator.permissions.query) for (const n of ['camera', 'microphone']) { try { navigator.permissions.query({ name: n }).then(p => { add('permit', n + '=' + p.state); p.onchange = () => add('permit', n + '=' + p.state); }, () => { }); } catch (e) { } }
  addEventListener('resize', () => add('screen', { win: innerWidth + 'x' + innerHeight, orient: (screen.orientation || {}).type || '' }));
  addEventListener('online', () => add('net', 'online')); addEventListener('offline', () => add('net', 'OFFLINE'));

  /* ---- errors, warnings, red banners ---- */
  const errLine = s => { s = String(s).slice(0, 300); add('ERROR', s); if (SUM.err.length < 8) SUM.err.push(s.slice(0, 140)); };
  addEventListener('error', e => { const t = e.target; if (t && t !== window && t.tagName) errLine('file did not load: ' + (t.src || t.href || t.tagName)); else errLine((e.message || 'error') + (e.filename ? ' @' + String(e.filename).split('/').pop() + ':' + e.lineno : '') + (e.error && e.error.stack ? ' | ' + String(e.error.stack).split('\n').slice(1, 3).join(' ').replace(/https?:\/\/[^\s)]*\//g, '') : '')); }, true);
  addEventListener('unhandledrejection', e => errLine('promise: ' + (e.reason && (e.reason.stack || e.reason.message) || e.reason)));
  for (const k of ['warn', 'error']) { const f = console[k]; console[k] = function (...a) { try { const s = a.map(x => x instanceof Error ? x.name + ': ' + x.message : typeof x === 'object' ? fmt(x) : String(x)).join(' ').slice(0, 300); if (k === 'error' && /^(?:INFO|[IW]\d{4} )/.test(s)) add('info', s);   /* [n13] the body tracker writes its start lines ("INFO: Created TensorFlow Lite XNNPACK delegate for CPU.") to console.error: no error */ else if (k === 'error') errLine('console: ' + s); else { add('warn', s); SUM.warn++; if (!SUM.warn1) SUM.warn1 = s.slice(0, 120); if (/^camera/.test(s)) SUM.cam = 'FAILED: ' + s.slice(0, 100); } } catch (e) { } return f.apply(this, a); }; }
  const seenBan = new Set(), banners = () => { for (const e of document.querySelectorAll('[role=alert]')) { if (e.hidden || e.closest('#nsheet')) continue; const t = e.textContent.trim().slice(0, 200); if (!t || seenBan.has(t)) continue; const cs = getComputedStyle(e); if (cs.display === 'none') continue; seenBan.add(t); add('BANNER', t); if (SUM.ban.length < 6) SUM.ban.push(t.slice(0, 140)); } };
  try { new MutationObserver(() => { clearTimeout(banners.t); banners.t = setTimeout(banners, 150); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'role'] }); } catch (e) { } banners();

  /* ---- camera and microphone: what the page asked the browser for, and what it got (this file opens neither) ---- */
  let micStream = null; const MD = navigator.mediaDevices;
  if (MD && MD.getUserMedia && !MD.__nlog) { const g0 = MD.getUserMedia.bind(MD); MD.__nlog = 1; MD.getUserMedia = c => { const what = [c && c.video ? 'camera' : '', c && c.audio ? 'microphone' : ''].filter(Boolean).join('+'); add('media', 'asks for ' + what);
    return g0(c).then(s => { for (const t of s.getTracks()) { const st = t.getSettings ? t.getSettings() : {}, k = t.kind === 'video' ? 'camera' : 'microphone', d = k === 'camera' ? (st.width || '?') + 'x' + (st.height || '?') + ' ' + (st.frameRate ? Math.round(st.frameRate) + ' fps ' : '') + (st.facingMode || '') : (st.sampleRate || '?') + ' Hz echoCancel=' + st.echoCancellation;
        add('media', k + ' ON ' + d + ' muted=' + t.muted); if (k === 'camera') SUM.cam = 'on ' + d.trim(); else { SUM.mic = 'on ' + d.trim(); micStream = s; micIn(s); }
        t.addEventListener('ended', () => add('media', k + ' track ended')); t.addEventListener('mute', () => add('media', k + ' muted by the device')); t.addEventListener('unmute', () => add('media', k + ' sounds again')); } return s; },
      e => { const w = (e && e.name || 'Error') + ': ' + (e && e.message || ''); add('media', what + ' FAILED ' + w); if (/camera/.test(what)) SUM.cam = 'FAILED ' + w.slice(0, 90); if (/microphone/.test(what)) SUM.mic = 'FAILED ' + w.slice(0, 90); throw e; }); }; }
  API.on('mic', d => { if (d && d.stream) { micStream = d.stream; add('mic', { stream: d.stream, why: d.why || '' }); micIn(d.stream); } else add('mic', d); });
  /* ---- sockets (the live voice): open, close and its code. The address is logged without what comes after "?" ---- */
  if (window.WebSocket && !window.WebSocket.__nlog) { const K = window.WebSocket, W = new Proxy(K, { construct(t, a) { const w = new t(...a), u = String(a[0]).split('?')[0].slice(0, 80), t0 = now(); add('socket', 'opening ' + u); w.addEventListener('open', () => { add('socket', 'OPEN ' + u + ' after ' + (now() - t0) + ' ms'); SUM.sockO++; }); w.addEventListener('close', e => { add('socket', 'CLOSED code=' + e.code + ' reason=' + JSON.stringify(String(e.reason || '').slice(0, 120)) + ' clean=' + e.wasClean + ' after ' + ((now() - t0) / 1000).toFixed(1) + ' s'); if (SUM.sockC.length < 12) SUM.sockC.push(e.code); }); w.addEventListener('error', () => add('socket', 'ERROR ' + u)); return w; } }); W.__nlog = 1; try { window.WebSocket = W; } catch (e) { } }

  /* ---- events of the engine, the games and the add-ons ---- */
  const plain = ['freeze', 'held', 'streak', 'cue', 'lost', 'found', 'pause', 'resume', 'camlost', 'name', 'pick', 'door', 'listen', 'level', 'help', 'moveon', 'still', 'wave', 'saycut', 'live'];
  for (const k of plain) API.on(k, d => add(k, d));
  API.on('start', d => { startAt = now(); SUM.starts++; SUM.ended = ''; add('START', { src: d && d.src, sound: API.AC ? API.AC.state : 'none', rate: API.AC ? API.AC.sampleRate : 0 }); if (API.AC && !API.AC.__nlog) { API.AC.__nlog = 1; API.AC.addEventListener('statechange', () => add('sound', 'clock ' + API.AC.state)); } if (d && d.src !== 'cam' && !SUM.cam) SUM.cam = 'not used (' + (d && d.src) + ' play)'; recStart('start'); });
  API.on('done', d => { SUM.ended = 'done' + (SUM.wins ? ', won' : ''); add('DONE', d); flush(); keepVisit(); clearTimeout(R.endT); R.endT = setTimeout(() => recStop('done'), QA ? 60000 : 3000); if (QA) QA.end(); else endButtons(); });
  API.on('step', d => { SUM.steps++; SUM.lastStep = d.id || ''; add('STEP', d); }); API.on('stepdone', d => { SUM.stepsDone++; add('stepdone', d); });
  API.on('lift', d => { cnt(SUM.hit, d.part || '?'); add('HIT', d); }); API.on('near', d => { cnt(SUM.near, d.part || '?'); add('almost', d); }); API.on('miss', d => { cnt(SUM.miss, (d.part || '?') + '/' + (d.why || '?')); add('MISS', d); });
  API.on('win', d => { SUM.wins++; add('WIN', d); });
  API.on('say', d => { SUM.said++; add('say', (d.by ? d.by + ' ' : '') + d.n + ' ' + num(d.d || 0) + 's ' + JSON.stringify(d.t || '')); });
  API.on('snd', d => { if (d && d.n !== 'tick' && !(API.LINES && API.LINES[d.n])) add('snd', d); });
  API.on('big', d => add('big', JSON.stringify(d.t) + ' ' + num(d.d || 0) + 's'));
  API.on('beat', d => { if (d.n % 16 === 0) add('beat', d); });
  API.on('told', d => { SUM.live++; add('TOLD', JSON.stringify(d.text || '')); });
  let heardT = 0; API.on('heard', d => { if (d.final && d.text) { SUM.heard++; add('HEARD', JSON.stringify(d.text) + (d.by ? ' by=' + d.by : '')); } else if (now() - heardT > 1500) { heardT = now(); add('heard', d.text ? JSON.stringify(d.text) + ' (not final)' : 'he starts to speak'); } });
  API.on('voice', d => { if (d.on) SUM.voiceOn++; add('VOICE', d); });
  API.on('chat', d => { SUM.chat++; add('chat', d); });
  API.on('log', d => { if (!d) return; const k = d.k || 'note', o = Object.assign({}, d); delete o.k; if (/tool/.test(k)) SUM.tools++; add(k, o); });
  document.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('button,[role=button],a'); if (b && !b.closest('#nsheet')) add('tap', (b.id ? '#' + b.id + ' ' : '') + JSON.stringify((b.textContent || b.getAttribute('aria-label') || '').trim().slice(0, 40))); }, true);
  document.addEventListener('visibilitychange', () => { add('page', document.hidden ? 'HIDDEN' : 'visible again'); if (document.hidden) { flush(); keepVisit(); recHide(); if (QA) QA.leave(); } else recShow(); });
  addEventListener('pagehide', () => { add('page', 'leaving' + (SUM.ended ? '' : ' (part ' + (API.part && API.part.n) + ')')); flush(); recStop('leave'); keepVisit(); if (QA) QA.leave(); });
  /* [n26] a live talk opens the next page in a frame over this one (shell.js): this film ends when that one stands in front */
  if (QA) API.on('stage.go', () => { const iv = setInterval(() => { try { const S = window.top.__STAGE; if (S && S.next) return; } catch (e) { } clearInterval(iv); add('page', 'the next page stands in front'); recStop('stage'); QA.leave(); }, 150); });
  let lastPart = '';

  /* ---- once a second: the body tracker. Every 5 s: the frame rate of the 3D picture ---- */
  let pN = 0, pLast = null, fT = performance.now(), fD = [], sec = 0, startAt = 0;
  const GROUPS = [['head', [0]], ['shoulders', [11, 12]], ['elbows', [13, 14]], ['wrists', [15, 16]], ['hips', [23, 24]], ['knees', [25, 26]], ['ankles', [27, 28]]];
  function poseTick() { const pl = API.pl; if (!pl) return; const part = API.part && API.part.n; if (part && part !== lastPart) { lastPart = part; add('part', part); } if (pl.src !== 'cam' || !API.started || API.away) { pN = 0; return; }
    const k = pl.pts, n = pN; pN = 0; SUM.camS++; if (!SUM.cam || /^not used/.test(SUM.cam)) SUM.cam = 'on' + (API.vid && API.vid.videoWidth ? ' ' + API.vid.videoWidth + 'x' + API.vid.videoHeight : ''); let s = 'fps=' + n + ' seen=' + (pl.seen ? 1 : 0);
    if (k && k.length > 28) { const inn = i => k[i].visibility > .5 && k[i].x >= 0 && k[i].x <= 1 && k[i].y >= 0 && k[i].y <= 1, got = GROUPS.filter(g => g[1].every(inn)).map(g => g[0]), whole = got.length === GROUPS.length, half = GROUPS.filter(g => !g[1].every(inn) && g[1].some(inn)).map(g => g[0]), vis = k.filter((p, i) => inn(i)).length;
      const v = API.vid, ar = v && v.videoWidth ? v.videoWidth / v.videoHeight : 4 / 3, sw = Math.hypot((k[11].x - k[12].x) * ar, k[11].y - k[12].y) / ar, top = Math.min(k[0].y, k[11].y), bot = Math.max(k[27].y, k[28].y);
      /* [CLI-FILL] distance guess: shoulders 0.36 m wide (adult), camera sees about 62 degrees across. A guess, good to about a third. */
      const dist = sw > .01 ? +(0.36 / (sw * 1.2)).toFixed(1) : 0;
      s += ' points=' + vis + '/33 in=' + (whole ? 'ALL(head..ankles)' : got.join('+') || 'none') + (half.length ? ' half=' + half.join('+') : '') + ' shoulders=' + (sw * 100).toFixed(0) + '%w' + ' body=' + (whole ? ((bot - top) * 100).toFixed(0) + '%h' : 'cut') + ' dist~' + dist + 'm';
      if (pl.seen) { SUM.seenS++; if (whole) SUM.fullS++; if (dist && SUM.dist.length < 600) SUM.dist.push(dist); } } else s += ' points=0 (nobody found)';
    SUM.pose.push(n); if (SUM.pose.length > 900) SUM.pose.shift(); if (sec > 3 && n < SUM.poseLow) SUM.poseLow = n; sec++;
    add('pose', s + ' clock=' + (API.clock || 0).toFixed(1)); }
  function fpsTick() { if (fD.length < 5) { fD = []; return; } const a = fD.slice().sort((x, y) => x - y), m = Math.round(1000 / a[a.length >> 1]), lowDt = a[Math.min(a.length - 1, Math.floor(a.length * .95))], low = Math.round(1000 / lowDt), worst = Math.round(a[a.length - 1]); fD = [];
    if (!API.started || API.away || API.FILM || now() - startAt < 6000) return;   /* the first seconds after the start (files unpack, shaders warm up) are not the game's frame rate */ SUM.fps.push(m); if (SUM.fps.length > 400) SUM.fps.shift(); if (low < SUM.fpsLow) SUM.fpsLow = low; add('fps', 'median=' + m + ' low=' + low + ' longest=' + worst + 'ms level=' + API.level + (R.on ? ' rec=' + R.fps + 'fps' : '') + (window.stats ? ' calls=' + window.stats.calls + ' tri=' + window.stats.tri : '')); }
  /* [n20, 30 Dec 2026] THE SPEED LINE, every 5 s and in the header: does this computer keep up? pictures a second, the longest time the page stood still, gaps in his microphone sound, how fast a tool and she answered */
  let spW = 0, spO = 0, spL = performance.now(), askAt = 0; setInterval(() => { const n = performance.now(), d = n - spL - 50; spL = n; if (document.hidden) return; if (d > spW) spW = d; if (d > 200) spO++; }, 50);
  API.on('voice.end', () => { askAt = now(); }); API.on('voice.on', () => { if (askAt) { const s = (now() - askAt) / 1000; askAt = 0; if (s < 15) { SP.ans.push(s); if (SP.ans.length > 60) SP.ans.shift(); } } });
  function speedTick() { if (!API.started || document.hidden) { spW = spO = 0; return; } const p = window.PERF || {}, b = window.__brain && window.__brain.S || {}; SP.worst = Math.max(SP.worst, spW); SP.over += spO; SP.gap = Math.max(SP.gap, b.micGap || 0); SP.gaps = b.micGaps || 0; SP.tool = Math.max(SP.tool, b.toolMs || 0); SP.lv = p.level || 0; if (p.fps) { SP.fps.push(p.fps); if (SP.fps.length > 200) SP.fps.shift(); }
    add('speed', 'pictures=' + (p.fps || '?') + '/s card=' + Math.round(p.gpu || 0) + 'ms step=' + (p.level || 0) + (p.soft ? ' NO GRAPHICS CARD' : '') + ' tracker=' + (p.trip || 0) + 'ms longest stop=' + Math.round(spW) + 'ms stops>200ms=' + spO + (b.mode === 'live' ? ' mic gap=' + Math.round((b.lineSt || {}).gap || 0) + 'ms mic loudest=' + (b.micPeak > 1e-7 ? Math.round(20 * Math.log10(b.micPeak)) + 'dB' : 'ZERO') + ' line quiet=' + Math.round((b.lineSt || {}).rx || 0) + 'ms' : '') + (SP.ans.length ? ' her answer=' + SP.ans[SP.ans.length - 1].toFixed(1) + 's' : '')); b.micPeak = 0; /* [n31] the loudest moment since the last line: tells a dead microphone (ZERO) from a quiet player (about -85 to -60 dB) */ spW = spO = 0; }
  setInterval(speedTick, 5000);
  const iv1 = setInterval(poseTick, 1000), iv5 = setInterval(fpsTick, 5000), iv2 = setInterval(flush, 2000), iv10 = setInterval(keepVisit, 10000); void iv1; void iv5; void iv2; void iv10;

  /* ================= 2. THE VIDEO ================= */
  const RC = Object.assign({ w: 540, fps: 20, kbit: 900 }, CF.rec, QA && QA.rec), R = { on: false, mr: null, id: '', cv: null, g: null, k: 1, ops: [], scanAt: 0, paintAt: 0, mime: '', t0: 0, bytes: 0, n: 0, fps: RC.fps, frames: 0, paused: false, puts: [], hideT: 0, wasOn: false, stopping: null, tick: 0 };
  const consent = () => QA ? QA.on ? 'yes' : 'no' : ls.get(CKEY);
  /* the sound: everything the page plays goes to its AudioContext's destination. connect() is taught to also feed a recording tap of that context (only after the yes). */
  const taps = new WeakMap(), tapList = []; let mainCtx = null;
  function tapFor(ctx) { let t = taps.get(ctx); if (!t) { try { t = ctx.createMediaStreamDestination(); } catch (e) { return null; } taps.set(ctx, t); tapList.push([ctx, t]); if (mainCtx && ctx !== mainCtx) bridge(t); } return t; }
  function bridge(t) { try { const s = mainCtx.createMediaStreamSource(t.stream); c0.call(s, tapFor(mainCtx)); t.__br = s; } catch (e) { add('rec', 'second sound clock not mixed: ' + e.message); } }
  const AN = window.AudioNode, c0 = AN && AN.prototype.connect, d0 = AN && AN.prototype.disconnect;
  if (AN && !AN.prototype.__nlog) { AN.prototype.__nlog = 1;
    AN.prototype.connect = function (to, ...r) { const out = c0.call(this, to, ...r); try { if (to && to === this.context.destination && (QA || consent() === 'yes') && this.context.createMediaStreamDestination) { const t = tapFor(this.context); if (t && this !== t.__br) c0.call(this, t); } } catch (e) { } return out; };
    AN.prototype.disconnect = function (to, ...r) { try { if (to && to === this.context.destination) { const t = taps.get(this.context); if (t) d0.call(this, t); } } catch (e) { } return d0.call(this, ...(to === undefined ? [] : [to, ...r])); }; }
  const micNodes = new WeakSet(); function micIn(s) { try { if (!R.on || !mainCtx || !s || micNodes.has(s) || !s.getAudioTracks().some(t => t.readyState === 'live')) return; micNodes.add(s); const src = mainCtx.createMediaStreamSource(s); c0.call(src, tapFor(mainCtx)); R.mic = src; add('rec', 'his microphone is mixed into the video'); } catch (e) { add('rec', 'microphone not mixed: ' + e.message); } }
  function pickMime() { const M = window.MediaRecorder, c = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4;codecs=avc1.42E01E,opus', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp8,opus', 'video/webm;codecs=vp9,opus', 'video/webm']; if (QA) c.unshift('video/webm;codecs=h264,opus', 'video/webm;codecs=vp8,opus', 'video/webm;codecs=vp9,opus');   /* [n26] measured on a busy processor: in mp4 the sound came out up to 7 s shorter than the picture, in webm every piece of sound carries its time (largest gap .08 s); h264 before vp8: it costs far less on a slow processor */ if (API.Q.get('recmime')) c.unshift(API.Q.get('recmime')); for (const m of c) { try { if (!(QA && QA.badMime.has(m)) && M.isTypeSupported(m)) { if (QA) QA.picked = m; return m; } } catch (e) { } } return ''; }

  /* the picture: one small canvas; her 3D canvas and the camera canvases are copied in, words and buttons are drawn again from the page (5 times a second they are read, every picture they are drawn) */
  function scan() { const ops = [], k = R.k, g = R.g, W = innerWidth, H = innerHeight;
    const walk = (el, a, depth) => { const tag = el.tagName; if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'svg' || tag === 'LINK' || el.hidden) return; const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') return; a *= +cs.opacity; if (a < .05) return;
      if (depth) { const r = el.getBoundingClientRect(); if (r.width > 1 && r.height > 1 && r.bottom > 0 && r.top < H && r.right > 0 && r.left < W) {
        if (tag === 'CANVAS' || tag === 'VIDEO' || tag === 'IMG') ops.push({ el, x: r.left * k, y: r.top * k, w: r.width * k, h: r.height * k, a });
        else { let bg = cs.backgroundColor; if (!bg || /rgba\(\d+, \d+, \d+, 0\)|transparent/.test(bg)) { const gi = cs.backgroundImage; bg = gi && gi.includes('gradient') ? (/rgba?\([^)]+\)/.exec(gi.replace(/rgba\(\d+, \d+, \d+, 0\)/g, '')) || [null])[0] : null; }
          let t = ''; if (tag === 'INPUT' || tag === 'TEXTAREA') t = el.value || el.placeholder || ''; else for (const c of el.childNodes) if (c.nodeType === 3) t += c.nodeValue; t = t.replace(/\s+/g, ' ').trim(); const bw = parseFloat(cs.borderTopWidth) || 0;
          if (bg || t || bw) { const o = { x: r.left * k, y: r.top * k, w: r.width * k, h: r.height * k, a, bg, rad: Math.min((parseFloat(cs.borderTopLeftRadius) || 0) * k, r.height * k / 2, r.width * k / 2), bc: bw ? cs.borderTopColor : null, bw: bw * k };
            if (t) { const fs = Math.max(6, parseFloat(cs.fontSize) * k * (r.width / (el.offsetWidth || r.width) || 1)), pl = (parseFloat(cs.paddingLeft) || 0) * k, pr = (parseFloat(cs.paddingRight) || 0) * k, mw = Math.max(20, o.w - pl - pr); o.font = `${cs.fontWeight} ${fs.toFixed(1)}px system-ui,sans-serif`; o.col = cs.color; g.font = o.font; const words = t.split(' '), L = []; let cur = '';
              for (const w of words) { const nx = cur ? cur + ' ' + w : w; if (cur && g.measureText(nx).width > mw + 1) { L.push(cur); cur = w; } else cur = nx; } if (cur) L.push(cur); const lh = (parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.2) * k; o.L = L.slice(0, 12); o.lh = lh; o.al = cs.textAlign === 'left' || cs.textAlign === 'start' ? 'left' : cs.textAlign === 'right' || cs.textAlign === 'end' ? 'right' : 'center'; if (cs.display.includes('flex') && cs.justifyContent === 'center') o.al = 'center';
              o.tx = o.al === 'left' ? o.x + pl : o.al === 'right' ? o.x + o.w - pr : o.x + pl + mw / 2; const pt = (parseFloat(cs.paddingTop) || 0) * k, pb = (parseFloat(cs.paddingBottom) || 0) * k; o.ty = el.children.length && L.length * lh < o.h * .6 ? o.y + pt + lh / 2 : o.y + pt + (o.h - pt - pb) / 2 - (o.L.length - 1) * lh / 2;
              const sw = parseFloat(cs.webkitTextStrokeWidth) || 0; if (sw) { o.sw = sw * 2 * k; o.sc = cs.webkitTextStrokeColor; } }
            ops.push(o); } } } }
      for (const c of el.children) walk(c, a, depth + 1); };
    try { walk(document.body, 1, 0); } catch (e) { } R.ops = ops; }
  function paint() { const g = R.g, cv = R.cv; g.globalAlpha = 1; g.fillStyle = '#231546'; g.fillRect(0, 0, cv.width, cv.height);
    for (const o of R.ops) { g.globalAlpha = o.a; if (o.el) { try { if (o.el.width !== 0 && (o.el.tagName !== 'VIDEO' || o.el.readyState >= 2)) g.drawImage(o.el, o.x, o.y, o.w, o.h); } catch (e) { } continue; }
      if (o.bg || o.bc) { g.beginPath(); if (g.roundRect) g.roundRect(o.x, o.y, o.w, o.h, o.rad); else g.rect(o.x, o.y, o.w, o.h); if (o.bg) { g.fillStyle = o.bg; g.fill(); } if (o.bc && o.bw > .3) { g.strokeStyle = o.bc; g.lineWidth = o.bw; g.stroke(); } }
      if (o.L) { g.font = o.font; g.textAlign = o.al; g.textBaseline = 'middle'; g.fillStyle = o.col; for (let i = 0; i < o.L.length; i++) { const y = o.ty + i * o.lh; if (o.sw) { g.lineJoin = 'round'; g.lineWidth = o.sw; g.strokeStyle = o.sc; g.strokeText(o.L[i], o.tx, y); } g.fillText(o.L[i], o.tx, y); } } }
    g.globalAlpha = 1; const s = Math.max(0, Math.round((now() - R.t0) / 1000)), lab = 'REC ' + pad(Math.floor(s / 60)) + ':' + pad(s % 60) + ' · ' + PAGE + ' · ' + T().toFixed(0) + ' s'; g.font = '600 11px system-ui,sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; const w = g.measureText(lab).width + 22; g.fillStyle = '#000a'; g.fillRect(0, cv.height - 16, w, 16); g.fillStyle = '#ff3b3b'; g.beginPath(); g.arc(8, cv.height - 8, 4, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillText(lab, 16, cv.height - 7.5); R.frames++; }
  function draw() { const t = performance.now(); fD.push(t - fT); fT = t; if (fD.length > 600) fD.shift(); const pl = API.pl; if (pl && pl.pts !== pLast) { pLast = pl.pts; pN++; }
    if (!R.on || R.paused) return; if (t - R.paintAt < 1000 / (QA ? QA.fps(R.fps) : API.level >= 1 ? Math.min(R.fps, 15) : R.fps) - 4) return;   /* a phone the engine has already slowed down: 15 pictures a second */ R.paintAt = t; if (t - R.scanAt > 200) { R.scanAt = t; scan(); } paint(); }

  async function recStart(why) { try { clearTimeout(R.endT); if (R.on && !R.stopping) await recStop('restart'); if (R.stopping) await R.stopping; if (R.on) return;
    if (consent() !== 'yes') { add('rec', 'not recording (' + (consent() === 'no' ? 'the answer was no' : 'not asked yet') + ')'); return; } rq.hidden = true;
    if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) { add('rec', 'this browser cannot record'); SUM.rec.push('browser cannot record'); return; } const mime = pickMime(); if (!mime) { add('rec', 'no video format this browser can write'); return; }
    const W = innerWidth, H = innerHeight, k = W <= H ? RC.w / W : RC.w / H, cv = R.cv = document.createElement('canvas'); cv.width = Math.round(W * k / 2) * 2; cv.height = Math.round(H * k / 2) * 2; R.k = k; R.g = cv.getContext('2d', { alpha: false }); R.fps = API.level >= 1 ? Math.min(RC.fps, 15) : RC.fps; R.t0 = now(); R.frames = 0; R.ops = []; R.scanAt = 0;
    scan(); paint(); const stream = cv.captureStream(R.fps); mainCtx = API.AC || null; let audio = 'no sound clock';
    if (mainCtx && !(QA && QA.noSound)) { const t = tapFor(mainCtx); if (t) { for (const [c, o] of tapList) if (c !== mainCtx && !o.__br && c.state !== 'closed') bridge(o); const a = t.stream.getAudioTracks()[0]; if (a) { stream.addTrack(a); audio = 'page sound'; } } }
    const mr = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: RC.kbit * 1000, audioBitsPerSecond: 64000, ...(QA ? { videoKeyFrameIntervalDuration: 2000 } : {}) }); R.mr = mr; R.mime = mr.mimeType || mime; R.id = 'r' + now().toString(36); R.bytes = 0; R.n = 0; R.puts = []; R.paused = false; const id = R.id, meta = { id, t: now(), visit: V.id, page: PAGE, mime: R.mime, w: cv.width, h: cv.height, bytes: 0, sec: 0, state: 'recording' }; R.meta = meta;
    mr.ondataavailable = e => { if (!e.data || !e.data.size) return; meta.bytes += e.data.size; R.bytes = meta.bytes; meta.sec = Math.round((now() - meta.t) / 1000); if (QA) QA.piece(meta, e.data); const p = idb.tx(['chunks', 'recs'], 'readwrite', t => { t.objectStore('chunks').put({ rec: id, n: R.n++, blob: e.data }); t.objectStore('recs').put(meta); }).catch(err => add('rec', 'could not keep a piece: ' + (err && err.message))); R.puts.push(p); if (R.puts.length > 4) R.puts.shift(); };
    mr.onerror = e => { add('rec', 'recorder error: ' + (e.error && e.error.message || e.type)); if (QA) QA.fail(meta); };
    await idb.put('recs', meta); const all = (await idb.all('recs')).sort((a, b) => b.t - a.t); for (const r of all.slice(KEEP_RECS)) await idb.delRec(r.id);
    if (QA) QA.recBegin(meta); mr.start(QA ? 4000 : 2000); R.on = true; btn.classList.add('rec'); if (micStream) micIn(micStream); if (window.__brain && window.__brain.micStream) micIn(window.__brain.micStream);
    if (!window.__doorGo) window.__doorGo = window.__nlogGo = async u => { add('page', 'opens ' + u); await Promise.race([recStop('door'), new Promise(r => setTimeout(r, 1500))]); flush(); location.assign(u); };
    add('rec', { ON: why, format: R.mime, size: cv.width + 'x' + cv.height, fps: R.fps, kbit: RC.kbit, sound: audio, id });
  } catch (e) { add('rec', 'could not start: ' + (e && e.message)); R.on = false; btn.classList.remove('rec'); } }
  function recStop(why) { if (!R.on) return Promise.resolve(); if (R.stopping) return R.stopping; const mr = R.mr, meta = R.meta; clearTimeout(R.hideT);
    return R.stopping = new Promise(ok => { let done = false; const fin = async () => { if (done) return; done = true; try { await Promise.all(R.puts); meta.state = 'done'; meta.why = why; meta.sec = Math.round((now() - meta.t) / 1000); await idb.put('recs', meta); } catch (e) { } if (QA) QA.recEnd(meta, why); R.on = false; R.mr = null; R.stopping = null; btn.classList.remove('rec'); if (window.__doorGo === window.__nlogGo) window.__doorGo = window.__nlogGo = undefined;
        const kind = /mp4/.test(meta.mime) ? 'mp4' : 'webm', s = kind + ' ' + meta.sec + ' s ' + (meta.bytes / 1e6).toFixed(1) + ' MB (' + meta.page + ')'; add('rec', { OFF: why, format: meta.mime, sec: meta.sec, bytes: meta.bytes, frames: R.frames, perMin: meta.sec ? Math.round(meta.bytes / meta.sec * 60) : 0 }); SUM.rec.push(s); if (SUM.rec.length > 4) SUM.rec.shift(); flush(); ok(); };
      try { mr.onstop = () => setTimeout(fin, 30); if (mr.state !== 'inactive') mr.stop(); else fin(); } catch (e) { fin(); } setTimeout(fin, 1300); }); }
  function recHide() { if (!R.on || R.stopping) return; try { R.mr.requestData(); R.mr.pause(); R.paused = true; add('rec', 'paused (page hidden)'); } catch (e) { } R.hideT = setTimeout(() => { R.wasOn = true; recStop('hidden'); }, 20000); }   /* [CLI-FILL] a short look away keeps one file; 20 s hidden closes it */
  function recShow() { clearTimeout(R.hideT); if (R.on && R.paused && !R.stopping) { try { R.mr.resume(); R.paused = false; add('rec', 'goes on'); } catch (e) { } } else if (R.wasOn && API.started && !SUM.ended) { R.wasOn = false; recStart('back'); } }
  async function recFile(id) { const all = (await idb.all('recs')).sort((a, b) => b.t - a.t), m = id ? all.find(r => r.id === id) : all[0]; if (!m) return null; if (R.on && R.id === m.id) await recStop('send'); const ch = await idb.chunks(m.id); if (!ch.length) return null; const type = m.mime.split(';')[0], ext = /mp4/.test(type) ? 'mp4' : 'webm', d = new Date(m.t);
    return new File(ch.map(c => c.blob), `nova-${m.page}-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}.${ext}`, { type }); }

  /* ================= 3. THE BUTTON, THE SHEET, THE QUESTION ================= */
  const mk = (tag, id, html, cls) => { const e = document.createElement(tag); if (id) e.id = id; if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const btn = mk('button', 'nlog', '<i></i><span>Log</span>'); btn.setAttribute('aria-label', 'Log and video: open to send them'); document.body.appendChild(btn);
  const rq = mk('div', 'nrq', 'Record this game so we can fix it? The video stays on your phone until you send it.<div><button class="y">Yes, record</button><button class="n">No</button></div>'); rq.hidden = consent() === 'yes' || consent() === 'no' || !window.MediaRecorder; document.body.appendChild(rq);
  const answer = v => { ls.set(CKEY, v); rq.hidden = true; add('rec', 'the answer to "record this game?" is ' + v.toUpperCase()); if (v === 'yes' && API.started && !R.on && !SUM.ended) recStart('yes'); if (v === 'no' && R.on) recStop('no'); };
  rq.querySelector('.y').onclick = () => answer('yes'); rq.querySelector('.n').onclick = () => answer('no');
  API.on('start', () => { rq.hidden = true; });   /* played without an answer = not recorded; the question comes again next time */
  const sheet = mk('div', 'nsheet', '<div><button id="nsx" aria-label="Close">✕</button><h3>Log and video</h3><p id="nsst"></p><pre id="nspre"></pre><div id="nsmsg" role="status"></div><div class="g"><button id="nssl">Send log</button><button id="nssv">Send video</button><button id="nscp" class="q">Copy log</button><button id="nsdl" class="d">Delete</button><button id="nsrc" class="q" style="grid-column:1/3"></button></div><div id="nsrl"></div><p>Nothing is sent by this page. "Send" opens your phone\'s own share list. The log holds what was said and typed in this visit.</p></div>'); sheet.hidden = true; document.body.appendChild(sheet);
  const q = s => sheet.querySelector(s), msg = (t, bad) => { q('#nsmsg').textContent = t; q('#nsmsg').style.color = bad ? '#a11' : '#1b6b3a'; };
  let logFile = null, delArm = 0;
  const mb = b => b > 1e6 ? (b / 1e6).toFixed(1) + ' MB' : Math.round(b / 1000) + ' kB', mmss = s => Math.floor(s / 60) + ':' + pad(s % 60);
  async function fill() { q('#nspre').textContent = lastLines(15) || '(no lines yet)'; const c = consent(); q('#nsrc').textContent = c === 'yes' ? 'Video recording is ON. Turn it off' : 'Video recording is OFF. Turn it on'; q('#nsrc').hidden = !window.MediaRecorder;
    let recs = []; try { recs = (await idb.all('recs')).sort((a, b) => b.t - a.t); } catch (e) { } q('#nssv').disabled = !recs.length; q('#nsst').textContent = (R.on ? '● Recording now (' + mmss(Math.round((now() - R.t0) / 1000)) + '). ' : '') + 'This visit: ' + V.pages.join(' > ') + ', ' + (lines.length) + ' lines on this page. Videos kept on this phone: ' + recs.length + ' (the last ' + KEEP_RECS + ').';
    const rl = q('#nsrl'); rl.textContent = ''; for (const r of recs) { const d = new Date(r.t), row = mk('div', '', '', 'r'), sp = mk('span', '', null), b = mk('button', '', null); sp.textContent = `${r.page} · ${pad(d.getHours())}:${pad(d.getMinutes())} · ${mmss(r.sec || 0)} · ${mb(r.bytes || 0)} · ${/mp4/.test(r.mime) ? 'mp4' : 'webm'}${r.state === 'recording' && !(R.on && R.id === r.id) ? ' (cut off)' : ''}`; b.textContent = 'Send'; b.onclick = () => sendVideo(r.id); row.append(sp, b); rl.appendChild(row); }
    try { logFile = new File([text()], 'nova-log-' + V.id + '.txt', { type: 'text/plain' }); } catch (e) { logFile = null; } }
  const openSheet = () => { sheet.hidden = false; msg(''); delArm = 0; q('#nsdl').textContent = 'Delete'; fill(); add('log', 'sheet opened'); }, closeSheet = () => { sheet.hidden = true; };
  btn.onclick = openSheet; q('#nsx').onclick = closeSheet; sheet.addEventListener('click', e => { if (e.target === sheet) closeSheet(); });
  async function copyLog(say = true) { const t = text(); try { await navigator.clipboard.writeText(t); } catch (e) { try { const ta = mk('textarea'); ta.value = t; ta.style.cssText = 'position:fixed;left:0;top:0;opacity:0'; document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); if (!ok) throw e; } catch (e2) { if (say) msg('Could not copy. Press and hold the text above to copy it.', true); q('#nspre').textContent = t; return false; } } if (say) msg('Log copied (' + mb(t.length) + '). Paste it in the chat.'); add('log', 'copied'); return true; }
  async function sendLog() { let f = logFile; try { f = new File([text()], 'nova-log-' + V.id + '.txt', { type: 'text/plain' }); } catch (e) { }
    try { if (f && navigator.canShare && navigator.canShare({ files: [f] })) { add('log', 'share sheet opened for the log'); await navigator.share({ files: [f], title: 'Nova log' }); msg('Log sent.'); return 'share'; } } catch (e) { if (e && e.name === 'AbortError') { msg('Not sent.', true); return 'abort'; } add('log', 'share failed: ' + (e && e.message)); }
    if (await copyLog(false)) { msg('This browser cannot share a file. The log is copied: paste it in the chat.'); return 'copy'; } return 'none'; }
  async function sendVideo(id) { msg('Getting the video ready…'); let f = null; try { f = await recFile(id); } catch (e) { add('rec', 'could not read the video: ' + (e && e.message)); } if (!f) { msg('There is no video on this phone yet. Say yes to recording, then play.', true); return 'none'; } add('rec', { send: f.name, bytes: f.size, type: f.type });
    try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'Nova video' }); msg('Video sent (' + mb(f.size) + ').'); fill(); return 'share'; } } catch (e) { if (e && e.name === 'AbortError') { msg('Not sent.', true); fill(); return 'abort'; } add('rec', 'share failed: ' + (e && e.name) + ' ' + (e && e.message)); }
    try { const u = URL.createObjectURL(f), a = mk('a'); a.href = u; a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); msg('Saved to this phone\'s downloads: ' + f.name + ' (' + mb(f.size) + '). Send it from there.'); fill(); return 'download'; } catch (e) { msg('Could not save the video.', true); return 'none'; } }
  q('#nssl').onclick = sendLog; q('#nssv').onclick = () => sendVideo(); q('#nscp').onclick = () => copyLog();
  q('#nsdl').onclick = async () => { if (now() - delArm > 5000) { delArm = now(); q('#nsdl').textContent = 'Really delete?'; msg('Tap again to delete the log and the videos from this phone.', true); return; } delArm = 0; q('#nsdl').textContent = 'Delete'; if (R.on) await recStop('delete'); try { await idb.clear(); } catch (e) { } for (let i = 0; i <= V.seq; i++) ss.del(SKEY + '.p' + i); lines.length = 0; for (const k in SUM) { const v = SUM[k]; SUM[k] = Array.isArray(v) ? [] : typeof v === 'object' ? {} : typeof v === 'number' ? (/Low$/.test(k) ? 999 : 0) : ''; } add('log', 'log and videos deleted by the player'); flush(); msg('Deleted from this phone.'); fill(); };
  q('#nsrc').onclick = () => { answer(consent() === 'yes' ? 'no' : 'yes'); msg(consent() === 'yes' ? 'Recording is on. A red dot shows while it records.' : 'Recording is off.'); fill(); };
  /* the end screen: the same two send buttons, once */
  let endRow = null; function endButtons() { if (endRow || !$('go')) return; endRow = mk('div', 'nend', '<button>Send log</button><button>Send video</button>'); const [a, b] = endRow.querySelectorAll('button'); a.onclick = async () => { const r = await sendLog(); if (r === 'copy') { a.textContent = 'Log copied'; } }; b.onclick = async () => { b.textContent = 'Getting it ready…'; const r = await sendVideo(); b.textContent = r === 'download' ? 'Saved to downloads' : r === 'none' ? 'No video' : 'Send video'; }; if (consent() !== 'yes') b.hidden = true; $('go').insertBefore(endRow, $('go').firstChild); }
  let recLab = 0; setInterval(() => { if (R.on) { const s = Math.round((now() - R.t0) / 1000); btn.lastChild.textContent = 'REC ' + mmss(s) + ' · Log'; recLab = 1; } else if (recLab) { recLab = 0; btn.lastChild.textContent = 'Log'; } }, 1000);

  window.NLOG = { BUILD, add, text, flush, lines, V, SUM, R, idb, consent, answer, recStart, recStop, recFile, sendLog, sendVideo, copyLog, open: openSheet, close: closeSheet, lastLines, header, scan, paint, keepVisit }; if (QA) QA.ready(window.NLOG);
  flush(); keepVisit();
  API.shown = () => { if (API.off) draw(); }; return { draw() { if (!API.off) draw(); } };   /* [n26] without a graphics card she is drawn beside the screen first (engine.js OFF): copied then, she was missing in the film */
}
