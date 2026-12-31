/* LOCAL STAND-IN: a real Postgres for the tests, kept under /dev/shm/app/pg (or NOVA_PG_DIR).
   ensure() starts the server when it is not running. freshDb(name) makes an empty database with the
   Supabase shapes and then applies tools/app/db/*.sql as the role "postgres", like the owner would. */
const fs = require('fs'), path = require('path'), cp = require('child_process');

const ROOT = process.env.NOVA_PG_DIR || '/dev/shm/app/pg';
const BIN = process.env.NOVA_PG_BIN || ['/usr/lib/postgresql/16/bin', '/usr/lib/postgresql/17/bin', '/usr/lib/postgresql/15/bin'].find(d => fs.existsSync(d + '/postgres')) || '';
const DATA = ROOT + '/data', SOCK = ROOT + '/sock';
const TOOLS = process.env.NOVA_NODETOOLS || '/dev/shm/app/nodetools';
const SUPER = 'supabase_admin';
const asRoot = process.getuid && process.getuid() === 0;

function sh(cmd, args, opt) { /* the database server refuses to run as root, so as root we run it as the user postgres */
  const a = asRoot ? ['-u', 'postgres', '--', cmd].concat(args) : args;
  return cp.spawnSync(asRoot ? 'runuser' : cmd, a, Object.assign({ encoding: 'utf8', cwd: '/' }, opt || {}));
}
function requirePg() {
  const tries = [() => require('pg'), () => require(TOOLS + '/node_modules/pg')];
  for (const t of tries) { try { return t(); } catch (e) { } }
  console.log('[standin] the node module "pg" is missing, installing it once into ' + TOOLS);
  fs.mkdirSync(TOOLS, { recursive: true });
  const r = cp.spawnSync('npm', ['--prefix', TOOLS, 'install', '--no-audit', '--no-fund', 'pg'], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error('could not install "pg": ' + (r.stderr || r.stdout));
  return require(TOOLS + '/node_modules/pg');
}
function running() { return sh(BIN + '/pg_ctl', ['-D', DATA, 'status']).status === 0; }

function ensure() {
  if (!BIN) throw new Error('no Postgres server programs found (looked in /usr/lib/postgresql/*/bin). Set NOVA_PG_BIN.');
  if (!fs.existsSync(DATA + '/PG_VERSION')) {
    fs.mkdirSync(ROOT, { recursive: true });
    if (asRoot) cp.spawnSync('chown', ['postgres', ROOT]);
    let r = sh(BIN + '/initdb', ['-D', DATA, '-U', SUPER, '-A', 'trust', '-E', 'UTF8', '--locale=C']);
    if (r.status !== 0) throw new Error('initdb failed: ' + r.stderr);
    fs.mkdirSync(SOCK, { recursive: true }); if (asRoot) cp.spawnSync('chown', ['postgres', SOCK]);
  }
  if (!running()) {
    /* no network port at all: only a socket file in our own folder */
    const r = sh(BIN + '/pg_ctl', ['-D', DATA, '-w', '-t', '30', '-l', ROOT + '/server.log', '-o', "-c listen_addresses='' -c unix_socket_directories='" + SOCK + "' -c fsync=off -c max_connections=60", 'start'], { stdio: 'ignore' });
    if (r.status !== 0) throw new Error('the database server did not start, see ' + ROOT + '/server.log');
  }
  return { host: SOCK };
}
function stop() { if (fs.existsSync(DATA + '/PG_VERSION') && running()) sh(BIN + '/pg_ctl', ['-D', DATA, '-m', 'fast', '-w', 'stop'], { stdio: 'ignore' }); }

function client(user, database) { const { Client } = requirePg(); return new Client({ host: SOCK, user: user, database: database }); }
function pool(user, database, max) { const { Pool } = requirePg(); return new Pool({ host: SOCK, user: user, database: database, max: max || 8 }); }

const ROLES = `
do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'service_role') then create role service_role nologin bypassrls; end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticator') then create role authenticator login noinherit; end if;
  if not exists (select 1 from pg_roles where rolname = 'supabase_auth_admin') then create role supabase_auth_admin login noinherit createrole; end if;
  if not exists (select 1 from pg_roles where rolname = 'postgres') then create role postgres login createdb createrole bypassrls; end if;
end $$;
grant anon, authenticated, service_role to authenticator;
`;

/* the .sql files of the app, in the order of their numbers */
function appSqlFiles() { const d = path.join(__dirname, '../../db'); return fs.readdirSync(d).filter(f => /\.sql$/.test(f)).sort().map(f => path.join(d, f)); }

async function freshDb(name, opt) {
  opt = opt || {};
  ensure();
  if (!/^[a-z0-9_]+$/.test(name)) throw new Error('bad database name');
  const notices = [];
  let c = client(SUPER, 'postgres'); await c.connect();
  await c.query(ROLES);
  await c.query('drop database if exists ' + name + ' with (force)');
  await c.query('create database ' + name);
  await c.query('grant create on database ' + name + ' to postgres');
  await c.end();
  c = client(SUPER, name); await c.connect();
  await c.query(fs.readFileSync(path.join(__dirname, '000_supabase_shapes.sql'), 'utf8'));
  await c.end();
  /* the app's own files run as "postgres": not a superuser, like the SQL editor of the real service */
  const times = opt.applyTimes || 1;
  for (let i = 0; i < times; i++) {
    c = client('postgres', name); c.on('notice', n => notices.push(n.severity + ': ' + n.message)); await c.connect();
    for (const f of (opt.files || appSqlFiles())) await c.query(fs.readFileSync(f, 'utf8'));
    await c.end();
  }
  return { name: name, notices: notices };
}
async function dropDb(name) { const c = client(SUPER, 'postgres'); await c.connect(); await c.query('drop database if exists ' + name + ' with (force)'); await c.end(); }

module.exports = { ensure, stop, running, client, pool, freshDb, dropDb, appSqlFiles, requirePg, SOCK, SUPER, ROOT };
