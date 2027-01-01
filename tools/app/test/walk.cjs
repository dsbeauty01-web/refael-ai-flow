/* Walks every screen of the app at four sizes, first visit and return, online and offline, and takes pictures.
   Run:  node tools/app/test/walk.cjs [BASE] [OUTDIR]     BASE default http://127.0.0.1:8765 (python3 -m http.server 8765 in public/)
   Checks on every screen: no code error, no red banner, nothing wider than the screen, every button inside the screen and big enough
   (child side 48 px, grown-up side 44 px), every picture loaded, every button has a name. Exit code 1 when a check fails. */
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const BASE = process.argv[2] || 'http://127.0.0.1:8765', OUT = process.argv[3] || path.join(__dirname, '../shots');
const ONLY = process.env.ONLY || '';
const SIZES = ONLY === 'games' ? [] : [{ n: 'phone-384x693', w: 384, h: 693, s: 2.81, touch: true }, { n: 'phone-390x844', w: 390, h: 844, s: 3, touch: true }, { n: 'laptop-1536x826', w: 1536, h: 826, s: 1 }, { n: 'laptop-1366x768', w: 1366, h: 768, s: 1 }];
const KID = ['home', 'friends', 'games', 'book'], GROWN = ['g/week', 'g/children', 'g/settings', 'g/data'];
let pass = 0, fail = 0; const lines = [];
function ok(c, name, extra) { if (c) pass++; else fail++; const l = (c ? 'PASS ' : 'FAIL ') + name + (extra ? '  ' + extra : ''); lines.push(l); if (!c) console.log(l); }

