// Old wave pages must look the same: /site against /before (an older copy of public/n3d), robot play, same seed and clock, stills compared pixel by pixel.
//   PORT=8721 node same.cjs [page ...]      default: wave wave2 wave-x; play:t-up = a page of play.html; SELF=1 = the old copy against itself (how much a page changes by itself)
const { chromium } = require('playwright'), fs = require('fs'), crypto = require('crypto'), PORT = process.env.PORT || 8721, pages = process.argv.slice(2).length ? process.argv.slice(2) : ['wave', 'wave2', 'wave-x'];
async function run(site, c, view) {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: view }), out = [];
  await p.addInitScript(() => { let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; });
  await p.route('**/npm/three@0.188.0/**', r => r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync('/dev/shm/t/package/' + r.request().url().split('three@0.188.0/')[1]) }));
  await p.goto(`http://127.0.0.1:${PORT}/${site}/${c.startsWith('play:') ? 'play' : 'live'}.html?film=1&voice=off&bot=1&c=${c.replace('play:', '')}`); await p.waitForFunction('window.ready', null, { timeout: 60000 }); await p.addStyleTag({ content: '*{transition:none!important;animation:none!important}' });
  await p.evaluate(() => { performance.now = () => __n.now * 1000 + 1e5; return begin(false); }); await p.waitForTimeout(200);
  for (const t of [8, 14, 24, 40, 62, 95, 120, 150]) { await p.evaluate(t => { const R = __n.renderer.render; __n.renderer.render = () => { }; while (__n.now < t && P.n !== 'done') step(1 / 30); __n.renderer.render = R; step(1e-4); }, t); out.push(crypto.createHash('md5').update(await p.screenshot()).digest('hex')); }
  out.push(JSON.stringify(await p.evaluate('[window.STEPS, window.WAVE]'))); await b.close(); return out;
}
(async () => { for (const c of pages) for (const view of [{ width: 390, height: 844 }, { width: 1280, height: 720 }]) { const a = await run('before', c, view), s = await run(process.env.SELF ? 'before' : 'site', c, view), n = a.filter((x, i) => x === s[i]).length; console.log(`${c} ${view.width}x${view.height}: ${n - (a[8] === s[8])} of 8 stills identical, steps ${a[8] === s[8] ? 'identical' : 'DIFFERENT'}`); } })();
