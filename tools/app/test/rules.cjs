/* The row rules of tools/app/db/*.sql, proven on a real Postgres (the local stand-in).
     node tools/app/test/rules.cjs
   Three actors: family A, family B, an outsider who has only the public key.
   B and the outsider must read nothing of A, change nothing, delete nothing. Results: results/rules.txt */
const crypto = require('crypto');
const suite = require('./lib.cjs');
const { createStandin } = require('./standin/server.cjs');
const T = suite('rules: who may read and write what');
const uuid = () => crypto.randomUUID();
const FNS = ['nova_app_status', 'nova_app_consent', 'nova_app_push', 'nova_app_pull', 'nova_app_export', 'nova_app_delete_everything'];
const ARGS = { nova_app_consent: { text_version: '2026-12-31' }, nova_app_push: { payload: {} }, nova_app_pull: {} };

(async () => {
  const S = await createStandin({ db: 'nova_rules', applyTimes: 2 });
  const q = async (sql, p) => (await S.admin.query(sql, p)).rows;
  const one = async (sql, p) => (await q(sql, p))[0];
  async function api(path, o) {
    o = o || {}; const h = { 'Content-Type': 'application/json' };
    if (o.key !== null) h.apikey = o.key || S.key;
    if (o.token) h.Authorization = 'Bearer ' + o.token;
    const r = await fetch(S.url + path, { method: o.method || 'POST', headers: h, body: o.body === undefined ? undefined : JSON.stringify(o.body), redirect: 'manual' });
    const text = await r.text(); let data = null; try { data = text ? JSON.parse(text) : null; } catch (e) { }
    return { status: r.status, data: data, location: r.headers.get('location') };
  }
  const rpc = (who, fn, args) => api('/rest/v1/rpc/' + fn, { token: who && who.token, body: args || {} });
  async function actor(email) {
    await api('/auth/v1/signup', { body: { email: email, password: 'correct horse 1' } });
    const early = await api('/auth/v1/token?grant_type=password', { body: { email: email, password: 'correct horse 1' } });
    const back = await fetch(S.lastLink(email), { redirect: 'manual' });
    const hash = new URLSearchParams((back.headers.get('location') || '').split('#')[1] || '');
    const me = await api('/auth/v1/user', { method: 'GET', token: hash.get('access_token') });
    return { email: email, token: hash.get('access_token'), refresh: hash.get('refresh_token'), id: me.data && me.data.id, early: early };
  }
  /* straight into the tables as a role, the way it would be if the schema were exposed one day */
  async function direct(role, who, sql, params) {
    try { const r = await S.runAs(role, who ? { sub: who.id, role: role, email: who.email } : { role: role }, sql, params); return { rows: r.rows, n: r.rowCount }; }
    catch (e) { return { err: e.message, code: e.code }; }
  }
  const child = (o) => Object.assign({ id: uuid(), nick: 'Mia', color: 'sun', friend: 'nova', game: 't-wave3', promise: '', promise_game: '', seen_stickers: [], made_at: new Date().toISOString(), changed_at: new Date().toISOString(), deleted_at: null }, o || {});
  const sess = (childId, o) => Object.assign({ id: uuid(), child_id: childId, day: '2026-12-31', started_at: new Date().toISOString(), minutes: 4.5, game: 't-wave3', friend: 'nova', stars: 2, finished: true, won: false, practised: ['wave', 'wrist'], counts: { wave: 3, wrist: 12 }, unseen: ['knees'], detail: true }, o || {});
  const snapshot = async (id) => JSON.stringify(await q(`select (select row_to_json(f) from nova_app.family f where owner = $1) f, (select json_agg(c order by id) from nova_app.child c where owner = $1) c, (select json_agg(s order by id) from nova_app.session s where owner = $1) s`, [id]));

  T.section('setting up');
  T.check('the .sql files ran twice in a row without an error (safe to run twice)', true);
  T.check('the file itself reports that the account row can be deleted on this database', S.notices.some(n => /nova_app: ready/.test(n)), S.notices.filter(n => /nova_app/.test(n)));
  const A = await actor('a@family.test'), B = await actor('b@family.test');
  T.check('sign-in before the email was confirmed is refused', A.early.status === 400 && A.early.data.error_code === 'email_not_confirmed', A.early);
  T.check('family A and family B are signed in (two different accounts)', !!A.id && !!B.id && A.id !== B.id, [A.id, B.id]);

  T.section('catalog: how the database is set');
  const tabs = await q(`select c.relname, c.relrowsecurity r, c.relforcerowsecurity f, (select count(*) from pg_policy p where p.polrelid = c.oid)::int n from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'nova_app' and c.relkind = 'r' order by 1`);
  T.check('schema nova_app has exactly the tables child, family, session', tabs.map(t => t.relname).join() === 'child,family,session', tabs);
  for (const t of tabs) T.check('table ' + t.relname + ': row rules are on, forced, and it has rules', t.r && t.f && t.n >= 3, t);
  T.check('table session has no rule for UPDATE', (await one(`select count(*)::int n from pg_policies where schemaname = 'nova_app' and tablename = 'session' and cmd in ('UPDATE', 'ALL')`)).n === 0);
  T.check('all 11 rules are for role authenticated only and check the owner', (await q(`select policyname, roles::text r, coalesce(qual, '') || coalesce(with_check, '') e from pg_policies where schemaname = 'nova_app'`)).filter(p => p.r === '{authenticated}' && /owner = \( SELECT auth\.uid\(\)/.test(p.e)).length === 11);
  const fns = await q(`select p.proname, p.prosecdef, p.proconfig::text cfg, n.nspname, has_function_privilege('anon', p.oid, 'execute') anon, has_function_privilege('authenticated', p.oid, 'execute') au, has_function_privilege('service_role', p.oid, 'execute') sr, coalesce(p.proacl::text, 'null') acl from pg_proc p join pg_namespace n on n.oid = p.pronamespace where (n.nspname = 'public' and p.proname like 'nova_app%') or n.nspname = 'nova_app' order by 1`);
  const doors = fns.filter(f => f.nspname === 'public');
  T.check('the doors in public are exactly the six nova_app_* functions', doors.map(f => f.proname).join() === FNS.slice().sort().join(), doors.map(f => f.proname));
  for (const f of doors) T.check('door ' + f.proname + ': runs as the caller, fixed search path, signed-in only (not anon, not everybody, not service_role)', !f.prosecdef && /^\{"search_path=\\"\\""\}$/.test(f.cfg) && !f.anon && f.au && !f.sr && !/[{,]=X/.test(f.acl), f);
  const definers = fns.filter(f => f.prosecdef);
  T.check('only ONE function has higher rights: nova_app.delete_my_account, with a fixed search path, not for anon', definers.length === 1 && definers[0].proname === 'delete_my_account' && /^\{"search_path=\\"\\""\}$/.test(definers[0].cfg) && !definers[0].anon && !/[{,]=X/.test(definers[0].acl), definers);
  const sp = await one(`select has_schema_privilege('anon', 'nova_app', 'usage') a, has_schema_privilege('authenticated', 'nova_app', 'create') c, has_table_privilege('authenticated', 'nova_app.session', 'update') su, has_table_privilege('anon', 'nova_app.family', 'select') af, has_any_column_privilege('authenticated', 'nova_app.session', 'update') sc, has_table_privilege('authenticated', 'nova_app.child', 'truncate') tr`);
  T.check('rights in numbers: anon none, no UPDATE right on session (table or column), no TRUNCATE', !sp.a && !sp.c && !sp.su && !sp.af && !sp.sc && !sp.tr, sp);

  T.section('no consent = nothing is accepted');
  const kidA1 = child({ nick: 'Mia' }), kidA2 = child({ nick: 'Tom', color: 'mint' });
  let r = await rpc(A, 'nova_app_push', { payload: { children: [kidA1] } });
  T.check('push before the yes is refused (no_consent)', r.status === 400 && /nova_app:no_consent/.test(r.data.message), r);
  r = await rpc(A, 'nova_app_pull', {});
  T.check('pull before the yes gives no family and no rows', r.status === 200 && r.data.family === null && r.data.children.length === 0 && r.data.sessions.length === 0, r);
  r = await rpc(A, 'nova_app_status', {});
  T.check('status before the yes says consent: false', r.status === 200 && r.data.consent === false, r);
  let d = await direct('authenticated', A, `insert into nova_app.child (id, nick) values ($1, 'x')`, [uuid()]);
  T.check('straight insert of a child before the yes is refused by the database', !!d.err, d);
  d = await direct('authenticated', A, `insert into nova_app.session (id, child_id, day, started_at, minutes) values ($1, $2, '2026-12-31', now(), 1)`, [uuid(), uuid()]);
  T.check('straight insert of a session before the yes is refused by the database', !!d.err, d);
  T.check('nothing was stored', (await one(`select (select count(*) from nova_app.family) + (select count(*) from nova_app.child) + (select count(*) from nova_app.session) n`)).n === '0');
  r = await rpc(A, 'nova_app_consent', { text_version: 'x'.repeat(41) });
  T.check('a yes with a bad text version is refused', r.status === 400, r);
  d = await direct('authenticated', A, `insert into nova_app.family (owner, consent_text, consent_at) values ($1, '2026-12-31', '2001-01-01') returning consent_at, updated_at`, [A.id]);
  T.check('the time of the yes is set by the database, not by the device', !d.err && Math.abs(new Date(d.rows[0].consent_at) - Date.now()) < 60000 && Math.abs(new Date(d.rows[0].updated_at) - Date.now()) < 60000, d);
  r = await rpc(A, 'nova_app_consent', { text_version: '2026-12-31' });
  T.check('consent answers with the yes and its date', r.status === 200 && r.data.consent === true && r.data.consent_text === '2026-12-31', r);
  r = await rpc(B, 'nova_app_consent', { text_version: '2026-12-31' });
  T.check('family B said yes too', r.status === 200 && r.data.consent === true, r);

  T.section('family A saves its play');
  const sA = [sess(kidA1.id), sess(kidA1.id, { stars: 3, won: true }), sess(kidA2.id)];
  r = await rpc(A, 'nova_app_push', { payload: { children: [kidA1, kidA2], sessions: sA, settings: { cap_min: 20, rest_min: 5, sound: false, settings_at: new Date().toISOString() } } });
  T.check('push of 2 children, 3 sessions and settings is accepted', r.status === 200 && r.data.children[kidA1.id] === 'applied' && r.data.children[kidA2.id] === 'applied' && r.data.sessions.added === 3 && r.data.settings === 'applied', r);
  T.check('the rows are in the database with owner = A', (await one(`select count(*)::int n from nova_app.child where owner = $1`, [A.id])).n === 2 && (await one(`select count(*)::int n from nova_app.session where owner = $1`, [A.id])).n === 3);
  r = await rpc(A, 'nova_app_pull', {});
  T.check('A reads back its own children, sessions and settings', r.status === 200 && r.data.children.length === 2 && r.data.sessions.length === 3 && r.data.family.cap_min === 20 && r.data.family.sound === false, r);
  T.check('the answer carries no owner id', !/owner/.test(JSON.stringify(r.data)));
  const before = await one(`select updated_at from nova_app.child where owner = $1 and id = $2`, [A.id, kidA1.id]);
  T.check('updated_at of a child is set by the database', Math.abs(new Date(before.updated_at) - Date.now()) < 60000, before);
  r = await rpc(A, 'nova_app_push', { payload: { children: [Object.assign({}, kidA1, { nick: 'Old', changed_at: new Date(Date.now() - 86400000).toISOString() })] } });
  T.check('an older change of a child does not win (stale)', r.data.children[kidA1.id] === 'stale' && (await one(`select nick from nova_app.child where owner = $1 and id = $2`, [A.id, kidA1.id])).nick === 'Mia', r);
  r = await rpc(A, 'nova_app_push', { payload: { children: [Object.assign({}, kidA1, { nick: 'Mia', friend: 'rio', changed_at: '2099-01-01T00:00:00Z' })] } });
  const far = await one(`select changed_at, updated_at, friend from nova_app.child where owner = $1 and id = $2`, [A.id, kidA1.id]);
  T.check('a newer change wins; a device clock far in the future is cut back to one day ahead', r.data.children[kidA1.id] === 'applied' && far.friend === 'rio' && new Date(far.changed_at) - Date.now() < 86400000 + 60000 && new Date(far.updated_at) > new Date(before.updated_at), far);
  const snapA = await snapshot(A.id);

  T.section('the outsider (public key only) gets nothing');
  for (const fn of FNS) { r = await rpc(null, fn, ARGS[fn]); T.check('outsider calls ' + fn + ': refused', r.status === 401 && /permission denied/.test(r.data.message), r); }
  r = await api('/rest/v1/rpc/nova_app_pull', { token: S.key, body: {} });
  T.check('outsider with the public key as a token: refused', r.status === 401, r);
  const forged = [Buffer.from('{"alg":"HS256","typ":"JWT"}').toString('base64url'), Buffer.from(JSON.stringify({ sub: A.id, role: 'authenticated', exp: Math.floor(Date.now() / 1000) + 3600, gen: 99 })).toString('base64url')];
  r = await api('/rest/v1/rpc/nova_app_pull', { token: forged.join('.') + '.' + crypto.createHmac('sha256', 'guess').update(forged.join('.')).digest('base64url'), body: {} });
  T.check('outsider with a home-made token that names A: refused', r.status === 401, r);
  r = await api('/rest/v1/rpc/nova_app_pull', { token: Buffer.from('{"alg":"none"}').toString('base64url') + '.' + forged[1] + '.', body: {} });
  T.check('outsider with an unsigned token that names A: refused', r.status === 401, r);
  r = await api('/rest/v1/rpc/nova_app_pull', { key: null, token: A.token, body: {} });
  T.check('a call without the public key: refused', r.status === 401, r);
  for (const t of ['family', 'child', 'session']) {
    d = await direct('anon', null, 'select * from nova_app.' + t); T.check('anon reads table ' + t + ' straight: refused', /permission denied/.test(d.err || ''), d);
    d = await direct('anon', A, 'delete from nova_app.' + t); T.check('anon (even naming A) deletes from ' + t + ' straight: refused', /permission denied/.test(d.err || ''), d);
  }
  d = await direct('anon', A, `insert into nova_app.child (owner, id) values ($1, $2)`, [A.id, uuid()]); T.check('anon inserts a child for A straight: refused', /permission denied/.test(d.err || ''), d);
  d = await direct('anon', A, `update nova_app.family set cap_min = 1`); T.check('anon changes settings straight: refused', /permission denied/.test(d.err || ''), d);
  d = await direct('anon', A, `select nova_app.delete_my_account()`); T.check('anon (even naming A) calls the account delete straight: refused', /permission denied/.test(d.err || ''), d);
  d = await direct('service_role', null, `select count(*) from nova_app.family`); T.check('service_role has no way into the schema either', /permission denied/.test(d.err || ''), d);
  T.check('after all outsider tries, A is exactly as before', (await snapshot(A.id)) === snapA);

  T.section('family B cannot read A');
  r = await rpc(B, 'nova_app_pull', {});
  T.check('B pull: no child and no session of A', r.status === 200 && r.data.children.length === 0 && r.data.sessions.length === 0 && r.data.family.cap_min === 15, r);
  r = await rpc(B, 'nova_app_export', {});
  T.check('B export: nothing of A', r.status === 200 && r.data.children.length === 0 && r.data.sessions.length === 0 && !JSON.stringify(r.data).includes(kidA1.id), r);
  r = await rpc(B, 'nova_app_status', {});
  T.check('B status: counts are B\'s own (0 children, 0 sessions)', r.data.children === 0 && r.data.sessions === 0, r);
  for (const t of ['family', 'child', 'session']) {
    d = await direct('authenticated', B, 'select * from nova_app.' + t + ' where owner = $1', [A.id]); T.check('B reads ' + t + ' of A straight: 0 rows', d.n === 0, d);
    d = await direct('authenticated', B, 'select * from nova_app.' + t); T.check('B reads all of ' + t + ' straight: only its own rows', !d.err && d.rows.every(x => x.owner === B.id), d);
  }

  T.section('family B cannot write into A');
  const kidB1 = child({ id: kidA1.id, nick: 'Hacker' });   /* the SAME id as a child of A */
  r = await rpc(B, 'nova_app_push', { payload: { owner: A.id, children: [Object.assign({ owner: A.id }, kidB1)], sessions: [Object.assign({ owner: A.id }, sess(kidA2.id)), Object.assign({ owner: A.id }, sess(kidA1.id, { id: sA[0].id, stars: 0, minutes: 99 }))], gone_sessions: sA.map(s => s.id), settings: { owner: A.id, cap_min: 99, settings_at: new Date().toISOString() } } });
  T.check('B pushes rows that name A as owner: the answer looks like any normal push (no hint that the ids exist elsewhere)', r.status === 200 && r.data.children[kidA1.id] === 'applied', r);
  T.check('a child id that A already uses becomes B\'s own child; A\'s child is untouched', (await one(`select nick from nova_app.child where owner = $1 and id = $2`, [B.id, kidA1.id])).nick === 'Hacker' && (await one(`select nick from nova_app.child where owner = $1 and id = $2`, [A.id, kidA1.id])).nick === 'Mia');
  const rejB = r.data.sessions.rejected;
  T.check('B cannot attach a session to a child of A (refused as "no such child", same words as for any unknown id)', Object.values(rejB).length === 1 && Object.values(rejB)[0] === 'no_child' && (await one(`select count(*)::int n from nova_app.session where child_id = $1 and owner <> $2`, [kidA2.id, A.id])).n === 0, r);
  T.check('a session id that A already uses becomes B\'s own row; A\'s session is untouched', (await one(`select minutes::float m from nova_app.session where owner = $1 and id = $2`, [A.id, sA[0].id])).m === 4.5 && (await one(`select count(*)::int n from nova_app.session where owner = $1`, [B.id])).n === 1);
  T.check('B\'s "removed sessions" list with A\'s ids removed nothing of A; B\'s settings went to B only', (await snapshot(A.id)) === snapA && (await one(`select cap_min from nova_app.family where owner = $1`, [B.id])).cap_min === 99);
  r = await rpc(B, 'nova_app_push', { payload: { children: [child({ id: kidA2.id, deleted_at: new Date().toISOString() })] } });
  T.check('B sends a removal mark for a child of A: nothing happens to A', r.status === 200 && (await snapshot(A.id)) === snapA, r);
  d = await direct('authenticated', B, `insert into nova_app.child (owner, id, nick) values ($1, $2, 'x')`, [A.id, uuid()]); T.check('B inserts a child owned by A straight: refused by the row rule', /row-level security/.test(d.err || ''), d);
  d = await direct('authenticated', B, `insert into nova_app.session (owner, id, child_id, day, started_at, minutes) values ($1, $2, $3, '2026-12-31', now(), 1)`, [A.id, uuid(), kidA2.id]); T.check('B inserts a session owned by A straight: refused', !!d.err, d);
  d = await direct('authenticated', B, `insert into nova_app.session (owner, id, child_id, day, started_at, minutes) values ($1, $2, $3, '2026-12-31', now(), 1)`, [B.id, uuid(), kidA2.id]); T.check('B inserts its own session on a child of A straight: refused', /no_child/.test(d.err || ''), d);
  d = await direct('authenticated', B, `insert into nova_app.family (owner, consent_text) values ($1, 'x')`, [A.id]); T.check('B inserts a family row for A straight: refused', !!d.err, d);
  d = await direct('authenticated', B, `update nova_app.child set nick = 'x' where owner = $1`, [A.id]); T.check('B changes children of A straight: 0 rows', d.n === 0, d);
  d = await direct('authenticated', B, `update nova_app.child set nick = 'x' where id = $1 and nick = 'Mia'`, [kidA1.id]); T.check('B changes a child by A\'s id straight: 0 rows of A', d.n === 0, d);
  d = await direct('authenticated', B, `update nova_app.family set cap_min = 1 where owner = $1`, [A.id]); T.check('B changes settings of A straight: 0 rows', d.n === 0, d);
  d = await direct('authenticated', B, `update nova_app.child set owner = $1 where owner = $2`, [A.id, B.id]); T.check('B moves its child into family A straight: refused', !!d.err, d);
  d = await direct('authenticated', B, `update nova_app.family set owner = $1 where owner = $2`, [uuid(), B.id]); T.check('B changes the owner of its family row straight: refused', !!d.err, d);
  for (const t of ['session', 'child', 'family']) { d = await direct('authenticated', B, 'delete from nova_app.' + t + ' where owner = $1', [A.id]); T.check('B deletes ' + t + ' rows of A straight: 0 rows', d.n === 0, d); }
  d = await direct('authenticated', B, `truncate nova_app.session`); T.check('B empties a table straight: refused', /permission denied/.test(d.err || ''), d);
  r = await rpc(B, 'nova_app_delete_everything', { owner: A.id });
  T.check('B calls delete_everything "for A": there is no such call', r.status === 404, r);
  T.check('after all tries of B, A is exactly as before', (await snapshot(A.id)) === snapA);

  T.section('a session is written once');
  d = await direct('authenticated', A, `update nova_app.session set stars = 3 where owner = $1`, [A.id]); T.check('A changes its own session straight: refused', /permission denied/.test(d.err || ''), d);
  r = await rpc(A, 'nova_app_push', { payload: { sessions: [Object.assign({}, sA[0], { stars: 0, minutes: 200 })] } });
  T.check('pushing a known session id again changes nothing (known: 1)', r.data.sessions.known === 1 && r.data.sessions.added === 0 && (await snapshot(A.id)) === snapA, r);
  d = await S.admin.query(`update nova_app.session set stars = 1 where owner = $1`, [A.id]).then(() => ({}), e => ({ err: e.message }));
  T.check('even the database superuser is stopped by the trigger', /session_is_written_once/.test(d.err || ''), d);

  T.section('limits');
  const bad = async (what, row, isSession) => {
    const p = isSession ? { sessions: [row] } : { children: [row] };
    const x = await rpc(A, 'nova_app_push', { payload: p });
    const why = isSession ? (x.data.sessions || {}).rejected && x.data.sessions.rejected[String(row.id).slice(0, 40)] : (x.data.children || {})[String(row.id).slice(0, 40)];
    T.check(what + ': refused (invalid)', x.status === 200 && why === 'invalid', x);
  };
  await bad('a nickname of 21 letters', child({ nick: 'x'.repeat(21) }));
  await bad('a nickname with < in it', child({ nick: '<b>Mia' }));
  await bad('a colour that is not on the list', child({ color: 'red; drop' }));
  await bad('a game name with a space', child({ game: 'a game' }));
  await bad('a promise of 121 letters', child({ promise: 'p'.repeat(121) }));
  await bad('a child id that is not an id', child({ id: 'not-an-id' }));
  await bad('201 sticker ids', child({ seen_stickers: Array.from({ length: 201 }, (_, i) => 'g:' + i) }));
  await bad('counts of 2 kB and more', sess(kidA1.id, { counts: Object.fromEntries(Array.from({ length: 30 }, (_, i) => ['k' + i + 'x'.repeat(14), 1e30 + i])) }), true);
  await bad('counts with 33 keys', sess(kidA1.id, { counts: Object.fromEntries(Array.from({ length: 33 }, (_, i) => ['k' + i, 1])) }), true);
  await bad('counts with a text inside', sess(kidA1.id, { counts: { knees: 'my name is' } }), true);
  await bad('counts with a nested object', sess(kidA1.id, { counts: { a: { b: 1 } } }), true);
  await bad('counts that is a list', sess(kidA1.id, { counts: [1, 2] }), true);
  await bad('counts with a number over 9999', sess(kidA1.id, { counts: { a: 10000 } }), true);
  await bad('13 practised words', sess(kidA1.id, { practised: Array.from({ length: 13 }, (_, i) => 'p' + i) }), true);
  await bad('a practised word of 21 letters', sess(kidA1.id, { practised: ['x'.repeat(21)] }), true);
  await bad('an unseen word with odd signs', sess(kidA1.id, { unseen: ['<script>'] }), true);
  await bad('241 minutes', sess(kidA1.id, { minutes: 241 }), true);
  await bad('minutes below zero', sess(kidA1.id, { minutes: -1 }), true);
  await bad('4 stars', sess(kidA1.id, { stars: 4 }), true);
  await bad('a day that is not a day', sess(kidA1.id, { day: 'not a day' }), true);
  r = await rpc(A, 'nova_app_push', { payload: { children: [child()], sessions: [sess(kidA1.id, { minutes: 999999 }), sess(kidA1.id, { id: 'x' })] } });
  T.check('one bad row does not stop the good rows of the same push', r.status === 200 && Object.values(r.data.children)[0] === 'applied' && Object.keys(r.data.sessions.rejected).length === 2, r);
  d = await direct('authenticated', A, `insert into nova_app.child (id, nick) values ($1, $2)`, [uuid(), 'x'.repeat(21)]); T.check('straight insert of a too long nickname: refused by the table', /check constraint/.test(d.err || ''), d);
  d = await direct('authenticated', A, `insert into nova_app.session (id, child_id, day, started_at, minutes, counts) values ($1, $2, '2026-12-31', now(), 1, $3)`, [uuid(), kidA1.id, JSON.stringify({ a: 'x'.repeat(3000) })]); T.check('straight insert of too big counts: refused by the table', /check constraint/.test(d.err || ''), d);
  r = await rpc(A, 'nova_app_push', { payload: { settings: { cap_min: 500, settings_at: new Date(Date.now() + 5000).toISOString() } } });
  T.check('a play time cap of 500 minutes: refused, the old value stays', r.data.settings === 'invalid' && (await one(`select cap_min from nova_app.family where owner = $1`, [A.id])).cap_min === 20, r);
  r = await rpc(A, 'nova_app_push', { payload: { sessions: Array.from({ length: 501 }, () => sess(kidA1.id)) } });
  T.check('more than 500 sessions in one push: refused as a whole', r.status === 400 && /bad_payload/.test(r.data.message), r.status);
  r = await rpc(A, 'nova_app_push', { payload: { junk: 'x'.repeat(700000) } });
  T.check('a push of 700 kB: refused as a whole', r.status === 400 && /bad_payload/.test(r.data.message), r.status);
  r = await rpc(A, 'nova_app_push', { payload: [1, 2, 3] });
  T.check('a push that is not an object: refused', r.status === 400, r.status);

  const more = [child({ nick: 'c4' }), child({ nick: 'c5' }), child({ nick: 'c6' }), child({ nick: 'c7' })];   /* A has 3 now */
  r = await rpc(A, 'nova_app_push', { payload: { children: more, sessions: [sess(more[3].id)] } });
  const liveA = async () => (await one(`select count(*)::int n from nova_app.child where owner = $1 and deleted_at is null`, [A.id])).n;
  T.check('the 7th child is refused (child_limit), the first six stay', r.data.children[more[2].id] === 'applied' && r.data.children[more[3].id] === 'child_limit' && (await liveA()) === 6, r);
  T.check('a session of the refused child is refused too (no_child)', Object.values(r.data.sessions.rejected)[0] === 'no_child', r);
  d = await direct('authenticated', A, `insert into nova_app.child (id, nick) values ($1, 'c8')`, [uuid()]); T.check('straight insert of a 7th child: refused by the database', /child_limit/.test(d.err || ''), d);

  T.section('removing a child');
  r = await rpc(A, 'nova_app_push', { payload: { children: [Object.assign({}, kidA2, { deleted_at: new Date().toISOString(), changed_at: new Date().toISOString() })] } });
  const gone = await one(`select nick, friend, game, deleted_at, (select count(*)::int from nova_app.session s where s.owner = c.owner and s.child_id = c.id) n from nova_app.child c where owner = $1 and id = $2`, [A.id, kidA2.id]);
  T.check('a removed child keeps only its id: name emptied, its sessions deleted', r.data.children[kidA2.id] === 'applied' && gone.nick === '' && gone.friend === '' && gone.deleted_at && gone.n === 0, gone);
  r = await rpc(A, 'nova_app_push', { payload: { children: [Object.assign({}, kidA2, { nick: 'Back', changed_at: new Date(Date.now() + 60000).toISOString() })], sessions: [sess(kidA2.id)] } });
  T.check('a removed child stays removed, also against a newer change; its new session is refused', r.data.children[kidA2.id] === 'removed' && Object.values(r.data.sessions.rejected)[0] === 'child_removed' && (await one(`select nick from nova_app.child where owner = $1 and id = $2`, [A.id, kidA2.id])).nick === '', r);
  d = await direct('authenticated', A, `update nova_app.child set deleted_at = null, nick = 'Back' where id = $1 returning nick, deleted_at`, [kidA2.id]);
  T.check('straight "un-remove" of a child does not work', !d.err && d.rows[0].deleted_at !== null && d.rows[0].nick === '', d);
  r = await rpc(A, 'nova_app_push', { payload: { children: [more[3]] } });
  T.check('after removing one, the refused child fits (6 children again)', r.data.children[more[3].id] === 'applied' && (await liveA()) === 6, r);
  r = await rpc(A, 'nova_app_push', { payload: { children: [child({ deleted_at: new Date().toISOString() })] } });
  T.check('a removal mark for a child the database never saw stores nothing', Object.values(r.data.children)[0] === 'same' && (await one(`select count(*)::int n from nova_app.child where owner = $1`, [A.id])).n === 7, r);

  T.section('pull in pages and by cursor');
  await rpc(A, 'nova_app_push', { payload: { sessions: [sess(kidA1.id), sess(kidA1.id), sess(kidA1.id), sess(more[0].id), sess(more[1].id)] } });
  r = await rpc(A, 'nova_app_pull', { max_rows: 2 });
  let seen = r.data.sessions.map(s => s.id), pages = 1; const cursor1 = r.data.cursor;
  while (r.data.more && pages < 10) { r = await rpc(A, 'nova_app_pull', { max_rows: 2, after_at: r.data.next.after_at, after_id: r.data.next.after_id }); seen = seen.concat(r.data.sessions.map(s => s.id)); pages++; }
  const allA = (await q(`select id from nova_app.session where owner = $1`, [A.id])).map(x => x.id);
  T.check('pages of 2 give every session exactly once (' + allA.length + ' sessions, ' + pages + ' pages)', pages > 1 && seen.length === allA.length && new Set(seen).size === allA.length && allA.every(id => seen.includes(id)), { seen: seen.length, all: allA.length });
  await new Promise(ok => setTimeout(ok, 30));
  const tNew = (await rpc(A, 'nova_app_status', {})).data.server_time;
  const late = sess(kidA1.id);
  await rpc(A, 'nova_app_push', { payload: { sessions: [late] } });
  r = await rpc(A, 'nova_app_pull', { since: tNew });
  T.check('pull "since" a database time gives only what came after it', r.data.sessions.length === 1 && r.data.sessions[0].id === late.id && r.data.children.length === 0, r.data.sessions.length);
  T.check('the cursor of a pull is a database time a little in the past (never a device time)', new Date(cursor1) < new Date() && Date.now() - new Date(cursor1) < 60000, cursor1);

  T.section('the 5,000 sessions limit and the limit of removed marks');
  const C = await actor('c@family.test'), D = await actor('d@family.test');
  await rpc(C, 'nova_app_consent', { text_version: '2026-12-31' }); await rpc(D, 'nova_app_consent', { text_version: '2026-12-31' });
  const kidC = child({ nick: 'Cee' }), kidD = child({ nick: 'Dee' });
  await rpc(C, 'nova_app_push', { payload: { children: [kidC], sessions: [sess(kidC.id)] } });
  r = await rpc(D, 'nova_app_push', { payload: { children: [kidD], sessions: [sess(kidD.id), sess(kidD.id)], settings: { cap_min: 30, settings_at: new Date().toISOString() } } });
  const cl = await S.admin.connect();
  try { await cl.query('begin'); await cl.query(`set local session_replication_role = replica`);
    await cl.query(`insert into nova_app.session (owner, id, child_id, day, started_at, minutes) select $1, gen_random_uuid(), $2, '2026-12-01', now(), 1 from generate_series(1, 4998)`, [C.id, kidC.id]);
    await cl.query(`insert into nova_app.child (owner, id, deleted_at) select $1, gen_random_uuid(), now() from generate_series(1, 58)`, [C.id]);
    await cl.query('commit'); } finally { cl.release(); }
  const two = [sess(kidC.id), sess(kidC.id)];
  r = await rpc(C, 'nova_app_push', { payload: { sessions: two } });
  T.check('session 5,000 is accepted, session 5,001 is refused (session_limit)', r.data.sessions.added === 1 && r.data.sessions.rejected[two[1].id] === 'session_limit' && (await one(`select count(*)::int n from nova_app.session where owner = $1`, [C.id])).n === 5000, r);
  d = await direct('authenticated', C, `insert into nova_app.session (id, child_id, day, started_at, minutes) values ($1, $2, '2026-12-31', now(), 1)`, [uuid(), kidC.id]); T.check('straight insert of session 5,001: refused by the database', /session_limit/.test(d.err || ''), d);
  const c60 = child({ nick: 'c60' }), c61 = child({ nick: 'c61' });
  r = await rpc(C, 'nova_app_push', { payload: { children: [c60, c61] } });
  T.check('a family cannot fill the table with removed marks: child row 60 is accepted, row 61 refused', r.data.children[c60.id] === 'applied' && r.data.children[c61.id] === 'child_limit', r);
  r = await rpc(C, 'nova_app_export', {});
  T.check('export gives everything of the caller (5,000 sessions, 60 child rows) and no owner id', r.status === 200 && r.data.sessions.length === 5000 && r.data.children.length === 60 && r.data.family.consent_text === '2026-12-31' && !/"owner"/.test(JSON.stringify(r.data).slice(0, 5000)), { s: r.data.sessions && r.data.sessions.length, c: r.data.children && r.data.children.length });

  T.section('delete everything');
  const snapD = await snapshot(D.id), snapA2 = await snapshot(A.id), snapB = await snapshot(B.id);
  r = await rpc(null, 'nova_app_delete_everything', {});
  T.check('the outsider calls delete_everything: refused, all four accounts still exist', r.status === 401 && (await one(`select count(*)::int n from auth.users`)).n === 4, r);
  r = await rpc(C, 'nova_app_delete_everything', {});
  T.check('C deletes everything: the answer counts what went (5,000 sessions, 60 child rows, 1 family, 1 account)', r.status === 200 && r.data.deleted === true && r.data.sessions === 5000 && r.data.children === 60 && r.data.family === 1 && r.data.account === 1, r);
  const left = await one(`select (select count(*) from nova_app.family where owner = $1)::int f, (select count(*) from nova_app.child where owner = $1)::int c, (select count(*) from nova_app.session where owner = $1)::int s, (select count(*) from auth.users where id = $1)::int u, (select count(*) from auth.refresh_tokens where user_id = $1)::int t`, [C.id]);
  T.check('no row of C is left in any table, and the account row is gone too', left.f === 0 && left.c === 0 && left.s === 0 && left.u === 0 && left.t === 0, left);
  T.check('the other families are untouched (D, A and B exactly as before)', (await snapshot(D.id)) === snapD && (await snapshot(A.id)) === snapA2 && (await snapshot(B.id)) === snapB && (await one(`select count(*)::int n from auth.users`)).n === 3);
  r = await rpc(C, 'nova_app_push', { payload: { children: [child()] } });
  T.check('the old token of the deleted account cannot push', r.status === 400 && /no_consent/.test(r.data.message), r);
  r = await rpc(C, 'nova_app_consent', { text_version: '2026-12-31' });
  T.check('the old token cannot say yes again (no_account): the account cannot come back', r.status === 400 && /no_account/.test(r.data.message) && (await one(`select count(*)::int n from nova_app.family where owner = $1`, [C.id])).n === 0, r);
  r = await rpc(C, 'nova_app_pull', {});
  T.check('the old token reads nothing', r.status === 200 && r.data.family === null && r.data.sessions.length === 0, r);
  r = await rpc(C, 'nova_app_delete_everything', {});
  T.check('delete_everything a second time is an error and harms nobody', r.status === 400 && /account_not_deleted/.test(r.data.message) && (await one(`select count(*)::int n from auth.users`)).n === 3, r);
  r = await api('/auth/v1/user', { method: 'GET', token: C.token });
  T.check('the sign-in service says the account does not exist', r.status === 403 && r.data.error_code === 'user_not_found', r);
  r = await api('/auth/v1/token?grant_type=refresh_token', { body: { refresh_token: C.refresh } });
  T.check('the deleted account cannot get a new token', r.status === 400, r);
  r = await api('/auth/v1/token?grant_type=password', { body: { email: C.email, password: 'correct horse 1' } });
  T.check('the deleted account cannot sign in', r.status === 400 && r.data.error_code === 'invalid_credentials', r);
  d = await direct('authenticated', B, `select nova_app.delete_my_account()`);
  T.check('the account delete called straight by B deletes B only (rows go with it), A and D stay', !d.err && (await one(`select count(*)::int n from auth.users where id = $1`, [B.id])).n === 0 && (await one(`select count(*)::int n from nova_app.child where owner = $1`, [B.id])).n === 0 && (await snapshot(A.id)) === snapA2 && (await snapshot(D.id)) === snapD, d);
  d = await direct('authenticated', { id: uuid(), email: 'nobody' }, `select nova_app.delete_my_account()`);
  T.check('the account delete with an id that has no account deletes nothing', /account_not_deleted/.test(d.err || '') && (await one(`select count(*)::int n from auth.users`)).n === 2, d);
  d = await direct('authenticated', null, `select public.nova_app_delete_everything()`);
  T.check('a signed-in role with no id in the token is refused by every door', /not_signed_in/.test(d.err || ''), d);

  await S.close();
  process.exit(T.finish('rules.txt'));
})().catch(e => { console.error('the test itself broke: ' + (e.stack || e)); process.exit(2); });
