/* ARRIVAL, THE PART BEFORE THE ENGINE (31 Dec 2026, lane n40 MAGIC). Plan: tools/n3d/arrive/PLAN-MAGIC.md. Skill: arrival-and-comeback.
   One tag in the head of play.html loads this file. It does NOTHING on a page whose json has no "arrive" key (it reads the page json, which the engine reads anyway, and stops).
   On a page with the key:
   1. under 1 s: the room is on the screen and alive (colours and stars from code at once, then one small picture, then the room's own picture);
   2. REAL loading progress drives the magic (the engine's own marks, window.BOOT, and its body-file percent): a door of light opens, the ring fills, or a star grows. Never a timer;
   3. sparks to tap while waiting (nothing here is needed to go on); the first tap also wakes the sound;
   4. when her body is ready it brings in live/mods/arrive.js (her entrance, her words) and live/mods/bye.js (the ending) by itself: a page does not list them in "mods";
   5. loading that stands still for 8 s says so in one plain line; loading that fails gives the child a kind line and the grown-up a red banner.
   Simple version (weak device, "save data", ?arrive=simple): no spark flight. "Reduce motion": nothing flies, shakes or flashes.
   Page json: "arrive": { "who": "nova" | "nn" | "rio", "in": "a" | "b" | "c", "bye": true, "say": true }. Address bar: &arrive=a|b|c|simple|off.
   [n48 INTRO] "arrive": { "intro": 1, "tips": "body" | "finger" | "talk", "in": 1 | 2 | 3 } (or &intro=1, &in=1|2|3; &intro=0 = off) also loads live/arrive/intro.js:
   two animals get the room ready, helping tips stand in the ring, and she comes in by one of three longer entrances. Without that key nothing changes.
   For the other two files and for tests: window.ARRIVE (see the end of this file). */