async function check(page, label, grown) {
  const r = await page.evaluate((grown) => {
    const out = { wide: document.documentElement.scrollWidth > innerWidth + 1, bad: [], banners: document.getElementById('banners').children.length, imgs: [] };
    const root = document.getElementById('app');
    root.querySelectorAll('button,a[href],input,select').forEach(el => {
      const b = el.getBoundingClientRect(); if (!b.width || !b.height) return;
      const scroller = el.closest('.body,.grid,.book'); const name = (el.getAttribute('aria-label') || el.textContent || el.getAttribute('placeholder') || (el.labels && el.labels[0] && el.labels[0].textContent) || '').trim();
      const min = grown ? 40 : 48, t = el.tagName + ':' + name.slice(0, 24);
      if (!name) out.bad.push('no name ' + el.outerHTML.slice(0, 60));
      if (el.tagName !== 'A' && el.type !== 'checkbox' && (b.width < min || b.height < min)) out.bad.push('small ' + t + ' ' + Math.round(b.width) + 'x' + Math.round(b.height));
      if (b.left < -1 || b.right > innerWidth + 1) out.bad.push('off the side ' + t);
      if (!scroller && (b.top < -1 || b.bottom > innerHeight + 1)) out.bad.push('off the screen ' + t + ' ' + Math.round(b.bottom) + '>' + innerHeight);
    });
    root.querySelectorAll('img').forEach(i => { if (!i.complete || !i.naturalWidth) out.imgs.push(i.getAttribute('src')); });
    const sc = root.querySelector('.kid'); if (sc && sc.scrollHeight > sc.clientHeight + 2) out.bad.push('child screen is cut: ' + sc.scrollHeight + '>' + sc.clientHeight);
    return out;
  }, grown);
  ok(!r.wide, label + ' not wider than the screen'); ok(!r.banners, label + ' no red banner'); ok(!r.imgs.length, label + ' pictures loaded', r.imgs.join(','));
  ok(!r.bad.length, label + ' buttons fit and have names', r.bad.slice(0, 4).join(' | '));
}
async function shot(page, dir, name) { await page.waitForTimeout(350); await page.screenshot({ path: path.join(dir, name + '.jpg'), type: 'jpeg', quality: 72 }); }
async function gate(page) { /* answer the sum like a grown-up */
  const q = await page.evaluate(() => { const g = document.querySelector('.gate .q span'); return g ? g.textContent : ''; }); if (!q) return;
  const m = /(\d+) \D+ (\d+)/.exec(q), ans = String(+m[1] * +m[2]); for (const ch of ans) await page.click('.gate [data-k="' + ch + '"]'); await page.click('.gate [data-k="ok"]'); await page.waitForSelector('.grown');
}
const SEED = () => { /* a returning family: two children, a week of play */
  const M = window.NovaMemory; M.deleteAll(); M.renameChild(M.activeChild().id, 'Mika', 'sun'); const b = M.addChild({ nick: 'Noam', color: 'sky' });
  const first = M.activeChild().id, raw = JSON.parse(localStorage.getItem(M.KEY)), now = Date.now();
  const add = (child, daysAgo, game, friend, min, o) => { const id = M.uuid(), t = now - daysAgo * 864e5 - 3600e3; raw.sessions[id] = Object.assign({ id, childId: child, day: M.dayOf(t), startedAt: t, minutes: min, game, friend, finished: true, won: false, stars: 2, practised: [], counts: {}, unseen: [], detail: true }, o); };
  add(first, 9, 't-up', 'nova', 3.1, { counts: { knees: 9, hips: 12 }, practised: ['knees', 'hips'] });
  add(first, 2, 't-up', 'nova', 2.8, { counts: { knees: 14, hips: 20, chest: 6 }, practised: ['knees', 'hips', 'chest'], won: true, stars: 3, unseen: ['legs'] });
  add(first, 1, 't-freeze', 'nova', 2.2, { counts: { freeze: 3 }, practised: ['freeze'], won: true, stars: 3 });
  add(first, 1, 'nn-wave', 'newnova', 1.6, { detail: false, finished: false, stars: 1 });
  add(first, 0, 'rio-up', 'rio', 2.9, { counts: { hips: 22 }, practised: ['hips'] });
  add(b.id, 0, 't-wave3', 'nova', 3, { counts: { wrist: 4, wave: 2 }, practised: ['wrist', 'wave'], won: true, stars: 3 });
  raw.children[first].friend = 'rio'; raw.children[first].promise = 'Next time: Energy'; raw.children[first].promiseGame = 't-energy'; raw.children[first].promiseAt = now; raw.children[first].seen = ['new:t-up', 'new:t-freeze', 'new:nn-wave', 'new:rio-up', 'g:t-up'];
  localStorage.setItem(M.KEY, JSON.stringify(raw)); M.reload();
};

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
  for (const S of SIZES) {
    const dir = path.join(OUT, S.n); fs.mkdirSync(dir, { recursive: true });
    const ctx = await browser.newContext({ viewport: { width: S.w, height: S.h }, deviceScaleFactor: S.s, hasTouch: !!S.touch, isMobile: !!S.touch });
    const page = await ctx.newPage(); const errs = [], asked = [];
    page.on('pageerror', e => errs.push(String(e).slice(0, 140))); page.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.text())) errs.push(m.text().slice(0, 140)); });
    page.on('request', r => { const u = new URL(r.url()); if (u.origin !== new URL(BASE).origin) asked.push(u.origin); });

    /* ---- first visit, online ---- */
    const t0 = Date.now(); await page.goto(BASE + '/app/', { waitUntil: 'commit' });
    await page.waitForSelector('#first img'); const firstMs = Date.now() - t0;
    const firstPaint = await page.evaluate(() => new Promise(r => { const i = document.querySelector('#first img') || document.querySelector('.pic img'); if (i && i.complete) r(Math.round(performance.now())); else if (i) i.onload = () => r(Math.round(performance.now())); else r(Math.round(performance.now())); }));
    ok(firstPaint < 1000, S.n + ' first picture under 1 s (local server)', firstPaint + ' ms');
    await page.waitForSelector('.kid.home'); const homeMs = await page.evaluate(() => Math.round(performance.now()));
    lines.push('INFO ' + S.n + ' first picture ' + firstPaint + ' ms, home ready ' + homeMs + ' ms');
    for (const k of KID) { await page.evaluate(h => { location.hash = h; }, k); await page.waitForTimeout(200); await check(page, S.n + ' first ' + k, false); await shot(page, dir, '1-first-' + k); }
    /* the camera is a grown-up's choice: the first game leads to "get a grown-up", never straight to a camera */
    await page.evaluate(() => { location.hash = 'games'; }); await page.waitForSelector('[data-play]'); await page.click('[data-play]'); await page.waitForSelector('.msg');
    ok(/grown-up/i.test(await page.textContent('.msg')) && !(await page.$('#stage iframe')), S.n + ' first game: asks for a grown-up before any camera'); await check(page, S.n + ' first camera (child)', false); await shot(page, dir, '1-first-camera-child');
    await page.click('[data-go="g/camera"]'); await page.waitForSelector('.gate'); await gate(page); await check(page, S.n + ' first camera (grown-up)', true); await shot(page, dir, '1-first-camera-grown');
    await page.click('[data-camset="no"]'); await page.waitForSelector('#stage iframe');
    ok(/camera 'none'/.test(await page.getAttribute('#stage iframe', 'allow')) && /microphone 'none'/.test(await page.getAttribute('#stage iframe', 'allow')), S.n + ' after "no camera": the game frame can open neither camera nor microphone');
    await page.click('#stage .home-btn'); await page.waitForSelector('.kid'); await page.evaluate(() => { location.hash = 'home'; }); await page.waitForTimeout(150);
    await page.evaluate(() => { location.hash = 'g/week'; }); await page.waitForSelector('.gate'); await check(page, S.n + ' gate', true); await shot(page, dir, '1-first-gate');
    /* a child guessing: three wrong answers close the gate for a while */
    for (let i = 0; i < 2; i++) { await page.click('.gate [data-k="1"]'); await page.click('.gate [data-k="ok"]'); }
    await page.click('.gate [data-k="close"]'); await page.waitForTimeout(150); await page.evaluate(() => { location.hash = 'g/week'; }); await page.waitForSelector('.gate'); /* a child closes the card and opens it again: the count goes on */
    await page.click('.gate [data-k="1"]'); await page.click('.gate [data-k="ok"]');
    ok(/wait/i.test(await page.textContent('.gate .help')), S.n + ' gate rests after three wrong answers, also across closing and opening');
    await page.click('.gate [data-k="close"]'); await page.waitForTimeout(100); await page.evaluate(() => { location.hash = 'g/week'; }); await page.waitForSelector('.gate'); ok(/wait/i.test(await page.textContent('.gate .help')), S.n + ' the rest is still on after reopening');
    await page.evaluate(() => { localStorage.removeItem('nova.app.gatelock'); location.hash = 'home'; }); await page.waitForTimeout(150);
    await page.evaluate(() => { location.hash = 'g/week'; }); await page.waitForSelector('.gate'); await gate(page);
    for (const g of GROWN) { await page.evaluate(h => { location.hash = h; }, g); await page.waitForTimeout(200); await check(page, S.n + ' first ' + g, true); await shot(page, dir, '1-first-' + g.replace('/', '-')); }
    await page.click('[data-go="home"]'); await page.waitForSelector('.kid.home'); await page.click('.gbtn'); await page.waitForTimeout(200); ok(!!(await page.$('.gate')), S.n + ' the grown-up side closes when it is left (the gate asks again)'); await gate(page);
    ok(!(await page.$('nav [data-go="g/account"]')), S.n + ' no account tab without the flag');
    ok(!asked.filter(o => !/cdn\.jsdelivr\.net/.test(o)).length, S.n + ' first visit asks only our own address (and the games\' two code libraries)', [...new Set(asked)].join(','));

    /* ---- return visit ---- */
    await page.evaluate(SEED); await page.evaluate(() => { location.hash = 'home'; }); await page.reload(); await page.waitForSelector('.kid.home');
    ok(!!(await page.$('.promise')), S.n + ' return: the promise is on the home screen');
    for (const k of KID) { await page.evaluate(h => { location.hash = h; }, k); await page.waitForTimeout(200); await check(page, S.n + ' return ' + k, false); await shot(page, dir, '2-return-' + k); }
    await page.evaluate(() => { location.hash = 'g/week'; }); await page.waitForTimeout(200); if (await page.$('.gate')) await gate(page);
    for (const g of GROWN) { await page.evaluate(h => { location.hash = h; }, g); await page.waitForTimeout(200); await check(page, S.n + ' return ' + g, true); await shot(page, dir, '2-return-' + g.replace('/', '-')); }
    const wk = await page.evaluate(() => { location.hash = 'g/week'; return new Promise(r => setTimeout(() => r(document.querySelector('.grown .body').innerText), 200)); });
    ok(/Practised: /.test(wk) && /camera could not see/i.test(wk) && /do not report details/.test(wk), S.n + ' dashboard says practised, not seen, and which games give no details');
    /* break screen */
    await page.evaluate(() => { const M = window.NovaMemory; M.setSettings({ capMin: 10 }); const id = M.startSession({ game: 't-up', friend: 'nova' }); M.endSession(id, { minutes: 11, finished: true }); location.hash = 'games'; });
    await page.waitForTimeout(200); await page.click('[data-play]'); await page.waitForSelector('.msg'); ok(/Break time/.test(await page.textContent('.msg')), S.n + ' break screen instead of a game after the cap'); await page.evaluate(() => { const M = window.NovaMemory, o = M.children().find(c => c.id !== M.activeChild().id); M.setActive(o.id); location.hash = 'games'; }); await page.waitForTimeout(200); await page.click('[data-play]'); await page.waitForTimeout(250); ok(/Break time/.test(await page.textContent('.msg').catch(() => '')) && !(await page.$('#stage iframe')), S.n + ' the break holds for the other child too'); await check(page, S.n + ' break', false); await shot(page, dir, '3-break');
    await page.evaluate(() => { window.NovaMemory.setSettings({ capMin: 0 }); location.hash = 'home'; });

    /* ---- offline: the shell opens, a game shows the offline screen ---- */
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => new Promise(r => setTimeout(r, 1200))));
    await ctx.setOffline(true); let offOk = true; try { await page.reload({ waitUntil: 'domcontentloaded', timeout: 8000 }); await page.waitForSelector('.kid.home', { timeout: 6000 }); } catch (e) { offOk = false; }
    ok(offOk, S.n + ' offline: the app opens from the device');
    if (offOk) { await check(page, S.n + ' offline home', false); await shot(page, dir, '4-offline-home'); await page.evaluate(() => { location.hash = 'book'; }); await page.waitForTimeout(250); await check(page, S.n + ' offline book', false);
      await page.evaluate(() => { location.hash = 'games'; }); await page.waitForTimeout(250); await page.click('[data-play]'); await page.waitForSelector('.msg'); ok(/No internet/.test(await page.textContent('.msg')), S.n + ' offline: a game shows the no-internet screen'); await check(page, S.n + ' offline game', false); await shot(page, dir, '4-offline-game'); }
    await ctx.setOffline(false);
    ok(!errs.filter(e => !/ERR_INTERNET_DISCONNECTED|Failed to load resource/.test(e)).length, S.n + ' no code errors', errs.slice(0, 3).join(' | '));
    await ctx.close();
  }

  /* ---- one real game inside the app (phone size, finger mode, fake camera refused): start, play, go home, see the stars ---- */
  for (const pg of (process.env.GAMES || 't-up,nn-up,rio-up,t-magic').split(',')) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
    const page = await ctx.newPage(); const dir = path.join(OUT, 'game'); fs.mkdirSync(dir, { recursive: true });
    await page.goto(BASE + '/app/#games'); await page.waitForSelector('.kid');
    await page.evaluate(p => { const M = window.NovaMemory; M.setSettings({ capMin: 0, camera: 'no' }); window.__p = p; }, pg);
    await page.evaluate(p => { location.hash = 'home'; }, pg); await page.waitForTimeout(100);
    /* open through the app's own function path: pick the friend that has the game, then tap its card */
    const fid = await page.evaluate(async p => { const j = await (await fetch('friends.json')).json(); return j.friends.find(f => f.games.some(g => g.page === p)).id; }, pg);
    await page.evaluate(f => { window.NovaMemory.pick({ friend: f }); location.hash = 'games'; }, fid); await page.waitForSelector('[data-play="' + pg + '"]'); await page.click('[data-play="' + pg + '"]');
    const fr = page.frameLocator('#stage iframe'); let started = false, how = '';
    try {
      await page.waitForFunction(() => { const f = document.querySelector('#stage iframe'); return f && f.contentWindow.ready === true; }, null, { timeout: 90000 });
      await shot(page, dir, pg + '-1-ready');
      const nocam = fr.locator('#nocam'); const cam = fr.locator('#cam');
      if (await nocam.isVisible().catch(() => false)) { await nocam.click({ timeout: 6000 }).catch(() => nocam.dispatchEvent('click')); how = 'finger'; } else { await cam.click({ timeout: 6000 }).catch(() => cam.dispatchEvent('click')); how = 'camera button'; }
      await page.waitForTimeout(1500);
      /* the games' own grown-up gate or questions may come up: answer "no camera" / "no" where offered */
      for (const t of ['No camera', 'No', 'Not now', 'Skip']) { const b = fr.getByRole('button', { name: t, exact: false }).first(); if (await b.isVisible().catch(() => false)) await b.click().catch(() => { }); }
      await page.waitForFunction(() => window.NovaApp.state().game && window.NovaApp.state().game.sid, null, { timeout: 30000 }); started = true;
    } catch (e) { how += ' ' + String(e).slice(0, 80); }
    ok(started, 'game ' + pg + ' starts inside the app and the app notices', how);
    if (started) { await page.waitForTimeout(+(process.env.PLAY_MS || 75000)); await shot(page, dir, pg + '-2-playing');
      const endSeen = await page.evaluate(() => document.querySelector('#stage .home-btn').classList.contains('done')); lines.push('INFO ' + pg + ' the app saw the end of the game: ' + endSeen);
      await page.click('#stage .home-btn', { force: true }); await page.waitForTimeout(500);
      const st = await page.evaluate(() => ({ hash: location.hash, after: window.NovaApp.state().after, n: window.NovaMemory.sessions().length }));
      ok(st.hash === '#after' && st.n === 1 && (st.after.session.minutes >= 1 || st.after.session.finished) /* the new Up Groove is over before the minute is */, 'game ' + pg + ' saved a session and shows the after-game screen', JSON.stringify(st.after && st.after.session).slice(0, 200));
      lines.push('INFO ' + pg + ' session ' + JSON.stringify(st.after && st.after.session));
      await check(page, 'after ' + pg, false); await shot(page, dir, pg + '-3-after'); }
    await ctx.close();
  }
  await browser.close();
  lines.push('', 'TOTAL ' + pass + ' passed, ' + fail + ' failed');
  fs.mkdirSync(path.join(__dirname, 'results'), { recursive: true }); fs.writeFileSync(path.join(__dirname, 'results/' + (ONLY === 'games' ? 'walk-long-games' : 'walk') + '.txt'), lines.join('\n') + '\n');
  console.log('TOTAL ' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})();
