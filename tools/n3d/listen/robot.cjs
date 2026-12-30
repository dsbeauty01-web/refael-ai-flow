#!/usr/bin/env node
/* Robot proof of the listen add-on ("she hears", free layer):  NODE_PATH=/opt/npm-tools/node_modules node tools/n3d/listen/robot.cjs [390x844|320x568|1280x720] [stills=1] [only words]
   Headless Chromium has no speech service, so a pretend recognizer (fake.js) says the phrases, word by word and then final, the way Chrome does.
   Everything else is the real page: the real door, the real chat matcher, the games' own AGAIN and NEXT.
   PORT= an already running server of this checkout (/site/ = public/n3d); without it the robot starts its own. OUT= where stills and the json go. */
const L = require('../test/lib.cjs'), fs = require('fs'), path = require('path');
const [size = '390x844', STILLS = '1', ...ONLY] = process.argv.slice(2), OUT = process.env.OUT || '/dev/shm/out/listen', FAKE = fs.readFileSync(path.join(__dirname, 'fake.js'), 'utf8');
const R = { size, checks: [] }, check = (name, ok, detail = '') => { R.checks.push({ name, ok: !!ok, detail: String(detail) }); console.log((ok ? 'PASS  ' : 'FAIL  ') + name + (detail !== '' ? '   [' + String(detail).slice(0, 260) + ']' : '')); };
const want = n => !ONLY.length || ONLY.some(w => n.includes(w));
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const srv = process.env.PORT ? null : await L.serve(0), port = process.env.PORT || srv.port, errs = [];
  let P, p;
  const prep = async () => { await p.waitForFunction('window.ready === true', null, { timeout: 120000 }); await L.hooks(p); await p.evaluate(() => { window.HEARD = []; __n.api.on('heard', d => HEARD.push([d.text, !!d.final])); window.CL = { again: 0, next: 0 };
    window.spy = () => { if (__n.wv && __n.wv.leads) { if (!window.__spyR) { window.__spyR = 1; __n.api.on('intent', d => { /again|slow|help/.test(d.intent) ? CL.again++ : d.intent === 'skip' && CL.next++; }); } return; }   /* n16: a clear round: voice, box and buttons end in the event intent */ for (const id of ['uui', 'ui']) { const u = document.getElementById(id); if (u && !u.__spy) { u.__spy = 1; u.querySelector('button:not(.n)').addEventListener('click', () => CL.again++); u.querySelector('button.n').addEventListener('click', () => CL.next++); } } }; }); };
  const open = async (c, o = {}) => { if (P) { errs.push(...P.log.errors.map(e => c + ': ' + e)); await P.close(); } P = await L.open({ c, size, port, init: { content: (o.none ? 'window.__listenNone = true;' : '') + FAKE }, noReady: true }); p = P.p; await prep(); if (o.mode) await p.evaluate(m => { FAKE.mode = m; }, o.mode); if (!o.hold) { await L.begin(P); } };
  const run = s => p.evaluate(x => QA.run(x), s), until = (f, max = 60) => p.evaluate(([f, m]) => QA.until(f, m), [f, max]), here = () => new URL(p.url()).searchParams.get('c');
  /* her mouth has been free for 1.4 s in one piece (the 0.4 s after her last word and the echo time are over), and, when asked, the game's own buttons are on the screen */
  const BT = '[...document.querySelectorAll("#uui,#ui")].some(u => !u.hidden && getComputedStyle(u).display !== "none")';
  const quiet = async (max = 40, cond = 'true') => { for (let k = 0; k < 12; k++) { await until(`!__n.api.talking && (${cond})`, max); let ok = true; for (let i = 0; i < 14 && ok; i++) { await run(.1); ok = await p.evaluate(`!__n.api.talking && (${cond})`); } if (ok) return true; } return false; };
  const btns = () => quiet(40, BT);
  const S = () => p.evaluate(() => ({ on: LISTEN.on, live: LISTEN.live, can: LISTEN.can, text: LISTEN.text, fin: LISTEN.final, tag: LISTEN.tag, acts: LISTEN.acts.slice(), dropped: LISTEN.dropped, starts: FAKE.starts, made: FAKE.made, fl: !!FAKE.live, note: lnote.hidden ? '' : lnote.textContent, btn: lmic.dataset.s, label: lmic.textContent, state: CHAT.state, bub: lsay.hidden ? '' : lsay.textContent, interim: !lsay.hidden && !!lsay.querySelector('.i'), noroom: LISTEN.noroom, did: CHAT.did.slice(), last: CHAT.last, spoke: QA.say.map(s => s[1]), cl: window.CL, talking: __n.api.talking, part: P.n, song: __n.api.song(), banners: QA.banners(), cmicSeen: !!(window.cmic && !cmic.hidden && cmic.getBoundingClientRect().width), hint: !chint.hidden, lines: CHAT.lines.slice() }));
  const phrase = (t, conf) => p.evaluate(([t, c]) => FAKE.phrase(t, c), [t, conf]), interim = t => p.evaluate(t => FAKE.interim(t), t), final = (t, c) => p.evaluate(([t, c]) => FAKE.final(t, c), [t, c]);
  const still = async n => { if (STILLS !== '1') return; await L.still(P, `${OUT}/listen-${size}-${n}.jpg`); };
  const tap = async () => { await p.click('#lmic'); await run(.1); };
  /* layout, in pixels: the live-text bubble (and the mic button and its note) may sit on nothing, and must be on the screen */
  const layout = async label => { await p.evaluate('QA.draw()'); const r = await p.evaluate(() => { const b = QA.boxes(), c = QA.covers(b).filter(k => /lsay|lmic|lnote/.test(k)), q = lsay.hidden ? null : lsay.getBoundingClientRect(), hit = (a, r) => a && r && a.left < r.right - 2 && a.right > r.left + 2 && a.top < r.bottom - 2 && a.bottom > r.top + 2;
      for (const e of document.querySelectorAll('#dpan h2,#dskip,#dgames button,#wb button,#go button,#dchip,#ucin,#xen,#en,#ent')) { const s = getComputedStyle(e), pn = e.closest('#dpan'); if (e.hidden || s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .05 || (pn && pn.dataset.on === '0') || (e.parentNode.hidden)) continue; const r = e.getBoundingClientRect(); if (r.width > 2 && hit(q, r)) c.push('lsay over ' + (e.id || e.textContent.trim().slice(0, 12))); }
      return { c, lsay: b.lsay, face: b.face, you: b.you, say: b.say, noroom: LISTEN.noroom, text: lsay.textContent, compact: lsay.dataset.c || '' }; });
    check(`layout ${label}: the bubble is on the screen and covers nothing (face, You box, game buttons, her bubble, badge row, chat box, door panel)`, r.lsay && !r.c.length, `bubble ${r.lsay} · face ${r.face} · you ${r.you} · her bubble ${r.say || '-'}` + (r.compact ? ' · short form' : '') + (r.c.length ? ' · COVERS: ' + r.c.join(', ') : '') + (r.noroom ? ` · (${r.noroom}x earlier on this page a bubble found no free place and was left out; the words were in the chat box)` : '')); return r; };

  /* ================= 1. the whole door by voice ================= */
  if (want('door')) {
    await open('home'); await run(1); let s = await S();
    check('door: a mic button is next to Chat, OFF; nothing listens before a tap; the honest line says she cannot hear yet', s.btn === 'off' && /^Mic$/.test(s.label.trim()) && s.starts === 0 && !s.on && /can't hear you yet\. Tap the mic/.test(s.note) && !s.cmicSeen, `button "${s.label}" · recognizer starts ${s.starts} · note "${s.note}"`); await still('01-door-mic-off');
    await tap(); s = await S(); const kept = await p.evaluate(() => sessionStorage.getItem('nova.listen.v1')), cfg = await p.evaluate('FAKE.cfg');
    check('door: one tap turns it on (the recognizer starts from the tap: interim results on, English), with the short honest note', s.on && s.starts === 1 && s.btn === 'on' && /speech service writes your words/.test(s.note) && /Grown-ups only for now/.test(s.note) && cfg.interim && cfg.lang === 'en-US' && /"on":1/.test(kept), `"${s.note}" · kept for this tab: ${kept}`); await still('02-door-first-tap-note');
    check('door: with the mic on, the old line "I can\'t hear you yet" is gone (row and chat box)', !s.cmicSeen && !/can't hear/.test(s.note) && !s.hint);
    /* she is still saying hello: what the microphone hears now is her own voice */
    if (!s.talking) await until('__n.api.talking', 5); await phrase('hi i am nova what is your name'); s = await S(); const d0 = await p.evaluate('DOOR.mem.name');
    check('door, one mouth: words heard WHILE SHE TALKS are dropped, the bubble shows "…", no name is set', s.talking && /…/.test(s.bub) && !d0 && s.dropped > 0 && !s.acts.length && s.state === 'Talking', `bubble "${s.bub}" · dropped ${s.dropped} · badge ${s.state}`); await still('03-door-she-talks-dots');
    await until('DOOR.step === "askName"', 20); await quiet();
    await interim('my name'); await run(.1); s = await S();
    check('door: the words show at once, word by word, in the lighter colour; the badge says Listening', /my name$/.test(s.bub) && s.interim && s.state === 'Listening', `bubble "${s.bub}" · badge ${s.state}`); await layout('door, name question, half a phrase'); await still('04-door-half-spoken');
    await phrase('my name is maya'); await run(.3); s = await S(); let d = await p.evaluate(() => ({ name: DOOR.mem.name, log: DOOR.log.filter(e => e[1] === 'name').map(e => e[2]).join(), big: big.textContent, chip: dchip.textContent }));
    check('door: "my name is maya" by voice sets the name exactly like typing it (on the screen, kept, she reacts)', d.name === 'Maya' && /Maya \(voice\)/.test(d.log) && /Maya/.test(d.chip) && /Name/.test(s.tag), `name ${d.name} · door log "${d.log}" · tag "${s.tag}"`);
    check('door: the finished phrase is solid, with a tag of what she took it for', /my name is maya/.test(s.bub) && !s.interim && s.fin, `bubble "${s.bub}"`); await layout('door, finished phrase'); await still('05-door-final-name');
    const mine = s.lines.filter(l => l[0] === 'You' && /my name is maya/.test(l[1])).length, hv = await p.evaluate('HEARD'); check('door: every update fired the event "heard" (interim and final), and the phrase is in the chat talk once, not twice', hv.filter(h => !h[1]).length >= 4 && hv.filter(h => h[1]).length === 1 && mine === 1, `heard events: ${hv.filter(h => !h[1]).length} interim, ${hv.filter(h => h[1]).length} final · lines in the chat: ${mine}`);
    check('door: the door\'s own "You said" bubble does not show the words a second time', await p.evaluate(() => getComputedStyle(dheard).display === 'none'));
    await until('DOOR.step === "askGame"', 30); await quiet();
    /* nonsense: one honest "didn't get that", nothing picked; a second one inside 20 s stays quiet */
    await phrase('do you like pizza'); await run(.3); s = await S(); const n1 = s.spoke.filter(n => n === 'k_dunno').length;
    await run(4); await quiet(); await phrase('purple monkey dishwasher'); await run(.3); s = await S(); d = await p.evaluate(() => ({ step: DOOR.step, going: DOOR.going }));
    check('door, nonsense twice in 5 s: ONE recorded "I didn\'t get that one", the buttons pulse, nothing is picked', n1 === 1 && s.spoke.filter(n => n === 'k_dunno').length === 1 && s.acts.slice(-2).map(a => a[1]).join() === 'unknown,unknown quiet' && d.step === 'askGame' && !d.going, `acts ${s.acts.slice(-2).map(a => a[1]).join(' / ')} · "didn't get that" said ${s.spoke.filter(n => n === 'k_dunno').length}x · still at ${d.step}`); await layout('door, games offered, not understood'); await still('06-door-not-understood');
    await p.evaluate(() => { DOOR.S.quiet = 99; }); await until('__n.api.talking', 10); await until('!__n.api.talking', 20); await run(.8); const offer = await p.evaluate('QA.say.slice(-1)[0][3]'), wd = offer.toLowerCase().replace(/[^a-z' ]/g, '').trim().split(' ').pop(); await final(wd); await run(.2); d = await p.evaluate(() => ({ step: DOOR.step, pick: DOOR.pick || '' })); s = await S();
    check('door: one of her own words coming back from the speaker 0.8 s after her line picks nothing (bubble "…")', !d.pick && d.step === 'askGame' && /…/.test(s.bub), `her line "${offer}" · heard "${wd}" · step ${d.step}`);
    await run(1); await quiet(); await interim('up'); await run(.05); await interim('up groove'); await run(.1); await still('07-door-half-game'); await final('up groove'); await run(.3); d = await p.evaluate(() => ({ step: DOOR.step, pick: DOOR.pick, log: DOOR.log.filter(e => e[1] === 'pick').map(e => e[2]).join() })); await still('08-door-picked-by-voice');
    await Promise.all([p.waitForNavigation({ timeout: 60000 }), run(7).catch(() => { })]); await prep(); const hi = await p.evaluate(() => (document.querySelector('#go .dhi') || {}).textContent || '');
    check('door: "up groove" by voice picks the game, she reacts, the right page opens and knows the name', d.pick === 'up' && /up \(voice\)/.test(d.log) && here() === 't-up' && /Maya/.test(hi), `door log "${d.log}" · page ${here()} · start screen "${hi}"`);
    await L.begin(P); await run(1.5); s = await S();
    check('next page, same tab: the choice is kept (listening goes on, no first-time note again)', s.on && s.starts >= 1 && s.btn === 'on' && !/Grown-ups/.test(s.note), `on ${s.on} · starts ${s.starts} · note "${s.note}"`);
    /* each other game by its spoken name; a game word at the NAME question picks nothing */
    for (const [say, page] of [['wave', 't-wave'], ['i want freeze', 't-freeze'], ['energy please', 't-energy'], ['up', 't-up']]) { await open('home'); await run(.5); await tap(); await until('DOOR.step === "askName"', 20); await quiet();
      if (say === 'wave') { await phrase('wave'); await run(.3); const dn = await p.evaluate(() => ({ step: DOOR.step, name: DOOR.mem.name, pick: DOOR.pick || '' })); check('door: one word at the NAME question is the name, never a game pick (a game word counts only while the games are offered)', !dn.pick && dn.step !== 'picked' && dn.name === 'Wave', `step ${dn.step} · name "${dn.name}"`); await p.evaluate(() => { sessionStorage.removeItem('nova.door.v1'); }); await open('home'); await run(.5); await tap(); await until('DOOR.step === "askName"', 20); await quiet(); }
      await phrase('no'); await run(.3); const sk = await p.evaluate(() => DOOR.log.some(e => e[2] === 'd_skip')); await until('DOOR.step === "askGame"', 30); await quiet(); await phrase(say); await run(.3); if (process.env.DEBUG) console.log(say, JSON.stringify(await p.evaluate(() => [DOOR.step, DOOR.panel, LISTEN.log.slice(-8), DOOR.log.slice(-6)])));
      await Promise.all([p.waitForNavigation({ timeout: 60000 }), run(7).catch(() => { })]); check(`door: "no" at the name question = "No name today"; then "${say}" opens ${page}`, sk && here() === page, `no name: ${sk} · page ${here()}`); await prep(); }
  }

  /* ================= 2. inside a game: every chat intent by voice ================= */
  if (want('game')) {
    await open('t-wave'); await run(.5); await tap(); await run(8); await btns(); await p.evaluate('spy()'); let s = await S();
    check('game: the mic button is in the badge row of a game too, on after one tap', s.on && s.btn === 'on' && /^On$/.test(s.label.trim()) && s.fl, `label "${s.label}"`);
    await interim('can you show'); await run(.1); await layout('wave game, half a phrase'); await still('10-game-half-spoken');
    await phrase('again'); await run(.2); s = await S(); check('game, "again": the game\'s own AGAIN is pressed', s.cl.again === 1 && s.cl.next === 0 && s.tag === 'Again', `AGAIN clicks ${s.cl.again} · tag "${s.tag}"`); await layout('wave game, finished phrase'); await still('11-game-final-again');
    /* a browser that never says "final" (Safari on an iPhone): unfinished text counts after 1.8 s without a new word */
    await run(3); await quiet(); const h0 = (await S()).spoke.filter(n => n === 'k_hi').length; await run(3); await quiet(); await interim('hi nova'); await run(.5); const mid = (await S()).acts.length; await run(1.6); s = await S();
    check('game: text that never becomes "final" counts after 1.8 s of silence (not before)', s.acts.length === mid + 1 && /^(hi|live v_yes|live k_hi)$/.test(s.acts.slice(-1)[0][1]), `acts ${mid} -> ${s.acts.length}: ${s.acts.slice(-1)[0][1]}`);
    await run(3); await btns(); const c5 = (await S()).cl; await interim('hi nova again'); await run(2.2); s = await S(); const n5 = s.acts.length; await final('Hi Nova, again.'); await run(.3); const s5 = await S();
    check('game: the same growing text goes on ("hi nova" + "again"): only the new word counts, and the late "final" of it all does nothing twice', s.cl.again === c5.again + 1 && s.acts.slice(-1)[0][2] === 'again' && s5.acts.length === n5 && s5.cl.again === s.cl.again, `AGAIN clicks ${c5.again} -> ${s5.cl.again} · last act "${s.acts.slice(-1)[0][2]}" · acts after the late final ${n5} -> ${s5.acts.length}`);
    await p.evaluate(() => { window.STEPS = []; __n.api.on('step', d => STEPS.push(d.id)); }); await run(3); await btns(); await phrase('skip'); await run(6); s = await S(); const steps = await p.evaluate('STEPS');
    check('game, "skip": NEXT is pressed and the game really moves on', s.cl.next === 1 && steps.length >= 1, `NEXT clicks ${s.cl.next} · new step "${steps[0]}"`);
    await btns(); await phrase('next one please'); await run(.2); s = await S(); check('game, "next one please" = skip', s.cl.next === 2, `NEXT clicks ${s.cl.next}`);
    await run(3); await btns(); const a0 = (await S()).cl.again; await phrase('what do i do'); await run(.4); s = await S();
    check('game, "what do I do": she explains (recorded line) and shows it again', await p.evaluate(() => !!window.LIVE) ? await p.evaluate(() => /^live v_(upall|look|waveall|freezeall|energyall)$/.test(LISTEN.acts.slice(-1)[0][1])) : (s.last === 'k_help' && s.spoke.includes('k_help') || await p.evaluate(() => !!window.ROUND && ROUND.leads.some(l => l.n === 'r_help'))) && s.cl.again === a0 + 1, `line ${s.last} · AGAIN clicks ${a0} -> ${s.cl.again}`);
    await run(2); await btns(); const a1 = (await S()).cl.again; await phrase('slower'); await run(.4); s = await S();
    check('game, "slower": honest (no speed control yet), and she shows it again', (s.last === 'k_slow' || await p.evaluate(() => !!window.ROUND && ROUND.slow > 1.2)) && s.cl.again === a1 + 1, `line ${s.last} · AGAIN clicks ${a1} -> ${s.cl.again}`);
    await run(2); await quiet(); await phrase('hi nova'); await run(.3); s = await S(); if (process.env.DEBUG) console.log(JSON.stringify(await p.evaluate(() => [LISTEN.log.slice(-14), QA.say.slice(-5), QA.t])));
    check('game, "hi Nova": she answers with her recorded hello', s.last === 'k_hi' && s.spoke.includes('k_hi') || await p.evaluate(() => /^live (v_yes|k_hi)$/.test((LISTEN.acts.slice(-1)[0] || [])[1])), `line ${s.last}`);
    /* nonsense in a game */
    await run(3); await quiet(); const c0 = (await S()).cl; await phrase('the cat sat on the mat'); await run(.3); s = await S(); const k1 = s.spoke.filter(n => n === 'k_dunno').length; await run(3); await quiet(); await phrase('banana telephone'); await run(.3); s = await S();
    check('game, nonsense twice: one "I didn\'t get that one", no button pressed, the game goes on', (s.acts.slice(-2).every(a => /^live v_(lost|more|dunno)$/.test(a[1])) || k1 === 1 && s.spoke.filter(n => n === 'k_dunno').length === 1) && s.cl.again === c0.again && s.cl.next === c0.next && s.part !== 'done', `"didn't get that" ${s.spoke.filter(n => n === 'k_dunno').length}x · acts ${s.acts.slice(-2).map(a => a[1]).join(' / ')}`); await still('12-game-not-understood');
    /* her own speech */
    /* [n13, 29 Dec] while she talks: her own words = echo, nothing happens; his words = an answer on the screen at once, her voice only in the next gap */
    await until('__n.api.talking', 40); const dr = (await S()).dropped, a9 = (await S()).acts.length, hersNow = await p.evaluate('QA.say.filter(s => s[3]).slice(-1)[0][3]'); await phrase(hersNow); await run(.1); s = await S();
    check('game, one mouth: HER OWN words heard while she talks do nothing, the bubble shows "…"', s.acts.length === a9 && /…/.test(s.bub) && s.dropped > dr, `"${hersNow}" · bubble "${s.bub}" · dropped ${dr} -> ${s.dropped}`); await still('13-game-she-talks-dots');
    await quiet(); await until('__n.api.talking', 60); const v0 = (await S()).spoke.filter(n => n === 'k_hi').length, g0 = await p.evaluate('(CHAT.gaps || []).length'); await phrase('can you hear me'); await run(.1); s = await S(); const at1 = s.talking, ansT = s.acts.slice(-1)[0], v1 = s.spoke.filter(n => n === 'k_hi').length; await run(5); s = await S(); const g1 = await p.evaluate('[(CHAT.gaps || []).length, (CHAT.late || []).length, QA.overlaps().length]');
    check('game: "can you hear me" said OVER her line: her words on the screen at once, no second voice on top, the voice follows in a gap (or the words were the answer)', ansT && /right here/.test(ansT[3] || '') && (ansT[1] === 'live k_hi' ? s.spoke.filter(n => n === 'k_hi').length > v0 : at1 && v1 === v0 && (g1[0] > g0 || g1[1] > 0)) && !g1[2], `answer "${ansT && ansT[3]}" · gaps ${g0} -> ${g1[0]}, too late ${g1[1]}, two lines at once ${g1[2]}`); await still('13b-game-answer-over-her');
    await quiet(); const line = await p.evaluate('QA.say.filter(s => s[3]).slice(-1)[0][3]'), nA = (await S()).acts.length; await final(line); await run(.2); s = await S();
    check('game: her own last line coming back from the speaker a moment late is taken for an echo, not for the player', s.acts.length === nA && /…/.test(s.bub) || line.split(' ').length < 2 && s.acts.slice(-1)[0][1] === 'live follows' /* [n19] "Ready?" heard back is at most a nod */, `her line "${line}" · acts ${nA} -> ${s.acts.length} ${JSON.stringify(s.acts.slice(-1))} ${JSON.stringify(await p.evaluate(() => [LISTEN.log.slice(-3), QA.say.slice(-2), QA.t, LIVE.st, LIVE.kind]))}`);
    await run(3); await btns(); const c3 = (await S()).cl; await interim('again'); await run(.1); await p.evaluate(() => __n.api.setMouth([[0, 'A']], 1.5)); await run(.1); await final('again'); await run(.2); s = await S();
    if (process.env.DEBUG) console.log(JSON.stringify(await p.evaluate(() => [LISTEN.log.slice(-6), QA.say.slice(-3), QA.t, P.n, __n.api.song()])));
    check('game: a phrase heard clean that only FINISHES after she started to talk still counts', s.cl.again === c3.again + 1, `AGAIN clicks ${c3.again} -> ${s.cl.again}`);
    /* music: the dance round */
    await until('__n.api.song() && !__n.api.talking', 200); await run(.8); if (await p.evaluate('__n.api.talking')) await quiet(); s = await S(); const c4 = s.cl, nK = s.spoke.filter(n => /^k_/.test(n)).length, song = s.song;
    for (const t of ['what do i do', 'hi nova', 'slower', 'baby come back to me tonight', 'la la la yeah', 'do it again and again and again']) { await phrase(t); await run(.4); }
    s = await S(); const six = s.acts.slice(-6), ov = (await p.evaluate('QA.overlaps()')).filter(o => !/^"v_once"/.test(o)); /* that one is this test's own pretend mouth above */ check('dance round (music on): help / hi / slower / song words / long phrases press NO button, but every one gets an answer on the screen at once, her voice only in gaps, never two voices', song && s.song && s.cl.again === c4.again && s.cl.next === c4.next && six.every(a => /^(soft|unknown|live )/.test(a[1]) && (a[3] || a[1] === 'live follows')) && !ov.length && here() === 't-wave', `kinds ${six.map(a => a[1]).join('|')} clicks ${s.cl.again - c4.again} ${s.cl.next - c4.next} ${ov.slice(0, 2).join()} music ${s.song} · ${six.map(a => a[2] + ' -> ' + a[3]).join(' / ')} · chat voices ${nK} -> ${s.spoke.filter(n => /^k_/.test(n)).length} · overlaps ${ov.length}`); await layout('wave game, dance round'); await still('14-round-words-answered');
    await until('__n.api.song() && !__n.api.talking', 30); await run(.7); await phrase("i'm tired"); await run(.3); if (await p.evaluate(() => !!window.LIVE)) { /* [n19] she asks first; a clear no ends it */ await run(4); await phrase('no'); await run(.3); } s = await S(); const tl = s.last; await Promise.all([p.waitForNavigation({ timeout: 60000 }), run(8).catch(() => { })]);
    check('dance round: "I\'m tired" still works: a kind goodbye, then back at the door', tl === 'k_stop' && here() === 'home', `line ${tl} -> page ${here()}`); await prep();
    /* freeze: no AGAIN / NEXT there; "all games" in the round */
    await open('t-freeze'); await run(.5); await tap(); await run(7); await quiet(); await phrase('again'); await run(.3); s = await S(); check('freeze game, "again": her AGAIN button is pressed (since 30 Dec it has one), or before it is there she says so (no pretending)', s.last === 'k_none' || s.acts.some(a => /again/.test(a.join(' '))), `line ${s.last} · acts ${JSON.stringify(s.acts.slice(-2))}`);
    await until('__n.api.song() && P.n === "dance" && !__n.api.talking', 120); await run(.7); await phrase('all games'); await run(.3); s = await S(); await layout('freeze game, dance round'); await still('15-freeze-round'); await Promise.all([p.waitForNavigation({ timeout: 60000 }), run(6).catch(() => { })]);
    check('dance round: "all games" goes back to the door', s.last === 'k_back' && here() === 'home', `line ${s.last} -> page ${here()}`); await prep();
  }

  /* ================= 3. when listening is not possible ================= */
  if (want('cannot')) {
    await open('t-up', { none: true }); await run(1); let s = await S();
    check('browser without speech recognition: the button says so kindly, nothing is started, no red banner', !s.can && s.btn === 'none' && /No mic/.test(s.label) && /This browser can't listen\. Use the buttons or type\./.test(s.note) && s.made === 0 && !s.banners.length, `button "${s.label}" · note "${s.note}"`); await still('20-no-recognition');
    await until('!__n.api.talking', 10); /* [n17] her hello starts earlier now; the tap opens the box when she is silent, as before */ await tap(); await run(.3); s = await S(); const open1 = await p.evaluate('CHAT.open'); await p.evaluate(() => document.querySelector('#cq button[data-i=hi]').click()); await run(.3); const s2 = await S();
    check('browser without speech recognition: a tap opens the buttons and the typing box, and they work as before', open1 && s2.did.includes('hi') && !s2.banners.length && /can't listen/.test(s.note), `chat open ${open1} · did ${s2.did.join()}`);
    await open('t-up', { mode: 'refuse' }); await run(1); await tap(); await run(2); /* [n18] the note stands 1.5 s first */ s = await S();
    check('microphone refused: a kind line, the button is off again, no red banner, the game goes on', !s.on && s.btn === 'off' && /microphone is blocked.*Use the buttons or type/.test(s.note) && !s.banners.length, `note "${s.note}"`); await still('21-mic-refused'); await run(6); s = await S(); check('microphone refused: no new start by itself', s.starts === 1 && !s.on, `starts ${s.starts}`);
    await open('t-up', { mode: 'dead' }); await run(1); await tap(); for (let i = 0; i < 12; i++) await run(.7); s = await S();
    check('a speech service that dies at once (some in-app browsers): 4 tries, then it stops and says so. No storm of restarts', s.starts === 4 && !s.on && /keeps stopping/.test(s.note), `starts ${s.starts} · note "${s.note}"`);
  }

  /* ================= 4. hidden tab, tap again, camera ================= */
  if (want('tab')) {
    await open('t-up'); await run(.5); const camAsk = await p.evaluate(() => { window.GUM = []; const md = navigator.mediaDevices; if (md && md.getUserMedia) { const g = md.getUserMedia.bind(md); md.getUserMedia = c => { GUM.push(JSON.stringify(c)); return g(c); }; } return true; });
    await tap(); await run(8); let s = await S(); const st0 = s.starts; const gum = await p.evaluate('GUM');
    check('the add-on itself never asks for the camera or opens a microphone stream (the browser\'s recognizer asks, from the tap)', gum.length === 0, `getUserMedia calls after the tap: ${gum.length}`);
    const hide = v => p.evaluate(v => { Object.defineProperty(document, 'hidden', { get: () => v, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }, v);
    await hide(true); await run(4); s = await S(); const a = s; await phrase('again'); 
    check('tab hidden: listening stops at once and does not start again while hidden', !a.live && !a.fl && a.starts === st0 && a.on, `live ${a.live} · starts ${a.starts}`);
    await hide(false); await p.waitForTimeout(1800); await run(2); s = await S(); check('back on the tab: listening starts again by itself (it was on)', s.live && s.fl && s.starts === st0 + 1 && s.btn === 'on', `live ${s.live} · starts ${st0} -> ${s.starts}`);
    await p.evaluate('FAKE.end()'); await run(1); s = await S(); check('the browser ends listening by itself after silence: it is started again', s.live && s.starts === st0 + 2, `starts ${s.starts}`);
    await tap(); s = await S(); const kept = await p.evaluate(() => sessionStorage.getItem('nova.listen.v1')); await run(3); const s3 = await S();
    check('tap again = off: the recognizer is stopped, stays off, the choice is kept as off', !s.on && !s.fl && s.btn === 'off' && /"on":0/.test(kept) && s3.starts === s.starts, `kept ${kept}`); await still('22-mic-off-again');
  }

  /* ================= 5. layout of the bubble on every page, half-spoken and final, chat closed and open ================= */
  if (want('layout')) {
    const LONG = 'can you show me that one again please';
    for (const [c, times] of [['home', ['askName', 'askGame']], ['t-up', [20, 108]], ['t-wave', [16, 112]], ['t-freeze', [12, 52]], ['t-energy', [9]]]) { await open(c); await run(.5); await tap(); let t = .6;
      for (const at of times) { if (typeof at === 'string') { await until(`DOOR.step === "${at}"`, 40); await quiet(); } else { await run(at - t); t = at; if (await p.evaluate('__n.api.talking')) { await until('!__n.api.talking', 10); await run(.6); t = -1; } }
        if (t < 0) t = await p.evaluate('QA.t');
        await interim('can you show'); await run(.1); await layout(`${c} at ${at}, half a phrase`); if (c !== 'home' || at === 'askGame') await still(`30-${c}-${at}-half`);
        await p.evaluate(() => { LISTEN.cfg.dunnoEvery = 1e9; }); await interim(LONG); await run(.05); await p.evaluate(t => { /* the look of a finished long phrase, without acting on it */ FAKE.final('purple monkey dishwasher is a very long thing to say') }, 0); await run(.1); await layout(`${c} at ${at}, a long finished phrase`); await still(`31-${c}-${at}-final`);
        await p.evaluate('copen.click()'); await run(.2); await interim('can you show me'); await run(.1); await layout(`${c} at ${at}, chat box open`); if (at === times[0]) await still(`32-${c}-${at}-chat-open`); await p.evaluate('copen.click()'); await run(4.5); if (typeof at !== 'string') t = await p.evaluate('QA.t'); } }
  }
  if (P) { errs.push(...P.log.errors); await P.close(); }
  check('no page errors in any of the runs', errs.length === 0, errs.slice(0, 3).join(' | '));
  const bad = R.checks.filter(c => !c.ok).length; console.log(`\nlisten ${size}: ${R.checks.length - bad} of ${R.checks.length} checks pass`); fs.writeFileSync(`${OUT}/robot-${size}.json`, JSON.stringify(R, null, 1)); await L.closeBrowser(); if (srv) await srv.close(); process.exit(bad ? 1 : 0);
})().catch(async e => { console.error('ROBOT CRASH', e); await L.closeBrowser(); process.exit(2); });
