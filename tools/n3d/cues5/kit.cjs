#!/usr/bin/env node
/* n53: proof that the cue kit's 3D bands work on the New Nova skeleton in a running page, from OUTSIDE the game code (as a new add-on would do it).  node kit.cjs [c=nn-wave] [out.jpg]
   It imports live/cuekit.js in the page, makes the kit with the six standard parts and lights wrists + shoulders + knees for one still. */
const L = require('../test/lib.cjs'), path = require('path'), [c = 'nn-wave', out = path.join(__dirname, 'audit/proof-kit-on-her.jpg')] = process.argv.slice(2);
(async () => { const srv = await L.serve(0), P = await L.open({ c, size: '384x693', port: srv.port, bot: false, wb: '', init: () => { try { sessionStorage.setItem('nova.door.v1', JSON.stringify({ name: 'Rafi' })); } catch (e) { } } });
  for (const f of ['../qa/doll.js', './feed.js']) await P.p.addScriptTag({ path: path.join(__dirname, f) }); await L.begin(P, false); await P.p.evaluate(() => C5.start({ fps: 15, seq: t => C5.stand(t, { L: .5 }) })); await P.p.evaluate('QA.run(4)');
  const r = await P.p.evaluate(async () => { const K = await import(new URL('live/cuekit.js', location.href).href), API = __n.api, kit = K.makeNovaCues(API, { hands: true, light: 0 }); if (!kit) return 'no kit (a bone is missing)';
    const S = { t: API.clock, b: .5, parts: ['hands', 'shoulders', 'knees'], rings: ['hands'], done: {}, cue: true, hit: null, near: null, dim: 0, rise: {}, unseen: {} }; window.KIT = { kit, S };
    const t0 = QA.tick; QA.tick = dt => { const q = t0(dt); S.t = API.clock; S.b = API.song() ? API.beat() : API.clock * 1.5; kit.update(S); return q; }; return { kit: Object.keys(kit), exports: Object.keys(K) }; });
  console.log(JSON.stringify(r)); await P.p.evaluate('QA.run(1.2)'); await P.p.evaluate(() => { KIT.S.t = __n.api.clock; KIT.kit.update(KIT.S); QA.draw(), QA.draw(); KIT.kit.update(KIT.S); });
  console.log('where(hands) on screen', await P.p.evaluate(() => { const v = KIT.kit.where('hands').clone().project(__n.cam), vp = window.__vp || { w: innerWidth, h: innerHeight }; return JSON.stringify([(v.x + 1) / 2 * vp.w, (1 - v.y) / 2 * vp.h].map(Math.round)); }));
  await P.p.screenshot({ path: out, type: 'jpeg', quality: 62 }); console.log('errors', JSON.stringify(P.log.errors.slice(0, 3))); await P.close(); await L.closeBrowser(); await srv.close(); })().catch(e => { console.error('CRASH', e); process.exit(2); });
