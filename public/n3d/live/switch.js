/* SWITCH (lane n64, 1 Jan 2027): which game the door and the app open, the quiet way to the classic version and back, and the watch over weak phones.
   The list is live/games.json. A page that is not in the list gets nothing from this file. Notes and tests: tools/n3d/switch/README.md. Debug: window.SWITCH
   1. SWITCH.to(page) = the page that is really opened (mods/door.js asks it). Order: a word in "back" -> classic; this device chose classic -> classic; this phone could not cut him out (Wave) -> classic; else the new game.
   2. START SCREEN: a new game shows one small "Classic version"; a classic page shows "New version" only when this device chose classic. The choice is kept on this device ("nova.classic.v1", no name, nothing sent).
   3. WEAK PHONE: a new game tells how many pictures a second it holds. Two seconds in a row under 24 = one step lighter (SIG.ease in the game: fewer dancers and a smaller sheet, or fewer ice effects). Kept for 7 days ("nova.speed.v1"), so the next visit starts light. Never her pixels, the song or the rules.
   4. WAVE: when this device cannot cut him out of his picture, the classic Wave starts by itself.
   5. Inside the app it tells the app that a game was finished (the app does the stars). */
(function () {
  'use strict';
  var W = window, D = document, Q = new URLSearchParams(location.search), ME = Q.get('c') || '', CL = 'nova.classic.v1', SP = 'nova.speed.v1', DAY = 864e5, LOW = 24, ROBOT = Q.has('film') || Q.has('bot');
  var rd = function (k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }, wr = function (k, o) { try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) { } };
  var S = W.SWITCH = { list: null, id: '', neu: false, fps: [], ease: 0, log: [] };
  var idOf = function (p) { for (var k in (S.list || {}).games || {}) if (S.list.games[k].indexOf(p) >= 0) return k; return ''; };
  S.to = function (p) { var k = idOf(p); if (!k) return p; var g = S.list.games[k], s = rd(SP); return (S.list.back || []).indexOf(k) >= 0 || rd(CL)[k] || (k === 'wave' && Date.now() - (s.nocut || 0) < 7 * DAY) ? g[1] : g[0]; };
  var open = function (p) { var q = new URLSearchParams(location.search); q.set('c', p); location.replace(location.pathname + '?' + q.toString()); };
  S.choose = function (classic) { var c = rd(CL), k = S.id; if (classic) c[k] = 1; else { delete c[k]; if (k === 'wave') { var s = rd(SP); delete s.nocut; wr(SP, s); } } wr(CL, c); open(S.list.games[k][classic ? 1 : 0]); };
  S.ready = fetch('live/games.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) { S.list = j; S.id = idOf(ME); S.neu = !!S.id && j.games[S.id][0] === ME; if (S.id) { link(); hook(); } }, function (e) { console.error('switch: the list of games did not load (live/games.json), the door opens the classic games', e); });

  /* ---------- 2: one small quiet link under the start buttons ---------- */
  function link() { if (!S.neu && !rd(CL)[S.id]) return; var go = D.getElementById('go'); if (!go) { addEventListener('DOMContentLoaded', link, { once: true }); return; }
    var st = D.createElement('style'); st.textContent = '#go button.nsw{order:9;min-width:0;min-height:44px;background:none;color:#fff;font:600 15px/1 system-ui,sans-serif;padding:10px 18px;margin:-12px 0 16px;text-decoration:underline;text-underline-offset:3px;text-shadow:0 1px 3px #2a1b52,0 0 8px #2a1b52;opacity:.92;box-shadow:none}#go:has(#cam[disabled]) .nsw{visibility:hidden}'; D.head.appendChild(st);
    var b = S.btn = D.createElement('button'); b.type = 'button'; b.className = 'nsw'; b.textContent = S.neu ? 'Classic version' : 'New version'; b.onclick = function (e) { e.stopPropagation(); S.choose(S.neu); }; go.appendChild(b); }

  /* ---------- the game runs ---------- */
  function hook() { var n = 0, iv = setInterval(function () { var A = W.__n && W.__n.api; if (!W.ready || !A) { if (++n > 1800) clearInterval(iv); return; } clearInterval(iv); S.api = A;
    A.on('start', function () { if (S.btn) S.btn.hidden = true; told = won = false; if (S.neu) watch(A); }); if (A.started && S.btn) S.btn.hidden = true;
    A.on('win', function () { won = true; }); A.on('done', function () { tell(); });
    if (!S.neu) return;
    if (S.id === 'wave') A.on('log', function (d) { if (d && d.k === 'tg.no mask' && A.pl.src === 'cam' && (!ROBOT || Q.has('swt'))) classicWave(d.e); });
    /* the first look, before he starts: how long does this phone need for one sheet of dancers, or for one picture of ice? */
    var s = rd(SP), old = s[S.id] && Date.now() - s[S.id].at < 7 * DAY ? s[S.id].n : 0; if (ROBOT && !Q.has('ease')) return; if (Q.has('ease')) return ease(+Q.get('ease') || 0, 'asked'); ease(old, 'last visit'); var G = W.SIG;
    if (G && G.probe) setTimeout(function () { if (A.started) return; var ms = S.probe = G.probe(); ease(ms > 20 ? 2 : ms > 9 ? 1 : 0, 'probe ' + ms.toFixed(1) + ' ms'); }, 700); }, 100); }
  function ease(n, why) { n = Math.min(3, n); if (n <= S.ease) return; S.ease = n; S.log.push([S.api ? +S.api.clock.toFixed(1) : 0, n, why]); if (W.SIG && W.SIG.ease) W.SIG.ease(n); var s = rd(SP); s[S.id] = { n: Math.min(2, n), at: why === 'last visit' ? (s[S.id] || {}).at || Date.now() : Date.now() }; if (why !== 'asked') wr(SP, s); S.api && S.api.fire('log', { k: 'perf.switch', text: S.id + ' lighter, step ' + n + ' (' + why + ')' }); }
  S.easeTo = ease;
  var run = 0; function watch(A) { if (ROBOT && !Q.has('swt')) return; var me = ++run, n = 0, t0 = performance.now(), bad = 0, skip = 1; (function f() { if (me !== run) return; requestAnimationFrame(f); n++; var t = performance.now(), d = t - t0; if (d < 1000) return; var v = n * 1000 / d; n = 0; t0 = t; if (d > 2500 || D.hidden) { skip = 1; bad = 0; return; } if (skip-- > 0) return; S.fps.push(+v.toFixed(1)); if (S.fps.length > 120) S.fps.shift();
    bad = v < LOW ? bad + 1 : 0; if (bad >= 2 && S.ease < 3) { bad = 0; skip = 1; ease(S.ease + 1, v.toFixed(0) + ' pictures a second'); } })(); }

  /* ---------- 4 ---------- */
  function classicWave(why) { if (S.left) return; S.left = true; var s = rd(SP); s.nocut = Date.now(); wr(SP, s); S.log.push([0, 'classic wave', why]); try { var m = JSON.parse(sessionStorage.getItem('nova.door.v1')) || {}; m.src = 'cam'; m.at = Date.now(); sessionStorage.setItem('nova.door.v1', JSON.stringify(m)); } catch (e) { } /* the classic page sees that he has just tapped "my camera" and starts by itself (mods/door.js) */ open(S.list.games.wave[1]); }

  /* ---------- 5: for the app's stars: finished = the game came to its own end, won = the game itself said so ---------- */
  var told = false, won = false; function tell() { if (told || !S.neu) return; told = true; S.told = { finished: true, won: won }; try { if (W.parent !== W && W.parent.NovaApp) W.parent.NovaApp.report({ detail: false, finished: true, won: won }); } catch (e) { } }
  setInterval(function () { if (!told && W.TG && W.TG.buttons) tell(); if (told && W.TG && !W.TG.buttons) told = won = false; }, 500);
})();
