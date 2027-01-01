#!/usr/bin/env node
/* n53: stills of the cues of Wave 3 with a drawn pretend child. node shots-wave.cjs [c=nn-wave] [kid=cooperative] [out dir] [size]
   Needs THREE_DIR (three@0.188.0 unpacked) and NODE_PATH with playwright. Changes nothing. */
const { open, L } = require('../wave3/robots.cjs'), path = require('path');
const [c = 'nn-wave', kid = 'cooperative', out = path.join(__dirname, 'audit'), size = '384x693'] = process.argv.slice(2);
(async () => { const srv = await L.serve(0), P = await open(kid, srv.port, { c, size, doll: true });
  const shot = async (name, cond, more = 0) => { const hit = await P.p.evaluate(([f, m]) => { const h = QA.until(new Function('return ' + f), 120, 1 / 30); if (m) QA.run(m); return h; }, [cond, more]); await P.p.evaluate('QA.draw(), QA.draw()'); await P.p.screenshot({ path: `${out}/${c}-${name}.jpg`, type: 'jpeg', quality: 60 }); console.log(name, hit, await P.p.evaluate('JSON.stringify({t:+__n.now.toFixed(1),step:W3.step,copy:W3.copy,first:W3.first,near:W3.near,pass:W3.pass,ball:W3.ball,seen:__n.pl.seen})')); };
  await shot('1-place', "W3.step==='place'", .8);
  await shot('2-wrist-she-shows', "W3.step==='wrist'", 1.2);
  await shot('3-wrist-copy', "W3.step==='wrist'&&W3.copy", 1.6);
  await shot('3b-elbow-she-shows', "W3.step==='elbow'", 1.4);
  console.log('her elbow ring at', await P.p.evaluate('JSON.stringify({ her: [0,1,2].map(j => __n.api.game.SH.her(j).map(Math.round)), his: [0,1,2].map(j => (__n.api.game.SH.hisJ(j)||[]).map(Math.round)), first: W3.first, vp: window.__vp, bones: Object.keys(__n.B).join(" ") })'));
  await shot('4-all-copy', "W3.step==='all'&&W3.copy", 2.2);
  await shot('5-play-him', "W3.step==='play'&&W3.ball==='him'", .6);
  await shot('6-play-pass', "W3.step==='play'&&W3.pass>=3", .3);
  await P.close(); await L.closeBrowser(); await srv.close(); })().catch(e => { console.error('CRASH', e); process.exit(2); });
