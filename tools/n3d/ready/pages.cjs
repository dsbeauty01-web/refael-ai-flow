// Every page loads and starts: node pages.cjs [tag] [page ...]. One browser per page. Robot player, 20 s of game time, one still.
const { open, shot, sleep, closeAll, OUT, fs } = require('./lib.cjs');
const [tag = 'now', ...want] = process.argv.slice(2), PAGES = want.length ? want : ['nova', 'uppulse', 'wave', 'creature', 'greeter', 'nova2', 'groove2', 'wave2', 'safe2', 'ping-test'];
(async () => {
  const res = {}; let bad = 0;
  for (const c of PAGES) {
    const t0 = Date.now(); let r;
    for (let go = 1; go <= 4; go++) { try {
      const { b, p, log } = await open(c);
      await p.addStyleTag({ content: '*{transition:none!important}' });
      const auto = await p.evaluate('__n.CFG.start === "auto"');
      if (!auto) { await p.evaluate('begin(false)'); await p.waitForTimeout(300); }
      r = await p.evaluate(() => { const R = __n.renderer.render; __n.renderer.render = () => { }; const parts = []; let last = ''; for (let i = 0; i < 600; i++) { step(1 / 30); if (P.n !== last) parts.push(last = P.n); } __n.renderer.render = R; step(1 / 60);
        return { started: __n.api.started, parts: parts.join('>'), mods: __n.MODS.length, calls: window.stats && stats.calls, say: LOG.filter(x => typeof x[1] === 'string' && !/[+-]$/.test(x[1])).length, goHidden: document.getElementById('go').hidden, csp: __csp, gum: __gum.length, out: __out, banner: [...(window.NovaBoot ? NovaBoot.seen : []), ...(window.GUARD ? GUARD.banners : [])].join(' | '), guard: window.GUARD ? GUARD.state : null }; });
      r.errors = log.errors; r.console = log.console.slice(0, 3); r.still = await shot(p, `page_${tag}_${c}`); await b.close();
      break;
    } catch (e) { r = { fail: String(e).slice(0, 300) }; await closeAll(); if (go < 4 && /Target crashed|has been closed|Timeout|timeout/.test(r.fail)) { console.log('     ' + c + ': the shared machine was too busy or the browser crashed, again (' + go + ')'); await sleep(10000 * go); } else break; } }
    await closeAll();
    r.ms = Date.now() - t0; r.ok = !r.fail && r.started && r.parts && !r.errors.length && !r.csp.length && !r.banner; if (!r.ok) bad++; res[c] = r;
    console.log((r.ok ? 'OK   ' : 'BAD  ') + c.padEnd(9), JSON.stringify({ parts: r.parts, mods: r.mods, say: r.say, calls: r.calls, gum: r.gum, csp: r.csp, err: r.errors, con: r.console, banner: r.banner, fail: r.fail, s: Math.round(r.ms / 1000) }));
  }
  fs.writeFileSync(`${OUT}/pages_${tag}.json`, JSON.stringify(res, null, 1)); console.log(bad ? `FAILED ${bad}` : `ALL ${PAGES.length} PAGES OK`); process.exit(bad ? 1 : 0);
})();
