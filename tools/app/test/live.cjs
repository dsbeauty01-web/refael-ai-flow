/* The LIVE address, read only: does the app open, does anything leave the device without an account, does the host's visitor script run?
   Run: node tools/app/test/live.cjs [BASE]   (default https://refael-ai-flow.lovable.app). Every request that is not a plain GET is counted and then blocked,
   so this test itself sends nothing (a HEAD is a GET without the body and is let through). No account is made. */
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const BASE = process.argv[2] || 'https://refael-ai-flow.lovable.app'; let pass = 0, fail = 0; const lines = [];
function ok(c, n, x) { c ? pass++ : fail++; const l = (c ? 'PASS ' : 'FAIL ') + n + (x ? '  ' + x : ''); lines.push(l); console.log(l); }
(async () => {
  const px = process.env.HTTPS_PROXY || process.env.https_proxy;
  const b = await chromium.launch({ proxy: px ? { server: px } : undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const posts = [], kit = [], outside = [], refused = [];
  await ctx.route('**/*', r => { const q = r.request(), u = new URL(q.url());
    if (/__l5e/.test(u.pathname)) kit.push(q.method() + ' ' + u.pathname.slice(0, 40) + ' from ' + (q.frame().url().indexOf('/n3d/') > 0 ? 'game' : 'app'));
    if (u.origin !== BASE && !/cdn\.jsdelivr\.net/.test(u.hostname)) outside.push(u.origin);
    if (q.method() !== 'GET' && q.method() !== 'HEAD') { posts.push(q.method() + ' ' + u.origin + u.pathname.slice(0, 50) + ' from ' + (q.frame().url().indexOf('/n3d/') > 0 ? 'game' : 'app')); return r.abort(); } r.continue(); });
  const p = await ctx.newPage(); p.on('console', m => { if (/Content Security Policy|Refused/.test(m.text())) refused.push(m.text().slice(0, 160)); });
  await p.goto(BASE + '/app/', { waitUntil: 'load', timeout: 60000 }); await p.waitForSelector('.kid.home', { timeout: 30000 });
  ok(/b\d+/.test(await p.evaluate(() => window.NovaApp.BUILD)), 'live app opens', await p.evaluate(() => window.NovaApp.BUILD));
  await p.waitForTimeout(2500); const ban = await p.evaluate(() => [...document.getElementById('banners').children].map(d => d.textContent)); ok(!ban.length, 'live home: no red banner', ban.join(' | ')); await p.screenshot({ path: path.join(__dirname, '../shots/live-home.jpg'), type: 'jpeg', quality: 75 });
  for (const h of ['friends', 'home', 'games', 'book', 'home']) { await p.evaluate(x => { location.hash = x; }, h); await p.waitForTimeout(500); await p.mouse.click(195, 300); }
  await p.waitForTimeout(6000);
  const kitApp = kit.filter(k => / from app$/.test(k)); const sent = posts.filter(k => / from app$/.test(k));
  ok(kitApp.filter(k => /^GET/.test(k)).length === 0 || refused.some(t => /__l5e/.test(t)), 'app pages: the host\'s visitor script is refused by the page\'s content rule (it does not run)', kitApp.slice(0, 3).join(' | ') + ' ' + refused.slice(0, 1).join(''));
  ok(sent.length === 0, 'app pages: nothing is sent (no request other than plain GET) while tapping around', sent.slice(0, 4).join(' | '));
  const badge = await p.evaluate(() => { const e = document.getElementById('lovable-badge'); return !!(e && e.getBoundingClientRect().width); }); lines.push('INFO the site builder\'s badge is shown on the app page: ' + badge + ' (the owner can switch it off on a paid plan; we do not hide it)');
  lines.push('INFO cookies on the live address: ' + (await ctx.cookies()).map(c => c.name).join(', '));
  /* one game inside the app, camera "no" */
  await p.evaluate(() => { NovaMemory.setSettings({ camera: 'no', capMin: 0 }); location.hash = 'games'; }); await p.waitForSelector('[data-play="t-up"]'); const n0 = posts.length; await p.click('[data-play="t-up"]');
  let ready = true; try { await p.waitForFunction(() => { const f = document.querySelector('#stage iframe'); return f && f.contentWindow.ready === true; }, null, { timeout: 150000 }); } catch (e) { ready = false; }
  ok(ready, 'a live game opens inside the live app');
  if (ready) { const fr = p.frameLocator('#stage iframe'); await fr.locator('#nocam').click({ timeout: 8000 }).catch(() => { }); for (let i = 0; i < 6; i++) { await p.waitForTimeout(4000); await p.mouse.click(200, 500 + i * 20); } }
  const gSent = posts.slice(n0).filter(k => / from game$/.test(k));
  ok(gSent.length === 0, 'inside a game opened from the app: nothing is sent while playing for about 25 s', gSent.length + ' tries: ' + gSent.slice(0, 3).join(' | '));
  lines.push('INFO host script requests seen from the game frame (a GET of the script file itself is not a report): ' + kit.filter(k => / from game$/.test(k)).join(' | '));
  const seen = await p.evaluate(() => { const d = document.querySelector('#stage iframe').contentDocument; return ['nlog', 'copen', 'lmic', 'dhome', 'nsheet'].filter(id => { const e = d.getElementById(id); return e && e.getClientRects().length; }); });
  ok(seen.length === 0, 'inside the game: no log, film, typing or microphone button is shown', seen.join(','));
  ok(outside.filter(o => !/lovable\.app$/.test(new URL(o).hostname)).length === 0, 'no other company is asked for anything (besides the two code libraries of the games)', [...new Set(outside)].join(','));
  await p.screenshot({ path: path.join(__dirname, '../shots/live-game.jpg'), type: 'jpeg', quality: 70 }).catch(() => { });
  await b.close(); lines.push('', 'TOTAL ' + pass + ' passed, ' + fail + ' failed'); fs.writeFileSync(path.join(__dirname, 'results/live.txt'), 'Live address ' + BASE + ', ' + new Date().toISOString() + '\n' + lines.join('\n') + '\n'); console.log(lines.filter(l => /^INFO/.test(l)).join('\n')); console.log('TOTAL ' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('CRASH', String(e).slice(0, 300)); process.exit(2); });
