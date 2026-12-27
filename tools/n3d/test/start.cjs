// START SCREEN in real time (fix lane): saves every picture the browser really presents from page open until 4 s after ready (CDP screencast).
//   PORT=8988 node start.cjs [page] [WxH] [tag]   then look at the last pictures: she must stand in her rest pose, hair settled, from the first one.
const L = require('./lib.cjs'), fs = require('fs');
(async () => { const [c = 't-wave', size = '390x844', tag = 'cast', extra = ''] = process.argv.slice(2); const dir = `${process.env.OUT || '/dev/shm/out/fix/start'}/${tag}`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const [w, h] = size.split('x').map(Number), b = await L.browser(), ctx = await b.newContext({ viewport: { width: w, height: h } }), p = await ctx.newPage(), cdp = await ctx.newCDPSession(p); let n = 0; const T = [], t0 = Date.now();
  await p.route('**/npm/three@0.188.0/**', r => r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync('/dev/shm/t/package/' + r.request().url().split('three@0.188.0/')[1]) }));
  cdp.on('Page.screencastFrame', async f => { const i = n++; fs.writeFileSync(`${dir}/${String(i).padStart(3, '0')}.jpg`, Buffer.from(f.data, 'base64')); T.push(Date.now() - t0); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => { }); });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 60, everyNthFrame: 1 });
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8988}/site/play.html?voice=off&c=${c}${extra}`); await p.waitForFunction('window.ready === true', null, { timeout: 120000 }); const tr = Date.now() - t0; await p.waitForTimeout(4000);
  await cdp.send('Page.stopScreencast'); console.log(JSON.stringify({ frames: n, ready: tr, T })); await ctx.close(); await L.closeBrowser(); })();
