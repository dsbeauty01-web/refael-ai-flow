/* NovaMemory: the ONE door to saved play (lane n42-app, 31 Dec 2026). Plan: tools/app/PLAN-APP.md part 6.
   Everything is kept on this device in localStorage["nova.app.v1"]. This file sends nothing anywhere.
   A plain script (window.NovaMemory) that also loads in node for tests: require('./memory.js').make(storage, now).
   Shapes (ids are made on the device; times are milliseconds):
     child   {id, nick, color, friend, game, promise, promiseGame, promiseAt, promiseKept, seen:[stickerId], updatedAt, deletedAt}
     session {id, childId, day:'YYYY-MM-DD', startedAt, minutes, game, friend, stars, finished, won, practised:[..], counts:{part:n}, unseen:[..], detail}
     settings{capMin, restMin, sound, bonus:{childId, until}, updatedAt}
   Sessions are written once and never changed. Children and settings: the newer change wins when two devices meet. */
(function (root) {
  'use strict';
  var KEY = 'nova.app.v1';
  var ADDON_KEYS = ['nova.guard.v1', 'nova.friends.v1', 'nova.door.v1', 'nova.magic.v1', 'nova.listen.v1', 'nova.log.v1', 'nova.rec.v1', 'nova.brain.v1', 'nova.voice.ok', 'nova.voice.ok2', 'nova.voice.dev', 'nova.voice.no', 'nova.live.v1', 'nova.app.keep'];
  var COLORS = ['sun', 'mint', 'sky', 'rose', 'plum', 'leaf'];
  var MAX_CHILDREN = 6, MAX_SESSIONS = 5000, MAX_NICK = 20;
  var WORDS = { /* a game's part name -> plain words for the grown-up */
    hips: 'the bounce', knees: 'knees', chest: 'chest', shoulders: 'shoulders', shoulder: 'shoulder', head: 'head', wrist: 'wrist', elbow: 'elbow',
    row: 'the arm in a row', wave: 'the wave', 'catch': 'catching the wave', back: 'sending the wave back', freeze: 'the freeze', energy: 'big movement',
    body: 'the whole body', legs: 'the legs', arms: 'arms', feet: 'feet'
  };

  function uuid() {
    var c = (typeof crypto !== 'undefined') ? crypto : null;
    if (c && c.randomUUID) return c.randomUUID();
    var b = new Array(16), i; for (i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256);
    if (c && c.getRandomValues) { var a = new Uint8Array(16); c.getRandomValues(a); for (i = 0; i < 16; i++) b[i] = a[i]; }
    b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
    var h = b.map(function (x) { return (x + 256).toString(16).slice(1); }).join('');
    return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20);
  }
  function dayOf(ms) { var d = new Date(ms); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function idc(s, n) { return String(s == null ? '' : s).replace(/[^A-Za-z0-9_.\- ]/g, '').trim().slice(0, n); } /* names of games and body parts: only what the database takes too */
  function clean(s, n) { return String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n); }
  function words(list) { var out = []; (list || []).forEach(function (p) { var w = WORDS[p] || null; if (w && out.indexOf(w) < 0) out.push(w); }); return out; }
  function sum(o) { var n = 0; for (var k in (o || {})) n += +o[k] || 0; return n; }
  function listText(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }

  function make(storage, nowFn) {
    var now = nowFn || function () { return Date.now(); };
    var subs = [], S = null, mem = null;
    function blank() { return { v: 1, active: '', children: {}, sessions: {}, settings: { capMin: 15, restMin: 10, sound: true, camera: 'ask', cameraAt: 0, bonus: null, updatedAt: 0 }, open: {} }; }
    function load() {
      if (S) return S;
      var raw = null; try { raw = storage ? storage.getItem(KEY) : mem; } catch (e) { raw = mem; }
      try { S = raw ? JSON.parse(raw) : null; } catch (e) { S = null; }
      if (!S || S.v !== 1) S = blank();
      S.children = S.children || {}; S.sessions = S.sessions || {}; S.open = S.open || {}; S.settings = Object.assign(blank().settings, S.settings || {});
      if (!live().length) { var c = newChild('', COLORS[0]); S.children[c.id] = c; S.active = c.id; c.updatedAt = 0; /* the first, nameless player is not a "change" until something is saved */ save(true); }
      if (!S.children[S.active] || S.children[S.active].deletedAt) S.active = live()[0].id;
      return S;
    }
    function save(quiet) {
      var raw = JSON.stringify(S); mem = raw;
      try { if (storage) storage.setItem(KEY, raw); } catch (e) { M.lastError = 'This device could not save (storage is full or switched off).'; }
      if (!quiet) subs.slice().forEach(function (f) { try { f(); } catch (e) { } });
    }
    function live() { return Object.keys(S.children).map(function (k) { return S.children[k]; }).filter(function (c) { return !c.deletedAt; }).sort(function (a, b) { return (a.createdAt || 0) - (b.createdAt || 0); }); }
    function newChild(nick, color) { return { id: uuid(), nick: clean(nick, MAX_NICK), color: COLORS.indexOf(color) < 0 ? COLORS[0] : color, friend: '', game: '', promise: '', promiseGame: '', promiseAt: 0, promiseKept: 0, seen: [], createdAt: now(), updatedAt: now(), deletedAt: null }; }
    function pub(c) { return c ? JSON.parse(JSON.stringify(c)) : null; }
    function sessList(q) {
      load(); q = q || {};
      return Object.keys(S.sessions).map(function (k) { return S.sessions[k]; }).filter(function (s) {
        return (!q.childId || s.childId === q.childId) && (!q.from || s.day >= q.from) && (!q.to || s.day <= q.to) && (!q.game || s.game === q.game);
      }).sort(function (a, b) { return b.startedAt - a.startedAt; });
    }

    var M = {
      KEY: KEY, titles: {}, COLORS: COLORS, WORDS: WORDS, MAX_CHILDREN: MAX_CHILDREN, lastError: '', uuid: uuid, dayOf: dayOf,
      children: function () { load(); return live().map(pub); },
      child: function (id) { load(); var c = S.children[id]; return c && !c.deletedAt ? pub(c) : null; },
      activeChild: function () { load(); return pub(S.children[S.active]); },
      setActive: function (id) { load(); if (S.children[id] && !S.children[id].deletedAt) { S.active = id; save(); } },
      addChild: function (o) { load(); if (live().length >= MAX_CHILDREN) return null; var c = newChild(o && o.nick, o && o.color); S.children[c.id] = c; save(); return pub(c); },
      renameChild: function (id, nick, color) { load(); var c = S.children[id]; if (!c || c.deletedAt) return; c.nick = clean(nick, MAX_NICK); if (COLORS.indexOf(color) >= 0) c.color = color; c.updatedAt = now(); save(); },
      removeChild: function (id) { /* the child and all its play go; a small mark stays so another device removes it too */
        load(); var c = S.children[id]; if (!c || c.deletedAt) return;
        Object.keys(S.sessions).forEach(function (k) { if (S.sessions[k].childId === id) { (S.goneSessions = S.goneSessions || []).push(k); delete S.sessions[k]; } });
        S.children[id] = { id: id, nick: '', color: c.color, friend: '', game: '', promise: '', promiseGame: '', promiseAt: 0, promiseKept: 0, seen: [], createdAt: c.createdAt, updatedAt: now(), deletedAt: now() };
        if (!live().length) { var n = newChild('', COLORS[0]); S.children[n.id] = n; }
        if (S.active === id) S.active = live()[0].id; save();
      },
      pick: function (o) { load(); var c = S.children[S.active]; if (!c) return; if (o.friend) c.friend = idc(o.friend, 24); if (o.game) c.game = idc(o.game, 40); c.updatedAt = now(); save(); },

      startSession: function (o) { load(); var id = uuid(); S.open[id] = { id: id, childId: S.active, game: idc(o.game, 40), friend: idc(o.friend, 24), startedAt: now() }; save(true); return id; },
      endSession: function (id, r) {
        load(); var o = S.open[id]; if (!o) return null; delete S.open[id]; r = r || {};
        var minutes = Math.max(0, Math.min(240, +(r.minutes != null ? r.minutes : (now() - o.startedAt) / 60000) || 0)); minutes = Math.round(minutes * 10) / 10;
        if (minutes < 0.2 && !r.finished) { save(true); return null; } /* opened and closed: not a session */
        if (Object.keys(S.sessions).length >= MAX_SESSIONS) { var old = sessList().pop(); if (old) delete S.sessions[old.id]; }
        var counts = {}; Object.keys(r.counts || {}).slice(0, 16).forEach(function (k) { var n = Math.round(+r.counts[k] || 0); if (n > 0 && idc(k, 20)) counts[idc(k, 20)] = Math.min(n, 9999); });
        var s = { id: id, childId: o.childId, day: dayOf(o.startedAt), startedAt: o.startedAt, minutes: minutes, game: o.game, friend: o.friend,
          finished: !!r.finished, won: !!r.won, stars: r.won ? 3 : r.finished ? 2 : minutes >= 1 ? 1 : 0,
          practised: (r.practised || Object.keys(counts)).slice(0, 12).map(function (x) { return idc(x, 20); }).filter(Boolean), counts: counts,
          unseen: (r.unseen || []).slice(0, 12).map(function (x) { return idc(x, 20); }).filter(Boolean), detail: r.detail !== false };
        S.sessions[id] = s;
        var c = S.children[o.childId]; if (c && c.promiseGame && c.promiseGame === s.game && !c.promiseKept) { c.promiseKept = now(); c.updatedAt = now(); }
        save(); return pub(s);
      },
      dropOpen: function () { load(); S.open = {}; save(true); },
      sessions: function (q) { return sessList(q).map(pub); },
      playedToday: function (childId) { var d = dayOf(now()); return Math.round(sessList({ childId: childId, from: d, to: d }).reduce(function (a, s) { return a + s.minutes; }, 0) * 10) / 10; },
      /* the cap, like the games' own guard: capMin minutes of play in one go, then restMin minutes of rest. Returns {rest:true, until} while resting. */
      capState: function (childId) {
        load(); var st = S.settings, t = now(); if (!st.capMin) return { rest: false, played: 0, cap: 0 };
        var list = sessList({ childId: childId || undefined, from: dayOf(t - 864e5) }).reverse(), run = 0, lastEnd = 0; /* childId null = the whole device (what the app uses) */
        list.forEach(function (s) { var end = s.startedAt + s.minutes * 60000; if (lastEnd && s.startedAt - lastEnd >= st.restMin * 60000) run = 0; run += s.minutes; lastEnd = Math.max(lastEnd, end); });
        if (lastEnd && t - lastEnd >= st.restMin * 60000) run = 0;
        var bonus = st.bonus && (st.bonus.childId || null) === (childId || null) && st.bonus.until > t;
        var rest = run >= st.capMin && !bonus;
        return { rest: rest, until: rest ? lastEnd + st.restMin * 60000 : 0, played: Math.round(run * 10) / 10, cap: st.capMin };
      },
      moreTime: function (childId, min) { load(); S.settings.bonus = { childId: childId, until: now() + (min || 5) * 60000 }; save(); },

      best: function (childId, game) { return sessList({ childId: childId, game: game }).reduce(function (a, s) { return Math.max(a, s.stars); }, 0); },
      /* stickers are worked out from sessions, so they can never be lost or bought. catalogue = [{id:'g:t-up', ...}] from friends.json */
      stickers: function (childId, catalogue) {
        load(); var c = S.children[childId] || {}, got = {}, list = sessList({ childId: childId }).reverse();
        list.forEach(function (s) {
          if (s.finished && !got['g:' + s.game]) got['g:' + s.game] = s.startedAt;
          var k = s.counts || {};
          if (k.freeze >= 1 && !got['first:freeze']) got['first:freeze'] = s.startedAt;
          if ((k.wave || 0) + (k['catch'] || 0) + (k.back || 0) >= 1 && !got['first:wave']) got['first:wave'] = s.startedAt;
          if (sum(k) >= 10 && !got['ten:moves']) got['ten:moves'] = s.startedAt;
        });
        return (catalogue || Object.keys(got).map(function (id) { return { id: id }; })).map(function (x) {
          return Object.assign({}, x, { at: got[x.id] || 0, got: !!got[x.id], isNew: !!got[x.id] && (c.seen || []).indexOf(x.id) < 0 });
        });
      },
      markSeen: function (childId, ids, quiet) { /* quiet = the first visit's own housekeeping: not a change of the family */ load(); var c = S.children[childId]; if (!c) return; var n = 0; (ids || []).forEach(function (id) { if (c.seen.indexOf(id) < 0) { c.seen.push(id); n++; } }); if (n) { if (!quiet) c.updatedAt = now(); save(!!quiet); } },
      promise: function (childId) { load(); var c = S.children[childId]; return c && c.promise ? { text: c.promise, game: c.promiseGame, madeAt: c.promiseAt, keptAt: c.promiseKept } : null; },
      setPromise: function (childId, p) { load(); var c = S.children[childId]; if (!c) return; c.promise = clean(p.text, 120); c.promiseGame = idc(p.game, 40); c.promiseAt = now(); c.promiseKept = 0; c.updatedAt = now(); save(); },

      settings: function () { load(); return pub(S.settings); },
      setSettings: function (o) { load(); if (o.capMin != null) S.settings.capMin = Math.max(0, Math.min(120, Math.round(+o.capMin) || 0)); if (o.restMin != null) S.settings.restMin = Math.max(1, Math.min(120, Math.round(+o.restMin) || 10)); if (o.sound != null) S.settings.sound = !!o.sound; if (o.camera === 'yes' || o.camera === 'no' || o.camera === 'ask') { S.settings.camera = o.camera; S.settings.cameraAt = now(); /* the grown-up's answer about the camera, this device only */ } S.settings.updatedAt = now(); save(); },

      /* the dashboard: numbers and sentences made only from saved sessions */
      week: function (childId, monday) {
        load(); var m = new Date(monday + 'T12:00:00'), days = [], i;
        for (i = 0; i < 7; i++) { var d = new Date(m.getTime() + i * 864e5); days.push({ day: dayOf(d.getTime()), minutes: 0, games: 0 }); }
        var list = sessList({ childId: childId, from: days[0].day, to: days[6].day }).reverse(), before = sessList({ childId: childId, to: dayOf(m.getTime() - 864e5) });
        var out = { days: days, daysPlayed: 0, minutes: 0, games: 0, stars: 0, practised: [], improved: [], unseen: [], noDetail: 0, sentences: [] };
        var nth = 0, parts = [], un = {}, seenParts = {}, bestCount = {}, finishedBefore = {};
        before.forEach(function (s) { (s.practised || []).forEach(function (p) { seenParts[p] = 1; }); bestCount[s.game] = Math.max(bestCount[s.game] || 0, sum(s.counts)); if (s.finished) finishedBefore[s.game] = 1; });
        list.forEach(function (s) {
          var slot = days.filter(function (x) { return x.day === s.day; })[0]; if (slot) { slot.minutes = Math.round((slot.minutes + s.minutes) * 10) / 10; slot.games++; }
          out.minutes += s.minutes; out.games++; out.stars += s.stars; if (!s.detail) out.noDetail++;
          (s.practised || []).forEach(function (p) { if (parts.indexOf(p) < 0) parts.push(p); if (!seenParts[p] && (before.length || nth) && WORDS[p]) { out.improved.push('New: ' + WORDS[p] + '.'); } seenParts[p] = 1; });
          (s.unseen || []).forEach(function (p) { un[p] = (un[p] || 0) + 1; });
          var n = sum(s.counts);
          if (s.finished && !finishedBefore[s.game]) { out.improved.push('Played ' + (M.titles[s.game] || s.game) + ' to the end for the first time.'); finishedBefore[s.game] = 1; }
          if (bestCount[s.game] && n > bestCount[s.game]) out.improved.push('More counted moves in ' + (M.titles[s.game] || s.game) + ' than before (' + n + ', before ' + bestCount[s.game] + ').');
          bestCount[s.game] = Math.max(bestCount[s.game] || 0, n); nth++;
        });
        out.minutes = Math.round(out.minutes * 10) / 10; out.daysPlayed = days.filter(function (x) { return x.games; }).length;
        out.practised = words(parts); out.unseenRaw = un;
        Object.keys(un).forEach(function (p) { out.unseen.push((WORDS[p] || p) + ' (in ' + un[p] + ' of ' + out.games + ' game' + (out.games === 1 ? '' : 's') + ')'); });
        if (!out.games) out.sentences.push('No play this week.');
        else {
          out.sentences.push('Played on ' + out.daysPlayed + ' day' + (out.daysPlayed === 1 ? '' : 's') + ' this week, ' + out.minutes + ' minute' + (out.minutes === 1 ? '' : 's') + ' in ' + out.games + ' game' + (out.games === 1 ? '' : 's') + '.');
          if (out.practised.length) out.sentences.push('Practised: ' + listText(out.practised) + '.');
          if (out.noDetail) out.sentences.push(out.noDetail + ' of ' + out.games + ' game' + (out.games === 1 ? '' : 's') + ' do not report details yet (only day and minutes are known).');
        }
        return out;
      },

      exportAll: function () { load(); return { app: 'Nova and friends', made: new Date(now()).toISOString(), note: 'Everything the app keeps on this device.', children: live().map(pub), sessions: sessList().map(pub), settings: pub(S.settings) }; },
      deleteAll: function (o) {
        var ks = [KEY]; if (!o || o.addons !== false) ks = ks.concat(ADDON_KEYS);
        ks.forEach(function (k) { try { storage && storage.removeItem(k); } catch (e) { } try { if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem(k); } catch (e) { } });
        if (!o || o.addons !== false) { [storage, typeof sessionStorage !== 'undefined' ? sessionStorage : null].forEach(function (st) { try { if (!st || st.length == null) return; var all = [], i; for (i = 0; i < st.length; i++) all.push(st.key(i)); all.forEach(function (k) { if (k && k.indexOf('nova.') === 0 && k !== 'nova.app.gate' && k !== 'nova.app.auth.v1' && k !== 'nova.app.sync.v1') st.removeItem(k); }); } catch (e) { } }); } /* the two account keys are cleared by NovaSync.forget() */
        if (!o || o.addons !== false) { try { if (typeof indexedDB !== 'undefined') { indexedDB.deleteDatabase('nova-log'); indexedDB.deleteDatabase('nova-qa'); } } catch (e) { } }
        mem = null; S = null; load(); subs.slice().forEach(function (f) { try { f(); } catch (e) { } });
      },

      /* ---- for sync only (public/app/sync.js) ---- */
      dump: function () { load(); return { children: Object.keys(S.children).map(function (k) { return pub(S.children[k]); }), sessions: sessList().map(pub), settings: pub(S.settings), goneSessions: (S.goneSessions || []).slice() }; },
      applyRemote: function (r) { /* union for sessions, newer change wins for a child and the settings, a removed child stays removed */
        load(); var changed = 0; r = r || {};
        (r.children || []).forEach(function (c) { var mine = S.children[c.id];
          if (!mine || (c.updatedAt || 0) > (mine.updatedAt || 0) || (c.deletedAt && !mine.deletedAt)) {
            if (mine && mine.deletedAt && !c.deletedAt) return;
            S.children[c.id] = Object.assign(newChild('', c.color), c); changed++;
            if (c.deletedAt) Object.keys(S.sessions).forEach(function (k) { if (S.sessions[k].childId === c.id) delete S.sessions[k]; });
          } });
        (r.sessions || []).forEach(function (s) { var c = S.children[s.childId]; if (!S.sessions[s.id] && c && !c.deletedAt && (S.goneSessions || []).indexOf(s.id) < 0) { S.sessions[s.id] = s; changed++; } });
        if (r.settings && (r.settings.updatedAt || 0) > (S.settings.updatedAt || 0)) { S.settings = Object.assign(S.settings, { capMin: r.settings.capMin, restMin: r.settings.restMin, sound: r.settings.sound, updatedAt: r.settings.updatedAt }); changed++; }
        if (changed) { /* a nameless first player with no play, next to real children from the account, is dropped */
          var l = live(); if (l.length > 1) l.forEach(function (c) { if (!c.nick && !c.updatedAt && !sessList({ childId: c.id }).length) delete S.children[c.id]; });
          if (!S.children[S.active] || S.children[S.active].deletedAt) S.active = live()[0].id; save();
        }
        return changed;
      },
      clearGone: function (ids) { load(); S.goneSessions = (S.goneSessions || []).filter(function (x) { return ids.indexOf(x) < 0; }); save(true); },
      on: function (ev, fn) { if (ev === 'change') subs.push(fn); },
      reload: function () { S = null; load(); }
    };
    return M;
  }

  var api = { make: make };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root && root.document) { var ls = null; try { ls = root.localStorage; ls.getItem('x'); } catch (e) { ls = null; } root.NovaMemory = make(ls); root.NovaMemory.make = make; }
})(typeof window !== 'undefined' ? window : null);
