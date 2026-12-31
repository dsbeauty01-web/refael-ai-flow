/* LOCAL STAND-IN of the sign-in service and the database door, for tests only.
   It speaks just the parts of the Supabase HTTP API that public/app/sync.js uses:
     POST /auth/v1/signup            POST /auth/v1/token?grant_type=password|refresh_token
     POST /auth/v1/otp               GET  /auth/v1/verify   (the email link; answers with a redirect)
     POST /auth/v1/logout            GET  /auth/v1/user
     POST /rest/v1/rpc/<function>    (runs as role authenticated or anon with the token's claims set,
                                      so the REAL row rules of tools/app/db/*.sql decide)
   Test-only: GET /__test/outbox?email=  (the links that would have been mailed), POST /__test/expire.
   It sends no mail, keeps no secret of the real service, and listens on localhost only. */
const http = require('http'), crypto = require('crypto');
const pg = require('./pg.cjs');

const b64u = b => Buffer.from(b).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
const rnd = n => b64u(crypto.randomBytes(n || 24));
function hashPw(pw, salt) { salt = salt || rnd(12); return salt + ':' + crypto.scryptSync(String(pw), salt, 32).toString('hex'); }
function checkPw(pw, stored) { if (!stored) return false; const salt = stored.split(':')[0]; const a = Buffer.from(hashPw(pw, salt)), b = Buffer.from(stored); return a.length === b.length && crypto.timingSafeEqual(a, b); }

