/* NovaSync: the account of a grown-up and the copy of saved play in the database (lane n42-app, 31 Dec 2026).
   Plan: tools/app/PLAN-APP.md parts 8 and 9. Rules: tools/app/SKILL-nova-app.md part 6.
   A plain script with no library. In a browser it sets window.NovaSync. In node (tests) it is loaded
   through tools/app/test/load.cjs:  load('sync.js').make({fetch, storage, memory, config, now}).

   Laws kept here
   - Nothing is sent before a grown-up signed in AND said yes (consent). Not one request.
   - Local first. The device works the same when the database is away. A failed sync is quiet:
     state().error says it, nothing pops up.
   - A device that already has play does not start to sync by itself after sign-in: needsMergeChoice().
   - The clock of a device is never used to ask "what changed since": the database gives the cursor.
   - No social sign-in. Email link, or email and password, with the project's own sign-in service.

   Kept on the device: localStorage["nova.app.auth.v1"] (the sign-in token) and
   localStorage["nova.app.sync.v1"] (what was already sent, the cursor, the yes). No password is kept. */
(function (root) {
  'use strict';
  var AUTH_KEY = 'nova.app.auth.v1', SYNC_KEY = 'nova.app.sync.v1';
  var CHUNK = 200;            /* sessions in one request */
  var WORDS = {               /* plain words for the grown-up side. The Account screen may use its own. */
    offline: 'No internet right now. The play is safe on this device and will be saved later.',
    failed: 'Saving to the account did not work. It will be tried again.',
    not_set_up: 'The account service is not set up on this address.',
    wrong_login: 'The email or the password is not right.',
    confirm_email: 'Open the link in the email we sent, then sign in.',
    weak_password: 'The password is too short or too simple.',
    bad_email: 'This does not look like an email address.',
    too_many: 'Too many tries. Wait a little and try again.',
    already: 'This email already has an account. Sign in.',
    sign_in_off: 'Sign-in with email is switched off for now.',
    link_expired: 'This email link is too old or was used already. Ask for a new one.',
    link_failed: 'The email link did not work. Ask for a new one.',
    signed_out: 'This device is signed out. Sign in again to save to the account.',
    ended: 'The sign-in on this device was ended. Sign in again. If the account was deleted on another device, the play on this device is still here.',
    gone: 'This account was deleted on another device. The play on this device is still here.',
    no_consent: 'Saving to the account waits for your yes.',
    merge_choice: 'Choose first if the play on this device is added to the account.',
    local_only: 'This device keeps its play to itself. Nothing is sent.',
    child_limit: 'The account already has 6 children. One child of this device is not saved to the account.',
    session_limit: 'The account is full (5,000 games). New games stay on this device.',
    invalid: 'Some play of this device could not be saved to the account.'
  };

  function b64json(part) { /* the middle part of a sign-in token: who it is for. Read only, never trusted for rights. */
    try {
      var s = String(part).replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '=';
      var bin = (typeof atob === 'function') ? atob(s) : Buffer.from(s, 'base64').toString('binary');
      return JSON.parse(decodeURIComponent(bin.split('').map(function (c) { return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2); }).join('')));
    } catch (e) { return null; }
  }
  function params(s) { var o = {}; String(s || '').replace(/^[#?]/, '').split('&').forEach(function (kv) { if (!kv) return; var i = kv.indexOf('='), k = i < 0 ? kv : kv.slice(0, i), v = i < 0 ? '' : kv.slice(i + 1); try { o[decodeURIComponent(k)] = decodeURIComponent(v.replace(/\+/g, ' ')); } catch (e) { o[k] = v; } }); return o; }
  function iso(ms) { var n = +ms; if (!isFinite(n)) return null; var d = new Date(n); return isNaN(d.getTime()) ? null : d.toISOString(); }
  function isoOrNull(ms) { return ms ? iso(ms) : null; }
  function ms(s) { if (!s) return 0; var n = Date.parse(String(s).replace(/(\.\d{3})\d+/, '$1')); return isNaN(n) ? 0 : n; }
  function arr(a) { return Array.isArray(a) ? a.slice() : []; }

  /* ---- the two shapes: memory.js (camelCase, milliseconds) and the database (snake_case, timestamps) ---- */
  function childToRow(c) {
    return { id: c.id, nick: c.nick || '', color: c.color || 'sun', friend: c.friend || '', game: c.game || '', promise: c.promise || '', promise_game: c.promiseGame || '',
      promise_at: isoOrNull(c.promiseAt), promise_kept_at: isoOrNull(c.promiseKept), seen_stickers: arr(c.seen), made_at: iso(c.createdAt || 0), changed_at: iso(c.updatedAt || 0), deleted_at: isoOrNull(c.deletedAt) };
  }
  function rowToChild(r) {
    return { id: r.id, nick: r.nick || '', color: r.color || 'sun', friend: r.friend || '', game: r.game || '', promise: r.promise || '', promiseGame: r.promise_game || '',
      promiseAt: ms(r.promise_at), promiseKept: ms(r.promise_kept_at), seen: arr(r.seen_stickers), createdAt: ms(r.made_at), updatedAt: ms(r.changed_at), deletedAt: r.deleted_at ? (ms(r.deleted_at) || 1) : null };
  }
  function sessionToRow(s) {
    return { id: s.id, child_id: s.childId, day: s.day, started_at: iso(s.startedAt), minutes: s.minutes, game: s.game || '', friend: s.friend || '', stars: s.stars || 0, finished: !!s.finished, won: !!s.won,
      practised: arr(s.practised), counts: s.counts || {}, unseen: arr(s.unseen), detail: s.detail !== false };
  }
  function rowToSession(r) {
    return { id: r.id, childId: r.child_id, day: r.day, startedAt: ms(r.started_at), minutes: +r.minutes || 0, game: r.game || '', friend: r.friend || '', finished: !!r.finished, won: !!r.won, stars: +r.stars || 0,
      practised: arr(r.practised), counts: r.counts || {}, unseen: arr(r.unseen), detail: r.detail !== false };
  }
  function childSig(c) { return (c.updatedAt || 0) + ':' + (c.deletedAt ? 1 : 0); }
  function sameChild(a, b) { return a.nick === b.nick && a.color === b.color && a.friend === b.friend && a.game === b.game && a.promise === b.promise && a.promiseGame === b.promiseGame && (a.promiseAt || 0) === (b.promiseAt || 0) && (a.promiseKept || 0) === (b.promiseKept || 0) && arr(a.seen).join('|') === arr(b.seen).join('|') && !!a.deletedAt === !!b.deletedAt; }

  function make(o) {
    o = o || {};
    var fetchFn = o.fetch, storage = o.storage || null, memory = o.memory, config = o.config || {};
    var now = o.now || function () { return Date.now(); };
    var win = o.window || null;
    var timers = o.timers || { setTimeout: function (f, t) { return setTimeout(f, t); }, clearTimeout: function (h) { clearTimeout(h); } };
    var subs = [], ramStore = {};
    var err = '', warn = '', waiting = '', syncing = false, running = null, again = false, applying = false;
    var readyP = Promise.resolve(), refreshP = null, pendingCache = -1;
    var auto = { on: false, timer: null, fails: 0 };
    var sentSet = null;

    /* ---- storage ---- */
    function read(key) { var raw = null; try { raw = storage ? storage.getItem(key) : ramStore[key]; } catch (e) { raw = ramStore[key]; } try { return raw ? JSON.parse(raw) : null; } catch (e) { return null; } }
    function write(key, val) { var raw = JSON.stringify(val); ramStore[key] = raw; try { if (storage) storage.setItem(key, raw); } catch (e) { } }
    function drop(key) { delete ramStore[key]; try { if (storage) storage.removeItem(key); } catch (e) { } }
    function authGet() { var a = read(AUTH_KEY); return a && a.v === 1 && a.access && a.refresh ? a : null; }
    function blankMeta() { return { v: 1, uid: '', consent: null, merge: '', cursor: null, lastSync: 0, kids: {}, settingsAt: 0, sent: '', bad: {}, gone: false, ended: false }; }
    var meta = null;
    function M() { if (!meta) { meta = read(SYNC_KEY); if (!meta || meta.v !== 1) meta = blankMeta(); meta.kids = meta.kids || {}; meta.bad = meta.bad || {}; sentSet = null; } return meta; }
    function saveMeta() { if (sentSet) M().sent = Object.keys(sentSet).join(''); write(SYNC_KEY, M()); }
    function sent() { if (!sentSet) { sentSet = {}; var s = M().sent || '', i; for (i = 0; i + 32 <= s.length; i += 32) sentSet[s.slice(i, i + 32)] = 1; } return sentSet; }
    function sid(id) { return String(id).replace(/-/g, ''); }
    function emit() { pendingCache = -1; subs.slice().forEach(function (f) { try { f(S.state()); } catch (e) { } }); }
    function setErr(code) { err = code || ''; }

    /* ---- the wire ---- */
    function setUp() { return !!(config && config.url && config.key && fetchFn); }
    function offline() { try { return !!(win && win.navigator && win.navigator.onLine === false); } catch (e) { return false; } }
    async function http(method, path, body, token) {
      if (!setUp()) return { ok: false, status: 0, error: 'not_set_up', data: null };
      if (offline()) return { ok: false, status: 0, net: true, error: 'offline', data: null };
      var headers = { apikey: config.key, 'Content-Type': 'application/json' };
      if (token) headers.Authorization = 'Bearer ' + token;
      var res, text = '', data = null;
      try {
        res = await fetchFn(String(config.url).replace(/\/+$/, '') + path, { method: method, headers: headers, body: body === undefined ? undefined : JSON.stringify(body) });
        text = await res.text();
      } catch (e) { return { ok: false, status: 0, net: true, error: 'offline', data: null }; }
      try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
      return { ok: res.status >= 200 && res.status < 300, status: res.status, data: data, error: '' };
    }
    function authError(r) { /* the sign-in service's answer in one plain code */
      if (r.error) return r.error;
      var d = r.data || {}, c = String(d.error_code || d.code || d.error || ''), m = String(d.msg || d.message || d.error_description || '').toLowerCase();
      if (r.status === 429 || /rate_limit/.test(c)) return 'too_many';
      if (c === 'invalid_credentials' || /invalid login/.test(m)) return 'wrong_login';
      if (c === 'email_not_confirmed' || /not confirmed/.test(m)) return 'confirm_email';
      if (c === 'weak_password' || /password should/.test(m)) return 'weak_password';
      if (c === 'user_already_exists' || c === 'email_exists' || /already registered/.test(m)) return 'already';
      if (c === 'validation_failed' || c === 'email_address_invalid' || /validate email|invalid format/.test(m)) return 'bad_email';
      if (c === 'signup_disabled' || c === 'email_provider_disabled' || c === 'otp_disabled') return 'sign_in_off';
      return 'failed';
    }
    function fail(code) { return { ok: false, error: code, message: WORDS[code] || WORDS.failed }; }
    function returnUrl() { if (config.returnUrl) return config.returnUrl; var origin = ''; try { origin = win.location.origin; } catch (e) { } return origin + '/app/?account=1'; }

    /* ---- sign-in ---- */
    function storeSession(s) {
      var claims = b64json(String(s.access_token).split('.')[1]) || {};
      var user = s.user && s.user.id ? { id: s.user.id, email: s.user.email || '' } : { id: claims.sub || '', email: claims.email || '' };
      var ttl = +s.expires_in || 3600;
      write(AUTH_KEY, { v: 1, access: s.access_token, refresh: s.refresh_token, expiresAt: now() + ttl * 1000, user: user });
      return user;
    }
    function hasPlay() { var d = memory.dump(); return d.sessions.length > 0 || d.settings.updatedAt > 0 || d.children.some(function (c) { return c.updatedAt > 0 || !!c.nick; }); }
    function signedInAs(user, fresh) { /* a grown-up is signed in on this device. Nothing of the play is sent here. */
      var m = M();
      if (m.uid && m.uid !== user.id) { meta = blankMeta(); sentSet = null; m = meta; }   /* another account: start clean */
      m.uid = user.id; m.gone = false; m.ended = false;
      if (fresh && m.merge === 'no') m.merge = '';                                        /* signing in again: ask again */
      if (m.merge === '' && !hasPlay()) m.merge = 'yes';                                  /* nothing here to add: no question needed */
      saveMeta(); waiting = ''; setErr('');
    }
    function afterSignIn() { /* asks the account one thing: did the grown-up already say yes (on another device)? Sends no play. */
      readyP = (async function () {
        var r = await rpc('nova_app_status', {});
        if (r.ok && r.data) { M().consent = r.data.consent ? { text: r.data.consent_text || '', at: r.data.consent_at || '' } : null; saveMeta(); }
        else if (r.error && r.error !== 'offline') setErr(r.error);
        emit(); kick(0);
      })();
      return readyP;
    }
    function endSession(code) { /* the sign-in service refused us: the token is of no use any more */
      drop(AUTH_KEY); var m = M(); if (code === 'gone') m.gone = true; else m.ended = true; saveMeta(); setErr(code); stopTimer(); emit();
    }
    function refresh() {
      if (refreshP) return refreshP;
      refreshP = (async function () {
        var a = authGet(); if (!a) return { ok: false, error: 'signed_out' };
        var used = a.refresh;
        var r = await http('POST', '/auth/v1/token?grant_type=refresh_token', { refresh_token: used });
        if (r.ok && r.data && r.data.access_token) { storeSession(r.data); return { ok: true }; }
        if (r.net || r.error) return { ok: false, error: r.error || 'offline', net: true };
        if (r.status === 400 || r.status === 401 || r.status === 403) {
          var b = authGet(); if (b && b.refresh !== used) return { ok: true };   /* another tab of the app was faster */
          endSession('ended'); return { ok: false, error: 'ended' };
        }
        return { ok: false, error: r.status === 429 ? 'too_many' : 'failed' };
      })();
      refreshP.then(function () { refreshP = null; }, function () { refreshP = null; });
      return refreshP;
    }
    async function token() {
      var a = authGet(); if (!a) return { ok: false, error: 'signed_out' };
      if (a.expiresAt - now() < 60000) { var r = await refresh(); if (!r.ok) return r; a = authGet(); if (!a) return { ok: false, error: 'signed_out' }; }
      return { ok: true, token: a.access };
    }
    async function rpc(fn, args) { /* one door of the database, as the signed-in grown-up */
      var t = await token(); if (!t.ok) return fail(t.error);
      var r = await http('POST', '/rest/v1/rpc/' + fn, args || {}, t.token);
      if (r.status === 401) { var rr = await refresh(); if (!rr.ok) return fail(rr.error); t = await token(); if (!t.ok) return fail(t.error); r = await http('POST', '/rest/v1/rpc/' + fn, args || {}, t.token); }
      if (r.ok) return { ok: true, data: r.data };
      if (r.net || r.error) return fail(r.error || 'offline');
      var msg = String((r.data && r.data.message) || ''), m = /nova_app:([a-z_]+)/.exec(msg);
      var out = fail(m ? m[1] : (r.status === 429 ? 'too_many' : 'failed')); out.status = r.status; return out;
    }
    async function accountGone() { /* true only when the sign-in service itself says: this account does not exist */
      var a = authGet(); if (!a) return false;
      var r = await http('GET', '/auth/v1/user', undefined, a.access);
      var d = r.data || {};
      return (r.status === 403 || r.status === 404) && (d.error_code === 'user_not_found' || /does not exist|not found/i.test(String(d.msg || d.message || '')));
    }

    /* ---- sync ---- */
    function whyNot() {
      var m = M();
      if (m.gone) return 'gone';
      if (!authGet()) return m.ended ? 'ended' : 'signed_out';
      if (!m.consent) return 'no_consent';
      if (m.merge === 'no') return 'local_only';
      if (m.merge !== 'yes') return 'merge_choice';
      return '';
    }
    function changes(d) { /* what this device has that the account has not seen yet */
      var m = M(), s = sent(), withPlay = {}, out = { children: [], sessions: [], settings: null, gone: d.goneSessions || [] };
      d.sessions.forEach(function (x) { withPlay[x.childId] = 1; if (!s[sid(x.id)] && !m.bad[x.id]) out.sessions.push(x); });
      d.children.forEach(function (c) {
        if (m.kids[c.id] === childSig(c)) return;
        if (c.deletedAt && m.kids[c.id] === undefined) return;                 /* removed before the account ever saw it */
        if (!c.deletedAt && !c.updatedAt && !c.nick && !withPlay[c.id]) return; /* the first, nameless player with no play is not data yet */
        out.children.push(c);
      });
      if (d.settings.updatedAt > 0 && d.settings.updatedAt !== m.settingsAt) out.settings = d.settings;
      return out;
    }
    async function lost(r) { /* a door refused us. Find out if the account is gone, and say what happened. */
      if (r.error === 'no_consent' || r.error === 'no_account' || r.error === 'account_not_deleted') {
        if (await accountGone()) { endSession('gone'); return fail('gone'); }
        if (r.error === 'no_consent') { M().consent = null; saveMeta(); }
      }
      setErr(r.error); return r;
    }
    async function doSync() {
      var m = M(), warnings = [], d = memory.dump(), ch = changes(d), stats = { pushedChildren: 0, pushedSessions: 0, pulledChildren: 0, pulledSessions: 0 };

      /* 1. send what changed here */
      var first = true, rest = ch.sessions.slice();
      while (first ? (ch.children.length || ch.settings || ch.gone.length || rest.length) : rest.length) {
        var part = rest.splice(0, CHUNK), payload = { sessions: part.map(sessionToRow) };
        if (first) {
          payload.children = ch.children.map(childToRow); payload.gone_sessions = ch.gone;
          if (ch.settings) payload.settings = { cap_min: ch.settings.capMin, rest_min: ch.settings.restMin, sound: !!ch.settings.sound, settings_at: iso(ch.settings.updatedAt) };
        }
        var r = await rpc('nova_app_push', { payload: payload });
        if (!r.ok) return lost(r);
        var a = r.data || {}, st = a.children || {}, rej = (a.sessions && a.sessions.rejected) || {};
        if (first) {
          ch.children.forEach(function (c) {
            var w = st[c.id];
            if (w === 'child_limit') { warnings.push('child_limit'); return; }       /* tried again next time */
            if (w === 'invalid') warnings.push('invalid');
            if (w) { m.kids[c.id] = childSig(c); stats.pushedChildren++; }
          });
          if (ch.settings) m.settingsAt = ch.settings.updatedAt;
          if (ch.gone.length) memory.clearGone(ch.gone);
        }
        part.forEach(function (x) {
          var w = rej[x.id];
          if (!w) { sent()[sid(x.id)] = 1; stats.pushedSessions++; return; }
          if (w === 'session_limit') warnings.push('session_limit');
          else if (w === 'invalid') { m.bad[x.id] = 1; warnings.push('invalid'); }
          /* no_child, child_removed: the child is not in the account (limit, or removed on another device); the fetch below settles it */
        });
        saveMeta(); first = false;
      }

      /* 2. fetch what changed in the account since the cursor the database gave us last time */
      var kids = [], sess = [], fam = null, cursor = null, args = m.cursor ? { since: m.cursor } : {}, pages = 0;
      while (true) {
        var p = await rpc('nova_app_pull', args);
        if (!p.ok) return lost(p);
        var pd = p.data || {};
        if (!pd.family) return lost(fail('no_consent'));      /* the family row is not there (any more) */
        if (pages === 0) { kids = pd.children || []; fam = pd.family; cursor = pd.cursor; }
        sess = sess.concat(pd.sessions || []);
        if (!pd.more || !pd.next || ++pages > 60) break;
        args = { after_at: pd.next.after_at, after_id: pd.next.after_id }; if (m.cursor) args.since = m.cursor;
      }

      /* 3. merge into the device through the one door of saved play */
      var local = {}; memory.dump().children.forEach(function (c) { local[c.id] = c; });
      var rk = kids.map(rowToChild), rs = sess.map(rowToSession);
      rk.forEach(function (c) { /* this device holds a stamp from a clock that ran ahead, sent it already, and the account has a different, accepted row: the account is right */
        var mine = local[c.id];
        if (mine && !mine.deletedAt && m.kids[c.id] === childSig(mine) && c.updatedAt <= mine.updatedAt && !sameChild(c, mine)) c.updatedAt = mine.updatedAt + 1;
      });
      var ls = memory.dump().settings, remoteSet = { capMin: fam.cap_min, restMin: fam.rest_min, sound: !!fam.sound, updatedAt: ms(fam.settings_at) };
      if (ls.updatedAt > 0 && ls.updatedAt === m.settingsAt && remoteSet.updatedAt <= ls.updatedAt && (remoteSet.capMin !== ls.capMin || remoteSet.restMin !== ls.restMin || remoteSet.sound !== ls.sound)) remoteSet.updatedAt = ls.updatedAt + 1;
      applying = true;
      try { memory.applyRemote({ children: rk, sessions: rs, settings: remoteSet.updatedAt > 0 ? remoteSet : null }); } finally { applying = false; }
      var after = memory.dump(); local = {}; after.children.forEach(function (c) { local[c.id] = c; });
      rk.forEach(function (c) { var mine = local[c.id]; if (mine && mine.updatedAt === c.updatedAt && !!mine.deletedAt === !!c.deletedAt) m.kids[c.id] = childSig(mine); });
      rs.forEach(function (x) { sent()[sid(x.id)] = 1; });
      if (after.settings.updatedAt === remoteSet.updatedAt) m.settingsAt = remoteSet.updatedAt;
      m.consent = { text: fam.consent_text || '', at: fam.consent_at || '' };
      stats.pulledChildren = rk.length; stats.pulledSessions = rs.length;

      /* 4. only now the cursor moves: a sync that broke before this line is simply done again */
      if (cursor) m.cursor = cursor;
      m.lastSync = now(); saveMeta();
      warn = warnings[0] || ''; setErr('');
      return Object.assign({ ok: true, warnings: warnings }, stats);
    }

    /* ---- sync by itself ---- */
    function stopTimer() { if (auto.timer) { timers.clearTimeout(auto.timer); auto.timer = null; } }
    function kick(delay) {
      if (!auto.on) return; stopTimer();
      auto.timer = timers.setTimeout(function () { auto.timer = null; if (!whyNot()) S.syncNow(); }, delay == null ? (config.debounceMs || 2500) : delay);
    }

    try { memory.on('change', function () { pendingCache = -1; }); } catch (e) { }   /* only to count what waits; sends nothing */

    var S = {
      AUTH_KEY: AUTH_KEY, SYNC_KEY: SYNC_KEY, WORDS: WORDS,

      /* make an account with email and password. With "confirm email" on, a link is mailed first. */
      signUp: async function (email, password) {
        email = String(email || '').trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail('bad_email');
        if (String(password || '').length < 6) return fail('weak_password');
        var r = await http('POST', '/auth/v1/signup?redirect_to=' + encodeURIComponent(returnUrl()), { email: email, password: String(password) });
        if (!r.ok) { var c = authError(r); setErr(c); emit(); return fail(c); }
        if (r.data && r.data.access_token) { signedInAs(storeSession(r.data), true); await afterSignIn(); return { ok: true, signedIn: true, waiting: '' }; }
        waiting = 'confirm_email'; setErr(''); emit();
        return { ok: true, signedIn: false, waiting: 'confirm_email' };
      },
      signIn: async function (email, password) {
        email = String(email || '').trim().toLowerCase();
        var r = await http('POST', '/auth/v1/token?grant_type=password', { email: email, password: String(password || '') });
        if (!r.ok || !r.data || !r.data.access_token) { var c = authError(r); setErr(c); emit(); return fail(c); }
        signedInAs(storeSession(r.data), true); await afterSignIn();
        return { ok: true, signedIn: true, waiting: '' };
      },
      /* email link: the link comes back to the app's own address /app/?account=1 */
      sendLink: async function (email) {
        email = String(email || '').trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail('bad_email');
        var r = await http('POST', '/auth/v1/otp?redirect_to=' + encodeURIComponent(returnUrl()), { email: email, create_user: true });
        if (!r.ok) { var c = authError(r); setErr(c); emit(); return fail(c); }
        waiting = 'link_sent'; setErr(''); emit();
        return { ok: true, signedIn: false, waiting: 'link_sent' };
      },
      /* Call this FIRST on every start, before the app's own router reads location.hash.
         It takes the tokens (or the error) that the email link put in the address, stores the sign-in
         and cleans the address. Returns true when the hash was ours (the router must not read it). */
      handleReturn: function () {
        var loc, hist; try { loc = win.location; hist = win.history; } catch (e) { } if (!loc) return false;
        var hash = String(loc.hash || ''), search = String(loc.search || ''), hp = {}, qp = params(search), took = false, cleaned = false, code = '';
        if (/[#&](access_token|error|error_code|error_description)=/.test(hash.replace(/^#/, '#'))) hp = params(hash);
        if (hp.access_token && hp.refresh_token) {
          signedInAs(storeSession({ access_token: hp.access_token, refresh_token: hp.refresh_token, expires_in: hp.expires_in }), true);
          took = true; afterSignIn();
        } else if (hp.error || hp.error_code || hp.error_description) { code = hp.error_code === 'otp_expired' ? 'link_expired' : 'link_failed'; took = true; }
        if (qp.error || qp.error_code || qp.error_description) { if (!took || code) code = qp.error_code === 'otp_expired' ? 'link_expired' : 'link_failed'; cleaned = true; }
        if (code) { setErr(code); waiting = ''; }
        if (took || cleaned) {
          var keep = search.replace(/^\?/, '').split('&').filter(function (kv) { return kv && !/^(error|error_code|error_description)=/.test(kv); }).join('&');
          try { hist.replaceState(null, '', loc.pathname + (keep ? '?' + keep : '')); } catch (e) { try { loc.hash = ''; } catch (e2) { } }
          emit();
        }
        return took;
      },
      whenReady: function () { return readyP; },   /* resolves when the check after a sign-in is done */

      signOut: async function () { /* the play stays on the device; only the sign-in goes */
        var a = authGet(); stopTimer();
        if (a) await http('POST', '/auth/v1/logout?scope=local', undefined, a.access);
        drop(AUTH_KEY); waiting = ''; setErr(''); emit();
        return { ok: true };
      },
      user: function () { var a = authGet(); return a ? { id: a.user.id, email: a.user.email } : null; },

      /* the grown-up's yes, after the plain words. textVersion = the version of the words shown, like "2026-12-31". */
      consent: async function (textVersion) {
        if (!authGet()) return fail('signed_out');
        var r = await rpc('nova_app_consent', { text_version: String(textVersion || '') });
        if (!r.ok) { var l = await lost(r); emit(); return l; }
        M().consent = { text: r.data.consent_text || String(textVersion), at: r.data.consent_at || '' }; saveMeta(); setErr(''); emit(); kick(0);
        return { ok: true, consentAt: r.data.consent_at || '' };
      },

      /* the device already has play and the grown-up has not said yet if it goes into the account */
      needsMergeChoice: function () { var m = M(); return !!authGet() && !m.gone && m.merge === ''; },
      chooseMerge: function (yes) { var m = M(); m.merge = yes ? 'yes' : 'no'; saveMeta(); setErr(''); emit(); if (yes) kick(0); else stopTimer(); return { ok: true, merge: m.merge }; },

      /* send what changed, fetch what changed, merge. Never throws. Sends nothing unless signed in, yes given and merge chosen. */
      syncNow: function () {
        var no = whyNot(); if (no) return Promise.resolve(fail(no));
        if (running) { again = true; return running; }
        syncing = true; emit();
        running = doSync().catch(function () { setErr('failed'); return fail('failed'); }).then(function (res) {
          running = null; syncing = false;
          if (!res.ok && (res.error === 'offline' || res.error === 'failed' || res.error === 'too_many')) { auto.fails++; if (auto.on) kick(Math.min(600000, 30000 * Math.pow(2, auto.fails - 1))); }
          else auto.fails = 0;
          if (again) { again = false; if (res.ok) kick(); }
          emit(); return res;
        });
        return running;
      },
      /* start once. Syncs on start, after a change of saved play (a little later), and when the internet comes back. Returns stop(). */
      autoSync: function () {
        if (auto.on) return auto.stop;
        auto.on = true;
        memory.on('change', function () { pendingCache = -1; if (auto.on && !applying) { if (running) again = true; else kick(); } });
        var onOnline = function () { kick(0); }, onShow = function () { try { if (win.document.visibilityState === 'visible') kick(0); } catch (e) { } };
        try { win.addEventListener('online', onOnline); win.document.addEventListener('visibilitychange', onShow); } catch (e) { }
        auto.stop = function () { auto.on = false; stopTimer(); try { win.removeEventListener('online', onOnline); win.document.removeEventListener('visibilitychange', onShow); } catch (e) { } };
        kick(0);
        return auto.stop;
      },

      /* everything the account holds in the database, as one object (for "Download everything") */
      exportAll: async function () {
        if (!authGet()) return fail('signed_out');
        var r = await rpc('nova_app_export', {}); if (!r.ok) return lost(r);
        return { ok: true, data: { account: S.user(), database: r.data } };
      },
      /* deletes every row of the family in the database AND the account. The caller then wipes the device with memory.deleteAll(). */
      deleteEverything: async function () {
        if (!authGet()) return fail('signed_out');
        stopTimer();
        var r = await rpc('nova_app_delete_everything', {});
        if (!r.ok) { if (r.error === 'account_not_deleted' && await accountGone()) r = { ok: true, data: { deleted: true } }; else { setErr(r.error); emit(); return r; } }
        drop(AUTH_KEY); drop(SYNC_KEY); meta = null; sentSet = null; waiting = ''; warn = ''; setErr(''); emit();
        return { ok: true, deleted: r.data };
      },
      /* forgets the sign-in and all sync notes on this device (after "delete this device", or after the grown-up read that the account is gone) */
      forget: function () { stopTimer(); drop(AUTH_KEY); drop(SYNC_KEY); meta = null; sentSet = null; waiting = ''; warn = ''; setErr(''); emit(); return { ok: true }; },

      state: function () {
        var m = M(), a = authGet(), why = whyNot();
        if (pendingCache < 0) { pendingCache = 0; if (a && !why) { var c = changes(memory.dump()); pendingCache = c.children.length + c.sessions.length + (c.settings ? 1 : 0) + c.gone.length; } }
        return {
          signedIn: !!a, email: a ? a.user.email : '', userId: a ? a.user.id : '',
          consent: !!m.consent, consentAt: m.consent ? m.consent.at : '', consentText: m.consent ? m.consent.text : '',
          needsMergeChoice: S.needsMergeChoice(), localOnly: !!a && m.merge === 'no',
          syncOn: !why, off: why,                     /* off: '' | signed_out | ended | gone | no_consent | merge_choice | local_only */
          lastSync: m.lastSync || 0, syncing: syncing, pending: pendingCache,
          waiting: waiting,                           /* '' | confirm_email | link_sent */
          error: err, errorText: err ? (WORDS[err] || WORDS.failed) : '',
          warning: warn, warningText: warn ? (WORDS[warn] || '') : '',
          gone: !!m.gone, ended: !!m.ended
        };
      },
      on: function (ev, fn) { if (ev === 'change') subs.push(fn); }
    };
    return S;
  }

  var api = { make: make };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root && root.document) {
    var ls = null; try { ls = root.localStorage; ls.getItem('x'); } catch (e) { ls = null; }
    root.NovaSync = make({ fetch: function (u, o) { return root.fetch(u, o); }, storage: ls, memory: root.NovaMemory, config: root.NOVA_APP_CONFIG || {}, window: root });
    root.NovaSync.make = make;
  }
})(typeof window !== 'undefined' ? window : null);
