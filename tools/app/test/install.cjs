/* Install check: manifest, icons, service worker, offline start, and "never an old game after an update".
   Run: node tools/app/test/install.cjs [BASE]   (BASE default http://127.0.0.1:8765, a plain file server on public/) */
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const BASE = process.argv[2] || 'http://127.0.0.1:8765'; let pass = 0, fail = 0; const lines = [];
function ok(c, n, x) { c ? pass++ : fail++; const l = (c ? 'PASS ' : 'FAIL ') + n + (x ? '  ' + x : ''); lines.push(l); console.log(l); }
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage();
  await p.goto(BASE + '/app/'); await p.waitForSelector('.kid.home');
  const href = await p.getAttribute('link[rel=manifest]', 'href'); const mu = new URL(href, BASE + '/app/'); const m = await (await fetch(mu)).json();
  ok(m.name && m.short_name && m.short_name.length <= 12, 'manifest has a name and a short name');
  const start = new URL(m.start_url, mu), scope = new URL(m.scope, mu);
  ok(start.pathname.indexOf(scope.pathname) === 0, 'start address is inside the scope', start.pathname + ' in ' + scope.pathname);
  ok((await fetch(start)).ok, 'start address answers');
  ok(['fullscreen', 'standalone', 'minimal-ui'].includes(m.display), 'opens without the browser bars', m.display);
  ok(/portrait/.test(m.orientation), 'portrait on phones', m.orientation);
  ok(!!m.background_color && !!m.theme_color, 'splash colours set');
  for (const want of ['192x192', '512x512']) { const ic = m.icons.find(i => i.sizes === want && /any|^$/.test(i.purpose || '')); let good = false, got = '';
    if (ic) { const r = await fetch(new URL(ic.src, mu)); const buf = Buffer.from(await r.arrayBuffer()); got = buf.readUInt32BE(16) + 'x' + buf.readUInt32BE(20); good = r.ok && got === want && buf.slice(1, 4).toString() === 'PNG'; }
    ok(good, 'icon ' + want + ' is a real PNG of that size', got); }
  ok(m.icons.some(i => /maskable/.test(i.purpose || '')), 'a maskable icon (Android adaptive icons)');
  const sw = await p.evaluate(() => navigator.serviceWorker.ready.then(r => ({ scope: r.scope, state: (r.active || {}).state, url: (r.active || {}).scriptURL })));
  ok(/\/app\/$/.test(sw.scope), 'service worker is registered for /app/ only', sw.scope);
  await p.waitForTimeout(1500); await p.reload(); await p.waitForSelector('.kid.home');
  ok(await p.evaluate(() => !!navigator.serviceWorker.controller), 'the page is controlled by the service worker after a reload');
  await ctx.setOffline(true); let off = true; try { await p.reload({ timeout: 8000 }); await p.waitForSelector('.kid.home', { timeout: 6000 }); } catch (e) { off = false; }
  ok(off, 'offline: the start address opens (installable needs this)');
  const offStart = await p.evaluate(u => fetch(u).then(r => r.ok, () => false), start.pathname + start.search); ok(offStart, 'offline: the installed start address (with ?src=installed) answers');
  await ctx.setOffline(false);
  /* a game file changes on the server: the app must get the new one, and the worker must not have kept any game file */
  const keys = await p.evaluate(async () => { const out = []; for (const k of await caches.keys()) for (const r of await (await caches.open(k)).keys()) out.push(new URL(r.url).pathname); return out; });
  ok(keys.length > 5 && keys.every(k => k.indexOf('/app/') === 0), 'the device cache holds only files of /app/ (no game file)', keys.filter(k => k.indexOf('/app/') !== 0).join(','));
  let n = 0; await ctx.route('**/n3d/live/home.json*', r => { n++; r.fulfill({ contentType: 'application/json', body: JSON.stringify({ version: n }) }); });
  const v1 = await p.evaluate(() => fetch('../n3d/live/home.json').then(r => r.json())), v2 = await p.evaluate(() => fetch('../n3d/live/home.json').then(r => r.json()));
  ok(v1.version === 1 && v2.version === 2, 'a game file is asked from the network every time (new file after an update)', JSON.stringify([v1, v2]));
  const outside = []; p.on('request', r => { if (new URL(r.url()).origin !== new URL(BASE).origin) outside.push(r.url()); }); await p.reload(); await p.waitForSelector('.kid.home'); await p.waitForTimeout(800);
  ok(!outside.length, 'the shell asks no other company for anything', outside.slice(0, 2).join(','));
  ok(!(await ctx.cookies()).length, 'no cookies');
  await b.close(); lines.push('', 'TOTAL ' + pass + ' passed, ' + fail + ' failed'); fs.writeFileSync(path.join(__dirname, 'results/install.txt'), lines.join('\n') + '\n'); console.log(lines[lines.length - 1]); process.exit(fail ? 1 : 0);
})();