async function createStandin(opt) {
  opt = opt || {};
  const dbName = opt.db || 'nova_standin';
  const KEY = opt.key || 'sb_publishable_standin_local_only';
  const cfg = {
    confirmEmail: opt.confirmEmail !== false,                 /* like the live project should be: on */
    jwtExp: opt.jwtExp || 3600,
    siteUrl: opt.siteUrl || 'https://refael-ai-flow.lovable.app',
    redirects: opt.redirects || ['http://localhost', 'http://127.0.0.1', 'https://refael-ai-flow.lovable.app/app/']
  };
  let fresh = { notices: [] };
  if (opt.fresh !== false) fresh = await pg.freshDb(dbName, { applyTimes: opt.applyTimes || 1 }); else pg.ensure();
  const SECRET = crypto.randomBytes(32);                      /* made new at every start, never written anywhere */
  const authDb = pg.pool('supabase_auth_admin', dbName, 4);
  const restDb = pg.pool('authenticator', dbName, 10);
  const admin = pg.pool(pg.SUPER, dbName, 4);                 /* for tests that look straight into the tables */
  const outbox = [];                                          /* {email, kind, link, at} */
  const log = [];                                             /* {method, path, role} of every request */
  let gen = 1;                                                /* raise it to make every token of before "expired" */
  let base = '';

  function sign(payload) { const h = b64u(JSON.stringify({ alg: 'HS256', typ: 'JWT' })), p = b64u(JSON.stringify(payload)); return h + '.' + p + '.' + b64u(crypto.createHmac('sha256', SECRET).update(h + '.' + p).digest()); }
  function verify(tok) {
    const m = String(tok || '').split('.'); if (m.length !== 3) return { err: 'bad' };
    const sig = b64u(crypto.createHmac('sha256', SECRET).update(m[0] + '.' + m[1]).digest());
    if (sig.length !== m[2].length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(m[2]))) return { err: 'bad' };
    let c; try { c = JSON.parse(Buffer.from(m[1], 'base64url').toString()); } catch (e) { return { err: 'bad' }; }
    if (c.gen < gen || c.exp * 1000 < Date.now()) return { err: 'expired', claims: c };
    return { claims: c };
  }
  function userJson(u) { return { id: u.id, aud: 'authenticated', role: 'authenticated', email: u.email, email_confirmed_at: u.email_confirmed_at, created_at: u.created_at, app_metadata: { provider: 'email', providers: ['email'] }, user_metadata: {}, identities: [] }; }
  async function session(u) {
    const now = Math.floor(Date.now() / 1000), rt = rnd(18);
    await authDb.query('insert into auth.refresh_tokens (token, user_id) values ($1, $2)', [rt, u.id]);
    await authDb.query('update auth.users set last_sign_in_at = now() where id = $1', [u.id]);
    const at = sign({ iss: base + '/auth/v1', sub: u.id, aud: 'authenticated', role: 'authenticated', email: u.email, iat: now, exp: now + cfg.jwtExp, gen: gen, session_id: rnd(9) });
    return { access_token: at, token_type: 'bearer', expires_in: cfg.jwtExp, expires_at: now + cfg.jwtExp, refresh_token: rt, user: userJson(u) };
  }
  function okRedirect(to) { return !!to && cfg.redirects.some(p => to === p || to.indexOf(p) === 0); }
  async function mailLink(u, kind, redirectTo) {
    const tok = rnd(24);
    await authDb.query("insert into auth.one_time_tokens (token, user_id, kind, redirect_to, expires_at) values ($1, $2, $3, $4, now() + interval '1 hour')", [tok, u.id, kind, redirectTo || null]);
    /* like the real service: an address that is not on the allow list is replaced by the site's own address */
    const to = okRedirect(redirectTo) ? redirectTo : cfg.siteUrl;
    const link = base + '/auth/v1/verify?token=' + tok + '&type=' + kind + '&redirect_to=' + encodeURIComponent(to);
    outbox.push({ email: u.email, kind: kind, link: link, at: Date.now(), redirectAsked: redirectTo || '', redirectUsed: to });
  }
  const E = (status, error_code, msg) => ({ status: status, body: { code: status, error_code: error_code, msg: msg } });
  const emailOk = e => typeof e === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) && e.length <= 200;

  async function auth(req, url, body, bearer) {
    const p = url.pathname.replace('/auth/v1', ''), q = url.searchParams;
    if (req.method === 'GET' && p === '/verify') {
      const r = await authDb.query('select t.*, row_to_json(u) as u from auth.one_time_tokens t join auth.users u on u.id = t.user_id where t.token = $1', [q.get('token') || '']);
      const t = r.rows[0], to = okRedirect(q.get('redirect_to')) ? q.get('redirect_to') : cfg.siteUrl;
      if (!t || t.used || new Date(t.expires_at) < new Date() || t.kind !== q.get('type')) {
        const e = 'error=access_denied&error_code=otp_expired&error_description=' + encodeURIComponent('Email link is invalid or has expired').replace(/%20/g, '+');
        return { status: 303, headers: { Location: to + (to.indexOf('?') < 0 ? '?' : '&') + e + '#' + e } };
      }
      await authDb.query('update auth.one_time_tokens set used = true where token = $1', [t.token]);
      const u = (await authDb.query('update auth.users set email_confirmed_at = coalesce(email_confirmed_at, now()) where id = $1 returning *', [t.user_id])).rows[0];
      const s = await session(u);
      return { status: 303, headers: { Location: to + '#access_token=' + s.access_token + '&expires_at=' + s.expires_at + '&expires_in=' + s.expires_in + '&refresh_token=' + s.refresh_token + '&token_type=bearer&type=' + t.kind } };
    }
    if (req.method === 'POST' && p === '/signup') {
      if (!emailOk(body.email)) return E(400, 'validation_failed', 'Unable to validate email address: invalid format');
      if (typeof body.password !== 'string' || body.password.length < 6) return E(422, 'weak_password', 'Password should be at least 6 characters.');
      const email = body.email.toLowerCase();
      let u = (await authDb.query('select * from auth.users where email = $1', [email])).rows[0];
      if (u && u.email_confirmed_at) {
        if (!cfg.confirmEmail) return E(422, 'user_already_exists', 'User already registered');
        /* like the real service with "confirm email" on: do not tell that the address is known */
        return { status: 200, body: userJson({ id: crypto.randomUUID(), email: email, email_confirmed_at: null, created_at: new Date().toISOString() }) };
      }
      if (!u) u = (await authDb.query('insert into auth.users (email, encrypted_password, email_confirmed_at) values ($1, $2, $3) returning *', [email, hashPw(body.password), cfg.confirmEmail ? null : new Date()])).rows[0];
      else await authDb.query('update auth.users set encrypted_password = $2 where id = $1', [u.id, hashPw(body.password)]);
      if (!cfg.confirmEmail) return { status: 200, body: await session(u) };
      await mailLink(u, 'signup', q.get('redirect_to'));
      return { status: 200, body: Object.assign(userJson(u), { confirmation_sent_at: new Date().toISOString() }) };
    }
    if (req.method === 'POST' && p === '/token' && q.get('grant_type') === 'password') {
      const u = (await authDb.query('select * from auth.users where email = $1', [String(body.email || '').toLowerCase()])).rows[0];
      if (!u || !checkPw(body.password, u.encrypted_password)) return E(400, 'invalid_credentials', 'Invalid login credentials');
      if (!u.email_confirmed_at) return E(400, 'email_not_confirmed', 'Email not confirmed');
      return { status: 200, body: await session(u) };
    }
    if (req.method === 'POST' && p === '/token' && q.get('grant_type') === 'refresh_token') {
      const r = await authDb.query('update auth.refresh_tokens set revoked = true where token = $1 and not revoked returning user_id', [String(body.refresh_token || '')]);
      if (!r.rows[0]) return E(400, 'refresh_token_not_found', 'Invalid Refresh Token: Refresh Token Not Found');
      const u = (await authDb.query('select * from auth.users where id = $1', [r.rows[0].user_id])).rows[0];
      if (!u) return E(400, 'refresh_token_not_found', 'Invalid Refresh Token: Refresh Token Not Found');
      return { status: 200, body: await session(u) };
    }
    if (req.method === 'POST' && p === '/otp') {
      if (!emailOk(body.email)) return E(400, 'validation_failed', 'Unable to validate email address: invalid format');
      const email = body.email.toLowerCase();
      let u = (await authDb.query('select * from auth.users where email = $1', [email])).rows[0];
      if (!u && body.create_user === false) return E(422, 'otp_disabled', 'Signups not allowed for otp');
      if (!u) u = (await authDb.query('insert into auth.users (email) values ($1) returning *', [email])).rows[0];
      await mailLink(u, 'magiclink', q.get('redirect_to'));
      return { status: 200, body: {} };
    }
    if (p === '/user' || p === '/logout') {
      const v = verify(bearer);
      if (v.err) return E(403, 'bad_jwt', v.err === 'expired' ? 'invalid JWT: token is expired' : 'invalid JWT');
      const u = (await authDb.query('select * from auth.users where id = $1', [v.claims.sub])).rows[0];
      if (!u) return E(403, 'user_not_found', 'User from sub claim in JWT does not exist');
      if (req.method === 'GET' && p === '/user') return { status: 200, body: userJson(u) };
      if (req.method === 'POST' && p === '/logout') { await authDb.query('update auth.refresh_tokens set revoked = true where user_id = $1', [u.id]); return { status: 204 }; }
    }
    return E(404, 'not_found', 'not a part of the stand-in');
  }

  /* one function call, as the caller's role, with the caller's claims: nothing here knows the row rules */
  async function runAs(role, claims, sqlText, params) {
    const c = await restDb.connect();
    try {
      await c.query('begin');
      await c.query("select set_config('role', $1, true), set_config('request.jwt.claims', $2, true)", [role, JSON.stringify(claims)]);
      const r = await c.query(sqlText, params || []);
      await c.query('commit');
      return r;
    } catch (e) { try { await c.query('rollback'); } catch (e2) { } throw e; } finally { c.release(); }
  }
  async function rest(req, url, body, bearer) {
    const m = /^\/rest\/v1\/rpc\/([a-z_][a-z0-9_]*)$/.exec(url.pathname);
    if (!m || req.method !== 'POST') return { status: 404, body: { code: 'PGRST125', message: 'Invalid path specified in request URL', details: null, hint: null } };
    let role = 'anon', claims = { role: 'anon' };
    if (bearer && bearer !== KEY) {
      const v = verify(bearer);
      if (v.err === 'expired') return { status: 401, body: { code: 'PGRST303', message: 'JWT expired', details: null, hint: null } };
      if (v.err) return { status: 401, body: { code: 'PGRST301', message: 'JWSError JWSInvalidSignature', details: null, hint: null } };
      role = v.claims.role === 'authenticated' ? 'authenticated' : 'anon'; claims = v.claims;
    }
    const keys = Object.keys(body || {});
    if (keys.some(k => !/^[a-z_][a-z0-9_]*$/.test(k))) return { status: 400, body: { code: 'PGRST100', message: 'bad argument name', details: null, hint: null } };
    const args = keys.map((k, i) => '"' + k + '" := $' + (i + 1)).join(', ');
    const vals = keys.map(k => { const v = body[k]; return v === null || v === undefined ? null : typeof v === 'object' ? JSON.stringify(v) : String(v); });
    try {
      const r = await runAs(role, claims, 'select public."' + m[1] + '"(' + args + ') as r', vals);
      return { status: 200, body: r.rows[0].r, role: role };
    } catch (e) {
      const code = e.code || 'XX000';
      const status = code === '42501' ? (role === 'anon' ? 401 : 403) : code === '42883' ? 404 : (code === 'P0001' || code.slice(0, 2) === '22') ? 400 : code.slice(0, 2) === '23' ? 409 : 500;
      return { status: status, role: role, body: { code: code === '42883' ? 'PGRST202' : code, message: code === '42883' ? 'Could not find the function public.' + m[1] + ' in the schema cache' : e.message, details: e.detail || null, hint: e.hint || null } };
    }
  }

  const server = http.createServer((req, res) => {
    const chunks = [];
    req.on('data', d => chunks.push(d));
    req.on('end', async () => {
      const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info, prefer', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' };
      const send = (o) => { const h = Object.assign({}, cors, o.headers || {}); let out = ''; if (o.body !== undefined) { h['Content-Type'] = 'application/json; charset=utf-8'; out = JSON.stringify(o.body); } res.writeHead(o.status, h); res.end(out); };
      try {
        const url = new URL(req.url, base);
        if (req.method === 'OPTIONS') return send({ status: 204 });
        let body = {}; const raw = Buffer.concat(chunks).toString('utf8');
        if (raw) { try { body = JSON.parse(raw); } catch (e) { return send({ status: 400, body: { code: 400, error_code: 'bad_json', msg: 'bad JSON' } }); } }
        const bearer = (/^Bearer\s+(.+)$/i.exec(req.headers.authorization || '') || [])[1] || '';
        const entry = { method: req.method, path: url.pathname, at: Date.now() }; log.push(entry);
        if (url.pathname === '/__test/outbox') return send({ status: 200, body: { links: outbox.filter(o => !url.searchParams.get('email') || o.email === url.searchParams.get('email').toLowerCase()) } });
        if (url.pathname === '/__test/expire' && req.method === 'POST') { gen++; return send({ status: 200, body: { ok: true } }); }
        if (url.pathname === '/__test/health') return send({ status: 200, body: { ok: true, db: dbName } });
        /* the email link is opened by a mail program: it carries no key. Everything else needs the public key. */
        const isLink = req.method === 'GET' && url.pathname === '/auth/v1/verify';
        if (!isLink && (req.headers.apikey || url.searchParams.get('apikey')) !== KEY) return send({ status: 401, body: { message: 'No API key found in request', hint: 'No `apikey` request header or url param was found.' } });
        if (url.pathname.indexOf('/auth/v1/') === 0) return send(await auth(req, url, body, bearer));
        if (url.pathname.indexOf('/rest/v1/') === 0) { const o = await rest(req, url, body, bearer); entry.role = o.role; return send(o); }
        send({ status: 404, body: { message: 'not a part of the stand-in' } });
      } catch (e) { send({ status: 500, body: { code: 500, msg: 'stand-in error: ' + e.message } }); }
    });
  });
  await new Promise((ok, bad) => { server.once('error', bad); server.listen(opt.port || 0, '127.0.0.1', ok); });
  base = 'http://127.0.0.1:' + server.address().port;

  return {
    url: base, key: KEY, port: server.address().port, db: dbName, cfg: cfg, notices: fresh.notices, log: log,
    admin: admin, runAs: runAs,
    outbox: email => outbox.filter(o => o.email === String(email).toLowerCase()),
    lastLink: (email) => { const l = outbox.filter(o => o.email === String(email).toLowerCase()); return l.length ? l[l.length - 1].link : null; },
    expireTokens: () => { gen++; },
    close: async () => { await new Promise(ok => { server.close(ok); if (server.closeAllConnections) server.closeAllConnections(); }); await authDb.end(); await restDb.end(); await admin.end(); if (opt.dropOnClose) await pg.dropDb(dbName); }
  };
}
module.exports = { createStandin };
