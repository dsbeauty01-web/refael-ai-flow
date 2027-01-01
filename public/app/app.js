/* Nova and friends: the app shell (lane n42-app, 31 Dec 2026). Map: tools/app/PLAN-APP.md. Rules: tools/app/SKILL-nova-app.md.
   Child side: #home #friends #games #book #after #break #offline. Grown-up side behind the gate: #g/week #g/children #g/settings #g/data #g/account.
   Saved play goes only through NovaMemory (memory.js). This file sends nothing; the account code (sync.js) is loaded only for a grown-up (index.html). */
(function () {
  'use strict';
  var M = window.NovaMemory, SY = window.NOVA_ACCOUNT ? window.NovaSync : null, BUILD = 'n42-app 2027-01-01 b9';
  var app = document.getElementById('app'), stage = document.getElementById('stage'), first = document.getElementById('first');
  var F = null, lastAfter = null, deferredInstall = null, swWaiting = false, CONSENT = '2026-12-31';
  var Q = new URLSearchParams(location.search);
  try { if (Q.get('account') === '1') localStorage.setItem('nova.app.flag', '1'); if (Q.get('account') === '0') { localStorage.removeItem('nova.app.flag'); } } catch (e) { }

  var I = { /* pictures for buttons: no reading needed */
    play: 'M7 4v16l14-8z', star: 'M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.2 5.9 20.6l1.400-6.800L2.200 9.100l6.900-.800z',
    book: 'M4 4h7a3 3 0 0 1 1 .2A3 3 0 0 1 13 4h7v15h-7a2 2 0 0 0-1 .3 2 2 0 0 0-1-.3H4zm2 2v11h5V6zm7 0v11h5V6z',
    back: 'M14.500 4.500 7 12l7.500 7.500 2-2L11 12l5.500-5.500z', home: 'M12 3 2 12h3v8h5v-5h4v5h5v-8h3z',
    friends: 'M8 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zm8 0a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM1.500 19c0-3 3-5 6.500-5s6.500 2 6.500 5v1h-13zm15 1v-1c0-1.500-.6-2.800-1.600-3.800.4-.1.700-.2 1.100-.2 3.500 0 6.500 2 6.500 5v1z',
    gift: 'M4 8h4.200A3 3 0 0 1 12 4.500 3 3 0 0 1 15.800 8H20v5h-1v7H5v-7H4zm7 2H6v1h5zm2 0v1h5v-1zm-2 3H7v5h4zm2 0v5h4v-5zM10 6a1 1 0 0 0 0 2h1V7a1 1 0 0 0-1-1zm4 0a1 1 0 0 0-1 1v1h1a1 1 0 0 0 0-2z',
    lock: 'M7 10V7a5 5 0 0 1 10 0v3h1.500v11h-13V10zm2 0h6V7a3 3 0 0 0-6 0z',
    wave: 'M2 15c2.500 0 2.500-3 5-3s2.500 3 5 3 2.500-3 5-3 2.500 3 5 3v3c-2.500 0-2.500-3-5-3s-2.500 3-5 3-2.500-3-5-3-2.500 3-5 3zm0-7c2.500 0 2.500-3 5-3s2.500 3 5 3 2.500-3 5-3 2.500 3 5 3v3c-2.500 0-2.500-3-5-3s-2.500 3-5 3-2.500-3-5-3-2.500 3-5 3z',
    freeze: 'M11 2h2v4.200l2.600-1.500 1 1.700L13 8.500v2.200l1.900-1.100.100-4.200h2l-.100 3 3.600-2.100 1 1.700-3.600 2.100 2.600 1.500-1 1.700-3.600-2.100L14 12l1.900 1.100 3.600-2.100 1 1.700-2.600 1.500 3.600 2.100-1 1.700-3.600-2.100.100 3h-2l-.100-4.200L13 13.300v2.200l3.600 2.100-1 1.700L13 17.800V22h-2v-4.200l-2.600 1.500-1-1.700 3.600-2.100v-2.200l-1.900 1.100-.100 4.200H7l.100-3-3.600 2.100-1-1.700 3.600-2.100-2.600-1.500 1-1.700L8.100 13 10 12l-1.900-1.100-3.600 2.100-1-1.700 2.600-1.500-3.600-2.100 1-1.700 3.600 2.100-.100-3h2l.100 4.200L11 10.700V8.500L7.400 6.400l1-1.700L11 6.200z',
    up: 'M12 2 4 10h5v5h6v-5h5zM9 17h6v2H9zm0 3h6v2H9z', energy: 'M13 2 4 14h6l-1 8 9-12h-6z',
    magic: 'M9 2l1.500 3.500L14 7l-3.500 1.500L9 12 7.500 8.500 4 7l3.500-1.500zm8 6 1 2.500 2.500 1-2.500 1-1 2.500-1-2.500-2.500-1 2.500-1zM3.500 20.500l9-9 1.500 1.500-9 9z',
    cam: 'M4 7h3l2-2h6l2 2h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zm8 2.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9z',
    plane: 'M2 12l20-9-6 18-4-7zm10 1.500 3 5 3.500-10.500z', cup: 'M5 3h12v3h2a3 3 0 0 1 0 6h-2.200A6 6 0 0 1 12 15.900V19h4v2H6v-2h4v-3.100A6 6 0 0 1 5 10zm12 5v2h2a1 1 0 0 0 0-2z'
  };
  function svg(n, cls) { return '<svg viewBox="0 0 24 24" aria-hidden="true"' + (cls ? ' class="' + cls + '"' : '') + '><path d="' + (I[n] || I.star) + '"/></svg>'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s, r) { return (r || app).querySelector(s); }
  function on(sel, fn, r) { Array.prototype.forEach.call((r || app).querySelectorAll(sel), function (el) { el.addEventListener('click', function (e) { fn(el, e); }); }); }
  var AC = null;
  function blip(f, d) { /* the app's own small sounds, off with the grown-up's switch */
    try { if (!M.settings().sound) return; AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
      var o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = f || 660; g.gain.setValueAtTime(.0001, AC.currentTime); g.gain.exponentialRampToValueAtTime(.12, AC.currentTime + .02); g.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + (d || .18));
      o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime + (d || .18) + .02); } catch (e) { }
  }
  function go(h) { if (location.hash === '#' + h) render(); else location.hash = h; }
  function friend(id) { return F.friends.filter(function (f) { return f.id === id; })[0] || F.friends[0]; }
  function gameOf(page) { var g = null; F.friends.forEach(function (f) { f.games.forEach(function (x) { if (x.page === page) g = Object.assign({ friend: f }, x); }); }); return g; }
  /* [n64 SWITCH, 1 Jan 2027] WHICH PAGE A GAME OPENS. The list is ../n3d/live/games.json (one file for the app, the games door and the game pages). friends.json keeps the game's lasting id (nn-wave ...): stars, stickers and the promise hang on it, so a child loses nothing when a game gets a new version or goes back to the classic one. */
  var SW = null;
  function loadSwitch() { return fetch('../n3d/live/games.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) { SW = j; }); }
  function pair(page) { var gs = (SW || {}).games || {}; for (var k in gs) if (gs[k].indexOf(page) >= 0) return { id: k, pages: gs[k] }; return null; }
  function realPage(page) { var p = pair(page), cl = {}, sp = {}; if (!p) return page; try { cl = JSON.parse(localStorage.getItem('nova.classic.v1')) || {}; sp = JSON.parse(localStorage.getItem('nova.speed.v1')) || {}; } catch (e) { }
    return p.pages[(SW.back || []).indexOf(p.id) >= 0 || cl[p.id] || (p.id === 'wave' && Date.now() - (sp.nocut || 0) < 7 * 864e5) ? 1 : 0]; }
  function kid() { return M.activeChild(); }
  function myFriend() { return friend(kid().friend); }
  function catalogue() { var c = []; F.friends.forEach(function (f) { f.games.forEach(function (g) { c.push({ id: 'g:' + g.page, title: g.title + ' with ' + f.name, icon: g.icon, color: g.color, friend: f.id }); }); }); return c.concat(F.extraStickers || []); }
  function starRow(n, big) { var h = ''; for (var i = 1; i <= 3; i++) h += svg('star', i <= n ? 'on' : ''); return '<span class="' + (big ? 'bigstars' : 'stars') + '" role="img" aria-label="' + n + ' of 3 stars">' + h + '</span>'; }
  function stickerHtml(s, isNew) { var f = s.friend ? friend(s.friend) : null;
    return '<span class="stick' + (s.got ? '' : ' empty') + (isNew ? ' isnew' : '') + '" style="background:' + esc(s.color || '#ffd23f') + '" role="img" aria-label="' + esc(s.title) + (s.got ? '' : ', not found yet') + '">' + svg(s.icon) + (f ? '<img src="' + esc(f.face) + '" alt="">' : '') + '</span>'; }
  function newThings() { var c = kid(), seen = c.seen || [], n = []; F.friends.forEach(function (f) { f.games.forEach(function (g) { if (seen.indexOf('new:' + g.page) < 0) n.push('new:' + g.page); }); }); return n; }

  /* ================= child side ================= */
  function top(title, back) {
    return '<div class="top">' + (back ? '<button class="round back" data-go="' + back + '" aria-label="Back">' + svg('back') + '</button>' : '<span></span>') +
      (title ? '<h1 class="k">' + esc(title) + '</h1>' : '') + (back ? '<span style="width:64px"></span>' : '') + '</div>';
  }
  function vHome() {
    var c = kid(), f = myFriend(), kids = M.children(), st = M.stickers(c.id, catalogue()), p = M.promise(c.id), pg = p && !p.keptAt ? gameOf(p.game) : null;
    var dotBook = st.some(function (s) { return s.isNew; }), dotNew = newThings().length > 0 && M.sessions({ childId: c.id }).length > 0;
    var who = kids.length > 1 ? '<div class="who" role="group" aria-label="Who is playing">' + kids.map(function (k) {
      return '<button class="c-' + k.color + '" data-kid="' + k.id + '" aria-pressed="' + (k.id === c.id) + '" aria-label="' + esc(k.nick || 'Player') + '">' + esc((k.nick || '?').slice(0, 1).toUpperCase()) + '</button>'; }).join('') + '</div>' : '<span></span>';
    return '<section class="kid home"><div class="lights"></div><div class="top">' + who + '<button class="gbtn" data-go="g/week" aria-label="For grown-ups">' + svg('lock') + 'Grown-ups</button></div>' +
      '<div class="hero"><div class="pic" role="button" tabindex="0" aria-label="' + esc(f.name) + ' says hi"><img src="' + esc(f.img) + '" alt="' + esc(f.name) + '" width="480" height="640"><b>' + esc(f.name) + '</b></div>' +
      '<div class="side">' + (pg ? '<button class="promise" data-play="' + esc(pg.page) + '" aria-label="The promise from last time: ' + esc(pg.title) + ' with ' + esc(pg.friend.name) + '"><i class="gift">' + svg('gift') + '</i><i style="background:' + esc(pg.color) + '">' + svg(pg.icon) + '</i>' + esc(pg.title) + '</button>' : '') +
      '<button class="play" data-go="games" aria-label="Play">' + svg('play') + 'Play</button>' +
      '<div class="row"><button class="round" data-go="friends" aria-label="Pick a friend">' + svg('friends') + (dotNew ? '<span class="dot" aria-label="new"></span>' : '') + '</button>' +
      '<button class="round" data-go="book" aria-label="Sticker book">' + svg('book') + (dotBook ? '<span class="dot" aria-label="new sticker"></span>' : '') + '</button></div></div></div></section>';
  }
  function vFriends() {
    var cur = kid().friend || F.friends[0].id;
    return '<section class="kid"><div class="lights"></div>' + top('Pick a friend', 'home') + '<div class="grid f3">' + F.friends.map(function (f) {
      return '<button class="card friend" data-friend="' + f.id + '" aria-pressed="' + (f.id === cur) + '"><img src="' + esc(f.img) + '" alt="" width="480" height="640"><b>' + esc(f.name) + '</b></button>'; }).join('') + '</div></section>';
  }
  function vGames() {
    var c = kid(), f = myFriend(), seen = c.seen || [], played = M.sessions({ childId: c.id }).length > 0;
    return '<section class="kid"><div class="lights"></div>' + top(f.name, 'home') + '<div class="grid g">' + f.games.map(function (g) {
      var isNew = played && seen.indexOf('new:' + g.page) < 0;
      return '<button class="card game" data-play="' + esc(g.page) + '" aria-label="' + esc(g.title) + '"><i style="background:' + esc(g.color) + '">' + svg(g.icon) + '<img src="' + esc(f.face) + '" alt=""></i><b>' + esc(g.title) + '</b>' + starRow(M.best(c.id, g.page)) + (isNew ? '<span class="new">NEW</span>' : '') + '</button>'; }).join('') + '</div></section>';
  }
  function vBook() {
    var c = kid(), st = M.stickers(c.id, catalogue()), h = '';
    F.friends.forEach(function (f) { var mine = st.filter(function (s) { return s.friend === f.id; });
      h += '<div class="page"><img src="' + esc(f.face) + '" alt="' + esc(f.name) + '"><div>' + mine.map(function (s) { return stickerHtml(Object.assign({}, s, { friend: null }), s.isNew); }).join('') + '</div></div>'; });
    var extra = st.filter(function (s) { return !s.friend; });
    if (extra.length) h += '<div class="page"><span class="stick" style="background:#ffd23f;width:72px;height:72px">' + svg('star') + '</span><div>' + extra.map(function (s) { return stickerHtml(s, s.isNew); }).join('') + '</div></div>';
    setTimeout(function () { M.markSeen(c.id, st.filter(function (s) { return s.isNew; }).map(function (s) { return s.id; })); }, 2500);
    return '<section class="kid"><div class="lights"></div>' + top('Sticker book', 'home') + '<div class="book">' + h + '</div></section>';
  }
  function vAfter() {
    var a = lastAfter; if (!a) return vHome();
    var f = friend(a.friend), g = gameOf(a.page) || { title: a.page, page: a.page }, p = M.promise(kid().id), pg = p && !p.keptAt ? gameOf(p.game) : null;
    return '<section class="kid after"><div class="lights"></div><img class="face" src="' + esc(f.face) + '" alt="' + esc(f.name) + '">' + (a.session && a.session.stars ? starRow(a.session.stars, true) : '') +
      (a.newStickers.length ? '<div class="row" aria-label="New stickers">' + a.newStickers.map(function (s) { return stickerHtml(s, true); }).join('') + '</div>' : '') +
      (pg ? '<div class="promise" role="note" aria-label="Next time: ' + esc(pg.title) + ' with ' + esc(pg.friend.name) + '"><i class="gift">' + svg('gift') + '</i><i style="background:' + esc(pg.color) + '">' + svg(pg.icon) + '</i>Next time: ' + esc(pg.title) + '</div>' : '') +
      '<button class="play" data-go="home" aria-label="Home">' + svg('home') + 'Home</button>' +
      (a.again ? '' : '<button class="small-again" data-again="' + esc(g.page) + '">Again</button>') + '</section>';
  }
  function vBreak() {
    var c = kid(), f = myFriend(), cs = M.capState(null), min = Math.max(1, Math.ceil((cs.until - Date.now()) / 60000));
    if (!cs.rest) return vHome();
    return '<section class="kid after"><div class="lights"></div><img class="face" src="' + esc(f.face) + '" alt="' + esc(f.name) + '"><span class="stick" style="background:#bfe6ff">' + svg('cup') + '</span>' +
      '<p class="msg">Break time!<small>' + esc(f.name.split(' ')[0]) + ' is having a drink of water. Come back in ' + min + ' minute' + (min === 1 ? '' : 's') + '.</small></p>' +
      '<button class="play" data-go="book" aria-label="Sticker book">' + svg('book') + 'Stickers</button><button class="small-again" data-go="g/settings">Grown-ups: more time</button></section>';
  }
  function vCamera() { /* child side: "get a grown-up", with a way to play at once without the camera */
    var f = myFriend(); if (!pending) return vHome();
    return '<section class="kid after"><div class="lights"></div><img class="face" src="' + esc(f.face) + '" alt="' + esc(f.name) + '"><span class="stick" style="background:#ffd23f">' + svg('cam') + '</span>' +
      '<p class="msg">Get a grown-up<small>The camera needs a grown-up\u2019s yes. It is asked one time.</small></p>' +
      '<button class="play" data-go="g/camera" aria-label="I am a grown-up">' + svg('lock') + 'Grown-up</button><button class="small-again" data-nocam>Play without the camera</button></section>';
  }
  function vOffline() {
    var f = myFriend();
    return '<section class="kid after"><div class="lights"></div><img class="face" src="' + esc(f.face) + '" alt="' + esc(f.name) + '"><span class="stick" style="background:#bfe6ff">' + svg('plane') + '</span>' +
      '<p class="msg">No internet<small>The games need the internet the first time. Ask a grown-up.</small></p><button class="play" data-go="home" aria-label="Home">' + svg('home') + 'Home</button></section>';
  }

  /* ================= the game stage ================= */
  var G = null, KEEP = 'nova.app.keep';
  /* LAW: live AI voice is an adult test feature and is off in the app; a child is not asked to record a video.
     The games remember these answers in their own keys. While a game runs inside the app, the app sets them to "no" and puts back what was there afterwards
     (so a grown-up's own test outside the app is as it was). The games themselves are not edited. */
  function quietOn() {
    try { if (sessionStorage.getItem(KEEP)) return; var keep = {};
      ['nova.voice.ok', 'nova.voice.ok2'].forEach(function (k) { var v = localStorage.getItem(k); if (v !== null) { keep[k] = v; localStorage.removeItem(k); } });
      keep['nova.rec.v1'] = localStorage.getItem('nova.rec.v1'); localStorage.setItem('nova.rec.v1', 'no'); /* no film of a child, whatever was answered outside the app */
      var qa = localStorage.getItem('nova.qa.v1'); if (qa !== null) { keep['nova.qa.v1'] = qa; localStorage.removeItem('nova.qa.v1'); } /* the owner's own test link uploads film and log: never from inside the app */
      /* a child is not asked for a name: the game's own name question is answered for it (the nickname a grown-up chose, or "no name") */
      var d = {}; try { d = JSON.parse(sessionStorage.getItem('nova.door.v1')) || {}; } catch (e) { } var nick = (kid().nick || '').replace(/[^A-Za-z\u00C0-\u024F\u0590-\u05FF' -]/g, '').slice(0, 14);
      d.name = nick; d.skip = !nick; sessionStorage.setItem('nova.door.v1', JSON.stringify(d));
      keep.no = sessionStorage.getItem('nova.voice.no'); sessionStorage.setItem('nova.voice.no', '1'); sessionStorage.setItem(KEEP, JSON.stringify(keep)); } catch (e) { }
  }
  function quietOff() {
    try { var keep = JSON.parse(sessionStorage.getItem(KEEP) || 'null'); if (!keep) return; sessionStorage.removeItem(KEEP);
      ['nova.voice.ok', 'nova.voice.ok2'].forEach(function (k) { if (k in keep) localStorage.setItem(k, keep[k]); });
      if ('nova.rec.v1' in keep) { if (keep['nova.rec.v1'] === null) localStorage.removeItem('nova.rec.v1'); else localStorage.setItem('nova.rec.v1', keep['nova.rec.v1']); }
      if ('nova.qa.v1' in keep) localStorage.setItem('nova.qa.v1', keep['nova.qa.v1']);
      if (keep.no === null) sessionStorage.removeItem('nova.voice.no'); } catch (e) { }
  }
  var pending = null;
  function openGame(page, noCamOnce) {
    var c = kid(), g = gameOf(page); if (!g) return go('home');
    if (M.capState(null).rest) return go('break');
    if (navigator.onLine === false) return go('offline');
    var camSet = M.settings().camera || 'ask';
    if (camSet === 'ask' && !noCamOnce) { pending = page; return go('camera'); } /* the camera is a grown-up's choice, asked once, before the first game */
    var camRule = camSet === 'yes' && !noCamOnce ? 'camera' : "camera 'none'";
    M.pick({ friend: g.friend.id, game: page }); M.markSeen(c.id, ['new:' + page]); blip(880, .2); quietOn();
    G = { page: page, friend: g.friend.id, sid: null, active: 0, last: Date.now(), ended: false, res: null, again: false };
    if (!SW) window.NovaBanner('For a grown-up: the list of games did not load (games.json). The classic games open. Check the internet and open the app again.');
    stage.innerHTML = '<div class="wait"><img src="' + esc(g.friend.face) + '" alt=""></div><iframe title="' + esc(g.title + ' with ' + g.friend.name) + '" allow="' + camRule + '; autoplay; fullscreen; microphone \'none\'" src="../n3d/play.html?c=' + encodeURIComponent(realPage(page)) + '"></iframe>' +
      '<button class="home-btn" aria-label="Home">' + svg('home') + '</button>';
    stage.hidden = false; app.hidden = true;
    stage.querySelector('.home-btn').addEventListener('click', function () { closeGame(); });
    G.timer = setInterval(watch, 400); G.opened = Date.now();
    /* The hosting adds a visitor script of its own to every page, also to the game pages. A children's game must not report taps to anybody:
       as soon as the game frame exists, its three ways of sending (fetch, beacon, XHR) are closed for that script's address. The game's own files are not touched. */
    var fr0 = stage.querySelector('iframe'), g0 = G;
    (function quiet() { if (G !== g0) return;
      try { var w = fr0.contentWindow; if (w && w.location.href !== 'about:blank' && !w.__novaQuiet) { w.__novaQuiet = 1; var bad = function (u) { return /\/__l5e\//.test(String(u && u.url || u)); };
        var f0 = w.fetch; if (f0) w.fetch = function (u) { if (bad(u)) return Promise.resolve(new w.Response('', { status: 204 })); return f0.apply(this, arguments); };
        var sb = w.navigator.sendBeacon; if (sb) w.navigator.sendBeacon = function (u) { if (bad(u)) return true; return sb.apply(this, arguments); };
        var xo = w.XMLHttpRequest.prototype.open; w.XMLHttpRequest.prototype.open = function (m, u) { if (bad(u)) u = 'data:,'; return xo.apply(this, [m, u].concat([].slice.call(arguments, 2))); }; } } catch (e) { }
      if (!g0.isReady) requestAnimationFrame(quiet); })();
    try { history.pushState({ game: page }, '', location.href); } catch (e) { } /* the back button of the phone closes the game, like the home button */
  }
  function snapshot(w) { /* what the game itself counted (its log add-on), never a guess */
    var S = null; try { S = w.NLOG && w.NLOG.SUM; } catch (e) { }
    var r = { detail: !!S, finished: false, won: false, counts: {}, unseen: [] };
    if (S) {
      r.finished = /^done/.test(S.ended || ''); r.won = (S.wins || 0) > 0 && r.finished; r.counts = Object.assign({}, S.hit || {});
      if ((S.camS || 0) > 20) { if ((S.seenS || 0) / S.camS < .6) r.unseen.push('body'); else if ((S.fullS || 0) / Math.max(1, S.seenS) < .5) r.unseen.push('legs'); }
      Object.keys(S.miss || {}).forEach(function (k) { var a = k.split('/'); if (/nobody|gone|dark|close|blind|knees|finger/.test(a[1] || '') && r.unseen.indexOf(a[0]) < 0) r.unseen.push(a[0]); });
    }
    return r;
  }
  function watch() {
    if (!G) return; var fr = stage.querySelector('iframe'), w, href, doc, t = Date.now(), dt = t - G.last; G.last = t;
    if (!G.isReady && !G.late && Date.now() - G.opened > 30000) { G.late = true; window.NovaBanner('For a grown-up: the game is not loading. Check the internet, then tap the home button and try again.'); }
    try { w = fr.contentWindow; href = w.location.href; doc = w.document; if (!doc || !doc.body) return; } catch (e) { return; }
    if (!href || href === 'about:blank') return;
    var c = (/[?&]c=([^&#]+)/.exec(href) || [])[1];
    if (!/\/n3d\/play\.html/.test(href) || (decodeURIComponent(c || '') !== G.page && ((pair(G.page) || {}).pages || []).indexOf(decodeURIComponent(c || '')) < 0)) return closeGame(); /* the game's own "All games" door: back to the app */
    var goEl = doc.getElementById('go'), cam = doc.getElementById('cam'), S = null; try { S = w.NLOG && w.NLOG.SUM; } catch (e) { }
    var hiddenGo = !goEl || goEl.hidden || !cam || !cam.getClientRects().length; /* the start buttons are gone = the game runs */
    var started = S ? (S.starts || 0) > 0 : !!(w.ready && hiddenGo);
    if (w.ready) { var wt = stage.querySelector('.wait'); if (wt) wt.remove(); G.isReady = true; }

    /* the microphone is shut for the game frame by the frame's own permission rule (allow="... microphone 'none'"); so the games' microphone button would only show an error: it is not shown inside the app */
    if (doc.head && !doc.getElementById('nova-app-style')) { var stl = doc.createElement('style'); stl.id = 'nova-app-style'; stl.textContent = '#lmic,#lnote,#nlog,#nsheet,#nrq,#nend,#copen,#cform,#cmic,#dhome{display:none!important}'; /* inside the app: no microphone button, no log or film sheet, no typing box, one home button (the app's) */ doc.head.appendChild(stl); }
    if (started && !G.sid) { G.sid = M.startSession({ game: G.page, friend: G.friend }); G.active = 0; }
    if (G.sid && !G.ended && !document.hidden && dt < 3000) G.active += dt;
    if (G.sid && !G.ended) {
      var done = S ? /^done/.test(S.ended || '') : (!hiddenGo && cam && /again/i.test(cam.textContent || ''));
      G.res = snapshot(w); if (done) { G.ended = true; G.res.finished = true; stage.querySelector('.home-btn').classList.add('done'); blip(990, .3); }
    }
  }
  function closeGame(fromBack) {
    if (!G) return; clearInterval(G.timer); var g = G; G = null; document.getElementById('banners').innerHTML = '';
    var c = kid(), before = M.stickers(c.id, catalogue()).filter(function (s) { return s.got; }).map(function (s) { return s.id; }), session = null;
    try { var w = stage.querySelector('iframe').contentWindow; if (g.sid && !g.ended && w.NLOG) g.res = snapshot(w); } catch (e) { }
    if (g.sid) { var r = g.res || { detail: false }; r.minutes = g.active / 60000; session = M.endSession(g.sid, r); }
    stage.hidden = true; stage.innerHTML = ''; app.hidden = false; quietOff();
    if (!session) { lastAfter = null; return go('games'); }
    var st = M.stickers(c.id, catalogue()), fresh = st.filter(function (s) { return s.got && before.indexOf(s.id) < 0; });
    makePromise(c.id, g.page);
    lastAfter = { page: g.page, friend: g.friend, session: session, newStickers: fresh, again: !!g.again };
    go('after');
  }
  function makePromise(childId, page) { /* one true thing for next time: a game of this friend not played to the end yet, then one of another friend */
    var fin = {}; M.sessions({ childId: childId }).forEach(function (s) { if (s.finished) fin[s.game] = 1; });
    var g = gameOf(page), order = [g.friend].concat(F.friends.filter(function (f) { return f.id !== g.friend.id; })), pick = null;
    order.forEach(function (f) { f.games.forEach(function (x) { if (!pick && !fin[x.page] && x.page !== page) pick = x; }); });
    if (!pick) { var l = g.friend.games; pick = l[(l.map(function (x) { return x.page; }).indexOf(page) + 1) % l.length]; }
    M.setPromise(childId, { text: 'Next time: ' + pick.title, game: pick.page });
  }

  /* ================= the gate ================= */
  var GATE = 'nova.app.gate', GLOCK = 'nova.app.gatelock', gateKeys = null;
  /* Honest about what it is: a times sum stops a small child, not a child who can multiply. The grown-up side closes again the moment it is left.
     Wrong answers are counted on the device (also across closing and opening the card): after 3 the gate rests, and the rest grows each time. */
  var lastTouch = Date.now();
  function gateOpen() { try { return sessionStorage.getItem(GATE) === '1' && Date.now() - lastTouch < 5 * 60000; } catch (e) { return false; } }
  ['pointerdown', 'keydown'].forEach(function (ev) { addEventListener(ev, function () { if (gateOpen()) lastTouch = Date.now(); }, true); });
  function leaveGrown() { if (/^#g\//.test(location.hash)) { gateShut(); render(); } }
  document.addEventListener('visibilitychange', function () { if (document.hidden) leaveGrown(); }); /* the phone is put down or the app goes to the back: the grown-up side closes */
  setInterval(function () { if (/^#g\//.test(location.hash) && !$('.gate') && Date.now() - lastTouch >= 5 * 60000) leaveGrown(); }, 15000);
  function gateShut() { try { sessionStorage.removeItem(GATE); } catch (e) { } }
  function lockGet() { try { return JSON.parse(localStorage.getItem(GLOCK)) || { n: 0, locks: 0, until: 0 }; } catch (e) { return { n: 0, locks: 0, until: 0 }; } }
  function lockSet(o) { try { if (o) localStorage.setItem(GLOCK, JSON.stringify(o)); else localStorage.removeItem(GLOCK); } catch (e) { } }
  function vGate(target) {
    var a = 6 + Math.floor(Math.random() * 4), b = 12 + Math.floor(Math.random() * 8), typed = '';
    app.innerHTML = vHome() + '<div class="gate" role="dialog" aria-modal="true" aria-labelledby="gt"><div class="cardg"><h2 id="gt" tabindex="-1">For grown-ups</h2><p>This part is for a grown-up: play time, saved play and settings. Please type the answer.</p>' +
      '<div class="q"><span>' + a + ' \u00d7 ' + b + ' =</span><output aria-live="polite"></output></div><div class="help" aria-live="polite"></div>' +
      '<div class="keys">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(function (n) { return '<button data-k="' + n + '">' + n + '</button>'; }).join('') + '<button data-k="x" aria-label="Delete">\u232b</button><button data-k="ok" aria-label="OK">\u2713</button></div>' +
      '<button class="btn s" data-k="close">Back to the game</button></div></div>';
    var out = $('.gate output'), help = $('.gate .help');
    function lockMsg() { var s = Math.ceil((lockGet().until - Date.now()) / 1000); if (s > 0) { help.textContent = 'Please wait ' + (s > 90 ? Math.ceil(s / 60) + ' minutes.' : s + ' seconds.'); return true; } return false; }
    lockMsg();
    function press(k) {
      if (k === 'close') return go('home');
      if (lockMsg()) return;
      if (k === 'x') typed = typed.slice(0, -1); else if (k !== 'ok' && typed.length < 3) typed += k;
      out.textContent = typed;
      if (k !== 'ok') return;
      if (typed && +typed === a * b) { lockSet(null); lastTouch = Date.now(); try { sessionStorage.setItem(GATE, '1'); } catch (e) { } return go(target); }
      typed = ''; out.textContent = ''; help.textContent = 'Not quite. Ask a grown-up to type the answer.';
      var L = lockGet(); L.n++; if (L.n >= 3) { L.n = 0; L.locks++; L.until = Date.now() + Math.min(600, 30 * Math.pow(2, L.locks - 1)) * 1000; } lockSet(L); lockMsg();
    }
    on('.gate [data-k]', function (el) { press(el.getAttribute('data-k')); });
    if (gateKeys) removeEventListener('keydown', gateKeys);
    gateKeys = function (e) { if (!$('.gate')) return removeEventListener('keydown', gateKeys); if (/^[0-9]$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('x'); else if (e.key === 'Enter' && !(e.target && e.target.matches && e.target.matches('button'))) press('ok'); else if (e.key === 'Escape') press('close'); };
    addEventListener('keydown', gateKeys);
    show(); var h = $('#gt'); if (h) h.focus();
  }

  /* ================= grown-up side ================= */
  var TABS = [['week', 'This week'], ['children', 'Children'], ['settings', 'Settings'], ['data', 'Your data']];
  var weekOff = 0, gKid = null, gMsg = '', typedEmail = '';
  function monday(off) { var d = new Date(); d.setHours(12, 0, 0, 0); var wd = (d.getDay() + 6) % 7; d = new Date(d.getTime() - wd * 864e5 + off * 7 * 864e5); return M.dayOf(d.getTime()); }
  function shell(tab, body) {
    var tabs = TABS.slice(); if (SY) tabs.push(['account', 'Account']);
    return '<section class="grown"><header><div class="h"><h1>Grown-ups</h1><button class="btn s" data-go="home">Back to the game</button></div><nav aria-label="Grown-up pages">' + tabs.map(function (t) {
      return '<button data-go="g/' + t[0] + '"' + (t[0] === tab ? ' aria-current="page"' : '') + '>' + t[1] + '</button>'; }).join('') + '</nav></header><div class="body"><div class="wrap">' +
      (swWaiting ? '<div class="box"><p>A new version of the app is ready. It is used the next time the app is opened.</p></div>' : '') + body + '</div></div></section>';
  }
  function kidChips() {
    var ks = M.children(); if (!gKid || !ks.some(function (k) { return k.id === gKid; })) gKid = kid().id;
    return ks.length < 2 ? '' : '<div class="kidrow" role="group" aria-label="Which child">' + ks.map(function (k) { return '<button class="chip" data-gkid="' + k.id + '" aria-pressed="' + (k.id === gKid) + '"><i class="c-' + k.color + '"></i>' + esc(k.nick || 'Player') + '</button>'; }).join('') + '</div>';
  }
  function gWeek() {
    var chips = kidChips(), mon = monday(weekOff), w = M.week(gKid, mon), max = Math.max(5, Math.max.apply(null, w.days.map(function (d) { return d.minutes; }))), names = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    var p = M.promise(gKid), pg = p ? gameOf(p.game) : null, c = M.child(gKid), cs = M.capState(null);
    var endD = new Date(mon + 'T12:00:00'); endD = new Date(endD.getTime() + 6 * 864e5);
    return shell('week', chips +
      '<div class="box"><div class="h" style="display:flex;justify-content:space-between;align-items:center;gap:8px"><button class="btn s" data-week="-1" aria-label="The week before">◀</button><h2>' + (weekOff === 0 ? 'This week' : 'Week of ' + nice(mon)) + '</h2><button class="btn s" data-week="1" aria-label="The week after"' + (weekOff >= 0 ? ' disabled' : '') + '>▶</button></div>' +
      '<p class="muted">' + nice(mon) + ' to ' + nice(M.dayOf(endD.getTime())) + (c && c.nick ? ' · ' + esc(c.nick) : '') + '</p>' +
      '<div class="bars" role="img" aria-label="Minutes played each day: ' + w.days.map(function (d, i) { return names[i] + ' ' + d.minutes; }).join(', ') + '">' + w.days.map(function (d, i) { return '<div><span>' + (d.minutes ? d.minutes : '') + '</span><i class="' + (d.minutes ? '' : 'z') + '" style="height:' + Math.round(d.minutes / max * 100) + '%"></i>' + names[i] + '</div>'; }).join('') + '</div>' +
      '<div class="nums"><div><b>' + w.daysPlayed + '</b><span>days played</span></div><div><b>' + w.minutes + '</b><span>minutes</span></div><div><b>' + w.games + '</b><span>games</span></div><div><b>' + w.stars + '</b><span>stars</span></div></div></div>' +
      '<div class="box"><h2>In plain words</h2>' + w.sentences.map(function (s) { return '<p>' + esc(s) + '</p>'; }).join('') +
      '<h3>What improved</h3>' + (w.improved.length ? '<ul>' + w.improved.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>' : '<p class="muted">Nothing new was counted this week. That is normal.</p>') +
      '<h3>What the camera could not see</h3>' + (w.unseen.length ? '<ul>' + w.unseen.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul><p class="muted">Usual reasons: standing too close, sitting, or a dark room. The game then praises only what it saw.</p>' : '<p class="muted">' + (w.games ? 'Nothing was reported as not seen.' : 'No games this week.') + '</p>') +
      '<h3>The promise for next time</h3><p>' + (pg ? esc(pg.title + ' with ' + pg.friend.name) + (p.keptAt ? ' (kept)' : '') : 'None yet. It is made after the first game.') + '</p>' +
      '<p class="muted">Stars: 1 = played over a minute, 2 = played to the end, 3 = the game itself said win. Play time now: ' + cs.played + ' of ' + (cs.cap || 'no limit') + (cs.cap ? ' minutes before a break.' : '.') + '</p></div>' +
      '<div class="box"><p class="muted">All of this is kept on this device only' + (SY && SY.state().syncOn ? ', and in your account.' : '.') + ' The camera picture is never saved or sent.</p></div>');
  }
  function gChildren() {
    var ks = M.children();
    return shell('children', '<div class="box"><h2>Children</h2><p class="muted">A nickname the family chooses. It may stay empty. Please do not use a full name. No birth date, no photo.</p></div>' + ks.map(function (k) {
      return '<div class="box" data-child="' + k.id + '"><label>Nickname<input type="text" maxlength="20" autocomplete="off" value="' + esc(k.nick) + '" placeholder="Player"></label>' +
        '<div class="colors" role="group" aria-label="Colour">' + M.COLORS.map(function (col) { return '<button class="c-' + col + '" data-color="' + col + '" aria-pressed="' + (col === k.color) + '" aria-label="' + col + '"></button>'; }).join('') + '</div>' +
        '<div class="btns"><button class="btn" data-save>Save</button><button class="btn d" data-remove>Remove with all play</button></div><p class="muted" data-note></p></div>'; }).join('') +
      (ks.length < M.MAX_CHILDREN ? '<button class="btn s" data-add>Add a child</button>' : '<p class="muted">Six children is the most.</p>'));
  }
  function gCamera() {
    return shell('', '<div class="box"><h2>The camera</h2><p>' + esc(myFriend().name.split(' ')[0]) + ' uses the camera to see how your child moves, and praises only what it saw.</p><ul><li>The camera picture stays on this device.</li><li>It is not saved, not recorded and not sent anywhere.</li><li>The microphone is off in the app.</li><li>You can change this at any time in Settings.</li></ul>' +
      '<div class="btns"><button class="btn y" data-camset="yes">Yes, allow the camera</button><button class="btn s" data-camset="no">No camera (play by tapping)</button></div><p class="muted">The browser will also ask for the camera the first time. <a href="privacy.html">Privacy (draft)</a></p></div>');
  }
  function gSettings() {
    var s = M.settings(), cs = M.capState(null), standalone = matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches;
    function opt(v, cur, t) { return '<option value="' + v + '"' + (v === cur ? ' selected' : '') + '>' + t + '</option>'; }
    return shell('settings', '<div class="box"><h2>Play time</h2><label>A break after<select data-set="capMin">' + [[10, '10 minutes'], [15, '15 minutes'], [20, '20 minutes'], [30, '30 minutes'], [0, 'No limit']].map(function (o) { return opt(o[0], s.capMin, o[1]); }).join('') + '</select></label>' +
      '<label>The break lasts<select data-set="restMin">' + [[5, '5 minutes'], [10, '10 minutes'], [20, '20 minutes'], [60, '1 hour']].map(function (o) { return opt(o[0], s.restMin, o[1]); }).join('') + '</select></label>' +
      (cs.rest ? '<p>It is break time now.</p><button class="btn y" data-more>Allow 5 more minutes</button>' : '') +
      '<p class="muted">The app opens no game during the break. Each game also has its own break after 15 minutes.</p></div>' +
      '<div class="box"><h2>Sound</h2><label style="flex-direction:row;align-items:center;gap:10px"><input type="checkbox" data-sound' + (s.sound ? ' checked' : '') + ' style="width:24px;height:24px"> Small sounds of the app</label><p class="muted">The music and voices inside a game follow the volume of the device.</p></div>' +
      '<div class="box"><h2>Camera</h2><label>The games may use the camera<select data-set="camera">' + [['yes', 'Yes'], ['no', 'No (play by tapping)'], ['ask', 'Ask a grown-up at the next game']].map(function (o) { return opt(o[0], s.camera || 'ask', o[1]); }).join('') + '</select></label><p>The camera picture stays on this device. It is not saved and not sent. The microphone is off in the app.</p><p class="muted">With "No", the games can not open the camera at all. The browser keeps its own camera permission too; it is in the browser\u2019s site settings.</p></div>' +
      '<div class="box"><h2>Install</h2>' + (standalone ? '<p class="ok">The app is installed on this device.</p>' : deferredInstall ? '<p>Put the app on the home screen. It opens full screen.</p><button class="btn y" data-install>Install the app</button>' : '<p>In Chrome: open the menu (three dots) and choose "Install app" or "Add to Home screen". On an iPhone: the Share button, then "Add to Home Screen".</p>') + '</div>' +
      '<div class="box"><p><a href="privacy.html">Privacy (draft)</a> · <a href="terms.html">Terms (draft)</a></p><p class="muted">Version ' + BUILD.replace('n42-app ', '') + '</p></div>');
  }
  function gData() {
    var d = M.exportAll(), st = SY ? SY.state() : null;
    return shell('data', '<div class="box"><h2>What is stored</h2><p>' + d.children.length + ' child' + (d.children.length === 1 ? '' : 'ren') + ', ' + d.sessions.length + ' game' + (d.sessions.length === 1 ? '' : 's') + ' played, the settings. ' +
      (st && st.signedIn ? 'On this device and in your account (' + esc(st.email) + ').' : 'On this device only. Nothing was sent anywhere.') + '</p>' +
      d.children.map(function (k) { var ss = d.sessions.filter(function (x) { return x.childId === k.id; });
        return '<h3>' + esc(k.nick || 'Player (no nickname)') + '</h3><ul>' + (ss.length ? ss.slice(0, 30).map(function (x) { return '<li>' + nice(x.day) + ': ' + esc(M.titles[x.game] || x.game) + ', ' + x.minutes + ' min, ' + x.stars + ' star' + (x.stars === 1 ? '' : 's') + (x.practised.length ? ', practised ' + esc(x.practised.join(', ')) : '') + (x.unseen.length ? ', not seen: ' + esc(x.unseen.join(', ')) : '') + '</li>'; }).join('') + (ss.length > 30 ? '<li>and ' + (ss.length - 30) + ' more (all are in the download)</li>' : '') : '<li>No games played yet.</li>') + '</ul>' + (k.promise ? '<p class="muted">Promise: ' + esc(k.promise) + '</p>' : ''); }).join('') +
      '<p class="muted">Settings: a break after ' + (d.settings.capMin || 'no limit') + (d.settings.capMin ? ' minutes' : '') + ', the break lasts ' + d.settings.restMin + ' minutes, app sounds ' + (d.settings.sound ? 'on' : 'off') + '.</p>' +
      '<details><summary>The same as a file (for experts)</summary><pre class="data" tabindex="0">' + esc(JSON.stringify(d, null, 1)) + '</pre></details>' +
      '<div class="btns"><button class="btn" data-download>Download everything</button></div></div>' +
      '<div class="box"><h2>Delete</h2><p>This removes the children, all saved play, stickers, settings, and what the games keep on this device (the camera yes, game logs).</p>' +
      '<div class="btns"><button class="btn d" data-del="device">Delete everything on this device</button>' + (st && st.signedIn ? '<button class="btn d" data-del="all">Delete this device and my account</button>' : '') + '</div><p data-delmsg class="muted">' + esc(gMsg) + '</p></div>');
  }
  function gAccount() {
    if (!SY) return gWeek();
    var s = SY.state(), h = '';
    var what = '<div class="box"><h2>What an account stores</h2><ul><li>Your email address, to sign in.</li><li>The nickname you chose for each child, and a colour.</li><li>The friend and game picks.</li><li>Each game played: the day, minutes, game, stars, what was practised, what the camera could not see.</li><li>The promise for next time, and your settings.</li></ul>' +
      '<p><b>Never stored:</b> camera pictures, voice, birth date, age, photo, location, real names.</p><p>It is stored in the database of this app so a second device shows the same. You can download or delete all of it at any time in "Your data". Without an account everything still works on this device.</p><p><a href="privacy.html">Privacy (draft)</a></p></div>';
    if (s.gone || s.ended) h = '<div class="box"><h2>' + (s.gone ? 'This account was deleted' : 'You were signed out') + '</h2><p>' + (s.gone ? 'The account was deleted, perhaps on another device. The play on this device is still here.' : 'The sign-in ran out or the account was deleted on another device. The play on this device is still here.') + '</p><div class="btns"><button class="btn" data-acc="forget">OK</button></div></div>';
    else if (!s.signedIn) h = what + '<div class="box"><h2>Sign in or make an account</h2><p class="muted">For a grown-up. An account is not needed to play.</p><label>Email<input type="email" autocomplete="email" data-f="email" value="' + esc(typedEmail) + '"></label><label>Password (8 or more)<input type="password" autocomplete="current-password" data-f="pw"></label>' +
      '<div class="btns"><button class="btn" data-acc="in">Sign in</button><button class="btn s" data-acc="up">Make an account</button><button class="btn s" data-acc="link">Send me an email link instead</button></div>' +
      '<p class="muted">Making an account means you agree that the things in the list above are stored. You are asked once more after signing in.</p><p data-accmsg class="' + (s.error ? 'err' : 'ok') + '">' + esc(s.waiting === 'confirm_email' ? 'Check your email and tap the link to confirm.' : s.waiting === 'link_sent' ? 'Check your email and tap the link.' : s.errorText || '') + '</p></div>';
    else if (!s.consent) h = what + '<div class="box"><h2>Store saved play in your account?</h2><p>Signed in as ' + esc(s.email) + '.</p><div class="btns"><button class="btn y" data-acc="yes">Yes, store it</button><button class="btn s" data-acc="out">No, sign out</button></div><p data-accmsg class="err">' + esc(s.errorText || '') + '</p></div>';
    else if (s.needsMergeChoice) h = '<div class="box"><h2>Add the play on this device to your account?</h2><p>This device already has saved play.</p><div class="btns"><button class="btn y" data-acc="merge1">Yes, add it</button><button class="btn s" data-acc="merge0">No, keep it on this device only</button></div></div>';
    else h = '<div class="box"><h2>Your account</h2><p>Signed in as ' + esc(s.email) + '.</p><p class="' + (s.error ? 'err' : 'ok') + '">' + esc(s.localOnly ? 'This device keeps its play to itself (your choice). Nothing is sent.' : s.error ? 'Not saved to your account yet: ' + (s.errorText || s.error) + ' It will try again.' :
        s.lastSync ? 'Saved to your account ' + ago(s.lastSync) + '.' + (s.pending ? ' ' + s.pending + ' change' + (s.pending === 1 ? '' : 's') + ' waiting.' : '') : 'Not saved yet.') + '</p>' + (s.warningText ? '<p class="err">' + esc(s.warningText) + '</p>' : '') +
      '<div class="btns">' + (s.localOnly ? '' : '<button class="btn" data-acc="sync">Save now</button>') + '<button class="btn s" data-acc="out">Sign out</button></div><p class="muted">Signing out keeps the play on this device. To delete, use "Your data".</p></div>' + what;
    return shell('account', h);
  }
  function nice(day) { var d = new Date(day + 'T12:00:00'); return d.getDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()]; }
  function ago(t) { var m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'just now' : m < 60 ? m + ' minute' + (m === 1 ? '' : 's') + ' ago' : Math.round(m / 60) + ' hour' + (Math.round(m / 60) === 1 ? '' : 's') + ' ago'; }

  function wireGrown() {
    on('[data-gkid]', function (el) { gKid = el.getAttribute('data-gkid'); render(); });
    on('[data-week]', function (el) { weekOff = Math.min(0, weekOff + (+el.getAttribute('data-week'))); render(); });
    on('[data-child] [data-color]', function (el) { Array.prototype.forEach.call(el.parentNode.children, function (b) { b.setAttribute('aria-pressed', b === el); }); });
    on('[data-child] [data-save]', function (el) { var box = el.closest('[data-child]'), col = box.querySelector('[data-color][aria-pressed=true]'); M.renameChild(box.getAttribute('data-child'), box.querySelector('input').value, col && col.getAttribute('data-color')); render(); });
    on('[data-child] [data-remove]', function (el) { var box = el.closest('[data-child]');
      if (el.getAttribute('data-sure')) { M.removeChild(box.getAttribute('data-child')); render(); } else { el.setAttribute('data-sure', 1); el.textContent = 'Tap again to remove for good'; box.querySelector('[data-note]').textContent = 'This removes the nickname and all saved play of this child. It can not be undone.'; } });
    on('[data-add]', function () { var n = M.children().length; M.addChild({ nick: '', color: M.COLORS[n % M.COLORS.length] }); render(); });
    Array.prototype.forEach.call(app.querySelectorAll('[data-set]'), function (el) { el.addEventListener('change', function () { var o = {}, k = el.getAttribute('data-set'); o[k] = k === 'camera' ? el.value : +el.value; M.setSettings(o); render(); }); });
    on('[data-camset]', function (el) { M.setSettings({ camera: el.getAttribute('data-camset') }); var p = pending; pending = null; if (p) openGame(p); else go('g/settings'); });
    var snd = $('[data-sound]'); if (snd) snd.addEventListener('change', function () { M.setSettings({ sound: snd.checked }); });
    on('[data-more]', function () { M.moreTime(null, 5); render(); });
    on('[data-install]', function () { if (deferredInstall) { deferredInstall.prompt(); deferredInstall = null; } });
    on('[data-download]', function () {
      var d = { device: M.exportAll(), keptByTheGames: {} };
      [localStorage, sessionStorage].forEach(function (st) { try { for (var i = 0; i < st.length; i++) { var k = st.key(i); if (k.indexOf('nova.') === 0 && k !== 'nova.app.v1' && k !== 'nova.app.auth.v1' && k !== 'nova.qa.v1') d.keptByTheGames[k] = st.getItem(k); } } catch (e) { } });
      d.note = 'keptByTheGames = what the game pages keep on this device (the camera yes, minutes, the log of the last visits). It is never sent. A film or a longer log of a game, if a grown-up ever switched that on outside the app, is kept by the browser in a store named nova-log and is removed by Delete.';
      function save() { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(d, null, 2)], { type: 'application/json' })); a.download = 'nova-and-friends-data.json'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000); }
      if (SY && SY.state().syncOn) SY.exportAll().then(function (r) { d.account = r.ok ? r.data : { error: r.message || r.error }; save(); }); else save();
    });
    on('[data-del]', function (el) {
      var kind = el.getAttribute('data-del'), msg = $('[data-delmsg]');
      if (!el.getAttribute('data-sure')) { el.setAttribute('data-sure', 1); el.textContent = kind === 'all' ? 'Tap again: delete device and account for good' : 'Tap again: delete for good'; msg.textContent = 'This can not be undone.'; return; }
      function wipe(text) { M.deleteAll(); if (window.NovaSync) window.NovaSync.forget(); try { sessionStorage.removeItem('nova.door.v1'); } catch (e) { } gMsg = text; gKid = null; render(); }
      if (kind === 'all' && SY) { el.disabled = true; msg.textContent = 'Deleting…'; SY.deleteEverything().then(function (r) { if (r.ok) wipe('Deleted: this device and the account.'); else { el.disabled = false; msg.textContent = 'The account could not be deleted now (' + (r.message || r.error) + '). Nothing was deleted. Try again when the internet is on.'; } }); }
      else wipe('Deleted everything on this device.' + (SY && SY.state().signedIn ? '' : ''));
    });
    on('[data-acc]', function (el) {
      var k = el.getAttribute('data-acc'), em = $('[data-f=email]'), pw = $('[data-f=pw]'), msg = $('[data-accmsg]'), p = null; if (em) typedEmail = em.value.trim();
      function say(r) { if (msg && r && !r.ok) { msg.className = 'err'; msg.textContent = r.message || r.error; } else render(); }
      if ((k === 'up' || k === 'in') && pw && pw.value.length < 8) { msg.className = 'err'; msg.textContent = 'The password needs 8 or more letters or numbers.'; return; }
      if (k === 'in') p = SY.signIn(em.value.trim(), pw.value).then(function (r) { if (r.ok) SY.whenReady().then(function () { var st = SY.state(); if (st.consent && !st.needsMergeChoice) SY.syncNow().then(render); else render(); }); return r; }); else if (k === 'up') p = SY.signUp(em.value.trim(), pw.value); else if (k === 'link') p = SY.sendLink(em.value.trim());
      else if (k === 'yes') p = SY.consent(CONSENT).then(function (r) { if (r.ok && !SY.needsMergeChoice()) SY.syncNow().then(render); return r; });
      else if (k === 'merge1' || k === 'merge0') p = Promise.resolve(SY.chooseMerge(k === 'merge1')).then(function (r) { if (k === 'merge1') SY.syncNow().then(render); return r; });
      else if (k === 'sync') p = SY.syncNow(); else if (k === 'out') p = SY.signOut(); else if (k === 'forget') p = SY.forget();
      if (p) { p = Promise.resolve(p); el.disabled = true; p.then(function (r) { el.disabled = false; say(r); }); }
    });
  }

  /* ================= router ================= */
  function render() {
    if (!F) return; if (G) return;
    var h = location.hash.replace(/^#/, '') || 'home', html;
    if (h.indexOf('g/') !== 0) gateShut(); /* leaving the grown-up side closes it */
    if (h.indexOf('g/') === 0) {
      if (!gateOpen()) return vGate(h);
      var t = h.slice(2); html = t === 'camera' ? gCamera() : t === 'children' ? gChildren() : t === 'settings' ? gSettings() : t === 'data' ? gData() : t === 'account' ? gAccount() : gWeek();
      app.innerHTML = html; wireGrown();
    } else {
      html = h === 'friends' ? vFriends() : h === 'games' ? vGames() : h === 'book' ? vBook() : h === 'after' ? vAfter() : h === 'break' ? vBreak() : h === 'offline' ? vOffline() : h === 'camera' ? vCamera() : vHome();
      app.innerHTML = html;
      on('.pic', function (el) { el.classList.remove('hi'); void el.offsetWidth; el.classList.add('hi'); blip(880, .12); setTimeout(function () { blip(1175, .18); }, 130); });
      on('[data-kid]', function (el) { M.setActive(el.getAttribute('data-kid')); blip(700); render(); });
      on('[data-friend]', function (el) { M.pick({ friend: el.getAttribute('data-friend') }); blip(760); go('home'); });
      on('[data-play]', function (el) { openGame(el.getAttribute('data-play')); });
      on('[data-nocam]', function () { var p = pending; pending = null; if (p) openGame(p, true); else go('home'); });
      on('[data-again]', function (el) { openGameAgain(el.getAttribute('data-again')); });
    }
    on('[data-go]', function (el) { blip(620, .1); go(el.getAttribute('data-go')); });
    show();
    var names = { home: '', friends: 'Pick a friend', games: 'Pick a game', book: 'Sticker book', after: 'Well done', 'break': 'Break time', offline: 'No internet', camera: 'Get a grown-up', 'g/week': 'This week', 'g/children': 'Children', 'g/settings': 'Settings', 'g/data': 'Your data', 'g/account': 'Account', 'g/camera': 'The camera' };
    document.title = (names[h] ? names[h] + ' · ' : '') + 'Nova and friends';
    if (h !== lastHash) { lastHash = h; var hd = app.querySelector('.grown .box h2, h1.k, .gate h2, .msg, .play'); if (hd) { if (!hd.hasAttribute('tabindex') && hd.tagName !== 'BUTTON') hd.setAttribute('tabindex', '-1'); try { hd.focus({ preventScroll: true }); } catch (e) { } } }
  }
  var lastHash = null;
  function show() { app.hidden = false; if (first) { first.classList.add('gone'); var f1 = first; first = null; setTimeout(function () { if (f1.parentNode) f1.remove(); }, 300); } }
  function openGameAgain(page) { openGame(page); if (G) G.again = true; }
  addEventListener('hashchange', function () { gMsg = ''; render(); });
  addEventListener('popstate', function () { if (G) closeGame(true); });
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferredInstall = e; });
  addEventListener('pagehide', function () { if (G && G.sid) { var r = G.res || { detail: false }; r.minutes = G.active / 60000; M.endSession(G.sid, r); G.sid = null; } if (G) quietOff(); });

  /* ================= start ================= */
  var returned = false; if (SY) { try { returned = SY.handleReturn(); } catch (e) { } SY.on('change', function () { if (/^#g\/(account|data)/.test(location.hash) && !(document.activeElement && document.activeElement.matches('input'))) render(); }); SY.autoSync(); }
  M.dropOpen(); quietOff(); gateShut();
  /* the site builder's badge sits at the bottom right of the published page (the owner can switch it off on a paid plan): keep our buttons clear of it */
  setTimeout(function () { var b = document.getElementById('lovable-badge'); if (b && b.getBoundingClientRect().width) document.documentElement.classList.add('has-badge'); }, 1500);
  Promise.all([fetch('friends.json?v=5').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }), loadSwitch().catch(function () { addEventListener('online', function () { loadSwitch().catch(function () { }); }); })]).then(function (a) { return a[0]; }).then(function (j) {
    F = j; F.friends.forEach(function (f) { f.games.forEach(function (g) { M.titles[g.page] = g.title + ' with ' + f.name; }); });
    /* [n51 SHOW, 1 Jan 2027] New Nova is the first friend. Until today the first Nova was the default, so she is the saved friend of every child who played. Once on each device every such child meets New Nova;
       the first Nova stays one tap away under "Pick a friend" and a choice made after today is kept. Nothing else of the saved play changes. */
    try { if (!localStorage.getItem('nova.app.nn1')) { localStorage.setItem('nova.app.nn1', '1'); var act = kid().id; M.children().forEach(function (k) { if (k.friend === 'nova') { M.setActive(k.id); M.pick({ friend: F.friends[0].id }); } }); M.setActive(act); } } catch (e) { }
    var c = kid(); if (!M.sessions({ childId: c.id }).length && !(c.seen || []).length) M.markSeen(c.id, newThings(), true); /* first visit: nothing is "new", everything just is */
    if (returned) location.hash = 'g/account';
    render();
  }).catch(function (e) { window.NovaBanner('For a grown-up: the list of games did not load (friends.json). Check the internet and open the app again.'); });

  if ('serviceWorker' in navigator && location.protocol !== 'file:' && Q.get('sw') !== 'off') {
    navigator.serviceWorker.register('sw.js', { scope: './' }).then(function (reg) {
      function chk() { if (reg.waiting && navigator.serviceWorker.controller) { swWaiting = true; } }
      chk(); reg.addEventListener('updatefound', function () { var w = reg.installing; if (w) w.addEventListener('statechange', chk); });
    }).catch(function () { });
  }
  window.NovaApp = { BUILD: BUILD, render: render, state: function () { return { game: G, after: lastAfter }; },
    /* a game may report by itself (one line at its end): parent.NovaApp.report({finished, won, practised, counts, unseen}) */
    report: function (r) { if (G && G.sid) { G.res = Object.assign({ detail: true, counts: {}, unseen: [] }, r || {}); if (r && r.finished) { G.ended = true; var b = stage.querySelector('.home-btn'); if (b) b.classList.add('done'); } } } };
})();
