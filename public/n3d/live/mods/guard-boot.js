/* Load-stage safety net, loaded by live.html before the engine (plain script, no imports).
   While a page is still loading, any failure (missing file, blocked library, no 3D on this phone) shows a red banner
   instead of an endless "Loading Nova…". After the page is ready it stays silent, unless the page lists the "guard" add-on,
   which then takes over (live/mods/guard.js). It sends nothing anywhere. */
/* [n26 qa] the owner's test link: ?qa=CODE is remembered on this device, ?qa=off forgets it; either way it leaves the address bar before anything else runs */
(function () { try { var u = new URL(location.href), q = u.searchParams.get('qa'), K = 'nova.qa.v1'; if (q === null) return; u.searchParams.delete('qa'); history.replaceState(history.state, '', u.pathname + u.search + u.hash);
  if (q === 'off') { try { localStorage.removeItem(K); sessionStorage.removeItem('nova.qa.stop'); } catch (e) { } try { indexedDB.deleteDatabase('nova-qa'); } catch (e) { } }
  else if (/^[a-z0-9]{10,40}$/.test(q)) { try { localStorage.setItem(K, q); sessionStorage.removeItem('nova.qa.stop'); } catch (e) { window.__qa = q; } } } catch (e) { } })();
(function () {
  var seen = {}, count = 0, last = '';
  function file(u) { try { return decodeURIComponent(String(u).split('?')[0].split('/').pop()) || String(u); } catch (e) { return String(u); } }
  function short(m) { m = String(m && m.message || m || 'unknown').replace(/https?:\/\/[^\s)]+/g, function (u) { return file(u); }); return m.length > 110 ? m.slice(0, 110) + '…' : m; }
  function show(text) {
    if (NB.off || window.ready || seen[text] || count >= 3 || !document.body) { if (!document.body && !NB.off) addEventListener('DOMContentLoaded', function () { show(text); }); return; }
    seen[text] = 1; count++; NB.seen.push(text);
    var box = document.getElementById('nb-boot');
    if (!box) { box = document.createElement('div'); box.id = 'nb-boot'; box.setAttribute('role', 'alert');
      box.style.cssText = 'position:fixed;left:10px;right:10px;top:max(10px,env(safe-area-inset-top));z-index:90;display:flex;flex-direction:column;gap:6px;font:700 16px/1.3 system-ui,sans-serif';
      document.body.appendChild(box); }
    var b = document.createElement('div'); b.textContent = text;
    b.style.cssText = 'background:#c62828;color:#fff;padding:12px 14px;border-radius:14px;border:2px solid #fff;box-shadow:0 4px 14px #0006';
    box.appendChild(b);
  }
  var NB = window.NovaBoot = { show: show, seen: [], off: false, file: file, short: short };
  addEventListener('error', function (e) {
    var t = e.target;
    if (t && t !== window && t.tagName) show(t.tagName === 'SCRIPT' ? 'A code file did not load, or was changed: ' + file(t.src) + ' (or a library it uses)' : 'A file did not load: ' + file(t.src || t.href || t.tagName));
    else if (e.error || !/^Script error/.test(e.message || '')) show('Nova could not start: ' + short(e.error || e.message));
    else if (!count) show('Nova could not start. A file is missing, or the internet is off.');
  }, true);
  addEventListener('unhandledrejection', function (e) { show('Nova could not start: ' + short(e.reason)); });
  document.addEventListener('securitypolicyviolation', function (e) { show('Blocked by the safety rules: ' + (file(e.blockedURI) || e.violatedDirective)); });
  /* a file the page asks for while loading and does not get: name it (the answer itself is passed on untouched) */
  var f0 = window.fetch; if (f0) window.fetch = function (u) { var n = file(u && u.url || u); return f0.apply(this, arguments).then(function (r) { if (!r.ok) show('A file is missing: ' + n + ' (' + r.status + ')'); return r; }, function (e) { show('A file did not load. Is the internet on? (' + n + ')'); throw e; }); };
  /* the engine catches its own load failure and only changes the button text: say why, in red */
  var ce = console.error; console.error = function () { if (!window.ready) last = arguments[0]; return ce.apply(console, arguments); };
  /* QA 27 Dec: the graphics can crash in the middle of a game (a phone under memory pressure). The engine keeps the page alive but the picture is dead:
     say so in red, also after the page is ready, and take the banner away when the picture comes back. Pages with the guard add-on show their own. */
  addEventListener('DOMContentLoaded', function () {
    var cv = document.getElementById('c'); if (!cv) return; var lostBox = null;
    cv.addEventListener('webglcontextlost', function () { if (NB.off || window.GUARD || lostBox) return; lostBox = document.createElement('div'); lostBox.id = 'nb-lost'; lostBox.setAttribute('role', 'alert');
      lostBox.textContent = 'The picture stopped (the graphics of this device crashed). Close other apps and load the page again.'; NB.seen.push(lostBox.textContent);
      lostBox.style.cssText = 'position:fixed;left:10px;right:10px;top:max(10px,env(safe-area-inset-top));z-index:90;background:#c62828;color:#fff;padding:12px 14px;border-radius:14px;border:2px solid #fff;box-shadow:0 4px 14px #0006;font:700 16px/1.3 system-ui,sans-serif'; document.body.appendChild(lostBox); });
    cv.addEventListener('webglcontextrestored', function () { if (lostBox) { lostBox.remove(); lostBox = null; } });
  });
  addEventListener('DOMContentLoaded', function () {
    var c = document.getElementById('cam'); if (!c || !window.MutationObserver) return;
    new MutationObserver(function () { if (/cannot show/i.test(c.textContent)) show('Nova could not load: ' + short(last)); }).observe(c, { childList: true, characterData: true, subtree: true });
  });
})();
