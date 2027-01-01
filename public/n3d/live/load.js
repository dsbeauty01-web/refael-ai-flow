/* THE SHARED LOADER (2 Jan 2027, lane n73 READY). First script of play.html, for every page. Plain script, no imports.
   Why: the owner's phone stood on "Loading ..." for ever. One file that never answers (or stops half way) was enough: nobody asked again and nobody gave up, and live/keep.js kept the dead promise for the whole visit.
   1. EVERY FILE of our own site that is asked for with fetch() has a time limit: no new byte for a while = the same file is asked for again, quietly, and goes on where it stopped (the page never notices).
      Two more tries, then the answer is an honest error.
   2. ONE PACK. The published site has each page's code in one file and the small settings in another, with their own fingerprint in the address (tools/n3d/ready73/pack.mjs runs inside "vite build"; window.__PKM is
      written into the published play.html). So old and new files can never mix while a new version goes live. If a file of this version is gone, a new version is there: the page opens itself again, once.
      On a plain checkout (tests, local) there is no __PKM and the page starts live/engine.js directly, as before.
   3. THE FIRST FILES (her body, moves, room) start together with the code, not after it. A file with a fingerprint is never asked for again on the next visit.
   4. NO ENDLESS LINE. Nothing moved for 20 s = once quietly from the start; the next time one friendly picture button "Try again".
   Address bar, for tests: &pack=0 = without packs. Debug: window.LOADER. */
