/* The Account screens in a real browser against the LOCAL stand-in of the service (never the live one):
   device A makes an account (email link), says yes, adds its play; device B signs in and sees the same; B deletes everything; A is told.
   Run: node tools/app/test/account.cjs [BASE] [OUTDIR]   (BASE = a file server on public/, default http://127.0.0.1:8765)
   Every request to the live service is blocked and counted: the count must be 0. */
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'); const { spawn } = require('child_process');
const BASE = process.argv[2] || 'http://127.0.0.1:8765', OUT = process.argv[3] || path.join(__dirname, '../shots/account'), PORT = 54399, API = 'http://127.0.0.1:' + PORT, KEY = 'sb_publishable_standin_local_only';
let pass = 0, fail = 0; const lines = []; function ok(c, n, x) { c ? pass++ : fail++; const l = (c ? 'PASS ' : 'FAIL ') + n + (x ? '  ' + x : ''); lines.push(l); console.log(l); }
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = spawn('node', [path.join(__dirname, 'standin/start.cjs')], { env: Object.assign({}, process.env, { NOVA_STANDIN_PORT: String(PORT) }), stdio: 'ignore' });
  for (let i = 0; i < 60; i++) { try { if ((await fetch(API + '/__test/health')).ok) break; } catch (e) { } await sleep(1000); }
  const b = await chromium.launch(); let live = 0; const email = 'grownup' + Date.now() + '@example.test', pw = 'a-long-test-password-9';
  async function device(name) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
    await ctx.addInitScript(([u, k]) => { window.NOVA_APP_CONFIG_TEST = { url: u, key: k }; }, [API, KEY]);
    await ctx.route(u => /lovable\.cloud|supabase\.co/.test(u.hostname), r => { live++; r.abort(); });
    const p = await ctx.newPage(); p.name = name; p.sent = []; p.on('request', r => { if (r.url().indexOf(API) === 0 && !/__test/.test(r.url())) p.sent.push(r.method() + ' ' + new URL(r.url()).pathname); });
    return p;
  }
  async function gate(p) { const q = await p.evaluate(() => { const g = document.querySelector('.gate .q span'); return g ? g.textContent : ''; }); if (!q) return; const m = /(\d+) \D+ (\d+)/.exec(q); for (const ch of String(+m[1] * +m[2])) await p.click('.gate [data-k="' + ch + '"]'); await p.click('.gate [data-k="ok"]'); await p.waitForSelector('.grown'); }
  async function account(p) { await p.evaluate(() => { location.hash = 'g/account'; }); await p.waitForTimeout(300); if (await p.$('.gate')) await gate(p); await p.waitForSelector('.grown'); }
  const shot = (p, n) => p.waitForTimeout(300).then(() => p.screenshot({ path: path.join(OUT, n + '.jpg'), type: 'jpeg', quality: 72 }));
  const play = (p, game, min, counts) => p.evaluate(([g, m, c]) => { const M = window.NovaMemory, id = M.startSession({ game: g, friend: 'nova' }); M.endSession(id, { minutes: m, finished: true, counts: c }); }, [game, min, counts]);

  /* ---- device A: plays first with no account. Nothing may be sent. ---- */
  const A = await device('A'); await A.goto(BASE + '/app/?account=1'); await A.waitForSelector('.kid.home');
  await A.evaluate(() => { const M = window.NovaMemory; M.renameChild(M.activeChild().id, 'Mika', 'sun'); }); await play(A, 't-up', 3, { knees: 8 }); await play(A, 't-freeze', 2, { freeze: 2 });
  await A.waitForTimeout(3500); ok(A.sent.length === 0, 'A: play without an account sends nothing', A.sent.join(','));
  await account(A); const txt = await A.textContent('.grown .body'); ok(/What an account stores/.test(txt) && /Never stored/.test(txt), 'A: the words about what is stored come before the form'); await shot(A, 'a1-account-signed-out');
  await A.fill('[data-f=email]', email); await A.fill('[data-f=pw]', pw); await A.click('[data-acc=up]'); await A.waitForFunction(() => /Check your email/.test(document.querySelector('[data-accmsg]').textContent), null, { timeout: 15000 }).catch(() => { });
  ok(/Check your email/.test(await A.textContent('[data-accmsg]')), 'A: after "Make an account" the app asks to confirm by email', await A.textContent('[data-accmsg]')); await shot(A, 'a2-check-email');
  const box = await (await fetch(API + '/__test/outbox?email=' + encodeURIComponent(email))).json(); const link = box.links[box.links.length - 1];
  ok(link && /\/app\/\?account=1/.test(link.redirectAsked), 'A: the email link is asked to return to /app/?account=1', link && link.redirectAsked);
  await A.goto(link.link); await A.waitForSelector('.grown, .gate', { timeout: 20000 }); if (await A.$('.gate')) await gate(A); await A.waitForTimeout(800);
  ok(/access_token/.test(A.url()) === false, 'A: the sign-in token is taken out of the address bar', A.url().slice(0, 80));
  ok(/Store saved play in your account\?/.test(await A.textContent('.grown .body')), 'A: back from the link, the app asks for the yes before anything is stored'); await shot(A, 'a3-consent');
  ok(!A.sent.some(s => /nova_app_push/.test(s)), 'A: no play was sent before the yes', A.sent.filter(s => /rpc/.test(s)).join(','));
  await A.click('[data-acc=yes]'); await A.waitForFunction(() => /Add the play on this device|Saved to your account/.test(document.querySelector('.grown .body').textContent), null, { timeout: 15000 });
  ok(/Add the play on this device/.test(await A.textContent('.grown .body')), 'A: a device that already has play is asked before it is added'); await shot(A, 'a4-merge-question');
  ok(!A.sent.some(s => /nova_app_push/.test(s)), 'A: still nothing sent before that answer');
  await A.click('[data-acc=merge1]'); await A.waitForFunction(() => /Saved to your account/.test(document.querySelector('.grown .body').textContent), null, { timeout: 20000 }).catch(() => { });
  ok(/Saved to your account/.test(await A.textContent('.grown .body')), 'A: "Saved to your account" after the yes', (await A.textContent('.grown .body')).slice(0, 120)); await shot(A, 'a5-synced');

  /* ---- device B: signs in with the password, sees A's play ---- */
  const B = await device('B'); await B.goto(BASE + '/app/?account=1'); await B.waitForSelector('.kid.home'); await account(B);
  await B.fill('[data-f=email]', email); await B.fill('[data-f=pw]', 'wrong-password-1'); await B.click('[data-acc=in]'); await B.waitForTimeout(1500);
  ok(/Sign in or make an account/.test(await B.textContent('.grown .body')) && (await B.textContent('[data-accmsg]')).length > 5, 'B: a wrong password is refused with plain words', await B.textContent('[data-accmsg]'));
  await B.fill('[data-f=pw]', pw); await B.click('[data-acc=in]'); await B.waitForFunction(() => /Saved to your account|Your account/.test(document.querySelector('.grown .body').textContent), null, { timeout: 20000 }).catch(() => { });
  await B.waitForFunction(() => window.NovaMemory.sessions().length === 2, null, { timeout: 20000 }).catch(() => { });
  if (process.env.DBG) console.log('B state', JSON.stringify(await B.evaluate(async () => ({ st: window.NovaSync.state(), r: await window.NovaSync.syncNow(), n: window.NovaMemory.sessions().length, dump: window.NovaMemory.dump().children }))));
  const bs = await B.evaluate(() => ({ n: window.NovaMemory.sessions().length, kids: window.NovaMemory.children().map(c => c.nick) }));
  ok(bs.n === 2 && bs.kids.join() === 'Mika', 'B: the second device shows the same child and games', JSON.stringify(bs)); await B.evaluate(() => { location.hash = 'g/week'; }); await shot(B, 'b1-week-from-account');
  /* both play offline-ish, then sync in turn: nothing is lost */
  await play(B, 't-energy', 4, { energy: 5 }); await play(A, 't-wave3', 3, { wave: 2 });
  await B.evaluate(() => window.NovaSync.syncNow()); await A.evaluate(() => window.NovaSync.syncNow()); await B.evaluate(() => window.NovaSync.syncNow());
  const na = await A.evaluate(() => window.NovaMemory.sessions().length), nb = await B.evaluate(() => window.NovaMemory.sessions().length);
  ok(na === 4 && nb === 4, 'A and B: after both played and synced, both have all 4 games', na + ' / ' + nb);
  /* export holds the account copy */
  const ex = await B.evaluate(() => window.NovaSync.exportAll()); ok(ex.ok && ex.data.database.sessions.length === 4 && ex.data.database.children.length === 1, 'B: the download from the account holds everything', JSON.stringify(ex.data && { s: ex.data.database.sessions.length }));
  /* ---- B deletes everything: account, rows, device ---- */
  await B.evaluate(() => { location.hash = 'g/data'; }); await B.waitForSelector('[data-del=all]'); await shot(B, 'b2-your-data'); await B.click('[data-del=all]'); await B.click('[data-del=all]');
  await B.waitForFunction(() => /Deleted: this device and the account/.test((document.querySelector('[data-delmsg]') || {}).textContent || ''), null, { timeout: 20000 }).catch(() => { });
  const after = await B.evaluate(() => ({ msg: (document.querySelector('[data-delmsg]') || {}).textContent, n: window.NovaMemory.sessions().length, auth: localStorage.getItem('nova.app.auth.v1'), sync: localStorage.getItem('nova.app.sync.v1'), signed: window.NovaSync.state().signedIn }));
  ok(/Deleted/.test(after.msg) && after.n === 0 && !after.auth && !after.signed, 'B: delete everything empties the device and signs out', JSON.stringify(after)); await shot(B, 'b3-deleted');
  const again = await B.evaluate(([e, p]) => window.NovaSync.signIn(e, p), [email, pw]); ok(!again.ok, 'the deleted account can not sign in again', JSON.stringify(again).slice(0, 100));
  /* ---- A is told, and keeps its play ---- */
  await A.evaluate(() => window.NovaSync.syncNow()); await A.evaluate(() => { location.hash = 'g/account'; }); await A.waitForTimeout(800);
  const at = await A.textContent('.grown .body'), an = await A.evaluate(() => window.NovaMemory.sessions().length);
  ok(/account was deleted|signed out/i.test(at) && an === 4, 'A: is told the account is gone and keeps the play on the device', at.slice(0, 90) + ' | ' + an); await shot(A, 'a6-account-gone');
  ok(live === 0, 'no request reached the live service', String(live));
  await b.close(); srv.kill(); spawn('node', [path.join(__dirname, 'standin/stop.cjs')], { stdio: 'ignore' });
  lines.push('', 'TOTAL ' + pass + ' passed, ' + fail + ' failed', 'Not tested here: the live sign-in service, real email, a real phone.'); fs.writeFileSync(path.join(__dirname, 'results/account.txt'), lines.join('\n') + '\n'); console.log('TOTAL ' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('CRASH', e); process.exit(2); });
