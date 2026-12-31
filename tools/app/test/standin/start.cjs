/* One command starts the stand-in:   node tools/app/test/standin/start.cjs   (port 54399, or NOVA_STANDIN_PORT)
   It starts the local Postgres when needed, makes a fresh database "nova_standin" with the Supabase
   shapes, applies tools/app/db/*.sql and listens on http://127.0.0.1:54399 until Ctrl+C.
   NOVA_STANDIN_KEEP=1 keeps the database of the last run. NOVA_STANDIN_CONFIRM=0 turns "confirm email" off. */
const { createStandin } = require('./server.cjs');
(async () => {
  const s = await createStandin({ port: +(process.env.NOVA_STANDIN_PORT || 54399), fresh: process.env.NOVA_STANDIN_KEEP !== '1', confirmEmail: process.env.NOVA_STANDIN_CONFIRM !== '0' });
  s.notices.filter(n => /nova_app:/.test(n)).forEach(n => console.log('[standin] ' + n));
  console.log('[standin] ready: ' + s.url + '   public key: ' + s.key);
  console.log('[standin] open the app with  ?account=1&api=' + s.url + '  (works only from a localhost page)');
  console.log('[standin] mail is not sent. See the links at ' + s.url + '/__test/outbox?email=you@example.com');
  const bye = async () => { try { await s.close(); } catch (e) { } process.exit(0); };
  process.on('SIGINT', bye); process.on('SIGTERM', bye);
})().catch(e => { console.error('[standin] did not start: ' + e.message); process.exit(1); });