(function () {
  'use strict';
  var W = window, D = document, M = W.__PKM || null, Q = new URLSearchParams(location.search), now = function () { return performance.now(); };
  var ROOT = new URL('./', location.href.split(/[?#]/)[0]).href, LIVE = ROOT + 'live/', real = W.fetch.bind(W);
  var S = W.LOADER = { tries: [], last: now(), bytes: 0, open: {}, failed: [], packed: false, t: {}, limit: 4000, far: 15000 }, move = function () { S.last = now(); };
  var SK = 'nova.load.again', again = 0; try { again = +sessionStorage.getItem(SK) || 0; } catch (e) { }
  W.__LU = function (p) { return LIVE + p; };                                   /* the address of a code file, for the packed code */
  var reg = W.__REG = {}; W.__IMP = function (from, u) { var h = new URL(u, LIVE + from).href, k = h.indexOf(LIVE) === 0 ? h.slice(LIVE.length).split('?')[0] : ''; return reg[k] ? reg[k]() : timed(import(h), 30000, 'code ' + k); };
  function timed(p, ms, what) { return Promise.race([p, new Promise(function (_, no) { setTimeout(function () { no(new Error(what + ' did not come')); }, ms); })]); }
  W.__TIMED = timed;
  function rel(u) { return u.indexOf(ROOT) === 0 ? u.slice(ROOT.length).split(/[?#]/)[0] : ''; }

  /* ---- one file, with a time limit and quiet new tries. Gives a normal Response; its body goes on after a stop ---- */
  function robust(url, opt, gz, name) {
    var tries = 0, got = 0, id = name + '#' + (S.n = (S.n || 0) + 1), MAX = 3;
    function open() {   /* one try: the answer and its reader, or an error */
      var ac = new AbortController(), o = { seen: now(), ac: ac, r: null, rd: null, dead: null }, no_; tries++;
      o.stop = new Promise(function (_, no) { no_ = no; }); o.stop.catch(function () { });
      var iv = setInterval(function () { var t = now(), q = t - o.seen; if (D.hidden) { o.seen = t; return; } if (q > S.limit + tries * 1000 && (t - S.last > 3000 || q > S.far)) { clearInterval(iv); S.tries.push([name, tries, Math.round(t), got]); no_(new Error(name + ' stands still')); try { ac.abort(); } catch (e) { } } }, 500); o.end = function () { clearInterval(iv); };
      var a = url; if (tries > 1) a += (a.indexOf('?') < 0 ? '?' : '&') + 'try=' + tries;
      /* no answer at all after 3 s: ask once more beside it, and take whoever answers first (seen on the live host: single files that never answer, while the next ask comes in a tenth of a second) */
      var two = null, tw = 0, asks = [real(a, Object.assign({}, opt, { signal: ac.signal })).then(function (r) { return { r: r, n: 1 }; })];
      asks.push(new Promise(function (ok, no) { var left = 3000; tw = setInterval(function () { if (D.hidden || (left -= 250) > 0) return; clearInterval(tw); two = new AbortController(); S.tries.push([name, 'beside', Math.round(now()), got]); real(a + (a.indexOf('?') < 0 ? '?' : '&') + 'beside=' + tries, Object.assign({}, opt, { signal: two.signal })).then(function (r) { ok({ r: r, n: 2 }); }, no); }, 250); }));
      asks[0].catch(function () { clearInterval(tw); }); asks[1].catch(function () { });
      var firstOk = new Promise(function (ok, no) { asks[0].then(ok, function (e) { if (two) asks[1].then(ok, no); else no(e); }); asks[1].then(ok, function () { }); });
      return Promise.race([firstOk, o.stop]).then(function (x) { clearInterval(tw); if (x.n === 2) { try { ac.abort(); } catch (e) { } o.ac = ac = two; } else if (two) two.abort(); var r = x.r; o.seen = now(); move(); if (r.status >= 500 && tries < MAX) { o.end(); throw new Error(name + ' ' + r.status); } o.r = r; return o; }, function (e) { clearInterval(tw); if (two) two.abort(); o.end(); throw e; });
    }
    function tryOpen() { return open().catch(function (e) { if (tries >= MAX) { S.failed.push(name); throw e; } return new Promise(function (ok) { setTimeout(ok, 250); }).then(tryOpen); }); }
    S.open[id] = 1; var done = function () { delete S.open[id]; move(); };
    return tryOpen().then(function (o) {
      var r = o.r; if (!r.ok || !r.body || !W.ReadableStream) { o.end(); done(); return r; }
      function src(o_, skip) { o_.rd = o_.r.body.getReader(); o_.skip = skip; return o_; } var cur = src(o, 0);
      var st = new ReadableStream({ start: function (c) { var go = function () { return step(c).then(function (more) { if (more) return go(); }); }; go(); /* read at once, also when nobody asks for it yet: a file fetched early must not look like one that stands still */ }, cancel: function () { cur.end(); done(); try { cur.ac.abort(); } catch (e) { } } });
      function step(c) { return Promise.race([cur.rd.read(), cur.stop]).then(function (x) { cur.seen = now(); move(); if (x.done) { cur.end(); done(); S.t[name] = Math.round(now()); try { c.close(); } catch (e) { } return false; }
          var v = x.value; S.bytes += v.length; if (cur.skip) { var k = Math.min(cur.skip, v.length); cur.skip -= k; v = v.subarray(k); if (!v.length) return step(c); } got += v.length; c.enqueue(v); return true; },
        function (e) { cur.end(); if (tries >= MAX) { S.failed.push(name); done(); c.error(e); return; } return tryOpen().then(function (n) { if (!n.r.ok) { n.end(); done(); S.failed.push(name); c.error(new Error(name + ' ' + n.r.status)); return; } cur = src(n, got); return step(c); }, function (e2) { done(); c.error(e2); }); }); }
      var h = { 'content-type': r.headers.get('content-type') || 'application/octet-stream' }, len = r.headers.get('content-length'); if (len && !gz && !r.headers.get('content-encoding')) h['content-length'] = len;
      return new Response(gz ? st.pipeThrough(new DecompressionStream('gzip')) : st, { status: 200, headers: h });
    }, function (e) { done(); throw e; });
  }

  /* ---- which address a file really has: packed (made small, fingerprint in the name) or as it is ---- */
  var early = {}, sets = null, setsP = null;
  function load(u, opt) { var p = rel(u), f = M && M.files[p];
    if (f && (!f[1] || W.DecompressionStream)) { var l = [].concat(f[0]), gone = false;
      return Promise.all(l.map(function (n, i) { return robust(ROOT + 'live/pack/' + n, { cache: 'force-cache' }, l.length < 2 && !!f[1], l.length > 1 ? p + ' ' + (i + 1) : p).then(function (r) { if (!r.ok) { gone = r.status === 404; throw new Error(n + ' ' + r.status); } return l.length > 1 ? r.arrayBuffer() : r; }); }))
        .then(function (a) { if (l.length < 2) return a[0]; var b = new Blob(a).stream(), t = /\.(webp|jpg)$/.exec(p); return new Response(f[1] ? b.pipeThrough(new DecompressionStream('gzip')) : b, { status: 200, headers: { 'content-type': t ? 'image/' + (t[1] === 'jpg' ? 'jpeg' : t[1]) : 'application/octet-stream' } }); })
        .then(function (r) { return f[1] === 'm' ? r.arrayBuffer().then(body_) : r; })
        .catch(function (e) { if (gone) renew(p); return robust(u, opt, false, p); }); }   /* the small file did not come: the plain one, by its own address, is the last way */
    return robust(u, opt, false, p); }
  /* her body file, put together again: the other half of small() in tools/n3d/ready73/pack.mjs */
  function body_(buf) { var n = new DataView(buf).getUint32(0, true), j = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), R = j.extras.rows, B0 = 4 + n, add = 0, i, L = R[2]; delete j.extras.rows; for (i = 0; i < L.length; i++) add += L[i][1] * 8;
    var at = R[0], src = new Uint8Array(buf, B0 + at), q = 0; for (i = 0; i < L.length; i++) { j.bufferViews[L[i][0]].byteOffset = at; at += L[i][1] * 8; } j.buffers[0].byteLength = at; var js = new TextEncoder().encode(JSON.stringify(j)), jl = js.length + 3 & ~3, out = new ArrayBuffer(28 + jl + at), v = new DataView(out), u8 = new Uint8Array(out);
    v.setUint32(0, 0x46546c67, true); v.setUint32(4, 2, true); v.setUint32(8, 28 + jl + at, true); v.setUint32(12, jl, true); v.setUint32(16, 0x4e4f534a, true); u8.fill(32, 20, 20 + jl); u8.set(js, 20); v.setUint32(20 + jl, at, true); v.setUint32(24 + jl, 0x004e4942, true); u8.set(new Uint8Array(buf, B0, R[0]), 28 + jl);
    var base = 28 + jl + R[0]; for (i = 0; i < L.length; i++) { var c = L[i][1], I = new Int16Array(out, base, c * 4), h = q + c * 3; base += c * 8; for (var k = 0; k < 3; k++) for (var a = 0, p = 0; a < c; a++) { var d = src[q++] | src[h++] << 8; p += (d >>> 1) ^ -(d & 1); I[a * 4 + k] = p << R[1]; } q = h; }
    return new Response(out, { status: 200, headers: { 'content-type': 'model/gltf-binary' } }); }
  W.fetch = function (a, o) { var u = ''; try { u = new URL(typeof a === 'string' ? a : a instanceof URL ? a.href : a.url, location.href).href; } catch (e) { }
    var plain = (typeof a === 'string' || a instanceof URL) && !(o && (o.method && o.method !== 'GET' || o.body || o.headers || o.signal)), p = plain ? rel(u) : ''; if (!p) return real(a, o);
    if (/\.mp3$/.test(p) && !W.ready && !STAGED) return calm().then(function () { return load(u, o); });   /* songs and voices never stand in the way of her body: they begin when she stands there, or when the line has been free for four seconds */
    if (early[p]) { var e = early[p]; delete early[p]; return e; }
    if (setsP && /\.json$/.test(p)) return setsP.then(function () { return sets && sets[p] !== undefined ? new Response(sets[p], { status: 200, headers: { 'content-type': 'application/json' } }) : load(u, o); });
    return load(u, o); };

  var STAGED = Q.get('staged') === '1', calmP = null; function calm() { return calmP = calmP || new Promise(function (ok) { var free = 0, iv = setInterval(function () { free = Object.keys(S.open).length ? 0 : free + 100; if (W.ready || free >= 4000) { clearInterval(iv); calmP = free >= 4000 && !W.ready ? null : calmP; ok(); } }, 100); }); }
  /* ---- a new version went live while this page was loading ---- */
  function renew(p) { S.failed.push('gone: ' + p); if (W.ready || again) return; restart('new version'); }
  function restart(why) { if (S.left) return; S.left = why; try { sessionStorage.setItem(SK, String(again + 1)); } catch (e) { return button(); } location.reload(); }
  /* the one friendly button: a picture (round arrow), two words, nothing to read for a small child */
  function button() { if (W.ready || S.btn || !D.body) return; var b = S.btn = D.createElement('button'); b.id = 'tryagain'; b.setAttribute('aria-label', 'Try again');
    b.style.cssText = 'position:fixed;left:50%;bottom:max(64px,calc(env(safe-area-inset-bottom) + 52px));transform:translateX(-50%);z-index:95;display:flex;align-items:center;gap:12px;white-space:nowrap;border:0;border-radius:999px;padding:12px 26px 12px 14px;background:#ffd23f;color:#34205f;font:800 22px/1 "Baloo 2","Nunito",system-ui,sans-serif;box-shadow:0 6px 18px #0005';
    b.innerHTML = '<svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="22" fill="#34205f"/><path d="M31 17a10.5 10.5 0 1 0 1.5 7" fill="none" stroke="#ffd23f" stroke-width="4" stroke-linecap="round"/><path d="M33 9v9h-9z" fill="#ffd23f"/></svg><span>Try again</span>';
    b.onclick = function () { try { sessionStorage.removeItem(SK); } catch (e) { } location.reload(); }; D.body.appendChild(b); var c = D.getElementById('cam'); if (c && c.disabled) c.style.display = 'none'; }
  S.fail = function (e, hush) { S.error = String(e && e.message || e); if (S.left) return; if (hush && !again && !W.ready) restart('failed'); else button(); };   /* a file that failed three times: the button at once. A stop nobody can explain: once quietly from the start */

  /* ---- the watch: bytes, the engine's own marks and her parts are progress; nothing for 20 s (twice looked at) is not ---- */
  var sig = '', still = 0, lastT = now();
  var watch = setInterval(function () { if (W.ready) { clearInterval(watch); blobs = {}; if (S.btn) { S.btn.remove(); S.btn = null; } try { sessionStorage.removeItem(SK); } catch (e) { } return; }
    var t = now(), gap = t - lastT; lastT = t; if (D.hidden || gap > 3000) { still = 0; return; }   /* the tab slept or the processor was busy: that is work, not a stop */
    var s = Object.keys(W.BOOT || {}).length + '/' + S.bytes + '/' + (W.__n && W.__n.MODS ? W.__n.MODS.length : 0) + '/' + S.step; if (s !== sig) { sig = s; still = 0; return; } still += gap; if (still > 20000 && !S.btn && !S.left) { if (Object.keys(S.open).length && still < 45000) return; S.fail('nothing moves', true); } }, 1000);

  /* ---- start ---- */
  var NAME = Q.get('c') || 'nova', odd = ['look', 'magic', 'ui', 'freeze', 'v', 'lesson'].some(function (k) { return Q.has(k); }), G = M && Q.get('pack') !== '0' && !odd && M.pages[NAME]; S.packed = !!G;
  var pk = function (f) { return robust(ROOT + 'live/pack/' + f, { cache: 'force-cache' }, false, f).then(function (r) { if (!r.ok) { renew(f); throw new Error(f + ' ' + r.status); } return r.text(); }); };
  /* the first picture goes alone: the heavy files begin when it is there, or after 1 s */
  var go_, gate = new Promise(function (ok) { go_ = ok; }); setTimeout(go_, 1000);
  if (G) { var code = gate.then(function () { return Promise.all([pk(M.three), pk(G[0])]); }); code.catch(function () { });
    setsP = pk(G[1]).then(function (t) { sets = JSON.parse(t); }).catch(function () { sets = null; });
    var up = innerWidth < innerHeight, kept = null; try { kept = W.top.__KEEP && W.top.__KEEP.m; } catch (e) { }
    G[2].forEach(function (p) { if (/(^|\/)wide-/.test(p) && up || /(^|\/)tall-/.test(p) && !up) return; if (kept && kept.has(ROOT + p)) return; early[p] = gate.then(function () { return load(ROOT + p); }); early[p].catch(function () { }); }); }
  var body = function (js) { var s = D.createElement('script'); s.textContent = js; D.head.appendChild(s); s.remove(); };
  S.start = function () {   /* called at the end of the page's body */
    var po = D.getElementById('poster'); if (!po || po.complete) go_(); else { po.addEventListener('load', go_); po.addEventListener('error', go_); }
    if (!G) { var m = D.createElement('script'); m.type = 'module'; m.src = 'live/engine.js'; m.onerror = function () { S.fail('engine.js'); }; D.body.appendChild(m); return; }
    code.then(function (t) { S.t.code = Math.round(now()); if (!W.__T3) { body(t[0]); images(); } S.t.three = Math.round(now()); body(t[1]); }).catch(function (e) { console.error(e); S.fail(e); }); };
  /* pictures for the 3D: the library waits for ever for a picture that never answers */
  function blob(own, full) { return blobs[own] = blobs[own] || W.fetch(full).then(function (r) { if (!r.ok) throw new Error(own + ' ' + r.status); return r.blob(); }).catch(function (e) { delete blobs[own]; throw e; }); }
  S.pic = function (src) { var f = new URL(src, location.href).href, p = rel(f); return p && S.packed ? blob(p, f).then(function (b) { return URL.createObjectURL(b); }) : Promise.resolve(src); };   /* for the arrival (arrive/boot.js): the same room picture is not fetched twice */
  var blobs = {};   /* one picture, used twice while loading = one download; forgotten when she is ready */
  function images() { var P = W.__T3.ImageLoader.prototype; P.load = function (url, ok, _, bad) { var me = this, u = url; if (me.path !== undefined) u = me.path + u; u = me.manager.resolveURL(u); var im = new Image(), full = new URL(u, location.href).href, own = rel(full), obj = ''; me.manager.itemStart(u);
      var fin = function (e) { if (obj) URL.revokeObjectURL(obj); me.manager.itemEnd(u); move(); if (e) { me.manager.itemError(u); if (bad) bad(e); } else if (ok) ok(im); }; im.onload = function () { fin(); }; im.onerror = function (e) { fin(e || new Error('picture')); };
      if (own) blob(own, full).then(function (b) { im.src = obj = URL.createObjectURL(b); }).catch(im.onerror);   /* through the same door as every file: time limit, second try, fingerprint, started early */
      else { if (me.crossOrigin !== undefined && !/^(data|blob):/.test(u)) im.crossOrigin = me.crossOrigin; im.src = u; } return im; }; }
})();
