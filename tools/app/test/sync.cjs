/* Sync, proven with pretend devices against the local stand-in (a real Postgres with the real rules).
     node tools/app/test/sync.cjs
   Each device is its own memory.js + sync.js with its own storage, its own clock and its own wire
   that counts every request. Results: results/sync.txt */
const suite = require('./lib.cjs');
const load = require('./load.cjs');
const { createStandin } = require('./standin/server.cjs');
const T = suite('sync: two devices, one account');
const sleep = ms => new Promise(ok => setTimeout(ok, ms));
const until = async (f, ms) => { const end = Date.now() + (ms || 3000); while (Date.now() < end) { if (await f()) return true; await sleep(15); } return false; };
const PW = 'correct horse 1';
let S, nMail = 0;

function device(name, opt) {
  opt = opt || {};
  const store = opt.store || load.storage();
  const clock = { skew: opt.skew || 0, t: 0, now() { return Date.now() + this.skew + this.t; }, tick(ms) { this.t += ms; } };
  const net = { count: 0, log: [], bodies: [], down: false, hook: null };
  const fetchFn = async (url, o) => {
    const path = new URL(url).pathname + new URL(url).search.replace(/redirect_to=[^&]*/, 'redirect_to=..');
    net.count++; net.log.push(o.method + ' ' + path); net.bodies.push({ url: url, path: path, body: o.body ? JSON.parse(o.body) : null });
    if (net.down) throw new TypeError('fetch failed');
    if (net.hook) { const h = await net.hook(path, url, o); if (h) return h; }
    return fetch(url, o);
  };
  const win = { location: { origin: 'http://localhost', pathname: '/app/', search: '?account=1', hash: '' }, navigator: { onLine: true }, ev: {},
    history: { replaceState(a, b, u) { const x = new URL(u, 'http://localhost'); win.location.pathname = x.pathname; win.location.search = x.search; win.location.hash = x.hash; } },
    addEventListener(e, f) { (win.ev[e] = win.ev[e] || []).push(f); }, removeEventListener(e, f) { win.ev[e] = (win.ev[e] || []).filter(x => x !== f); },
    document: { visibilityState: 'visible', addEventListener() { }, removeEventListener() { } }, fire(e) { (win.ev[e] || []).forEach(f => f()); } };
  const d = { name, store, clock, net, win };
  d.boot = () => { /* like opening the app again: new code, same storage */
    d.memory = load('memory.js').make(store, () => clock.now());
    d.sync = load('sync.js').make({ fetch: fetchFn, storage: store, memory: d.memory, config: Object.assign({ url: S.url, key: S.key, debounceMs: 20 }, opt.config || {}), now: () => clock.now(), window: win });
    return d;
  };
  d.kid = nick => d.memory.children().find(c => c.nick === nick);
  d.play = (nick, o) => { /* one game, a few minutes */
    o = o || {}; if (nick !== undefined && nick !== null) d.memory.setActive(d.kid(nick).id);
    const id = d.memory.startSession({ game: o.game || 't-wave3', friend: o.friend || 'nova' }); clock.tick((o.minutes || 3) * 60000);
    return d.memory.endSession(id, { finished: o.finished !== false, won: !!o.won, counts: o.counts || { wave: 3, wrist: 7 }, unseen: o.unseen || ['knees'] });
  };
  d.view = () => { const x = d.memory.dump(); return JSON.stringify({ kids: x.children.filter(c => !c.deletedAt).map(c => [c.id, c.nick, c.color, c.friend, c.game, c.promise, c.promiseGame, c.promiseAt, c.promiseKept, c.seen.join('|')]).sort(), sessions: x.sessions.map(s => JSON.stringify([s.id, s.childId, s.day, s.startedAt, s.minutes, s.game, s.friend, s.stars, s.finished, s.won, s.practised, Object.entries(s.counts).sort(), s.unseen, s.detail])).sort(), set: [x.settings.capMin, x.settings.restMin, x.settings.sound] }); };
  d.pushes = () => net.log.filter(l => /nova_app_push/.test(l)).length;
  d.dataCalls = () => net.log.filter(l => /\/rest\/v1\//.test(l) && !/nova_app_status/.test(l)).length;
  return d.boot();
}
async function openLink(dev, link) { /* the grown-up taps the link in the mail: the sign-in service sends the browser back to the app */
  const r = await fetch(link, { redirect: 'manual' }); const u = new URL(r.headers.get('location'));
  dev.win.location.pathname = u.pathname; dev.win.location.search = u.search; dev.win.location.hash = u.hash;
  const took = dev.sync.handleReturn(); await dev.sync.whenReady(); return took;
}
/* a new account made on this device, the yes given, the merge chosen: ready to sync */
async function newAccount(dev) {
  const email = 'fam' + (++nMail) + '@family.test';
  await dev.sync.signUp(email, PW); await openLink(dev, S.lastLink(email));
  await dev.sync.consent('2026-12-31'); if (dev.sync.needsMergeChoice()) dev.sync.chooseMerge(true);
  return email;
}
async function join(dev, email) { const r = await dev.sync.signIn(email, PW); if (dev.sync.needsMergeChoice()) dev.sync.chooseMerge(true); return r; }
const rows = async (email) => (await S.admin.query(`select (select count(*)::int from nova_app.session s where s.owner = u.id) sessions, (select count(*)::int from nova_app.child c where c.owner = u.id and c.deleted_at is null) children, (select count(*)::int from nova_app.child c where c.owner = u.id) child_rows, (select count(*)::int from nova_app.family f where f.owner = u.id) family from auth.users u where u.email = $1`, [email])).rows[0] || null;
const total = async () => (await S.admin.query(`select (select count(*) from nova_app.family)::int + (select count(*) from nova_app.child)::int + (select count(*) from nova_app.session)::int n`)).rows[0].n;
/* two devices on one account that both know the child "Mia" */
async function pair(skewB) {
  const A = device('A'), B = device('B', { skew: skewB || 0 });
  A.memory.renameChild(A.memory.activeChild().id, 'Mia', 'sun');
  const email = await newAccount(A); await A.sync.syncNow();
  await join(B, email); await B.sync.syncNow();
  return { A, B, email };
}

(async () => {
  S = await createStandin({ db: 'nova_sync' });

  T.section('1. nothing is sent before a grown-up signs in');
  {
    const A = device('A'); const before = S.log.length;
    A.memory.renameChild(A.memory.activeChild().id, 'Mia', 'sun'); A.play('Mia'); A.play('Mia'); A.memory.setSettings({ capMin: 20 });
    const stop = A.sync.autoSync(); A.memory.addChild({ nick: 'Tom', color: 'mint' }); A.win.fire('online');
    const r = await A.sync.syncNow(); await sleep(150); stop();
    T.check('play, rename, settings, autoSync on, "online" event, syncNow: 0 requests left the device', A.net.count === 0, A.net.log);
    T.check('the stand-in saw 0 requests', S.log.length === before, S.log.slice(before));
    T.check('syncNow says quietly why (signed_out) and state() shows no error pop-up text', r.ok === false && r.error === 'signed_out' && A.sync.state().signedIn === false && A.sync.state().error === '', [r, A.sync.state()]);
    T.check('exportAll, deleteEverything and consent without sign-in send nothing', (await A.sync.exportAll()).error === 'signed_out' && (await A.sync.deleteEverything()).error === 'signed_out' && (await A.sync.consent('x')).error === 'signed_out' && A.net.count === 0);

    T.section('2. making an account: sign up, the email link, the yes, the merge question');
    let x = await A.sync.signUp('not an email', PW);
    T.check('a bad email or a short password is stopped on the device (0 requests)', x.error === 'bad_email' && (await A.sync.signUp('mum@family.test', '123')).error === 'weak_password' && A.net.count === 0, x);
    x = await A.sync.signUp('Mum@Family.test ', PW);
    T.check('signUp answers: a link was mailed (waiting: confirm_email), not signed in yet', x.ok && x.signedIn === false && x.waiting === 'confirm_email' && A.sync.state().waiting === 'confirm_email' && !A.sync.state().signedIn, x);
    T.check('the sign-up request carried the email and the password and nothing else', A.net.count === 1 && Object.keys(A.net.bodies[0].body).sort().join() === 'email,password' && A.net.bodies[0].body.email === 'mum@family.test', A.net.bodies[0]);
    x = await A.sync.signIn('mum@family.test', PW);
    T.check('signIn before the link was opened: refused in plain words (confirm_email)', x.ok === false && x.error === 'confirm_email' && /link/.test(x.message), x);
    const mail = S.outbox('mum@family.test')[0];
    T.check('the link returns to the app\'s own address /app/?account=1', mail.redirectAsked === 'http://localhost/app/?account=1' && mail.redirectUsed === mail.redirectAsked, mail);
    A.win.location.hash = '#g/account';
    T.check('handleReturn leaves a normal app address alone (returns false, hash kept)', A.sync.handleReturn() === false && A.win.location.hash === '#g/account');
    const took = await openLink(A, mail.link);
    let st = A.sync.state();
    T.check('handleReturn took the tokens from the address (returns true) and cleaned it; ?account=1 stays', took === true && A.win.location.hash === '' && A.win.location.search === '?account=1' && A.win.location.pathname === '/app/', A.win.location);
    T.check('state: signed in with the email, no yes yet, sync off', st.signedIn && st.email === 'mum@family.test' && st.consent === false && st.syncOn === false && st.off === 'no_consent', st);
    T.check('the token is kept in localStorage["nova.app.auth.v1"] and the password is nowhere in storage', !!A.store.d['nova.app.auth.v1'] && !JSON.stringify(A.store.d).includes(PW));
    x = await A.sync.syncNow();
    T.check('signed in but no yes: syncNow sends no play (no_consent); only the question "is there a yes" was asked', x.error === 'no_consent' && A.dataCalls() === 0 && A.net.log.filter(l => /nova_app_status/.test(l)).length === 1, A.net.log);
    T.check('the database holds no row at all so far', (await total()) === 0);
    x = await A.sync.consent('2026-12-31'); st = A.sync.state();
    T.check('consent("2026-12-31") makes the family row with the date of the yes', x.ok && st.consent && st.consentText === '2026-12-31' && (await rows('mum@family.test')).family === 1, [x, st]);
    T.check('the device already has play: needsMergeChoice() is true and sync does not start by itself', A.sync.needsMergeChoice() === true && st.off === 'merge_choice' && (await A.sync.syncNow()).error === 'merge_choice' && A.pushes() === 0);
    const stop2 = A.sync.autoSync(); A.play('Mia'); await sleep(150); stop2();
    T.check('even with autoSync on, nothing of the play is sent before the choice', A.dataCalls() === 1 /* the consent call */ && (await rows('mum@family.test')).sessions === 0, A.net.log);
    A.sync.chooseMerge(true); x = await A.sync.syncNow(); st = A.sync.state();
    T.check('chooseMerge(true) then syncNow: 2 children and 3 sessions are in the account', x.ok && x.pushedSessions === 3 && x.pushedChildren === 2 && JSON.stringify(await rows('mum@family.test')) === JSON.stringify({ sessions: 3, children: 2, child_rows: 2, family: 1 }), [x, await rows('mum@family.test')]);
    T.check('state after sync: lastSync set, nothing pending, no error', st.lastSync > 0 && st.pending === 0 && st.error === '' && st.syncOn, st);
    const okFields = { children: 'changed_at,color,deleted_at,friend,game,id,made_at,nick,promise,promise_at,promise_game,promise_kept_at,seen_stickers', sessions: 'child_id,counts,day,detail,finished,friend,game,id,minutes,practised,stars,started_at,unseen,won' };
    const sentBodies = A.net.bodies.filter(b => /nova_app_push/.test(b.path)).map(b => b.body.payload);
    T.check('a push carries only the fields of the plan (no extra field of a child or a session)', sentBodies.length > 0 && sentBodies.every(p => (p.children || []).every(c => Object.keys(c).sort().join() === okFields.children) && p.sessions.every(s => Object.keys(s).sort().join() === okFields.sessions) && Object.keys(p).every(k => ['children', 'sessions', 'settings', 'gone_sessions'].includes(k))), sentBodies[0]);
    T.check('every request of the device went to the account service address and nowhere else', A.net.bodies.every(b => b.url.indexOf(S.url + '/') === 0));

    T.section('3. a second device joins');
    const B = device('B');
    x = await B.sync.signIn('mum@family.test', 'wrong password');
    T.check('a wrong password: plain words, not signed in', x.error === 'wrong_login' && !B.sync.state().signedIn && B.sync.state().error === 'wrong_login', x);
    x = await B.sync.signIn('mum@family.test', PW); st = B.sync.state();
    T.check('signIn on a device with no play: the yes of the account is known, no merge question', x.ok && st.signedIn && st.consent && !B.sync.needsMergeChoice() && st.syncOn, st);
    x = await B.sync.syncNow();
    T.check('the second device gets the children, the sessions and the settings', x.ok && B.view() === A.view() && B.memory.children().length === 2 && B.memory.sessions().length === 3 && B.memory.settings().capMin === 20, [x, B.view()]);
    T.check('its own empty first player is not sent and not kept next to the real children', B.pushes() === 0 && B.memory.children().every(c => c.nick));
    A.memory.setPromise(A.kid('Mia').id, { text: 'Next time: the freeze!', game: 't-freeze' }); A.memory.markSeen(A.kid('Mia').id, ['g:t-wave3', 'first:wave']); A.memory.setActive(A.kid('Mia').id); A.memory.pick({ friend: 'rio', game: 'rio-up' });
    await A.sync.syncNow(); await B.sync.syncNow();
    const a1 = A.memory.dump().children.find(c => c.nick === 'Mia'), b1 = B.memory.dump().children.find(c => c.nick === 'Mia');
    T.check('every field of a child crosses over exactly (promise, its time, seen stickers, picks, stamps)', JSON.stringify(a1) === JSON.stringify(b1) && b1.promise === 'Next time: the freeze!' && b1.seen.length === 2 && b1.friend === 'rio', [a1, b1]);
    const sa = A.memory.sessions().map(s => JSON.stringify(s)).sort().join(), sb = B.memory.sessions().map(s => JSON.stringify(s)).sort().join();
    T.check('every field of a session crosses over exactly (day, start, minutes, stars, counts, not seen)', sa === sb && sa.length > 100);
    x = await A.sync.exportAll();
    T.check('exportAll gives the account and everything in the database', x.ok && x.data.account.email === 'mum@family.test' && x.data.database.sessions.length === 3 && x.data.database.children.length === 2 && x.data.database.family.consent_text === '2026-12-31', x.ok);

    T.section('4. the token');
    let n = A.net.count; S.expireTokens(); A.play('Mia'); x = await A.sync.syncNow();
    T.check('an expired token is renewed quietly and the sync goes through', x.ok && x.pushedSessions === 1 && A.net.log.slice(n).some(l => /grant_type=refresh_token/.test(l)), A.net.log.slice(n));
    n = B.net.count; B.clock.tick(2 * 3600000); x = await B.sync.syncNow();
    T.check('a token that is old by the device clock is renewed before it is used', x.ok && /refresh_token/.test(B.net.log[n]), B.net.log.slice(n));
    B.boot(); x = await B.sync.syncNow();
    T.check('after the app is opened again the device is still signed in and syncs', x.ok && B.sync.state().signedIn && B.sync.user().email === 'mum@family.test', x);
    await A.sync.signOut(); n = A.net.count; A.play('Mia'); x = await A.sync.syncNow();
    T.check('after signOut: play stays on the device, nothing is sent', x.error === 'signed_out' && A.net.count === n && A.memory.sessions().length === 5 && !A.store.d['nova.app.auth.v1'], x);
    x = await A.sync.signIn('mum@family.test', PW); const x2 = await A.sync.syncNow();
    T.check('signing in again with the same account goes on where it stopped (no new question, 1 new session sent)', x.ok && !A.sync.needsMergeChoice() && x2.ok && x2.pushedSessions === 1, [x, x2]);

    T.section('5. the email link');
    const L = device('L');
    x = await L.sync.sendLink('mum@family.test');
    T.check('sendLink: one request, waiting: link_sent', x.ok && x.waiting === 'link_sent' && L.net.count === 1 && L.sync.state().waiting === 'link_sent', x);
    const link = S.lastLink('mum@family.test');
    T.check('opening the link signs the device in', (await openLink(L, link)) === true && L.sync.state().signedIn && L.sync.state().email === 'mum@family.test' && L.sync.state().consent === true, L.sync.state());
    const L2 = device('L2'); const took2 = await openLink(L2, link);
    T.check('a link that was used already: handleReturn takes the error, cleans the address, says link_expired, not signed in', took2 === true && L2.sync.state().error === 'link_expired' && !L2.sync.state().signedIn && L2.win.location.hash === '' && L2.win.location.search === '?account=1', [L2.sync.state(), L2.win.location]);
    const E = device('E', { config: { returnUrl: 'https://not-on-the-list.example/app/?account=1' } });
    await E.sync.sendLink('mum@family.test'); const m2 = S.outbox('mum@family.test').pop();
    T.check('TRAP shown: a return address that is not on the allow list is replaced by the main site (so the owner must add /app/)', m2.redirectUsed === S.cfg.siteUrl, m2);
  }

  T.section('6. offline play on both devices, then sync in both orders');
  for (const order of ['A,B,A', 'B,A,B']) {
    const { A, B, email } = await pair(order === 'A,B,A' ? 7000 : -7000);
    A.play('Mia'); A.play('Mia', { game: 't-freeze', counts: { freeze: 2 } });
    B.memory.addChild({ nick: 'Tom', color: 'mint' }); B.play('Mia'); B.play('Mia', { won: true }); B.play('Tom'); B.play('Tom', { finished: false, minutes: 2 });
    const devs = { A, B }; let ok = true; for (const k of order.split(',')) ok = (await devs[k].sync.syncNow()).ok && ok;
    T.check('order ' + order + ': both devices end with the same 2 children and all 6 sessions', ok && A.view() === B.view() && A.memory.sessions().length === 6 && A.memory.children().length === 2, [A.memory.sessions().length, B.memory.sessions().length]);
    const r1 = await rows(email);
    const xa = await A.sync.syncNow(), xb = await B.sync.syncNow(); await A.sync.syncNow();
    T.check('order ' + order + ': syncing again sends nothing new and nothing doubles (6 sessions in the account)', r1.sessions === 6 && xa.pushedSessions === 0 && xb.pushedSessions === 0 && xb.pushedChildren === 0 && (await rows(email)).sessions === 6 && A.memory.sessions().length === 6 && B.memory.sessions().length === 6, [r1, xa, xb]);
    if (order === 'A,B,A') {
      /* B loses its notes of what was sent (as after a broken storage write) and sends everything again */
      const m = JSON.parse(B.store.d['nova.app.sync.v1']); m.sent = ''; m.kids = {}; m.cursor = null; B.store.d['nova.app.sync.v1'] = JSON.stringify(m); B.boot();
      const again = await B.sync.syncNow();
      T.check('the same session id sent twice is one row: 6 sessions sent again, still 6 in the account and 6 on the device', again.ok && again.pushedSessions === 6 && (await rows(email)).sessions === 6 && B.memory.sessions().length === 6 && A.view() === B.view(), again);
    }
  }

  T.section('7. rename on one device, play on the other');
  for (const order of ['A,B,A', 'B,A,B']) {
    const { A, B } = await pair();
    A.memory.renameChild(A.kid('Mia').id, 'Mimi', 'rose'); B.play('Mia');
    const devs = { A, B }; for (const k of order.split(',')) await devs[k].sync.syncNow();
    T.check('order ' + order + ': both have the new name AND the session', A.view() === B.view() && !!B.kid('Mimi') && B.kid('Mimi').color === 'rose' && A.memory.sessions({ childId: A.kid('Mimi').id }).length === 1, [A.view(), B.view()]);
  }

  T.section('8. a child is removed on one device while the other added a session for it');
  for (const order of ['A,B,A', 'B,A,B']) {
    const { A, B, email } = await pair();
    A.memory.addChild({ nick: 'Tom', color: 'mint' }); A.play('Tom'); await A.sync.syncNow(); await B.sync.syncNow();
    const tom = A.kid('Tom').id;
    A.memory.removeChild(tom); B.play('Tom'); B.play('Mia');
    const devs = { A, B }; for (const k of order.split(',')) await devs[k].sync.syncNow(); await A.sync.syncNow(); await B.sync.syncNow();
    const orphan = (await S.admin.query(`select count(*)::int n from nova_app.session s join auth.users u on u.id = s.owner where u.email = $1 and s.child_id = $2`, [email, tom])).rows[0].n;
    const mark = (await S.admin.query(`select nick, deleted_at from nova_app.child where id = $1`, [tom])).rows[0];
    T.check('order ' + order + ': the child stays removed on both devices and in the account (only an empty mark is left)', !A.kid('Tom') && !B.kid('Tom') && mark.deleted_at !== null && mark.nick === '' && (await rows(email)).children === 1, mark);
    T.check('order ' + order + ': no session of the removed child is left anywhere; the other child\'s session is kept', orphan === 0 && B.memory.dump().sessions.every(s => s.childId !== tom) && A.memory.dump().sessions.every(s => s.childId !== tom) && A.view() === B.view() && A.memory.sessions().length === 1, [orphan, A.memory.sessions().length, B.memory.sessions().length]);
    T.check('order ' + order + ': both devices are quiet afterwards (no error, nothing pending)', A.sync.state().error === '' && B.sync.state().error === '' && A.sync.state().pending === 0 && B.sync.state().pending === 0, [A.sync.state(), B.sync.state()]);
  }

  T.section('9. settings: the newer change wins');
  for (const order of ['A,B,A', 'B,A,B']) for (const later of ['A', 'B']) {
    const { A, B } = await pair();
    const first = later === 'A' ? B : A, second = later === 'A' ? A : B;
    first.memory.setSettings({ capMin: 10, sound: false }); second.clock.tick(5000); second.memory.setSettings({ capMin: 30, restMin: 20 });
    const devs = { A, B }; for (const k of order.split(',')) await devs[k].sync.syncNow();
    T.check('order ' + order + ', ' + later + ' changed later: both devices have the later settings (cap 30, rest 20)', A.memory.settings().capMin === 30 && B.memory.settings().capMin === 30 && A.memory.settings().restMin === 20 && B.memory.settings().restMin === 20 && A.memory.settings().sound === B.memory.settings().sound, [A.memory.settings(), B.memory.settings()]);
  }
  {
    const { A, B } = await pair();
    A.memory.renameChild(A.kid('Mia').id, 'First', 'sun'); B.clock.tick(5000); B.memory.renameChild(B.kid('Mia').id, 'Later', 'sky');
    await B.sync.syncNow(); await A.sync.syncNow(); await B.sync.syncNow();
    T.check('the same child renamed on both devices: the later rename wins on both, also when the later one synced first', !!A.kid('Later') && !!B.kid('Later') && A.view() === B.view(), [A.view(), B.view()]);
  }

  T.section('10. device clocks that are wrong');
  {
    const { A, B, email } = await pair(-3 * 86400000);   /* B lives 3 days in the past */
    B.play('Mia'); A.play('Mia'); await B.sync.syncNow(); await A.sync.syncNow(); await B.sync.syncNow();
    T.check('a device 3 days behind: its play arrives, and it gets the other device\'s play (the cursor is the database\'s time)', A.view() === B.view() && A.memory.sessions().length === 2 && (await rows(email)).sessions === 2, [A.memory.sessions().length, B.memory.sessions().length]);
    const F = device('F', { skew: 3 * 86400000 }), N = device('N', { skew: 2 * 86400000 });   /* two clocks that run ahead */
    await join(F, email); await F.sync.syncNow(); await join(N, email); await N.sync.syncNow();
    F.memory.renameChild(F.kid('Mia').id, 'FromF', 'sun'); await F.sync.syncNow();
    await N.sync.syncNow(); N.memory.renameChild(N.kid('FromF').id, 'FromN', 'sky'); await N.sync.syncNow();
    for (let i = 0; i < 2; i++) { await F.sync.syncNow(); await N.sync.syncNow(); await A.sync.syncNow(); }
    T.check('clocks 2 and 3 days ahead: after the change that the account accepted last, all devices agree', !!F.kid('FromN') && !!N.kid('FromN') && !!A.kid('FromN') && F.view() === N.view() && N.view() === A.view(), [F.memory.children(), N.memory.children(), A.memory.children()]);
    const pf = F.pushes(); await F.sync.syncNow(); await F.sync.syncNow();
    T.check('and the device with the wrong clock comes to rest (it does not push for ever)', F.pushes() === pf && F.sync.state().pending === 0, [pf, F.pushes()]);
  }

  T.section('11. the first player with no name');
  {
    const A = device('A'); A.play(null); A.play(null);                 /* played without ever opening the grown-up side */
    const email = await newAccount(A); const x = await A.sync.syncNow();
    const B = device('B'); await join(B, email); await B.sync.syncNow();
    T.check('play of the nameless first player is saved and shows on the second device as ONE player with 2 sessions', x.ok && x.pushedChildren === 1 && B.memory.children().length === 1 && B.memory.sessions().length === 2 && B.memory.activeChild().id === A.memory.activeChild().id && B.view() === A.view(), [x, B.memory.children()]);
    const C = device('C'), D = device('D'); const e2 = await newAccount(C); await C.sync.syncNow(); await join(D, e2); await D.sync.syncNow();
    T.check('an account with no play at all stores no child row (an untouched first player is not data)', (await rows(e2)).child_rows === 0 && C.pushes() === 0 && D.pushes() === 0, await rows(e2));
  }

  T.section('12. a device that already has play signs in and says no to merging');
  {
    const { A, email } = await pair(); A.play('Mia'); await A.sync.syncNow();
    const X = device('X'); X.memory.renameChild(X.memory.activeChild().id, 'Zed', 'leaf'); X.play('Zed'); X.play('Zed');
    const acc = await rows(email), xv = X.view();
    const r = await X.sync.signIn(email, PW);
    T.check('after sign-in the device asks first: needsMergeChoice() is true, sync is off', r.ok && X.sync.needsMergeChoice() === true && X.sync.state().off === 'merge_choice');
    T.check('up to the question only 2 requests were made: the sign-in and "is there a yes". No play.', X.net.count === 2 && /grant_type=password/.test(X.net.log[0]) && /nova_app_status/.test(X.net.log[1]) && Object.keys(X.net.bodies[1].body).length === 0, X.net.log);
    X.sync.chooseMerge(false); const n = X.net.count;
    const stop = X.sync.autoSync(); X.play('Zed'); X.memory.setSettings({ capMin: 30 }); X.win.fire('online'); const s1 = await X.sync.syncNow(); await sleep(150); stop();
    T.check('after "no": play, settings, autoSync, "online", syncNow: 0 more requests', X.net.count === n && s1.error === 'local_only' && X.sync.state().localOnly === true && X.sync.state().syncOn === false, X.net.log.slice(n));
    T.check('the account is exactly as before and the device kept all its own play', JSON.stringify(await rows(email)) === JSON.stringify(acc) && X.memory.sessions().length === 3 && X.pushes() === 0 && X.net.log.every(l => !/nova_app_pull/.test(l)), [acc, await rows(email)]);
    X.boot(); await X.sync.syncNow();
    T.check('the "no" is remembered when the app is opened again', X.sync.state().localOnly === true && X.net.count === n && !X.sync.needsMergeChoice());
    const Y = device('Y'); Y.memory.renameChild(Y.memory.activeChild().id, 'Yan', 'plum'); Y.play('Yan');
    await Y.sync.signIn(email, PW); Y.sync.chooseMerge(true); const y = await Y.sync.syncNow(); await A.sync.syncNow();
    T.check('the other answer, "yes": the play of the device is added to the account and reaches the first device', y.ok && !!A.kid('Yan') && A.memory.sessions({ childId: A.kid('Yan').id }).length === 1 && !!Y.kid('Mia') && A.view() === Y.view(), y);
  }

  T.section('13. a network that fails in the middle of a sync');
  {
    const { A, B, email } = await pair();
    for (let i = 0; i < 450; i++) A.play('Mia', { minutes: 1 });
    B.play('Mia'); await B.sync.syncNow();
    let pushSeen = 0; A.net.hook = async (path) => { if (/nova_app_push/.test(path) && ++pushSeen === 2) throw new TypeError('fetch failed'); };
    let x = await A.sync.syncNow(); let st = A.sync.state();
    T.check('the wire breaks at the second of three push requests: syncNow fails quietly (offline), state().error says so', x.ok === false && x.error === 'offline' && st.error === 'offline' && st.errorText.length > 10 && st.syncing === false, [x, st.error]);
    T.check('nothing is lost on the device (450 sessions), 200 are already in the account, 250 still wait', A.memory.sessions().length === 450 && (await rows(email)).sessions === 201 && st.pending === 250, [(await rows(email)).sessions, st.pending]);
    A.net.hook = null; x = await A.sync.syncNow();
    T.check('the next sync repairs: all 451 sessions in the account, none doubled, the other device\'s play arrived', x.ok && x.pushedSessions === 250 && (await rows(email)).sessions === 451 && A.memory.sessions().length === 451 && A.sync.state().error === '', [x, (await rows(email)).sessions]);
    /* the answer of a push is lost AFTER the database stored it */
    for (let i = 0; i < 3; i++) A.play('Mia', { minutes: 1 });
    A.net.hook = async (path, url, o) => { if (/nova_app_push/.test(path)) { await fetch(url, o); throw new TypeError('fetch failed'); } };
    x = await A.sync.syncNow(); const mid = (await rows(email)).sessions; A.net.hook = null; const x3 = await A.sync.syncNow();
    T.check('the answer of a push gets lost after the database stored it: the device sends again and still nothing doubles', x.ok === false && mid === 454 && x3.ok && (await rows(email)).sessions === 454 && A.memory.sessions().length === 454, [x, mid, x3]);
    /* the fetch half fails after the send half worked */
    A.play('Mia'); B.play('Mia'); await B.sync.syncNow();
    A.net.hook = async (path) => { if (/nova_app_pull/.test(path)) throw new TypeError('fetch failed'); };
    x = await A.sync.syncNow(); const had = A.memory.sessions().length; A.net.hook = null; const x4 = await A.sync.syncNow(); await B.sync.syncNow();
    T.check('the wire breaks between send and fetch: the next sync fetches what was missed (the cursor did not move)', x.ok === false && had === 455 && x4.ok && x4.pushedSessions === 0 && A.memory.sessions().length === 456 && A.view() === B.view() && (await rows(email)).sessions === 456, [x, had, x4]);
    A.net.down = true; A.play('Mia'); x = await A.sync.syncNow(); A.net.down = false;
    A.win.navigator.onLine = false; const n = A.net.count; const x5 = await A.sync.syncNow(); A.win.navigator.onLine = true;
    T.check('no internet at all: quiet failure, and when the browser says "offline" no request is even tried', x.error === 'offline' && x5.error === 'offline' && A.net.count === n);
    T.check('the stand-in answers with an error (500): quiet failure, no loss', await (async () => { A.net.hook = async () => new Response('{"message":"boom"}', { status: 500 }); const y = await A.sync.syncNow(); A.net.hook = null; const z = await A.sync.syncNow(); return y.ok === false && y.error === 'failed' && z.ok && (await rows(email)).sessions === 457; })());
  }

  T.section('14. sync by itself');
  {
    const { A, B, email } = await pair();
    const stopA = A.sync.autoSync(), stopB = B.sync.autoSync(); await sleep(120);
    const n = A.pushes(); A.play('Mia'); A.play('Mia'); A.memory.renameChild(A.kid('Mia').id, 'Mia2', 'sky');
    T.check('after a change of saved play the device syncs by itself a moment later', await until(async () => (await rows(email)).sessions === 2) && A.pushes() - n <= 2, A.pushes() - n);
    B.win.fire('online');
    T.check('"internet is back" makes the other device fetch', await until(() => B.memory.sessions().length === 2 && !!B.kid('Mia2')), B.memory.sessions().length);
    await sleep(200); const quiet = [A.net.count, B.net.count]; await sleep(300);
    T.check('then both devices are quiet (no loop of syncs)', A.net.count === quiet[0] && B.net.count === quiet[1], [quiet, A.net.count, B.net.count]);
    A.net.down = true; A.play('Mia2'); await sleep(200);
    T.check('autoSync with no internet: state().error is set, nothing is thrown, the play is still there', A.sync.state().error === 'offline' && A.memory.sessions().length === 3);
    A.net.down = false; A.win.fire('online');
    T.check('when the internet is back the waiting play is sent', await until(async () => (await rows(email)).sessions === 3) && await until(() => A.sync.state().error === ''));
    stopA(); stopB();
  }

  T.section('15. two devices with many children (the limit of 6)');
  {
    const { A, B, email } = await pair();
    ['a2', 'a3', 'a4'].forEach(n => A.memory.addChild({ nick: n, color: 'sun' })); ['b2', 'b3', 'b4'].forEach(n => { B.memory.addChild({ nick: n, color: 'sky' }); B.play(n); });
    await A.sync.syncNow(); const x = await B.sync.syncNow(); await A.sync.syncNow();
    const lost = B.memory.children().filter(c => !A.memory.child(c.id));
    T.check('4 + 3 children on two devices: the account takes 6, the device is told quietly (warning child_limit), nothing is deleted on it', x.ok && x.warnings.includes('child_limit') && B.sync.state().warning === 'child_limit' && (await rows(email)).children === 6 && lost.length === 1 && B.memory.sessions({ childId: lost[0].id }).length === 1 && B.memory.children().length === 7, [x, B.memory.children().length]);
    A.memory.removeChild(A.kid('a4').id); await A.sync.syncNow(); const x2 = await B.sync.syncNow(); await A.sync.syncNow();
    T.check('after a child is removed, the waiting child and its session are saved at the next sync', x2.ok && x2.warnings.length === 0 && B.sync.state().warning === '' && (await rows(email)).children === 6 && A.view() === B.view() && A.memory.sessions().length === 3, [x2, (await rows(email))]);
  }

  T.section('16. delete everything on one device, the other notices');
  {
    const { A, B, email } = await pair(); A.play('Mia'); B.play('Mia'); await A.sync.syncNow(); await B.sync.syncNow(); await A.sync.syncNow();
    const C = device('C'); await join(C, email); await C.sync.syncNow();
    const other = await pair(); other.A.play('Mia'); await other.A.sync.syncNow(); const otherRows = JSON.stringify(await rows(other.email));
    let x = await A.sync.deleteEverything();
    T.check('deleteEverything: the account and every row are gone from the database', x.ok && x.deleted.deleted === true && (await rows(email)) === null && (await S.admin.query(`select count(*)::int n from auth.users where email = $1`, [email])).rows[0].n === 0, x);
    T.check('the device forgot the sign-in and its sync notes; its saved play waits for the caller\'s memory.deleteAll()', !A.store.d['nova.app.auth.v1'] && !A.store.d['nova.app.sync.v1'] && !A.sync.state().signedIn && A.memory.sessions().length === 2);
    A.memory.deleteAll(); T.check('after memory.deleteAll() the device holds no play and no account key', A.memory.sessions().length === 0 && Object.keys(A.store.d).filter(k => /nova\.app\.(auth|sync)/.test(k)).length === 0, Object.keys(A.store.d));
    T.check('another family is untouched', JSON.stringify(await rows(other.email)) === otherRows && (await other.A.sync.syncNow()).ok);
    B.play('Mia'); x = await B.sync.syncNow(); let st = B.sync.state();
    T.check('the second device (token still good) notices at its next sync: gone: true, signed out, sync off', x.ok === false && x.error === 'gone' && st.gone === true && st.signedIn === false && st.syncOn === false && st.off === 'gone' && /deleted/.test(st.errorText), [x, st]);
    T.check('its local play is still there (the grown-up decides), and nothing came back into the database', B.memory.sessions().length === 3 && (await total()) > 0 && (await rows(email)) === null);
    const n = B.net.count; const stop = B.sync.autoSync(); B.play('Mia'); await B.sync.syncNow(); await sleep(120); stop();
    T.check('sync has turned itself off: 0 more requests, also with autoSync', B.net.count === n, B.net.log.slice(n));
    B.boot(); T.check('"gone" is still known after the app is opened again; forget() clears it', B.sync.state().gone === true && B.sync.forget().ok && B.sync.state().gone === false && !B.store.d['nova.app.sync.v1']);
    S.expireTokens(); C.play('Mia'); x = await C.sync.syncNow(); st = C.sync.state();
    T.check('the third device (token run out) is refused by the sign-in service: ended: true, signed out, sync off, play kept', x.ok === false && x.error === 'ended' && st.ended === true && st.gone === false && st.signedIn === false && st.syncOn === false && C.memory.sessions().length === 3, [x, st]);
    x = await C.sync.signIn(email, PW);
    T.check('signing in again with the deleted account is refused', x.ok === false && x.error === 'wrong_login', x);
  }

  await S.close();
  process.exit(T.finish('sync.txt'));
})().catch(e => { console.error('the test itself broke: ' + (e.stack || e)); process.exit(2); });