(function () {
  'use strict';
  var Q = new URLSearchParams(location.search), NAME = Q.get('c') || 'nova', D = document, W = window, now = function () { return performance.now(); };
  if (!/^[a-z0-9-]{1,30}$/.test(NAME)) return;
  /* the demo: &who=nn | rio is another page file (the engine picks the page by c alone) */
  if (NAME === 'magic-demo' && /^(nn|rio)$/.test(Q.get('who') || '')) { Q.set('c', 'magic-demo-' + Q.get('who')); location.replace(location.pathname + '?' + Q.toString()); return; }
  var QA_ = Q.get('arrive') || '', OFF = QA_ === 'off', ROBOT = Q.has('film') || Q.has('bot'), STAGED = Q.get('staged') === '1' && W !== W.top;
  var KNOWN = 'nova.arrive.pages', known = {}; try { known = JSON.parse(localStorage.getItem(KNOWN)) || {}; } catch (e) { }
  if (OFF || known[NAME] === 0 && !QA_) { check(false); return; }
  /* [n73 READY] a treehouse page starts with a picture of HER in her room (play.html), and the live picture takes its place where she stands: no empty room, no ring, no door before it. &arrive=a|b|c = the entrance as before */
  var STILL = /-tree(-|$)/.test(NAME) && !QA_ && Q.get('treehouse') !== '0' && Q.get('intro') !== '1' && !Q.get('in');
  /* nobody may see another picture first: the page's own first picture stays dark until we know */
  var hold = D.createElement('style'); hold.textContent = '#poster{opacity:0!important}'; if (!STILL) D.head.appendChild(hold);
  var holdT = setTimeout(function () { if (!A) hold.remove(); }, 1500), A = null;
  check(true);

  function check(show) {
    fetch('live/' + NAME + '.json').then(function (r) { return r.json(); }).then(function (c) {
      var has = !!c.arrive && !OFF; try { known[NAME] = has ? 1 : 0; localStorage.setItem(KNOWN, JSON.stringify(known)); } catch (e) { }
      if (!has) { if (hold) hold.remove(); return; }
      var base = c.as ? fetch('live/' + c.as + '.json').then(function (r) { return r.json(); }) : Promise.resolve({});
      return base.then(function (b) { var cfg = Object.assign({}, b, c); if (!A) start(cfg, show); });
    }).catch(function () { if (hold) hold.remove(); });
  }

  /* ---------- everything below runs only on a page with the key ---------- */
  function start(CFG, show) {
    clearTimeout(holdT);
    var O = Object.assign({ bye: true, say: true }, CFG.arrive === true ? {} : CFG.arrive), model = String(CFG.model || 'nova.glb');
    var who = O.who || (/^rio/.test(model) ? 'rio' : /nova-(real|star)/.test(model) ? 'nn' : 'nova');
    var demo = /^magic-demo/.test(NAME), KEY = demo ? 'nova.memory.demo' : 'nova.memory.v1', mem = null; try { mem = JSON.parse(localStorage.getItem(KEY)); } catch (e) { }
    /* the demo can pretend a kind of visit (&visit=first|back|long); it has its own memory, real play is never touched */
    if (demo) { var vis = Q.get('visit') || 'first', dayz = vis === 'long' ? 9 : 1, t0 = Date.now() - dayz * 864e5;
      mem = vis === 'first' ? null : { v: 1, first: t0, sessions: [{ t: t0, game: O.game || 'wave', who: who, min: 4, done: true, left: false, won: true, facts: O.game === 'up' ? { lifts: 14, row: 5, src: 'cam' } : { parts: ['wrist', 'elbow'], src: 'cam' }, said: '', stars: 2, again: false }], promise: { kind: 'move', id: 'star', text: 'Next time I show you my secret move.', game: O.game || 'wave', t: t0 }, kept: [], stickers: ['hello', O.game || 'wave'], stats: {}, kv: {} };
      try { if (mem) localStorage.setItem(KEY, JSON.stringify(mem)); else localStorage.removeItem(KEY); } catch (e) { } }
    var visits = mem && mem.sessions ? mem.sessions.length : 0, stickers = mem && mem.stickers || [];
    var WAYS = ['b', 'a', 'c'], way = /^[abc]$/.test(QA_) ? QA_ : /^[abc]$/.test(O.in || '') ? O.in : WAYS[visits % 3];
    var inQ = Q.get('in') || '', introOn = Q.get('intro') !== '0' && (!!O.intro || Q.get('intro') === '1' || /^[123]$/.test(inQ)), inN = /^[123]$/.test(inQ) ? +inQ : /^[123]$/.test(String(O.in)) ? +O.in : 1;   /* 1 Jan 2027: the owner left the choice to us; entrance 1 is the one (Rio's entrance 1 is his own slide). 2 and 3 stay behind &in= */   /* [n48 INTRO] */
    if (introOn) way = 'b';   /* the approved concept: the ring of light fills while she loads */
    var calm = W.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches, cn = navigator.connection || {};
    var simple = QA_ === 'simple' || Q.get('lite') === '1' || Q.get('simple') !== '0' && ((navigator.hardwareConcurrency || 4) <= 2 || (navigator.deviceMemory || 4) <= 2 || !!cn.saveData);
    var visual = show && !ROBOT && !STAGED && !STILL;   /* robots and a page made ready under the door's talk get no loading room; the ending still comes */
    var T0 = now(), ev = {}, fire = function (n, d) { (ev[n] || []).forEach(function (f) { try { f(d); } catch (e) { console.warn('arrive', n, e); } }); };
    A = W.ARRIVE = { who: who, way: way, cfg: O, demo: demo, visual: visual, simple: simple, calm: calm, visits: visits, state: visual ? 'load' : 'off', p: 0, taps: 0, tapped: false, t: {}, STK: null, rect: null,
      on: function (n, f) { (ev[n] = ev[n] || []).push(f); }, fire: fire };
    A.t.boot = Math.round(T0); A.introOn = introOn && visual; A.inN = inN;

    /* ---- stickers: the pictures of the collection (the loading shelf here, the card in bye.js) ---- */
    var ST = function (bg, d, name) { return { name: name, svg: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="' + bg + '" stroke="#fff" stroke-width="3"/>' + d + '</svg>' }; }, w = 'fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"';
    A.STK = { hello: ST('#ff8fc7', '<path d="M24 11l3.6 7.6 8.4 1.1-6.2 5.8 1.6 8.3L24 29.8l-7.4 4 1.6-8.3-6.2-5.8 8.4-1.1z" fill="#fff"/>', 'Hello'),
      wave: ST('#5ad1b0', '<path d="M9 27c5-9 9-9 14 0s10 9 16 0" ' + w + '/>', 'Wave'), up: ST('#ffb52e', '<path d="M24 36V14M14 23l10-10 10 10" ' + w + '/>', 'Up Groove'),
      freeze: ST('#6fbfff', '<path d="M24 10v28M12 17l24 14M36 17L12 31" ' + w + '/>', 'Freeze'), energy: ST('#ff7a59', '<path d="M27 8L13 27h9l-2 13 15-20h-9z" fill="#fff"/>', 'Energy'),
      magic: ST('#a78bfa', '<circle cx="24" cy="29" r="7" fill="#fff"/><circle cx="14" cy="20" r="3.6" fill="#fff"/><circle cx="24" cy="15" r="3.6" fill="#fff"/><circle cx="34" cy="20" r="3.6" fill="#fff"/>', 'Magic'),
      move: ST('#f472b6', '<path d="M12 22h24v15H12zM10 16h28v6H10zM24 16v21" ' + w + '/><path d="M24 16c-8-9-12 0 0 0c12 0 8-9 0 0" ' + w + '/>', 'Secret move'),
      back: ST('#fb7185', '<path d="M24 37S10 28 10 19a7 7 0 0 1 14-2 7 7 0 0 1 14 2c0 9-14 18-14 18z" fill="#fff"/>', 'Back again') };
    A.ORDER = ['hello', 'wave', 'up', 'freeze', 'energy', 'magic', 'move', 'back'];

    /* ---- sound made in code: no files. Wakes on the first tap anywhere ---- */
    var AC = null, mute = Q.get('voice') === 'off';
    function tone(f, at, len, vol, type) { if (!AC || mute) return; try { var o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + (at || 0); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol || .12, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + (len || .5)); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + (len || .5) + .05); } catch (e) { } }
    A.chime = function (n) { var S = [1318, 1568, 1760, 2093, 2349]; tone(S[(n || 0) % S.length], 0, .5, .1); tone(S[(n || 0) % S.length] * 2, .02, .3, .04); };
    A.chord = function (big) { [523, 659, 784, 1047, 1319].slice(0, big ? 5 : 3).forEach(function (f, i) { tone(f, i * .07, big ? 1.5 : .9, .1); tone(f * 2, i * .07 + .01, .6, .03); }); };
    A.ac = function () { return mute ? null : AC; };
    A.whoosh = function (up) { if (!AC || mute) return; try { var o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; o.type = 'triangle'; o.frequency.setValueAtTime(up ? 220 : 880, t); o.frequency.exponentialRampToValueAtTime(up ? 1320 : 180, t + .45); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.07, t + .1); g.gain.exponentialRampToValueAtTime(.0008, t + .55); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + .6); } catch (e) { } };
    function wake() { if (A.tapped) return; A.tapped = true; try { AC = AC || new (W.AudioContext || W.webkitAudioContext)(); if (AC.state !== 'running') AC.resume(); } catch (e) { } fire('tap1'); var s = D.getElementById('arvsnd'); if (s) s.remove(); }
    W.addEventListener('pointerdown', wake, { capture: true, passive: true });

    /* ---- bring her own files in when the engine has her body ---- */
    var modsP = null, mods = function () { return modsP = modsP || new Promise(function (ok) { var n = 0, iv = setInterval(function () { var E = W.__n, api = E && E.api; if (api && E.MODS) { clearInterval(iv); var L = ['arrive'].concat(O.bye === false ? [] : ['bye']); Promise.all(L.map(function (m) { return import(new URL('live/mods/' + m + '.js', location.href).href).then(function (x) { return x.make(api); }).then(function (o) { if (o) E.MODS.push(o); }).catch(function (e) { console.error('arrive: ' + m, e); banner('Magic part did not load: live/mods/' + m + '.js'); }); })).then(ok); } else if (++n > 3000) { clearInterval(iv); ok(); } }, 40); }); };
    mods();
    function banner(t) { var g = W.NovaGuard; if (g && g.banner) return g.banner(t); var b = D.getElementById('arvred') || D.body.appendChild(Object.assign(D.createElement('div'), { id: 'arvred' })); b.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:99;background:#c81e1e;color:#fff;font:600 13px/1.3 system-ui,sans-serif;padding:8px 12px'; b.textContent = 'For a grown-up: ' + t; }
    A.banner = banner;

    /* ---- the room: colours at once, a small picture, then the room's own picture, framed exactly like the engine will frame it ---- */
    var PW = 1707, PH = 1500, TREE = CFG.treehouse && new URLSearchParams(location.search).get('treehouse') !== '0' ? (innerWidth < innerHeight ? 'p' : 'w') : '' /* [n72] the treehouse: its own small room picture, the ring of light hangs in the round window */, RING = TREE === 'p' ? [838, 560, 150] : TREE ? [969, 458, 240] : [878, 592, 232];   /* the neon ring in the room picture: centre and radius in its pixels (measured on puppet/plate_w.jpg) */
    function rect() { if (A.rect) return A.rect; var iw = innerWidth, ih = innerHeight, ar = iw / ih, wide = ar > 1, sh0 = (CFG.shots || {}).wait || [0, 560, 760], sw = wide && (CFG.shotsWide || {}).wait, s = sw || sh0, vh = Math.min(PH, sw ? s[2] : wide ? s[2] * .92 : Math.max(s[2], (s[3] || 330) / ar)), vw = vh * ar; if (vw > PW) { vw = PW; vh = vw / ar; }
      return { x: Math.min(PW - vw, Math.max(0, PW / 2 - 15 + s[0] - vw / 2)), y: Math.min(PH - vh, Math.max(0, s[1] - vh / 2)), w: vw, h: vh }; }
    var px = function (x, y) { var r = rect(); return [(x - r.x) * innerWidth / r.w, (y - r.y) * innerHeight / r.h]; }, sc = function () { return innerHeight / rect().h; };
    A.px = px; A.scale = sc; A.RING = RING;
    var css = D.createElement('style'); css.textContent =
      '#poster{opacity:0!important}' +
      '#arv{position:fixed;inset:0;z-index:3;overflow:hidden;background:linear-gradient(#9d86d6 0,#b9a3e6 56%,#e7b9a6 56.2%,#f0c9ae 100%);touch-action:none}' +
      '#arv>i,#arvfx{position:absolute;inset:0;display:block}#arvroom{background-repeat:no-repeat;opacity:0;transition:opacity .25s}#arvroom2{background-repeat:no-repeat;opacity:0;transition:opacity .4s}' +
      '#arvdim{background:radial-gradient(circle at var(--px,50%) var(--py,45%),#2a155000 0,#2a155055 78%)}' +
      '.arvs{position:absolute;width:10px;height:10px;margin:-5px;border-radius:50%;background:#fff;box-shadow:0 0 12px 4px #fff8;animation:arvtw 2.4s ease-in-out infinite}@keyframes arvtw{0%,100%{opacity:.25;transform:scale(.6)}50%{opacity:1;transform:scale(1.15)}}' +
      '#arvprop{position:absolute;left:0;top:0;width:0;height:0}' +
      '#arvring{position:absolute;overflow:visible;animation:arvbr 3.2s ease-in-out infinite}@keyframes arvbr{50%{filter:brightness(1.18)}}' +
      '#arvdoor{position:absolute;transform:translate(-50%,-100%);border-radius:46% 46% 0 0/30% 30% 0 0;background:linear-gradient(#fffbe8,#ffe9a8 70%,#ffd98a);box-shadow:0 0 40px 14px #fff3c4aa,0 0 110px 40px #ffd98a55;overflow:hidden;perspective:900px}' +
      '#arvdoor b{position:absolute;top:0;bottom:0;width:50%;background:linear-gradient(90deg,#6b4fb8,#8a6fd6);border:3px solid #c9b8f5;box-sizing:border-box;transition:transform .45s cubic-bezier(.3,.8,.3,1)}#arvdoor b:first-child{left:0;transform-origin:0 50%;border-radius:92% 0 0 0/30% 0 0 0}#arvdoor b:last-child{right:0;transform-origin:100% 50%;border-radius:0 92% 0 0/0 30% 0 0}' +
      '#arvsil{position:absolute;left:50%;bottom:0;transform-origin:50% 100%;height:92%;aspect-ratio:1/2;background:#3b2a78 center bottom/contain no-repeat;-webkit-mask:var(--sil) center bottom/contain no-repeat;mask:var(--sil) center bottom/contain no-repeat;opacity:.55;transition:transform .5s,opacity .5s}' +
      '#arvstar{position:absolute;width:64px;height:64px;margin:-32px;filter:drop-shadow(0 0 14px #fff) drop-shadow(0 0 30px #ffe58a);transition:transform .5s}' +
      '#arvshake{animation:arvsh .4s ease-in-out}@keyframes arvsh{20%{transform:translateX(-5px) rotate(-1deg)}45%{transform:translateX(5px) rotate(1deg)}70%{transform:translateX(-3px)}}' +
      '#arvrim{position:absolute;width:20px;height:20px;margin:-10px;border-radius:50%;box-shadow:0 0 0 3px #fff,0 0 22px 9px #fff,0 0 60px 20px #ffd9f2;opacity:0;pointer-events:none}' +
      '#arvflash{position:fixed;inset:0;z-index:4;background:radial-gradient(circle at var(--px,50%) var(--py,45%),#fff 0,#fff6d6 40%,#ffe2f4 100%);opacity:0;pointer-events:none}' +
      '#arvline{position:absolute;left:50%;bottom:calc(max(6px,env(safe-area-inset-bottom)) + 76px);transform:translateX(-50%);max-width:88vw;width:max-content;background:#34205fe6;color:#fff;font:700 17px/1.25 "Baloo 2","Nunito",system-ui,sans-serif;padding:10px 18px;border-radius:18px;text-align:center;opacity:0;transition:opacity .4s}#arvline button{display:block;margin:8px auto 0;border:0;border-radius:999px;padding:10px 22px;background:#ffd23f;color:#34205f;font:inherit;font-weight:800;cursor:pointer}' +
      '#arvshelf{position:absolute;left:50%;transform:translateX(-50%);bottom:max(74px,calc(env(safe-area-inset-bottom) + 60px));display:flex;gap:8px;padding:8px 12px;background:#ffffff2e;border-radius:999px;opacity:0;transition:opacity .5s}#arvshelf svg{width:34px;height:34px;display:block}' +
      '#arvsnd{position:fixed;left:10px;bottom:calc(max(6px,env(safe-area-inset-bottom)) + 34px);z-index:9;background:#34205fd9;color:#fff;font:700 13px/1 system-ui,sans-serif;padding:8px 12px;border-radius:999px;pointer-events:none;opacity:0;transition:opacity .5s}' +
      'body.arv #nrq{visibility:hidden}body.arvgo #arvsnd{display:none}body.arv #say,body.arv #cr{z-index:9}body.arv #go{z-index:9;visibility:hidden;pointer-events:none}body.arv.arvgo #go{visibility:visible;pointer-events:auto;animation:arvup .45s cubic-bezier(.34,1.4,.64,1)}@keyframes arvup{0%{transform:translateY(60px);opacity:0}}' +
      '@media (prefers-reduced-motion:reduce){.arvs,#arvring,#arvshake{animation:none}body.arv.arvgo #go{animation:none}#arvdoor b,#arvsil,#arvstar{transition:none}}';
    if (TREE) css.textContent += '#arv{background:linear-gradient(#8a5230 0,#b0713f 56%,#c98a4e 56.2%,#a8612f 100%)}#arvdim{background:radial-gradient(circle at var(--px,50%) var(--py,45%),#2a100000 0,#2a100066 78%)}#arvdoor b{background:linear-gradient(90deg,#7a4526,#a8683a);border-color:#f0c48a}';
    var root = D.createElement('div'); root.id = 'arv'; root.setAttribute('aria-hidden', 'true');
    root.innerHTML = '<i id="arvroom"></i><i id="arvroom2"></i><i id="arvdim"></i><div id="arvprop"></div><canvas id="arvfx"></canvas><div id="arvrim"></div><div id="arvshelf"></div><div id="arvline" role="status"></div>';
    var flash = D.createElement('div'); flash.id = 'arvflash';
    var $ = function (i) { return root.querySelector('#' + i); }, put = function () { if (!D.body) return requestAnimationFrame(put); D.body.classList.add('arv'); D.body.appendChild(root); D.body.appendChild(flash); if (!A.tapped && !mute && !A.introOn) { var s = D.createElement('div'); s.id = 'arvsnd'; s.textContent = 'Tap for sound'; D.body.appendChild(s); setTimeout(function () { s.style.opacity = 1; }, 1200); } layout(); A.t.css = Math.round(now()); };
    var base = 'puppet/', room = (CFG.assets ? 'live/' + CFG.assets : '../puppet/').replace(/^live\/\.\.\//, '').replace(/^\.\.\//, '') + (CFG.room || 'plate_w.jpg');
    function pic(el, src, mark) { var im = new Image(); im.onload = function () { el.style.backgroundImage = 'url(' + src + ')'; el.style.opacity = 1; if (!A.t[mark]) A.t[mark] = Math.round(now()); fire('pic', mark); }; (W.LOADER && LOADER.pic ? LOADER.pic(src) : Promise.resolve(src)).then(function (u) { src = u; im.src = u; }, function () { im.src = src; }); /* [n73] */ }

    /* the prop of this entrance */
    var prop = $('arvprop'), P = { el: null, at: [0, 0] }, stars = [];
    function build() {
      for (var i = 0; i < 7; i++) { var s = D.createElement('i'); s.className = 'arvs'; s.style.animationDelay = (-i * .37) + 's'; s.dataset.x = [.08, .9, .16, .82, .5, .3, .7][i]; s.dataset.y = [.1, .07, .34, .3, .045, .2, .16][i]; root.insertBefore(s, prop); stars.push(s); }
      if (way === 'b') prop.innerHTML = '<svg id="arvring" viewBox="-130 -130 260 260"><circle r="100" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="9"/><circle id="arvarc" r="100" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-dasharray="0 629" transform="rotate(-90)" style="filter:drop-shadow(0 0 7px #fff) drop-shadow(0 0 16px #ff9fe0);transition:stroke-dasharray .5s ease-out"/></svg>';
      else if (way === 'a') prop.innerHTML = '<div id="arvdoor"><div id="arvsil"></div><b></b><b></b></div>';
      else prop.innerHTML = '<svg id="arvtrail" style="position:absolute;left:0;top:0;overflow:visible" width="1" height="1"></svg><svg id="arvstar" viewBox="-12 -12 24 24"><path d="M0-11l3.2 6.9 7.5 1-5.5 5.2 1.4 7.5L0 5.9l-6.6 3.7 1.4-7.5-5.5-5.2 7.5-1z" fill="#fff8d6" stroke="#ffe58a" stroke-width="1"/></svg>';
      P.el = prop.firstChild; if (way === 'a') $('arvdoor').style.setProperty('--sil', 'url(live/arrive/sil-' + who + '.webp)');
    }
    var trail = [];
    function layout() { A.rect = null; var k = sc(), iw = innerWidth, ih = innerHeight, r0 = px(RING[0], RING[1]);
      [['arvroom', 1], ['arvroom2', 1]].forEach(function (e) { var el = $(e[0]), r = rect(); el.style.backgroundSize = (PW * iw / r.w) + 'px ' + (PH * ih / r.h) + 'px'; el.style.backgroundPosition = (-r.x * iw / r.w) + 'px ' + (-r.y * ih / r.h) + 'px'; });
      stars.forEach(function (s) { s.style.left = (s.dataset.x * iw) + 'px'; s.style.top = (s.dataset.y * ih) + 'px'; });
      var feet = [iw / 2, Math.min(ih * .9, px(0, 1010)[1])];
      if (way === 'b') { P.at = r0; var R = RING[2] * k, sv = $('arvring'); sv.style.width = sv.style.height = (R * 2.6) + 'px'; sv.style.left = (r0[0] - R * 1.3) + 'px'; sv.style.top = (r0[1] - R * 1.3) + 'px'; }
      else if (way === 'a') { var d = $('arvdoor'), dh = Math.min(ih * .62, 560 * k), fl = Math.min(ih * .86, px(0, 880)[1]); d.style.height = dh + 'px'; d.style.width = (dh * .5) + 'px'; d.style.left = (iw / 2) + 'px'; d.style.top = fl + 'px'; P.at = [iw / 2, fl - dh * .5]; }
      else { var a = [iw * .2, ih * .12], b = feet, tr = $('arvtrail'), h = ''; trail = []; for (var i = 1; i <= 7; i++) { var t = i / 8, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t * t; trail.push([x, y]); h += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (3 + i * .5) + '" fill="#fff" opacity=".18"/>'; } tr.innerHTML = h; var st = $('arvstar'); st.style.left = a[0] + 'px'; st.style.top = a[1] + 'px'; P.at = a; P.land = b; }
      A.at = way === 'c' ? P.land : P.at; A.feet = feet; root.style.setProperty('--px', A.at[0] + 'px'); root.style.setProperty('--py', A.at[1] + 'px'); flash.style.setProperty('--px', A.at[0] + 'px'); flash.style.setProperty('--py', A.at[1] + 'px');
      var c = $('arvfx'), dp = Math.min(W.devicePixelRatio || 1, 1.5); c.width = Math.round(iw * dp); c.height = Math.round(ih * dp); c.style.width = iw + 'px'; c.style.height = ih + 'px'; fx.dp = dp; show_(A.shown || 0, true); }
    /* progress on the prop: 0..1. Only ever what loading really did */
    function show_(p, force) { A.shown = p; if (!P.el) return;
      if (way === 'b') $('arvarc').setAttribute('stroke-dasharray', (p * 628.3).toFixed(1) + ' 629');
      else if (way === 'a') { var b = $('arvdoor').querySelectorAll('b'), ang = 4 + p * 62; b[0].style.transform = 'rotateY(' + (-ang) + 'deg)'; b[1].style.transform = 'rotateY(' + ang + 'deg)'; var s = $('arvsil'); s.style.transform = 'translateX(-50%) scale(' + (.25 + p * .75).toFixed(3) + ')'; s.style.opacity = (.15 + p * .5).toFixed(2); }
      else { $('arvstar').style.transform = 'scale(' + (.45 + p * 1.25).toFixed(3) + ') rotate(' + Math.round(p * 144) + 'deg)'; var cs = $('arvtrail').children; for (var i = 0; i < cs.length; i++) cs[i].setAttribute('opacity', p * 8 > i + .5 ? '.95' : '.18'); } }

    /* ---- sparks: fly to the prop, pop when tapped. Canvas, at most 14; none in the simple version ---- */
    var fx = { dp: 1, on: true, sp: [], bits: [], hang: 0 }, spr = null;
    function sprite() { var c = D.createElement('canvas'); c.width = c.height = 64; var g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.25, '#fff5c2'); r.addColorStop(.6, '#ffc9ec55'); r.addColorStop(1, '#ffc9ec00'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return c; }
    function spawn(s) { var iw = innerWidth, ih = innerHeight, e = Math.random() * 4 | 0; s = s || {}; s.x = e === 0 ? -20 : e === 1 ? iw + 20 : Math.random() * iw; s.y = e === 2 ? ih + 20 : e === 3 ? -20 : Math.random() * ih; s.r = 9 + Math.random() * 7; s.ph = Math.random() * 6.3; s.v = .16 + Math.random() * .13; s.a = 0; return s; }
    function pop(x, y, n, pw) { for (var i = 0; i < n; i++) { var a = Math.random() * 6.3, v = (.08 + Math.random() * .22) * (pw || 1); fx.bits.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - .08, t: 0, d: 500 + Math.random() * 400, r: 3 + Math.random() * 4 }); } if (fx.bits.length > 90) fx.bits.splice(0, fx.bits.length - 90); }
    A.pop = pop;
    var lastF = 0;
    function frame(t) { if (!fx.on) return; requestAnimationFrame(frame); if (A.introOn && A.state === 'load' && (fx.n = (fx.n || 0) + 1) % 3) return;   /* [n48 round 6] while her body loads the sparks are drawn every third picture: the animals and tips (CSS) are the show, and the loading gets the processor */ var dt = Math.min(50, t - lastF || 16); lastF = t; var c = A.fxc || root.parentNode && $('arvfx'); if (!c) return; var g = c.getContext('2d'), dp = fx.dp; g.setTransform(dp, 0, 0, dp, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight); if (!spr) spr = sprite(); g.globalCompositeOperation = 'lighter';
      var tg = fx.target || A.at || [innerWidth / 2, innerHeight / 2], slow = fx.hang ? .12 : 1;
      for (var i = 0; i < fx.sp.length; i++) { var s = fx.sp[i], dx = tg[0] - s.x, dy = tg[1] - s.y, d = Math.hypot(dx, dy) || 1; s.a = Math.min(1, s.a + dt / 500); if (!fx.free) { s.x += (dx / d * s.v + Math.cos(t / 600 + s.ph) * .05) * dt * slow; s.y += (dy / d * s.v + Math.sin(t / 500 + s.ph) * .05) * dt * slow; if (d < 16) { pop(s.x, s.y, 3, .5); spawn(s); } } else { s.y -= s.v * .35 * dt; s.x += Math.cos(t / 700 + s.ph) * .04 * dt; if (s.y < -20) { spawn(s); s.y = innerHeight + 20; s.x = Math.random() * innerWidth; } if (fx.side) { var m = innerWidth * .17; if (s.x > m && s.x < innerWidth - m) s.x = s.x < innerWidth / 2 ? Math.random() * m : innerWidth - Math.random() * m; } /* in the ending the sparks keep to the sides: never a light on her face */ }
        var r = s.r * (1 + .25 * Math.sin(t / 220 + s.ph)); g.globalAlpha = s.a; g.drawImage(spr, s.x - r * 2, s.y - r * 2, r * 4, r * 4); }
      if (!A.taps && fx.sp.length && !fx.free && t - T0 > 2500) { var h = fx.sp[0], q = (t % 1100) / 1100; g.globalCompositeOperation = 'source-over'; g.globalAlpha = (1 - q) * .9; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(h.x, h.y, 16 + q * 26, 0, 6.3); g.stroke(); g.globalCompositeOperation = 'lighter'; }   /* nobody has tapped yet: one spark shows a ring that says "tap me" without a word */
      for (i = fx.bits.length - 1; i >= 0; i--) { var b = fx.bits[i]; b.t += dt; if (b.t > b.d) { fx.bits.splice(i, 1); continue; } b.vy += .0005 * dt; b.x += b.vx * dt; b.y += b.vy * dt; var k = 1 - b.t / b.d; g.globalAlpha = k; g.drawImage(spr, b.x - b.r * 2, b.y - b.r * 2, b.r * 4 * k + 2, b.r * 4 * k + 2); }
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    function tapAt(e) { if (!fx.sp.length) return; var x = e.clientX, y = e.clientY, best = null, bd = 56; fx.sp.forEach(function (s) { var d = Math.hypot(s.x - x, s.y - y); if (d < bd) { bd = d; best = s; } }); if (best) { A.taps++; pop(best.x, best.y, 9, 1.1); A.chime(A.taps); spawn(best); fire('spark', A.taps); } else pop(x, y, 4, .6); }
    /* sparks(n, mode): mode 'to' = fly to the prop, 'up' = float up over the live picture (after the tap on Play, and in the ending); 0 = none */
    A.sparks = function (n, mode, target) { if (simple || calm) n = 0; fx.free = mode === 'up' || mode === 'side'; fx.side = mode === 'side'; fx.target = target || null; while (fx.sp.length < n) fx.sp.push(spawn()); fx.sp.length = Math.min(fx.sp.length, n); if (!fx.on && (n || fx.bits.length)) { fx.on = true; requestAnimationFrame(frame); } };

    /* ---- for the ending (bye.js): a layer of sparks over the live picture, and the same magic backwards at a point of the screen ---- */
    function fxLayer() { if (A.fxc && A.fxc.parentNode) return A.fxc; var c = A.fxc = D.createElement('canvas'), dp = Math.min(W.devicePixelRatio || 1, 1.5); c.id = 'arvfx2'; c.style.cssText = 'position:fixed;inset:0;z-index:5;pointer-events:none;width:100vw;height:100vh'; c.width = Math.round(innerWidth * dp); c.height = Math.round(innerHeight * dp); fx.dp = dp; D.body.appendChild(c); if (!fx.on) { fx.on = true; requestAnimationFrame(frame); } return c; }
    function fxOff() { fx.sp.length = 0; setTimeout(function () { if (!fx.sp.length) { fx.on = false; if (A.fxc) { A.fxc.remove(); A.fxc = null; } } }, 1200); }
    function leave(at, wy) { wy = wy || way; A.whoosh(false); if (calm) return; fxLayer(); pop(at[0], at[1], simple ? 8 : 26, 1.5); var e = D.createElement('div'), st = e.style; st.cssText = 'position:fixed;z-index:5;pointer-events:none;left:' + at[0] + 'px;top:' + at[1] + 'px;transition:transform .7s cubic-bezier(.5,0,.6,1),opacity .7s';
      if (wy === 'a') { st.width = '150px'; st.height = '46vh'; st.margin = '-23vh 0 0 -75px'; st.borderRadius = '46% 46% 0 0/30% 30% 0 0'; st.background = 'linear-gradient(#fffbe8,#ffe9a8)'; st.boxShadow = '0 0 40px 14px #fff3c4aa'; D.body.appendChild(e); requestAnimationFrame(function () { requestAnimationFrame(function () { st.transform = 'scaleX(.02)'; st.opacity = 0; }); }); }
      else if (wy === 'b') { st.width = st.height = '44vmin'; st.margin = '-22vmin'; st.borderRadius = '50%'; st.boxShadow = 'inset 0 0 0 8px #fff,0 0 30px 10px #ff9fe0,inset 0 0 30px 10px #ff9fe0'; D.body.appendChild(e); requestAnimationFrame(function () { requestAnimationFrame(function () { st.transform = 'scale(.02)'; st.opacity = 0; }); }); }
      else { e.innerHTML = '<svg viewBox="-12 -12 24 24" width="72" height="72" style="margin:-36px;filter:drop-shadow(0 0 14px #fff) drop-shadow(0 0 30px #ffe58a)"><path d="M0-11l3.2 6.9 7.5 1-5.5 5.2 1.4 7.5L0 5.9l-6.6 3.7 1.4-7.5-5.5-5.2 7.5-1z" fill="#fff8d6" stroke="#ffe58a"/></svg>'; st.transition = 'transform .9s cubic-bezier(.5,0,.8,.6),opacity .9s'; D.body.appendChild(e); requestAnimationFrame(function () { requestAnimationFrame(function () { st.transform = 'translate(' + (innerWidth * .2 - at[0]) + 'px,' + (innerHeight * .1 - at[1]) + 'px) scale(.3) rotate(-300deg)'; st.opacity = .2; }); }); }
      setTimeout(function () { e.remove(); }, 1100); }
    A.leave = leave; A.fxLayer = fxLayer; A.fxOff = fxOff; A.enter = function (cb) { if (cb) cb('settle', 1); };
    if (!visual) { if (hold) hold.remove(); A.state = 'here'; return; }
    if (TREE) room = 'live/treehouse/plate-' + TREE + '.webp'; pic($('arvroom'), TREE ? room : 'live/arrive/room-s.webp', 'pic'); setTimeout(function () { pic($('arvroom2'), room, 'room'); }, 60);
    D.head.appendChild(css); if (hold) { hold.remove(); hold = null; }
    build(); put(); root.addEventListener('pointerdown', tapAt); W.addEventListener('resize', function () { if (root.parentNode) layout(); });
    A.sparks(A.introOn ? 4 : way === 'c' ? 9 : 14, 'to'); requestAnimationFrame(frame);
    /* [n48 INTRO] the body file's real bytes, counted as they pass (not every character's loader tells the page a percent). The stream is handed on untouched. */
    if (A.introOn && W.fetch && W.ReadableStream && W.Response) { var of = W.fetch; W.fetch = function (u) { var url = typeof u === 'string' ? u : u && u.url || '', pr = of.apply(this, arguments); if (!/\.glb(\?|$)/.test(url) || A.state !== 'load') return pr;
      return pr.then(function (r) { try { var len = +r.headers.get('content-length') || 0; if (!r.body || !len || !r.ok || r.headers.get('content-encoding')) return r; var got = 0, rd = r.body.getReader();
        var st = new ReadableStream({ pull: function (c) { return rd.read().then(function (x) { if (x.done) { c.close(); return; } got += x.value.byteLength; A.glb = Math.min(1, got / len); c.enqueue(x.value); }); }, cancel: function (e) { return rd.cancel(e); } });
        return new Response(st, { status: r.status, statusText: r.statusText, headers: r.headers }); } catch (e) { return r; } }); }; }
    if (A.introOn) { A.root = root; A.flashEl = flash; var is = D.createElement('script'); is.src = 'live/arrive/intro.js'; is.async = true; is.onerror = function () { A.introOn = false; banner('Intro did not load: live/arrive/intro.js'); }; D.head.appendChild(is); }   /* [n48 INTRO] the animals and the tips; the room above is already on the screen */

    /* ---- real progress ---- */
    var STAGE = [['ready', 1], ['parts', .88], ['body', .74], ['game files', .3], ['settings', .2], ['engine', .13]], real = 0, shown = 0, lastUp = now(), stalled = false, failed = false, line = $('arvline');
    function measure() { var B = W.BOOT || {}, p = 0; for (var i = 0; i < STAGE.length; i++) if (B[STAGE[i][0]] !== undefined) { p = STAGE[i][1]; break; }
      if (p < .13) { var n = 0; try { n = performance.getEntriesByType('resource').filter(function (e) { return /\.js(\?|$)/.test(e.name) && e.responseEnd > 0; }).length; } catch (e) { } p = Math.min(.12, .02 + n * .02); }
      if (p >= .3 && p < .74) { var m = /(\d+)%/.exec((D.getElementById('cam') || {}).textContent || ''), fr = Math.max(m ? +m[1] / 100 : 0, A.glb || 0); if (fr) p = .3 + .42 * Math.min(1, fr); }
      return p; }
    function say(t, btn) { line.textContent = t; line.style.opacity = t ? 1 : 0; if (btn) { var b = D.createElement('button'); b.textContent = 'Try again'; b.onclick = function () { location.reload(); }; line.appendChild(b); } }
    function fail(what) { if (failed || A.state !== 'load') return; failed = true; A.state = 'fail'; fx.hang = 1; say('Nova can\u2019t come right now. Ask a grown-up to try again.'.replace('Nova', who === 'rio' ? 'Rio' : 'Nova'), true); if (!W.NovaBoot) banner('Loading failed: ' + what); /* the page's own load guard (guard-boot.js) has already told the grown-up which file */ fire('fail', what); stat('loadFail'); }
    W.addEventListener('error', function (e) { var t = e.target; if (t && t !== W && (t.tagName === 'SCRIPT' || t.tagName === 'LINK')) fail((t.src || t.href || 'a file').split('/').slice(-2).join('/')); else if (A.state === 'load' && e.message && !W.ready && /import|module|fetch|load/i.test(e.message)) fail(e.message.slice(0, 80)); }, true);
    W.addEventListener('unhandledrejection', function (e) { if (A.state === 'load' && !W.ready) fail(String(e.reason && e.reason.message || e.reason).slice(0, 80)); });
    function stat(n) { try { var m = JSON.parse(localStorage.getItem(KEY)) || { v: 1, first: 0, sessions: [], promise: null, kept: [], stickers: [], stats: {}, kv: {} }; m.stats[n] = (m.stats[n] || 0) + 1; localStorage.setItem(KEY, JSON.stringify(m)); } catch (e) { } }
    A.stat = stat; var leftT = function () { if (A.state === 'load') stat('leftLoading'); }; W.addEventListener('pagehide', leftT);
    var tick = setInterval(function () { if (A.state !== 'load') { clearInterval(tick); return; }
      if (/cannot show/.test((D.getElementById('cam') || {}).textContent || '')) return fail('the engine stopped');
      var p = measure(), t = now(); if (p > real + .004) { real = p; lastUp = t; if (stalled) { stalled = false; fx.hang = 0; say(''); } }
      if (!stalled && t - lastUp > 8000 && real < 1) { stalled = true; fx.hang = 0; if (!A.introOn) say('Still coming. Tap the sparks while we wait!'); stat('stalled'); fire('stall'); }   /* 8 s: skill part 2.2 */
      shown += (real - shown) * .35; if (real - shown < .01) shown = real; A.p = real; show_(shown);
      if (W.ready && real >= 1) { clearInterval(tick); A.t.ready = Math.round(now()); A.state = 'ready'; fire('ready'); var mk = false; mods().then(function () { mk = true; }); setTimeout(function () { if (A.state === 'ready') A.enter(); }, 1500); }
    }, 90);
    if (stickers.length && !A.introOn) { var sh = $('arvshelf');   /* [n48] with the intro the ring holds the tip and the loading stars; the stickers wait for the ending card */ sh.innerHTML = A.ORDER.filter(function (i) { return stickers.indexOf(i) >= 0; }).slice(0, 6).map(function (i) { return A.STK[i].svg; }).join(''); setTimeout(function () { sh.style.opacity = 1; }, 350); }

    /* ---- the entrance: anticipation .4 s, light opens from the prop and uncovers the live picture .7 s. mods/arrive.js moves her body to the same clock.
          enter(cb): cb(phase, k) is called every picture with phase 'ant' | 'in' | 'settle' and k 0..1 ---- */
    var SLOW = Math.min(8, Math.max(1, +Q.get('slowmo') || 1)) /* &slowmo=4: the entrance four times slower, for filming it */, ANT = 400 * SLOW, IN = 700 * SLOW, SET = 300 * SLOW;   /* skill part 2.4: anticipation 0.4 s, entrance, settle 0.3 s. IN [CLI-FILL] */
    A.slow = SLOW;
    /* [n48 INTRO] intro.js plays its own, longer entrance with these two: begin() when it starts, done() at her landing */
    A.begin = function () { A.state = 'in'; A.t.enter = Math.round(now()); say(''); fx.hang = 0; $('arvshelf').style.opacity = 0; W.removeEventListener('pagehide', leftT); };
    A.done = function () { if (A.state === 'here') return; root.remove(); flash.style.opacity = 0; A.state = 'here'; A.t.here = Math.round(now()); A.sparks(0); fire('here'); setTimeout(function () { D.body.classList.add('arvgo'); }, 900); };
    A.enter = function (cb) { if (A.state === 'in' || A.state === 'here') return; if (A.introOn && A.introEnter && !calm && !simple) return A.introEnter(cb); A.state = 'in'; A.t.enter = Math.round(now()); say(''); fx.hang = 0; var t0 = now(), rim = $('arvrim'), at = A.at, R = Math.hypot(Math.max(at[0], innerWidth - at[0]), Math.max(at[1], innerHeight - at[1])) + 40, done = false;
      $('arvshelf').style.opacity = 0; W.removeEventListener('pagehide', leftT);
      if (calm || simple) { root.style.transition = 'opacity ' + (calm ? .4 : .5) + 's'; root.style.opacity = 0; setTimeout(fin, calm ? 420 : 520); var c0 = now(); (function f() { var k = Math.min(1, (now() - c0) / 500); if (cb) cb('in', k); if (k < 1) requestAnimationFrame(f); else if (cb) cb('settle', 1); })(); return; }
      if (way === 'a') { prop.style.animation = 'arvsh .4s ease-in-out'; } else if (way === 'b') { $('arvring').style.transition = 'transform .4s cubic-bezier(.5,0,.5,1)'; $('arvring').style.transform = 'scale(.86)'; }
      A.whoosh(true); fx.target = at;
      function fin() { if (done) return; done = true; root.remove(); flash.style.opacity = 0; A.state = 'here'; A.t.here = Math.round(now()); A.sparks(0); fire('here'); setTimeout(function () { D.body.classList.add('arvgo'); }, 900); }
      var landed = false, opened = false;
      (function f() { var t = now() - t0, k;
        if (t < ANT) { k = t / ANT; if (way === 'c') { var st = $('arvstar'); st.style.transition = 'none'; st.style.transform = 'translate(' + (Math.sin(t / 18) * 2.5) + 'px,0) scale(1.9) rotate(144deg)'; } if (cb) cb('ant', k); }
        else if (t < ANT + IN) { k = (t - ANT) / IN; var e = 1 - Math.pow(1 - k, 3);
          if (!opened) { opened = true; A.chord(false); pop(at[0], at[1], 26, 1.7); if (way === 'a') { var b = $('arvdoor').querySelectorAll('b'); b[0].style.transform = 'rotateY(-104deg)'; b[1].style.transform = 'rotateY(104deg)'; $('arvsil').style.opacity = 0; } if (way === 'b') { $('arvring').style.transition = 'transform .3s cubic-bezier(.34,1.8,.64,1)'; $('arvring').style.transform = 'scale(1.12)'; } }
          if (way === 'c') { var s2 = $('arvstar'), q = Math.min(1, k / .45), a = P.at, l = P.land; s2.style.left = (a[0] + (l[0] - a[0]) * q) + 'px'; s2.style.top = (a[1] + (l[1] - a[1]) * q * q) + 'px'; s2.style.transform = 'scale(' + (1.9 - q * .6) + ') rotate(' + (144 + q * 360) + 'deg)'; if (q < 1) pop(parseFloat(s2.style.left), parseFloat(s2.style.top), 1, .3); else if (!landed) { landed = true; s2.style.opacity = 0; pop(l[0], l[1], 34, 2); A.chime(3); } k = Math.max(0, (k - .4) / .6); e = 1 - Math.pow(1 - k, 3); }
          var r = e * R; if (k > 0) { var m = 'radial-gradient(circle at ' + at[0] + 'px ' + at[1] + 'px,transparent ' + Math.max(0, r - 26) + 'px,#000 ' + r + 'px)'; root.style.webkitMaskImage = m; root.style.maskImage = m; rim.style.left = at[0] + 'px'; rim.style.top = at[1] + 'px'; rim.style.opacity = Math.min(1, (1 - k) * 2.2); rim.style.width = rim.style.height = (2 * r) + 'px'; rim.style.margin = (-r) + 'px'; flash.style.opacity = Math.max(0, .55 - k * 1.6); }
          if (cb) cb('in', way === 'c' ? k : (t - ANT) / IN); }
        else if (t < ANT + IN + SET) { fin(); if (cb) cb('settle', (t - ANT - IN) / SET); }
        else { fin(); if (cb) cb('settle', 1); return; }
        requestAnimationFrame(f); })(); };

  }
})();
