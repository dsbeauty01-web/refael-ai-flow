/* tools/n3d/ui/screens.cjs: THE LIST OF EVERY SCREEN (lane n41 SCREEN, 31 Dec 2026).
   exports { PAGES, SIZES }. Contract: README.md in this folder. A page has runs (one test tab each), a run has steps (done in order in that tab).
   step.go(P, L) brings the open tab to the screen and ends when it stands still. A screen that is not reached within its cap throws
   Error('not reached: ...'): the audit writes "not reached" and goes on with the next run.

   How a step reaches a screen: the game clock of the test (QA.until, tools/n3d/test/page.js) runs WITHOUT drawing until a condition on the page's own
   state is true (the name of the part P.n, the text of the sign, the bubble, a button), never to a fixed second. Every wait has a cap in seconds of game time.

   The pretend child: a drawn body in front of the page's REAL camera path (__n.fake). It must be put in BEFORE the start button is pressed, so that the
   page starts with src 'cam' (pressing start first makes the page fall into finger play, and the old Wave model player of games/bench_page.js throws inside
   the new Wave page because __n.wv.robot is not there: that was the "STEP IN for ever" of the first smoke test). Each game has the pretend child of its own
   lane: Wave 3 tools/n3d/wave3/kid3.js, Freeze 3 tools/n3d/freeze3/kid3.js, Rio tools/n3d/riohd/kid.js, all others tools/n3d/test/person.js.

   Two things the test page does not do by itself and this file does for it (both copy one line of the page):
   - with ?film=1 (the test clock) the engine does not bring the start buttons back at the end (engine.js: `if (s.done && !FILM ...)`). endHook() does what that line does.
   - a tap that would open another page (All games, a game on the door) is caught by window.__doorGo, as tools/n3d/test/walk.cjs does. */
'use strict';
const path = require('path'), fs = require('fs');
const N3D = path.resolve(__dirname, '..'), SIZES = ['384x693', '390x844', '360x780', '1536x826', '1366x768', '1920x1080'];

/* ---------- page side: what is on the screen right now ---------- */
const PAGE_JS = `(() => { if (window.SCR) return;
  const SIGNS = ['big', 'w3s', 'isign', 'usign', 'uturn', 'uher', 'rme', 'ryou', 'uword'];
  const vis = e => { if (!e) return false; for (let p = e; p && p !== document.documentElement; p = p.parentElement) { if (p.hidden) return false; const s = getComputedStyle(p); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .05) return false; } const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2; };
  const el = q => { const e = typeof q === 'string' ? (/^[a-z][a-z0-9-]*$/i.test(q) ? document.getElementById(q) : [...document.querySelectorAll(q)].find(vis)) : q; return vis(e) ? e : null; };
  const txt = q => { const e = el(q); return e ? e.textContent.replace(/\\s+/g, ' ').trim() : ''; };
  const S = window.SCR = { vis, el, txt,
    signs: () => SIGNS.map(txt).filter(Boolean),
    sign: () => S.signs()[0] || '',
    sig: w => S.signs().some(t => w instanceof RegExp ? w.test(t) : t === w),
    bubble: () => txt('say') || txt('bcap'),
    says: w => w.test(S.bubble()),                                    /* her bubble shows these words now */
    told: w => !!window.QA && QA.say.some(s => w.test(s[3] || '')),      /* she has said these words in this visit */
    ev: k => window.QA ? QA.count(k) : 0,
    button: w => [...document.querySelectorAll('button')].find(b => vis(b) && (w instanceof RegExp ? w.test(b.textContent.trim()) : b.textContent.replace(/\\s+/g, ' ').trim() === w)) || null,
    tap: q => { const e = q instanceof RegExp || !/^[#.\\[]/.test(q) ? S.button(q) : el(q); if (!e) return false; e.click(); return true; },
    type: (q, v) => { const e = el(q); if (!e) return false; e.focus(); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); return true; },
    where: () => (window.P ? P.n + (P.i || '') : '?') + ' | sign "' + S.sign() + '" | bubble "' + S.bubble().slice(0, 40) + '"' };
  window.__doorGo = u => { window.WENT = (window.WENT || '') + ' ' + u; };
  if (window.__n && __n.api && !window.__endHook) { window.__endHook = 1; __n.api.on('done', () => { const g = document.getElementById('go'), c = document.getElementById('cam'), n = document.getElementById('nocam'); if (__n.CFG.start === 'auto' || !g || !c) return; g.hidden = false; c.textContent = 'Play again'; c.disabled = false; if (n) n.hidden = true; }); }
})();`;

/* ---------- node side helpers (P = the tab of lib.cjs open(), L = lib.cjs) ---------- */
const prep = P => P.p.evaluate(PAGE_JS);
const settle = P => P.p.waitForTimeout(90);                       /* timers of the page (setTimeout) get their turn */
/* run the game clock until `cond` (a JS expression, page side) is true. cap = seconds of game time. after = seconds to run on, so the thing has popped in */
async function reach(P, cond, cap, what, after = .25) {
  await prep(P); let r;
  for (let left = cap; ; left -= 1) {   /* one second of game time a call: between two calls the page's own promises and timers get their turn (a refused microphone, a file that arrives) */
    r = await P.p.evaluate(([c, sec, after]) => { const f = new Function('return (' + c + ')'); let hit = !!f(); if (!hit && sec > 0) hit = !!QA.until(f, sec); if (hit && after) QA.run(after); return { hit, at: SCR.where(), t: +QA.t.toFixed(1) }; }, [cond, Math.min(1, Math.max(0, left)), after]);
    if (r.hit || left <= 0) break; }
  if (!r.hit) throw new Error(`not reached: ${what} (waited ${cap} s of game time; the page stands at ${r.at}, second ${r.t})`);
  await settle(P); return r;
}
const run = async (P, sec) => { await prep(P); await P.p.evaluate(s => QA.run(s), sec); await settle(P); };
const tap = async (P, q, what) => { await prep(P); const ok = await P.p.evaluate(q => SCR.tap(q.re ? new RegExp(q.re, 'i') : q.s), q instanceof RegExp ? { re: q.source } : { s: q }); if (!ok) throw new Error(`${typeof q === 'string' && /^#(copen|lmic|smic|nlog|nrq)\b/.test(q) && await P.p.evaluate(() => document.body.classList.contains('fam')).catch(() => false) ? 'GONE (family view): ' : 'not reached: '}${what || 'the button ' + q} is not on the screen`); await settle(P); };
const type = async (P, q, v) => { await prep(P); if (!(await P.p.evaluate(([q, v]) => SCR.type(q, v), [q, v]))) throw new Error(`not reached: the text box ${q} is not on the screen`); };
const js = (P, f, a) => P.p.evaluate(f, a);
/* wait in real time for something of the loading stage (no QA there yet) */
async function realWait(P, cond, capMs, what) { try { await P.p.waitForFunction(cond, null, { timeout: capMs, polling: 100 }); } catch (e) { throw new Error(`not reached: ${what} (waited ${capMs / 1000} s)`); } }

/* ---------- the pretend children ---------- */
const FILMS = {}; const films = view => FILMS[view] || (FILMS[view] = (() => { const o = {}, d = path.join(N3D, 'games/lm'); for (const f of fs.readdirSync(d)) if (f.endsWith('-' + view + '.json')) o[f.slice(0, -5)] = JSON.parse(fs.readFileSync(path.join(d, f), 'utf8')); return o; })());
const tag = (P, f) => P.p.addScriptTag({ path: path.join(N3D, f) });
const KID = {
  /* tools/n3d/test/person.js. game: any | up | energy | wave (old Wave page) | freeze; how: good | bad | still | gone; view: mid | far | desk | desk2 */
  person: (game, how = 'good', view = 'mid', spec) => (P, L) => L.person(P, { game, how, view, fps: 18, spec }),
  /* Wave 3 (tools/n3d/wave3/kid3.js; specs copied from wave3/robots.cjs) */
  wave3: spec => async P => { await tag(P, 'wave3/kid3.js'); await js(P, s => K3.start(s), spec); },
  /* Freeze 3 (tools/n3d/freeze3/kid3.js, painted by qa/doll.js; specs copied from freeze3/play.cjs) */
  freeze3: spec => async P => { await tag(P, 'qa/doll.js'); await tag(P, 'freeze3/kid3.js'); await js(P, ([s, f]) => KID3.start(s, f), [spec, films('mid')]); },
  /* Rio's Up Groove (tools/n3d/riohd/kid.js): cooperative | still | close | face | gone | clueless ... */
  rio: name => async P => { await tag(P, 'qa/doll.js'); await tag(P, 'riohd/kid.js'); await js(P, n => RK.start(n, {}), name); } };
const W3 = { good: { d: .3, T: 1.15, Tw: 1.5, early: 1, amp: 1, shoulder: 1.7 }, back: { d: .3, T: 1.15, Tw: 1.5, early: 1, amp: 1, shoulder: 1.7, sw0: .45, sw: .16, back: 7 }, face: { how: 'face', sw: .45 }, still: { how: 'still' }, gone: { how: 'gone' } };
const F3 = { good: { react: .28, copy: 1, start: 1.5 }, never: { never: 1 }, gone: { away: [[0, 999]] }, sitting: { sit: 1, copy: .6 } };

/* ---------- opening a tab ---------- */
/* the first tab of a page is opened without waiting, and her model is held back: the loading screen stands until the step "start" lets it go */
const holdOpen = (more = {}) => ({ bot: false, wb: '', noReady: true, ...more, route: async p => { p.__held = []; p.__free = false; await p.route(/\/puppet\/[^/?]+\.glb/, r => { if (p.__free) return r.continue(); p.__held.push(r); }); if (more.route) await more.route(p); } });
const plain = (more = {}) => ({ bot: false, wb: '', ...more });
const KNOWN = n => `try { sessionStorage.setItem('nova.door.v1', JSON.stringify({ name: '${n}' })); } catch (e) { }`;
const NOREC = `try { localStorage.setItem('nova.rec.v1', 'no'); } catch (e) { }`;      /* the question about the video is answered: start screens without its card */
const FAKEREC = fs.readFileSync(path.join(N3D, 'listen/fake.js'), 'utf8');
const NOCAM = `(() => { const e = () => Promise.reject(new DOMException('Permission denied', 'NotAllowedError')); try { if (!navigator.mediaDevices) Object.defineProperty(navigator, 'mediaDevices', { value: {} }); navigator.mediaDevices.getUserMedia = e; } catch (x) { } })();`;
const miss = glob => p => p.route(glob, r => r.fulfill({ status: 404, body: 'gone' }));

/* ---------- steps every page shares ---------- */
const S = (id, title, lay, go) => ({ id, title, lay, go });
const loading = who => S('loading', `Loading: ${who}'s first picture and the words "Loading Nova…"`, 'talk', async P => { await realWait(P, () => { const c = document.getElementById('cam'); return !!c && /Loading/.test(c.textContent) && !window.ready; }, 30000, 'the loading screen'); await P.p.waitForTimeout(400); });
const ready = async (P, L) => { const p = P.p; if (p.__held && !p.__free) { p.__free = true; for (const r of p.__held.splice(0)) await r.continue().catch(() => { }); } if (!(await p.evaluate('!!window.QA').catch(() => false))) { await realWait(P, 'window.ready === true', 120000, 'the page is ready'); await L.hooks(p); } await prep(P); };
const start = (title = 'Start screen: Play with my camera, No camera, All games (first visit: with the question about recording)') => S('start', title, 'card', async (P, L) => { await ready(P, L); await realWait(P, () => { const c = document.getElementById('cam'), g = document.getElementById('go'); return !!c && !c.disabled && !!g && !g.hidden; }, 20000, 'the start buttons'); await settle(P); });
const recNo = S('start-plain', 'Start screen after "No" to the recording question', 'card', async P => { await closeSheet(P); if (await js(P, () => !!SCR.el('nrq'))) await tap(P, '#nrq button.n', 'the No button of the recording question'); await reach(P, '!SCR.el("nrq") && SCR.el("cam")', 1, 'the start screen without the recording card', 0); });
const logSheet = S('log-sheet', 'The Log sheet (the small Log button on the start screen)', 'card', async P => { if (!(await js(P, () => { const e = document.getElementById('nlog'); return !!e && getComputedStyle(e).display !== 'none'; }))) throw new Error('GONE: families have no Log button (rule H8)'); await tap(P, '#nlog', 'the Log button'); await reach(P, 'SCR.el("nsheet")', 1, 'the Log sheet', 0); });
const closeSheet = async P => { if (await js(P, () => !!(window.SCR && SCR.el('nsheet')))) await tap(P, '#nsx'); };
/* press start. kid = a function of KID (put in first), or null = no camera at all (finger play), or 'refused' = the camera button with a camera that says no */
const begin = async (P, L, kid) => { await ready(P, L); await closeSheet(P); if (typeof kid === 'function') await kid(P, L); await L.begin(P, kid !== null); await prep(P); await settle(P); };
const endScreen = (title = 'End screen: Play again, Play another game', id = 'end') => S(id, title, 'card', async P => { await reach(P, 'P.n === "done" && SCR.el("cam")', 200, 'the end screen with its buttons', 1.2); });
const bannerStep = (id, title) => S(id, title, 'card', async P => { try { await P.p.waitForFunction(() => [...document.querySelectorAll('#nb-boot div, [role=alert]')].some(e => !e.hidden && e.textContent.trim() && e.getBoundingClientRect().height > 4), null, { timeout: 20000, polling: 100 }); } catch (e) { throw new Error('not reached: no red banner 20 s after the file was refused'); } await P.p.waitForTimeout(300); });
const chatOpen = (lay, title = 'Chat box open (the Type button)') => S('chat-open', title, lay, async P => { await tap(P, '#copen', 'the Type button'); await reach(P, 'SCR.el("cbox")', 1, 'the open chat box', .1); });
const chatAsk = (lay, text = 'What do I do?') => S('chat-answer', `Chat: he typed "${text}", her answer`, lay, async P => { await type(P, '#cin', text); await tap(P, '#csend'); await reach(P, 'window.CHAT && CHAT.lines.length > 1 && (__n.api.talking || SCR.bubble())', 6, 'her answer to the typed line', .5); });
const chatClose = async P => { if (await js(P, () => !!SCR.el('cbox'))) await tap(P, '#cx'); };
/* the microphone, with the pretend speech recognizer of tools/n3d/listen/fake.js */
const micRuns = (kid, lay = 'talk', door = false) => [
  { name: 'microphone on (pretend speech service)', open: plain({ init: { content: NOREC + (door ? '' : KNOWN('Noa')) + FAKEREC } }), steps: [
    ...(door ? [S('mic-note', 'Start of play: the note "I can\'t hear you yet. Tap the mic, or use the buttons."', lay, async (P, L) => { await begin(P, L, kid); await reach(P, 'SCR.el("lnote") || SCR.el("cmic")', 6, 'the note about the microphone', .2); })] : []),
    S('mic-on', 'Mic tapped: the button says On, the badge says Listening', lay, async (P, L) => { if (!door) await begin(P, L, kid); await tap(P, '#lmic', 'the Mic button'); await reach(P, 'window.LISTEN && LISTEN.on', 4, 'the microphone is on', .4); }),
    S('mic-heard', 'His words stand on the screen while he speaks ("can you see me")', lay, async P => { await reach(P, '!__n.api.talking && window.FAKE && FAKE.live', 30, 'a moment in which she is silent and listens', .2); await js(P, () => { FAKE.interim('can you'); FAKE.interim('can you see me'); }); await reach(P, 'SCR.el("lsay") || SCR.el("dheard")', 3, 'the bubble with his own words', .15); })] },
  { name: 'microphone refused', open: plain({ init: { content: NOREC + (door ? '' : KNOWN('Noa')) + FAKEREC + ';FAKE.mode = "refuse";' } }), steps: [
    S('mic-refused', 'Mic tapped and refused: the button is off again, the note "The microphone is blocked for this page"', lay, async (P, L) => { await begin(P, L, kid); await tap(P, '#lmic', 'the Mic button'); await reach(P, 'window.LISTEN && !LISTEN.on && LISTEN.note === "blocked"', 6, 'the state "microphone blocked"', .3); })] },
  { name: 'browser without speech recognition', open: plain({ init: { content: NOREC + (door ? '' : KNOWN('Noa')) + 'window.__listenNone = true;' + FAKEREC } }), steps: [
    S('mic-none', 'No speech recognition in this browser: the button says "No mic"', lay, async (P, L) => { await begin(P, L, kid); await reach(P, 'SCR.el("lmic") && /No mic/.test(SCR.txt("lmic"))', 4, 'the button "No mic"', .5); })] }];
const refusedRun = (lay, c) => ({ name: 'camera refused', open: plain({ init: { content: NOREC + NOCAM } }), steps: [
  S('cam-refused', 'Camera refused at the start button: the card "Your camera is off" in his half', lay, async (P, L) => { await begin(P, L, 'refused'); await reach(P, 'SCR.el("yoff") && __n.pl.src === "finger"', 6, 'the card "Your camera is off"', .6); }),
  S('cam-blocked', '"Turn my camera on" tapped, refused again: "The camera is blocked. Tap the lock..."', lay, async P => { await tap(P, '#yoff button', 'the button "Turn my camera on"'); await realWait(P, () => /blocked|did not open|no camera/i.test((document.querySelector('#yoff span') || {}).textContent || ''), 8000, 'the words "The camera is blocked"'); await run(P, .2); })] });
const calmRun = (lay, kid, cond = 'P.n !== "wait" && SCR.bubble()') => ({ name: 'reduced motion', open: plain({ calm: true, init: { content: NOREC } }), steps: [
  S('calm-start', 'Reduced motion: the start screen', 'card', async (P, L) => { await ready(P, L); }),
  S('calm-hello', 'Reduced motion: her first words', lay, async (P, L) => { await begin(P, L, kid); await reach(P, cond, 25, 'her first words', .4); })] });

/* ====================================================== THE DOOR (home) ====================================================== */
const doorKid = KID.person('any', 'good', 'mid');
const HOME = { c: 'home', who: 'Nova', lane: 'free', runs: [
  { name: 'first visit, camera, name typed, a game picked', open: holdOpen(), steps: [
    loading('Nova'), start('Start screen of the door: Play with my camera, No camera (first visit: with the question about recording)'), logSheet, recNo,
    S('hello', 'Hello: "Hi! I\'m Nova, your dance teacher! What\'s your name?"', 'talk', async (P, L) => { await begin(P, L, doorKid); await reach(P, 'DOOR.step === "hello" && SCR.bubble()', 10, 'her hello with its bubble', .6); }),
    S('name', 'The name question: the box "What\'s your name?", "That\'s me!", "No name today"', 'talk', async P => { await reach(P, 'DOOR.step === "askName" && SCR.el("din") && !__n.api.talking', 20, 'the name box', .4); }),
    S('name-typing', 'A name is typed: "That\'s me!" lights up', 'talk', async P => { await type(P, '#din', 'Noa'); await reach(P, 'SCR.el("dok") && !SCR.el("dok").disabled', 1, 'the lit button "That\'s me!"', 0); }),
    S('name-said', 'She says the name back (big word "Noa!")', 'talk', async P => { await tap(P, '#dok'); await reach(P, 'DOOR.step === "gotName" && SCR.sig("Noa!")', 4, 'the big word with his name', .3); }),
    S('games-offer', 'She offers the games (her line, the four game buttons)', 'talk', async P => { await reach(P, '(DOOR.step === "offer" || DOOR.step === "askGame") && SCR.el("dgames") && SCR.bubble()', 20, 'her line about the games', .5); }),
    S('games', 'Game choice: four buttons, she waits', 'talk', async P => { await reach(P, 'DOOR.step === "askGame" && SCR.el("dgames") && !__n.api.talking && !SCR.bubble()', 25, 'the four game buttons, quiet', .5); }),
    chatOpen('talk', 'Chat box open on the door (the Type button)'), chatAsk('talk', 'hello nova'),
    S('picked', 'A game is picked (Wave): the button lights, her line, the next page opens', 'talk', async P => { await chatClose(P); await tap(P, '#dgames button[data-g=wave]', 'the Wave button'); await reach(P, 'DOOR.step === "picked" && SCR.bubble()', 6, 'her line about the picked game', .5); })] },
  { name: 'nobody answers, then "No name today"', open: plain({ init: { content: NOREC } }), steps: [
    S('name-again', 'No answer to the name question: she asks once more ("I\'d love to know your name...")', 'talk', async (P, L) => { await begin(P, L, doorKid); await reach(P, 'DOOR.step === "askName" && QA.say.length >= 2 && SCR.bubble()', 40, 'her second invitation', .5); }),
    S('no-name', '"No name today" tapped: her line without a name', 'talk', async P => { const n = await js(P, () => QA.say.length); await tap(P, '#dskip', 'the button "No name today"'); await reach(P, `QA.say.length > ${n} && SCR.bubble()`, 5, 'her line after "No name today"', .5); }),
    S('games-again', 'No game picked: she invites again', 'talk', async P => { await reach(P, 'DOOR.step === "askGame" && !__n.api.talking', 25, 'the game buttons'); const n = await js(P, () => QA.say.length); await reach(P, `QA.say.length > ${n} && SCR.bubble()`, 40, 'her second invitation to pick a game', .5); })] },
  { name: 'back from a game (name known)', open: plain({ init: { content: NOREC + `try { sessionStorage.setItem('nova.door.v1', JSON.stringify({ name: 'Noa', played: 't-wave' })); } catch (e) { }` } }), steps: [
    S('back', 'Back from a game: the name chip, "you\'re back", the games at once', 'talk', async (P, L) => { await begin(P, L, doorKid); await reach(P, '(DOOR.step === "offer" || DOOR.step === "askGame") && SCR.el("dgames") && SCR.bubble()', 12, 'the welcome back with the games', .5); })] },
  { name: 'no camera (finger)', open: plain({ init: { content: NOREC } }), steps: [
    S('nocam-hello', 'No camera: the card "Your camera is off" in his half, her hello', 'talk', async (P, L) => { await begin(P, L, null); await reach(P, 'SCR.el("yoff") && SCR.bubble()', 10, 'the camera card with her hello', .6); }),
    S('nocam-name', 'No camera: the name question', 'talk', async P => { await reach(P, 'DOOR.step === "askName" && SCR.el("din") && !__n.api.talking', 20, 'the name box', .4); }),
    S('nocam-games', 'No camera: the game choice', 'talk', async P => { await tap(P, '#dskip'); await reach(P, 'DOOR.step === "askGame" && SCR.el("dgames") && !__n.api.talking', 30, 'the game buttons', .5); })] },
  refusedRun('talk'),
  { name: 'nobody in the picture', open: plain({ init: { content: NOREC } }), steps: [
    S('nobody', 'Nobody in the camera picture: the badge "Looking for you", the name question', 'talk', async (P, L) => { await begin(P, L, KID.person('any', 'gone')); await reach(P, 'DOOR.step === "askName" && SCR.el("din") && !__n.api.talking', 20, 'the name box with an empty camera picture', .5); })] },
  { name: 'sitting close (laptop seat)', open: plain({ init: { content: NOREC } }), steps: [
    S('close', 'Sitting close to the camera: the name question (his face must stay free)', 'talk', async (P, L) => { await begin(P, L, KID.person('any', 'good', 'desk')); await reach(P, 'DOOR.step === "askName" && SCR.el("din") && !__n.api.talking', 20, 'the name box with a close player', .5); }),
    S('close-games', 'Sitting close: the game choice', 'talk', async P => { await tap(P, '#dskip'); await reach(P, 'DOOR.step === "askGame" && SCR.el("dgames") && !__n.api.talking', 30, 'the game buttons', .5); })] },
  ...micRuns(doorKid, 'talk', true),
  { name: 'a voice file is missing', open: plain({ noReady: true, route: miss('**/voice-door/lines.json') }), steps: [bannerStep('file-missing', 'A voice file is missing: the red banner')] },
  calmRun('talk', doorKid, 'DOOR.step === "hello" && SCR.bubble()')] };

/* ====================================================== WAVE 3 (t-wave3, nn-wave) ====================================================== */
const w3 = (step, more = '') => `W3.step === "${step}"${more ? ' && ' + more : ''}`;
const waveLesson = () => [
  ...[['wrist', 'WRIST'], ['elbow', 'ELBOW'], ['shoulder', 'SHOULDER']].flatMap(([j, W]) => [
    S(j + '-show', `Lesson, ${j}: she shows it (sign WATCH, her line)`, 'copy', async P => { await reach(P, w3(j, 'P.n === "show" && SCR.sig("WATCH")'), 60, `she shows the ${j}`, .9); }),
    S(j + '-together', `Lesson, ${j}: TOGETHER, she copies his arm`, 'copy', async P => { await reach(P, w3(j, 'W3.copy && SCR.sig("TOGETHER")'), 40, `TOGETHER for the ${j}`, 1.6); })]),
  S('all-show', 'Lesson, all three: she runs the wave (signs WRIST, ELBOW, SHOULDER on her)', 'copy', async P => { await reach(P, w3('all', 'P.n === "show" && SCR.sig(/WRIST|ELBOW|SHOULDER|WATCH/)'), 60, 'she shows all three', .7); }),
  S('all-together', 'Lesson, all three: TOGETHER', 'copy', async P => { await reach(P, w3('all', 'W3.copy && SCR.sig("TOGETHER")'), 40, 'TOGETHER for the whole wave', 1.5); })];
const waveGame = along => [
  S('play-intro', 'The game begins: he stands beside her in her room (sign PLAY!, her line)', 'dance', async P => { await reach(P, w3('play', 'SCR.sig("PLAY!")'), 80, 'the sign PLAY!', .8); }),
  S('play-watch', 'The game: she sends the light (sign WATCH)', 'dance', async P => { await reach(P, w3('play', 'SCR.sig("WATCH") && W3.ball === "her"'), 30, 'she sends the light', .5); }),
  S('play-pass', 'The game: his turn (sign PASS IT)', 'dance', async P => { await reach(P, w3('play', 'SCR.sig("PASS IT")'), 30, 'the sign PASS IT', .5); }),
  ...(along ? [] : [S('play-caught', 'Success: his wave is counted (the light bursts, a star, her praise)', 'dance', async P => { await reach(P, w3('play', 'W3.pass >= 1'), 60, 'a counted wave in the game', .35); })]),
  S('play-count', 'The last one together: the count 3, 2, 1', 'dance', async P => { await reach(P, w3('play', 'SCR.sig(/^[321]$/)'), 90, 'the count before the last wave', .1); }),
  S('play-wave', 'The last one together: WAVE!', 'dance', async P => { await reach(P, w3('play', 'SCR.sig(/WAVE!|NOW YOU!/)'), 12, 'the sign WAVE!', .4); })];
const waveEnd = won => [
  ...(won ? [S('end-sign', 'The end: the big word "7 WAVES!" and her line "You made a wave!"', 'talk', async P => { await reach(P, w3('end', 'SCR.sig(/WAVES?!/) && SCR.bubble()'), 40, 'the words about his waves', .4); })] : []),
  S('end-ask', 'The end: "Again, or a new game?"', 'talk', async P => { await reach(P, 'W3.step === "end" && SCR.says(/Again, or a new game/)', 60, 'her question "Again, or a new game?"', .3); }),
  endScreen('End screen: Play again, Play another game, Send log')];
const waveMain = (who, log) => ({ name: 'camera, good player', open: holdOpen({ init: { content: KNOWN('Noa') } }), steps: [
  loading(who), start(log ? undefined : 'Start screen: Play with my camera, No camera, All games'), ...(log ? [logSheet, recNo] : []),
  S('hello', 'Hello: she waves, "HI NOA!", then the sign THE WAVE with her line', 'talk', async (P, L) => { await begin(P, L, KID.wave3(W3.good)); await reach(P, w3('hello', 'SCR.sig("THE WAVE") && SCR.bubble()'), 20, 'the sign THE WAVE', .4); }),
  S('hello-parts', 'Hello: the three parts on her arm, each on its word (sign ELBOW)', 'talk', async P => { await reach(P, w3('hello', 'SCR.sig("ELBOW")'), 20, 'the sign ELBOW in the hello', .3); }),
  ...waveLesson(), ...waveGame(false), ...waveEnd(true)] });
const waveRuns = (who, full) => [
  waveMain(who, full),
  { name: 'no camera (finger)', open: plain({ init: { content: NOREC } }), steps: [
    S('nocam-hello', 'No camera: the card "Your camera is off" in his half, her hello', 'talk', async (P, L) => { await begin(P, L, null); await reach(P, w3('hello', 'SCR.el("yoff") && SCR.bubble()'), 20, 'the camera card with her hello', .6); }),
    S('nocam-together', 'No camera: TOGETHER in the lesson (nothing is judged)', 'copy', async P => { await reach(P, w3('wrist', 'W3.copy && SCR.sig("TOGETHER")'), 60, 'TOGETHER without a camera', 1); }),
    S('nocam-play', 'No camera: the game (PASS IT)', 'dance', async P => { await reach(P, w3('play', 'SCR.sig("PASS IT")'), 120, 'PASS IT without a camera', .5); }),
    ...(full ? [S('nocam-end', 'No camera: the end line', 'talk', async P => { await reach(P, 'W3.step === "end" && SCR.bubble()', 120, 'the end line', .4); }), endScreen('No camera: the end screen', 'nocam-end-screen')] : [])] },
  ...(!full ? [] : [
  { name: 'too close, then steps back', open: plain({ init: { content: NOREC } }), steps: [
    S('place-far', 'Placing, too close: sign FARTHER AWAY, the dashed outline, her line', 'talk', async (P, L) => { await begin(P, L, KID.wave3(W3.back)); await reach(P, w3('place', 'SCR.sig("FARTHER AWAY") && SCR.bubble()'), 30, 'the sign FARTHER AWAY', .5); }),
    S('place-ok', 'Placing, he stepped back: the outline turns green, his arm glows, she says "There you are!" (spoken; too short for a bubble)', 'talk', async P => { await reach(P, 'W3.log.some(x => x[1] === "placed")', 40, 'the moment she sees him', .35); })] },
  { name: 'too close, stays', open: plain({ init: { content: NOREC } }), steps: [
    S('close-offer', 'Too close for 20 s: the white button "Play close" appears', 'talk', async (P, L) => { await begin(P, L, KID.wave3(W3.face)); await reach(P, w3('place', 'SCR.el("w3near")'), 60, 'the button "Play close"', .5); }),
    S('close-play', '"Play close" tapped: sign LIFT YOUR ARM', 'talk', async P => { await tap(P, '#w3near', 'the button "Play close"'); await reach(P, w3('place', 'SCR.sig("LIFT YOUR ARM")'), 10, 'the sign LIFT YOUR ARM', .5); }),
    S('close-bye', 'Only a face for two minutes: she says goodbye kindly', 'talk', async P => { await reach(P, 'W3.step === "end" && SCR.bubble()', 200, 'the goodbye after nobody could be seen', .4); })] },
  { name: 'nobody there', open: plain({ init: { content: NOREC } }), steps: [
    S('nobody', 'Nobody in the picture: sign STEP IN, "I can\'t see you. Step into the picture!"', 'talk', async (P, L) => { await begin(P, L, KID.wave3(W3.gone)); await reach(P, w3('place', 'SCR.sig("STEP IN") && SCR.says(/can.t see you/)'), 40, 'STEP IN with her line', .3); }),
    S('nobody-end', 'Nobody came: the end screen', 'card', async P => { await reach(P, 'P.n === "done" && SCR.el("cam")', 200, 'the end screen after nobody came', 1); })] },
  { name: 'walks away in the lesson and in the game', open: plain({ init: { content: NOREC } }), steps: [
    S('away-lesson', 'He walks out during TOGETHER: sign STEP IN, the part waits', 'copy', async (P, L) => { await begin(P, L, KID.wave3(W3.good)); await reach(P, w3('elbow', 'W3.copy && SCR.sig("TOGETHER")'), 90, 'TOGETHER for the elbow', .8); await js(P, () => { K3.hide = true; }); await reach(P, 'SCR.sig("STEP IN")', 8, 'STEP IN after he left', .8); }),
    S('away-back', 'He comes back: the lesson goes on', 'copy', async P => { await js(P, () => { K3.hide = false; }); await reach(P, 'SCR.sig("TOGETHER")', 8, 'TOGETHER after he came back', .6); }),
    S('away-game', 'He walks out in the game: sign STEP IN beside her', 'dance', async P => { await reach(P, w3('play', 'SCR.sig("PASS IT")'), 90, 'PASS IT'); await js(P, () => { K3.hide = true; }); await reach(P, 'SCR.sig("STEP IN")', 8, 'STEP IN in the game', .8); })] },
  { name: 'stands still (no try)', open: plain({ init: { content: NOREC } }), steps: [
    S('nearly-help', 'No try in TOGETHER: her help line and the arrow at his joint', 'copy', async (P, L) => { await begin(P, L, KID.wave3(W3.still)); await reach(P, 'W3.copy && W3.log.some(x => x[1] === "help") && SCR.bubble()', 90, 'her help line', .4); }),
    S('miss-game', 'The game, no wave from him: the light waits on his hand, she shows it once more', 'dance', async P => { await reach(P, w3('play', 'SCR.sig("PASS IT")'), 120, 'PASS IT'); await reach(P, w3('play', 'W3.log.some(x => x[1] === "she takes it back") || SCR.sig("WATCH") && W3.ball === "him"'), 30, 'the miss in the game', .3); }),
    S('end-nothing', 'The end without a wave: no praise, "Again, or a new game?"', 'talk', async P => { await reach(P, 'W3.step === "end" && SCR.bubble()', 120, 'the end line', .4); })] },
  { name: 'chat and the Next button in the lesson', open: plain({ init: { content: NOREC } }), steps: [
    S('chat-open', 'Chat box open in the lesson (the Type button)', 'copy', async (P, L) => { await begin(P, L, KID.wave3(W3.good)); await reach(P, w3('wrist', 'W3.copy && SCR.sig("TOGETHER")'), 60, 'TOGETHER for the wrist', .6); await tap(P, '#copen', 'the Type button'); await reach(P, 'SCR.el("cbox")', 1, 'the open chat box', .1); }),
    chatAsk('copy'),
    S('next-tap', 'Next tapped: the lesson jumps on at once', 'copy', async P => { await chatClose(P); const s = await js(P, () => W3.step); await tap(P, '#ui button.n', 'the Next button'); await reach(P, `W3.step !== "${s}"`, 20, 'the next part after Next', .8); })] },
  refusedRun('talk'), ...micRuns(KID.wave3(W3.good)),
  { name: 'a code file is missing', open: plain({ noReady: true, route: miss('**/live/wave3see.js') }), steps: [bannerStep('file-missing', 'A code file is missing: the red banner instead of "Loading Nova…"')] },
  calmRun('talk', KID.wave3(W3.good))])];

/* ====================================================== pages that begin with the start add-on (name, placing): Up Groove, Energy, Freeze, old Wave ====================================================== */
const nameSteps = (kid, todayLine) => [
  S('name', 'The name question: "Hi, I\'m Nova! What\'s your name?", the box, Say it, No name', 'talk', async (P, L) => { await begin(P, L, kid); await reach(P, 'START.step === "name" && SCR.el("sname") && SCR.bubble()', 15, 'the name question', .5); }),
  S('name-typing', 'A name is typed: OK lights up', 'talk', async P => { await type(P, '#sin', 'Noa'); await reach(P, 'SCR.el("sok") && !SCR.el("sok").disabled', 1, 'the lit OK button', 0); }),
  S('name-said', 'She says the name back (big word "Noa!")', 'talk', async P => { await tap(P, '#sok'); await reach(P, 'START.step !== "name" && SCR.sig("Noa!")', 4, 'the big word with his name', .25); }),
  ...(todayLine ? [S('today', todayLine, 'talk', async P => { await reach(P, '!SCR.el("sname") && SCR.bubble() && QA.say.length >= 3', 20, 'her line about today', .5); })] : [])];
const noNameRun = (kid, c) => ({ name: 'no answer to the name question', open: plain({ init: { content: NOREC } }), steps: [
  S('name-wait', 'The name question after her line: the box waits (it nudges once)', 'talk', async (P, L) => { await begin(P, L, kid); await reach(P, 'START.step === "name" && SCR.el("sname") && !__n.api.talking', 15, 'the quiet name box', 1); }),
  S('no-name', '"No name" tapped: "That\'s okay. Let\'s dance!"', 'talk', async P => { await tap(P, '#sno', 'the button "No name"'); await reach(P, 'START.step !== "name" && SCR.bubble()', 6, 'her line after "No name"', .5); })] });
const knownRun = (kid, lay = 'talk') => ({ name: 'name known from the door', open: plain({ init: { content: NOREC + KNOWN('Noa') } }), steps: [
  S('hello-known', 'Name known: "Hi Noa!" as a big word, no question', lay, async (P, L) => { await begin(P, L, kid); await reach(P, 'SCR.sig("Hi Noa!")', 10, 'the big word "Hi Noa!"', .3); })] });
const placeCard = (id, title, lay = 'talk') => S(id, title, lay, async P => { await reach(P, 'SCR.el("scard") && START.step === "place"', 120, 'the card "Put the phone down"', .6); });
const stayOffer = S('place-offer', 'Placing, 15 s later: the button "Stay here" on the card', 'talk', async P => { try { await reach(P, 'SCR.el("scard") && SCR.el("#scard button")', 40, 'the button "Stay here"', .6); } catch (e) { if (await js(P, () => innerWidth > innerHeight && !SCR.el('scard'))) throw new Error('not reached: on a wide screen the page does not offer "Stay here": it plays with the top half by itself a moment after the card (by design, start.js)'); throw e; } });
const stayTap = (title = '"Stay here" tapped: the game goes on with the top half of his body') => S('place-stay', title, 'talk', async P => { await tap(P, '#scard button', 'the button "Stay here"'); await reach(P, '!SCR.el("scard")', 6, 'the card is gone', .8); });

/* ---------- UP GROOVE (t-up, nn-up): the short lesson of isoup.js ---------- */
const UPPARTS = ['KNEES', 'HIPS', 'CHEST', 'SHOULDERS', 'HEAD'];
const upLesson = (parts = UPPARTS, turn = 'YOU!') => [
  ...parts.flatMap(W => [
    S(W.toLowerCase() + '-show', `Lesson, ${W.toLowerCase()}: she shows it (sign ${W})`, 'copy', async P => { await reach(P, `P.n === "show" && SCR.sig("${W}")`, 60, `she shows the ${W.toLowerCase()}`, 1.2); }),
    S(W.toLowerCase() + '-you', `Lesson, ${W.toLowerCase()}: his turn (sign ${turn})`, 'copy', async P => { await reach(P, `P.n === "watch" && SCR.sig(/^(YOU!|TOGETHER!)$/)`, 30, 'his turn', 1.3); })]),
  S('all-show', 'Lesson, all of it: she shows the whole groove (sign ALL OF IT)', 'copy', async P => { await reach(P, 'P.n === "show" && SCR.sig("ALL OF IT")', 60, 'she shows all of it', 1.2); }),
  S('all-you', 'Lesson, all of it: his turn', 'copy', async P => { await reach(P, 'P.n === "watch" && SCR.sig(/^(YOU!|TOGETHER!)$/)', 30, 'his turn with all of it', 1.3); })];
const upEnd = () => [
  S('dance', 'The dance with the full song (sign DANCE!)', 'dance', async P => { await reach(P, 'P.n === "dance" && SCR.sig("DANCE!")', 60, 'the dance', 4); }),
  S('win-card', 'The end: the win card (a medal, "31 BEATS IN A ROW")', 'card', async P => { await reach(P, 'P.n === "ask" && SCR.el("kcard") && document.body.classList.contains("kc")', 90, 'the win card', .6); }),
  S('end-ask', 'The end: "Again, or a new game?"', 'talk', async P => { await reach(P, 'SCR.says(/Again, or a new game/)', 40, 'her question "Again, or a new game?"', .4); }),
  endScreen('End screen: Play again, Play another game, Send log')];
const upKid = KID.person('up', 'good', 'mid');
const upRuns = (who, full) => [
  { name: 'camera, good player', open: holdOpen(), steps: [loading(who), start(full ? undefined : 'Start screen: Play with my camera, No camera, All games'), ...(full ? [logSheet, recNo] : []), ...nameSteps(upKid, 'Her line about today: "Today, the up groove. Watch!"'), ...upLesson(), ...upEnd()] },
  { name: 'no camera (finger)', open: plain({ init: { content: NOREC + KNOWN('Noa') } }), steps: [
    S('nocam-hello', 'No camera: the card "Your camera is off" in his half, her hello', 'talk', async (P, L) => { await begin(P, L, null); await reach(P, 'SCR.el("yoff") && (SCR.bubble() || SCR.sig(/Noa/))', 20, 'the camera card with her hello', .5); }),
    S('nocam-together', 'No camera: the lesson, sign TOGETHER! (dance along, nothing judged)', 'copy', async P => { await reach(P, 'P.n === "watch" && SCR.sig(/^(YOU!|TOGETHER!)$/)', 60, 'his turn without a camera', 1.2); }),
    ...(full ? [S('nocam-dance', 'No camera: the dance, "No camera, so I can\'t see you. Dance along with me!"', 'dance', async P => { await reach(P, 'P.n === "dance"', 120, 'the dance without a camera', 3); })] : [])] },
  ...(!full ? [] : [
  noNameRun(upKid), knownRun(upKid),
  { name: 'nobody there', open: plain({ init: { content: NOREC + KNOWN('Noa') } }), steps: [
    S('nobody-card', 'Nobody in the picture: the card "Put the phone down. Step back until I see your knees."', 'talk', async (P, L) => { await begin(P, L, KID.person('any', 'gone')); await reach(P, 'SCR.el("scard") && START.step === "place"', 60, 'the card "Put the phone down"', .6); }),
    stayOffer,
    S('nobody-along', 'Nobody for a minute: "I can\'t see you, so just dance along with me!"', 'copy', async P => { await reach(P, '!SCR.el("scard") && SCR.sig(/can.t see you/i)', 120, 'the note "I can\'t see you, so just dance along"', .8); })] },
  { name: 'laptop seat (top half only)', open: plain({ init: { content: NOREC + KNOWN('Noa') } }), steps: [
    S('desk-lesson', 'Sitting close: the lesson with the top half (chest, his turn)', 'copy', async (P, L) => { await begin(P, L, KID.person('up', 'good', 'desk')); await reach(P, 'P.n === "watch" && SCR.sig(/^(YOU!|TOGETHER!)$/)', 90, 'his turn in desk play', 1.2); }),
    S('desk-dance', 'Sitting close: the dance', 'dance', async P => { await reach(P, 'P.n === "dance" && SCR.sig("DANCE!")', 120, 'the dance in desk play', 3); })] },
  { name: 'stands still (no try)', open: plain({ init: { content: NOREC + KNOWN('Noa') } }), steps: [
    S('nearly', 'No try in his turn: once more together (sign TOGETHER!)', 'copy', async (P, L) => { await begin(P, L, KID.person('up', 'still', 'mid')); await reach(P, 'P.n === "watch" && SCR.sig("TOGETHER!")', 90, 'TOGETHER! after no try', 1.2); }),
    S('end-nothing', 'The end without a counted move: no praise, no card', 'talk', async P => { await reach(P, 'P.n === "ask" && SCR.bubble()', 200, 'the end line', .5); })] },
  { name: 'walks away, chat, buttons', open: plain({ init: { content: NOREC + KNOWN('Noa') } }), steps: [
    S('chat-open', 'Chat box open in the lesson (the Type button)', 'copy', async (P, L) => { await begin(P, L, upKid); await reach(P, 'P.n === "watch" && SCR.sig("YOU!")', 60, 'his first turn', .6); await tap(P, '#copen', 'the Type button'); await reach(P, 'SCR.el("cbox")', 1, 'the open chat box', .1); }),
    chatAsk('copy'),
    S('again-tap', 'AGAIN tapped: she shows the part once more', 'copy', async P => { await chatClose(P); await tap(P, /^AGAIN$/, 'the AGAIN button'); await reach(P, 'P.n === "show" && SCR.sign()', 20, 'the part shown again', 1); }),
    S('away', 'He walks out of the picture in the lesson', 'copy', async P => { await js(P, () => { QA.away = true; }); await reach(P, '!__n.pl.seen', 6, 'the page notices that he left'); await run(P, 6); })] },
  refusedRun('talk'), ...micRuns(upKid),
  { name: 'a code file is missing', open: plain({ noReady: true, route: miss('**/live/uppulse.js') }), steps: [bannerStep('file-missing', 'A code file is missing: the red banner instead of "Loading Nova…"')] }])];

/* ---------- ENERGY (t-energy, nn-energy) ---------- */
const enKid = KID.person('energy', 'good', 'mid');
const energyGame = () => [
  S('show-light', 'She shows her light: small move, small light (sign WATCH NOVA, the meter)', 'copy', async P => { await reach(P, 'P.n === "show" && SCR.sig(/WATCH NOVA/) && !SCR.told(/only your arms/)', 60, 'she shows her light', 1.5); }),
  S('try', 'First try: sign ARMS UP... AND DOWN, his light', 'copy', async P => { await reach(P, 'SCR.sig(/ARMS UP/)', 40, 'the first try', 2.5); }),
  S('try-got', 'Success: "There\'s your light!"', 'talk', async P => { await reach(P, 'SCR.says(/your light/)', 40, 'her line "There\'s your light!"', .3); }),
  S('arms-show', 'Round 1, arms: she shows it', 'copy', async P => { await reach(P, 'P.n === "show" && SCR.told(/only your arms/) && SCR.sig(/WATCH NOVA/)', 40, 'she shows the arms', .8); }),
  S('arms-turn', 'Round 1, arms: his turn (sign YOUR TURN: ARMS)', 'dance', async P => { await reach(P, 'SCR.sig(/YOUR TURN: ARMS/)', 30, 'his turn with the arms', 2.5); }),
  S('star', 'Success: the big word YOUR STAR!', 'dance', async P => { await reach(P, 'SCR.sig(/YOUR STAR!/)', 40, 'the big word YOUR STAR!', .3); }),
  S('bounce-turn', 'Round 2, bounce: his turn (sign YOUR TURN: BOUNCE)', 'dance', async P => { await reach(P, 'SCR.sig(/YOUR TURN: BOUNCE/)', 60, 'his turn with the bounce', 2.5); }),
  S('all-turn', 'Round 3, everything: his turn (sign YOUR TURN: EVERYTHING)', 'dance', async P => { await reach(P, 'SCR.sig(/YOUR TURN: EVERYTHING/)', 60, 'his turn with everything', 2.5); }),
  S('full-power', 'Success: the big word FULL POWER!', 'dance', async P => { await reach(P, 'SCR.sig(/FULL POWER!/)', 40, 'the big word FULL POWER!', .3); }),
  S('dance', 'The free dance (sign DANCE!)', 'dance', async P => { await reach(P, 'SCR.sig("DANCE!")', 40, 'the free dance', 3); }),
  S('win-card', 'The end: the win card (three stars, FULL POWER!)', 'card', async P => { await reach(P, 'SCR.el("kcard") && document.body.classList.contains("kc")', 60, 'the win card', .8); }),
  S('end-ask', 'The end: "Again, or a new game?"', 'talk', async P => { await reach(P, 'P.n === "ask" && SCR.bubble() && !document.body.classList.contains("kc")', 30, 'her question "Again, or a new game?"', .4); }),
  endScreen('End screen: Play again, Play another game, Send log')];
const energyRuns = (who, full) => [
  { name: 'camera, good player', open: holdOpen(), steps: [loading(who), start(full ? undefined : 'Start screen: Play with my camera, No camera, All games'), ...(full ? [logSheet, recNo] : []), ...nameSteps(enKid, 'Her line about today: "Today, energy. Watch my light!"'), ...energyGame()] },
  { name: 'no camera (finger)', open: plain({ init: { content: NOREC + KNOWN('Noa') } }), steps: [
    S('nocam-hello', 'No camera: the card "Your camera is off" in his half, her hello', 'talk', async (P, L) => { await begin(P, L, null); await reach(P, 'SCR.el("yoff") && (SCR.bubble() || SCR.sig(/Noa/))', 20, 'the camera card with her hello', .5); }),
    S('nocam-turn', 'No camera: his turn (finger play)', 'dance', async P => { await reach(P, 'SCR.sig(/YOUR TURN|ARMS UP|DANCE/)', 120, 'his turn without a camera', 2); })] },
  ...(!full ? [] : [
  noNameRun(enKid), knownRun(enKid),
  { name: 'too close (phone in the hand)', open: plain({ init: { content: NOREC + KNOWN('Noa') } }), steps: [
    S('place-card', 'Placing, too close: the card "Put the phone down. Step back until I see your knees."', 'talk', async (P, L) => { await begin(P, L, KID.person('energy', 'good', 'desk')); await reach(P, 'SCR.el("scard") && START.step === "place"', 90, 'the card "Put the phone down"', .6); }),
    stayOffer, stayTap()] },
  { name: 'nobody there', open: plain({ init: { content: NOREC + KNOWN('Noa') } }), steps: [
    S('nobody-card', 'Nobody in the picture: the card "Put the phone down"', 'talk', async (P, L) => { await begin(P, L, KID.person('any', 'gone')); await reach(P, 'SCR.el("scard") && START.step === "place"', 90, 'the card "Put the phone down"', .6); }),
    S('nobody-end', 'Nobody came: "Next time, we fill it together!"', 'talk', async P => { await reach(P, 'P.n === "ask" && SCR.bubble()', 200, 'the end line', .4); })] },
  { name: 'stands still (no try)', open: plain({ init: { content: NOREC + KNOWN('Noa') } }), steps: [
    S('nearly', 'No move in his turn: she invites (a big word, a hint)', 'dance', async (P, L) => { await begin(P, L, KID.person('energy', 'still', 'mid')); await reach(P, 'SCR.sig(/YOUR TURN|ARMS UP/)', 120, 'his turn'); await reach(P, 'SCR.sig(/TOGETHER|STEP IN/) || SCR.ev("help") > 0', 60, 'her invitation after no move', .6); }),
    S('end-nothing', 'The end without a star: no praise', 'talk', async P => { await reach(P, 'P.n === "ask" && (SCR.bubble() || SCR.el("kcard"))', 240, 'the end line', .5); })] },
  { name: 'walks away, chat, buttons', open: plain({ init: { content: NOREC + KNOWN('Noa') } }), steps: [
    S('chat-open', 'Chat box open in a round (the Type button)', 'dance', async (P, L) => { await begin(P, L, enKid); await reach(P, 'SCR.sig(/YOUR TURN: ARMS/)', 120, 'his turn with the arms', 1); await tap(P, '#copen', 'the Type button'); await reach(P, 'SCR.el("cbox")', 1, 'the open chat box', .1); }),
    chatAsk('dance'),
    S('away', 'He walks out in a round: the note "I can\'t see you. Step into the picture!"', 'dance', async P => { await chatClose(P); await js(P, () => { QA.away = true; }); await reach(P, 'SCR.sig(/see you|STEP IN/i)', 40, 'the note after he left', .5); }),
    S('away-card', 'He stays away: the card "Put the phone down" comes back in the middle of the game', 'talk', async P => { await reach(P, 'SCR.el("scard")', 30, 'the placing card after he left', .6); })] },
  refusedRun('talk'), ...micRuns(enKid),
  { name: 'a code file is missing', open: plain({ noReady: true, route: miss('**/live/mods/energy.js') }), steps: [bannerStep('file-missing', 'A code file is missing: the red banner instead of "Loading Nova…"')] }])];

/* ---------- FREEZE (t-freeze, nn-freeze): lane n38 ---------- */
const fzKid = KID.freeze3(F3.good);
const freezeRuns = (who, full) => [
  { name: 'camera, good player', open: holdOpen({ extra: '&ends=1' }), steps: [loading(who), start(full ? undefined : 'Start screen: Play with my camera, No camera, All games'), ...(full ? [recNo] : []), ...nameSteps(fzKid, ''),
    S('rules-dance', 'The rules: "When the music plays, we dance." (sign WATCH NOVA)', 'copy', async P => { await reach(P, 'P.n === "show" && SCR.says(/music plays/)', 40, 'the first rule', .6); }),
    S('rules-freeze', 'The rules: "When it stops, we freeze!" (the figure card STAR)', 'copy', async P => { await reach(P, 'P.n === "show" && SCR.says(/we freeze/)', 30, 'the second rule', .6); }),
    S('try-dance', 'The try: music on, sign DANCE!', 'dance', async P => { await reach(P, 'FZ.phase === "dance" && SCR.sig("DANCE!")', 40, 'the try with music', 1.5); }),
    S('get-ready', 'Just before the stop: sign GET READY…', 'dance', async P => { await reach(P, 'SCR.sig(/GET READY/)', 30, 'GET READY', .4); }),
    S('freeze', 'The stop: the big word FREEZE!, the room turns to ice', 'dance', async P => { await reach(P, 'FZ.phase === "hold" && SCR.sig("FREEZE!")', 20, 'FREEZE!', .2); }),
    S('hold', 'The hold: sign LIKE ME! / HOLD IT, his outline', 'dance', async P => { await reach(P, 'FZ.phase === "hold" && SCR.sig(/LIKE ME!|HOLD IT/)', 20, 'the hold', .5); }),
    S('held', 'Success: the big word JUST LIKE ME!', 'dance', async P => { await reach(P, 'SCR.sig(/JUST LIKE ME!|YOU HELD IT|HELD/)', 30, 'the praise after the hold', .3); }),
    S('real-game', 'Her line "You got it! Now the real game."', 'talk', async P => { await reach(P, 'SCR.says(/real game/)', 30, 'her line before the real game', .3); }),
    S('round-dance', 'Round 1: the dance, the row of stars on top', 'dance', async P => { await reach(P, 'P.n === "dance" && P.i === 1 && SCR.sig("DANCE!")', 40, 'round 1', 3); }),
    S('round-freeze', 'Round 1: FREEZE!', 'dance', async P => { await reach(P, 'P.n === "hold" && P.i === 1 && SCR.sig("FREEZE!")', 40, 'the freeze of round 1', .2); }),
    S('round-hold', 'Round 1: HOLD IT', 'dance', async P => { await reach(P, 'P.n === "hold" && SCR.sig("HOLD IT")', 20, 'HOLD IT', .6); }),
    S('trick', 'The trick round: the big word TRICK HELD!', 'dance', async P => { await reach(P, 'SCR.sig(/TRICK/)', 150, 'the trick round', .3); }),
    S('win-card', 'The end: the win card (GOLD!)', 'card', async P => { await reach(P, 'SCR.el("kcard") && document.body.classList.contains("kc")', 150, 'the win card', .8); }),
    S('end-ask', 'The end: "Again, or a new game?" with Play again and Play another game', 'talk', async P => { await reach(P, 'P.n === "ask" && SCR.bubble() && SCR.el("cam")', 40, 'her question with the two buttons', .4); }),
    endScreen('End screen: Play again, Play another game, Send log')] },
  { name: 'no camera (finger)', open: plain({ extra: '&ends=1', init: { content: NOREC + KNOWN('Noa') } }), steps: [
    S('nocam-hello', 'No camera: the card "Your camera is off" in his half, her hello', 'talk', async (P, L) => { await begin(P, L, null); await reach(P, 'SCR.el("yoff") && (SCR.bubble() || SCR.sig(/Noa/))', 20, 'the camera card with her hello', .5); }),
    S('nocam-freeze', 'No camera: FREEZE! (finger play)', 'dance', async P => { await reach(P, 'SCR.sig("FREEZE!")', 150, 'FREEZE! without a camera', .2); })] },
  ...(!full ? [] : [
  { name: 'never stops dancing', open: plain({ extra: '&ends=1', init: { content: NOREC + KNOWN('Noa') } }), steps: [
    S('try-moved', 'The try was not held: "That\'s how it goes. Now the real game!"', 'talk', async (P, L) => { await begin(P, L, KID.freeze3(F3.never)); await reach(P, 'SCR.says(/how it goes/)', 120, 'her line after a try that was not held', .4); }),
    S('moved', 'A miss in a round: he moved in the freeze (the big word LOCK YOUR ARMS!, no star)', 'dance', async P => { await reach(P, 'SCR.sig(/LOCK YOUR|SO CLOSE|MOVED|ALMOST/)', 120, 'the word after a hold that was not held', .3); }),
    S('nearly', 'Nearly: the big word SO CLOSE!', 'dance', async P => { await reach(P, 'SCR.sig(/SO CLOSE/)', 150, 'the big word SO CLOSE!', .3); }),
    S('end-nothing', 'The end without a star: "You danced with me all the way!"', 'talk', async P => { await reach(P, 'P.n === "ask" && SCR.bubble()', 300, 'the end line', .5); })] },
  { name: 'sitting close', open: plain({ extra: '&ends=1', init: { content: NOREC + KNOWN('Noa') } }), steps: [
    S('place-card', 'Placing, too close: the card "Stand up and step back until I see your knees."', 'talk', async (P, L) => { await begin(P, L, KID.freeze3(F3.sitting)); await reach(P, 'SCR.el("scard") && START.step === "place"', 90, 'the placing card', .6); }),
    stayOffer, stayTap('"Stay here" tapped: head, shoulders and arms only')] },
  { name: 'nobody there', open: plain({ extra: '&ends=1', init: { content: NOREC + KNOWN('Noa') } }), steps: [
    S('nobody-card', 'Nobody in the picture: the placing card', 'talk', async (P, L) => { await begin(P, L, KID.freeze3(F3.gone)); await reach(P, 'SCR.el("scard") && START.step === "place"', 90, 'the placing card', .6); })] }])];

/* ---------- the old Wave page the door still opens (t-wave) ---------- */
const owKid = KID.person('wave', 'good', 'mid');
const OLDWAVE = { c: 't-wave', who: 'Nova', lane: 'free (the page the door opens for "Wave"; the new Wave is t-wave3)', runs: [
  { name: 'camera, good player', open: holdOpen(), steps: [loading('Nova'), start(), recNo, ...nameSteps(owKid, ''),
    ...upLesson(['WRIST', 'ELBOW', 'SHOULDER']),
    S('game', 'The catch game with music: he sends the wave to her', 'dance', async P => { await reach(P, 'P.n === "turn"', 60, 'the game', 3); }),
    S('game-praise', 'Success in the game: her praise', 'dance', async P => { await reach(P, 'P.n === "turn" && SCR.bubble() && SCR.ev("lift") > 0', 90, 'a counted wave with her praise', .3); }),
    S('end-line', 'The end: the win card or her line, then "Again, or a new game?"', 'talk', async P => { await reach(P, 'P.n === "ask" && (SCR.el("kcard") || SCR.bubble())', 120, 'the end of the game', .6); }),
    endScreen()] },
  { name: 'no camera (finger)', open: plain({ init: { content: NOREC + KNOWN('Noa') } }), steps: [
    S('nocam-hello', 'No camera: the card "Your camera is off" in his half, her hello', 'talk', async (P, L) => { await begin(P, L, null); await reach(P, 'SCR.el("yoff") && (SCR.bubble() || SCR.sig(/Noa/))', 20, 'the camera card with her hello', .5); })] }] };

/* ====================================================== MAGIC MOMENTS (t-magic) ====================================================== */
const mgKid = KID.person('any', 'good', 'mid');
const magicPick = async P => { await reach(P, 'SCR.el("#mgu button")', 40, 'the animal buttons', .6); };
const MAGIC = { c: 't-magic', who: 'Nova', lane: 'free', runs: [
  { name: 'camera, good player', open: holdOpen(), steps: [
    loading('Nova'), start('Start screen: Play with my camera, No camera'),
    S('hello', 'Hello: "Hi! I\'m Nova. Come and dance with me!"', 'talk', async (P, L) => { await begin(P, L, mgKid); await reach(P, 'SCR.says(/Come and dance/)', 15, 'her hello', .4); }),
    S('pick', 'The choice: "Who do you want to be?", the animal buttons round him', 'talk', async P => { await magicPick(P); }),
    S('arms-up', 'An animal is tapped: "Now, arms up BIG!"', 'copy', async P => { await tap(P, '#mgu button', 'an animal button'); await reach(P, 'SCR.says(/arms up/i)', 30, 'her line "arms up BIG"', .5); }),
    S('become', 'The magic moment: he is the animal (the big word TIGER!)', 'dance', async P => { await reach(P, 'SCR.el("big") && /!/.test(SCR.txt("big")) && MAGIC.stage', 60, 'the big word of the animal', .3); }),
    S('mirror', 'He is the animal in his half: Another animal, Dance with Nova, Back to me', 'dance', async P => { await reach(P, 'SCR.el("mgnext") && !SCR.txt("big")', 20, 'the three buttons under the animal', .6); }),
    S('room', 'He dances beside her in her room as the animal (his own picture small in a circle)', 'dance', async P => { await reach(P, 'P.n === "dance" && SCR.el("mgp")', 60, 'the animal in her room', 3); }),
    S('last', 'The warning before the end: the big word LAST ROAR!', 'dance', async P => { await reach(P, 'P.n === "dance" && SCR.txt("big")', 150, 'the last-call word', .3); }),
    S('back', 'He is himself again: "And it\'s you again! I loved that!"', 'talk', async P => { await reach(P, 'P.n === "ask" && SCR.bubble()', 40, 'her line after the magic', .4); }),
    S('card', 'The picture card: "You were a tiger!", Another animal, All games, Save picture', 'card', async P => { await reach(P, 'SCR.el("mgmore") && SCR.el("mgok")', 30, 'the picture card', .8); }),
    S('again-pick', '"Another animal" tapped: "Who do you want to be?" once more', 'talk', async P => { await tap(P, '#mgmore', 'the button "Another animal"'); await reach(P, 'SCR.says(/Who do you want to be/)', 20, 'her question once more', .3); }),
    S('back-to-me', 'The animal again, then "Back to me" tapped: he is himself within seconds', 'talk', async P => { await reach(P, 'SCR.el("mgback")', 80, 'the button "Back to me"', .5); await tap(P, '#mgback'); await reach(P, 'SCR.says(/you again/)', 30, 'her line after "Back to me"', .4); })] },
  { name: 'no camera (finger)', open: plain(), steps: [
    S('nocam-pick', 'No camera: the card "Your camera is off" with the animal buttons over it', 'talk', async (P, L) => { await begin(P, L, null); await magicPick(P); }),
    S('nocam-room', 'No camera: the animal dances beside her all the same', 'dance', async P => { await tap(P, '#mgu button', 'an animal button'); await reach(P, 'P.n === "dance"', 90, 'the animal in her room without a camera', 3); })] },
  { name: 'nobody chooses, nobody there', open: plain(), steps: [
    S('nobody-pick', 'Nobody in the picture: the animal buttons over an empty room', 'talk', async (P, L) => { await begin(P, L, KID.person('any', 'gone')); await magicPick(P); }),
    S('nobody-room', 'Nobody chose: an animal is chosen for him and comes all the same', 'dance', async P => { await reach(P, 'P.n === "dance"', 150, 'the animal that was chosen for him', 3); })] },
  { name: 'walks away', open: plain(), steps: [
    S('away', 'He walks out while he is the animal: it stays and dances by itself', 'dance', async (P, L) => { await begin(P, L, mgKid); await magicPick(P); await tap(P, '#mgu button'); await reach(P, 'P.n === "dance" && SCR.el("mgp")', 120, 'the animal in her room', 2); await js(P, () => { QA.away = true; }); await run(P, 6); })] },
  refusedRun('talk'),
  { name: 'an animal file is missing', open: plain({ extra: '&be=frog', route: miss('**/magic/frog.bin') }), steps: [
    S('file-missing', 'The file of the animal is missing: the red banner, the page goes on', 'card', async (P, L) => { await begin(P, L, mgKid); await reach(P, 'QA.banners().length > 0', 120, 'the red banner', .5); })] }] };

/* ====================================================== RIO (rio-up: lane n39, rio-star: lane n35) ====================================================== */
const RIOPARTS = ['KNEES', 'HIPS', 'CHEST', 'SHOULDERS', 'HEAD'];
const RIOUP = { c: 'rio-up', who: 'Rio', lane: 'n39', runs: [
  { name: 'camera, good player', open: holdOpen(), steps: [
    loading('Rio'), start('Start screen: Play with my camera, No camera'),
    S('hello', 'Hello: Rio waves, sign THE UP GROOVE', 'talk', async (P, L) => { await begin(P, L, KID.rio('cooperative')); await reach(P, 'RUP.step === "hello" && SCR.sig("THE UP GROOVE")', 20, 'the sign THE UP GROOVE', .5); }),
    ...RIOPARTS.flatMap(W => [
      S(W.toLowerCase() + '-watch', `Lesson, ${W.toLowerCase()}: he shows it (sign WATCH ${W})`, 'copy', async P => { await reach(P, `SCR.sig(/WATCH ${W}/)`, 60, `WATCH ${W}`, 1.2); }),
      S(W.toLowerCase() + '-together', `Lesson, ${W.toLowerCase()}: TOGETHER!`, 'copy', async P => { await reach(P, 'RUP.copy && SCR.sig("TOGETHER!")', 30, 'TOGETHER!', 1.5); })]),
    S('all-show', 'Lesson: ALL OF IT', 'copy', async P => { await reach(P, 'SCR.sig("ALL OF IT")', 60, 'ALL OF IT', 1.2); }),
    S('dance', 'The dance with the song (sign DANCE!)', 'dance', async P => { await reach(P, 'P.n === "dance" && SCR.sig("DANCE!")', 60, 'the dance', .8); }),
    S('layer', 'Success in the dance: a new layer of the song (sign + DRUMS)', 'dance', async P => { await reach(P, 'P.n === "dance" && SCR.sig(/^\\+ /)', 60, 'a new layer of the song', .3); }),
    S('end-sign', 'The end: YOU MADE THE SONG!', 'talk', async P => { await reach(P, 'RUP.step === "end" && SCR.sign()', 120, 'the end sign', .5); }),
    endScreen('End screen: Play again')] },
  { name: 'too close', open: plain(), steps: [
    S('place-back', 'Placing, too close: sign STEP BACK', 'talk', async (P, L) => { await begin(P, L, KID.rio('close')); await reach(P, 'RUP.step === "place" && SCR.sig(/STEP BACK|TO THE MIDDLE/)', 40, 'the sign STEP BACK', .8); })] },
  { name: 'nobody there', open: plain(), steps: [
    S('nobody', 'Nobody in the picture: sign STEP IN', 'talk', async (P, L) => { await begin(P, L, KID.rio('gone')); await reach(P, 'RUP.step === "place" && SCR.sig("STEP IN")', 40, 'the sign STEP IN', .8); })] },
  { name: 'no camera (finger)', open: plain(), steps: [
    S('nocam-hello', 'No camera: the card "Your camera is off" in his half, Rio\'s hello', 'talk', async (P, L) => { await begin(P, L, null); await reach(P, 'RUP.step === "hello" && SCR.el("yoff")', 20, 'the camera card with his hello', 1.5); }),
    S('nocam-together', 'No camera: the lesson (dance along)', 'copy', async P => { await reach(P, 'SCR.sig(/WATCH|TOGETHER/) && RUP.step !== "hello"', 90, 'the lesson without a camera', 1.2); })] }] };
const pressStep = (id, title, lay, label, after = 1.6) => S(id, title, lay, async (P, L) => { await ready(P, L); await tap(P, new RegExp('^' + label + '$'), 'the button ' + label); await run(P, after); });
const RIOSTAR = { c: 'rio-star', who: 'Rio', lane: 'n35', runs: [
  { name: 'the buttons of the show page', open: holdOpen(), steps: [
    loading('Rio'),
    S('face', 'Rio\'s face (the page starts by itself, button Face lit)', 'talk', async (P, L) => { await ready(P, L); await run(P, 1.5); }),
    pressStep('talk', 'Button Talk: he speaks', 'talk', 'Talk', 1.2), pressStep('smile', 'Button Smile', 'talk', 'Smile'), pressStep('wow', 'Button Wow', 'talk', 'Wow'),
    pressStep('body', 'Button Whole body', 'dance', 'Whole body', 2), pressStep('dance', 'Button Dance: he dances, whole body', 'dance', 'Dance', 4)] }] };

/* ====================================================== NEW NOVA show pages (nova-real: lane n34, nova-star: lane n36) ====================================================== */
const realPage = (c, lane, title) => ({ c, who: 'New Nova', lane, runs: [
  { name: 'the buttons of the show page', open: holdOpen(), steps: [
    loading('Nova'),
    S('hello', `${title}: the page starts by itself; her hello "Hi again! So good to see you!" (button Say hi)`, 'talk', async (P, L) => { await ready(P, L); if (!(await js(P, () => !!SCR.bubble()))) await tap(P, /^Say hi$/, 'the button Say hi'); await reach(P, 'SCR.bubble()', 6, 'her hello', .5); }),
    pressStep('dance', 'Button Dance', 'dance', 'Dance', 4), pressStep('groove', 'Button Groove', 'dance', 'Groove', 3), pressStep('freeze', 'Button Freeze', 'dance', 'Freeze', 2.5),
    pressStep('wave', 'Button Wrist wave', 'copy', 'Wrist wave', 2.5), pressStep('talk', 'Button Talk: she speaks', 'talk', 'Talk', 1.5), pressStep('parts', 'Button Parts', 'copy', 'Parts', 3),
    S('old-loading', 'Switch "Old Nova" tapped: the bubble "Loading today\'s Nova…"', 'talk', async P => { if (await js(P, () => !!SCR.button('Back'))) await tap(P, /^Back$/); await tap(P, /^Old Nova$/, 'the switch Old Nova'); await run(P, .3); }),
    S('old', 'Old Nova stands in the same room (the switch is on Old Nova)', 'dance', async P => { for (let i = 0; i < 50 && await js(P, () => SCR.says(/Loading/)); i++) { await P.p.waitForTimeout(300); await run(P, .2); } if (await js(P, () => SCR.says(/Loading/))) throw new Error('not reached: Old Nova did not come within 15 s (the bubble still says Loading)'); await run(P, 1.5); })] }] });

/* ====================================================== THE LIST ====================================================== */
const page = (c, who, lane, runs) => ({ c, who, lane, runs });
const PAGES = [
  HOME,
  page('t-wave3', 'Nova', 'free', waveRuns('Nova', true)),
  page('t-up', 'Nova', 'free', upRuns('Nova', true)),
  page('t-energy', 'Nova', 'free', energyRuns('Nova', true)),
  MAGIC,
  OLDWAVE,
  page('t-freeze', 'Nova', 'n38', freezeRuns('Nova', true)),
  RIOUP, RIOSTAR,
  page('nn-wave', 'New Nova', 'n34', waveRuns('New Nova', false)),
  page('nn-up', 'New Nova', 'n34', upRuns('New Nova', false)),
  page('nn-energy', 'New Nova', 'n34', energyRuns('New Nova', false)),
  page('nn-freeze', 'New Nova', 'n34', freezeRuns('New Nova', false)),
  realPage('nova-real', 'n34', 'New Nova, movement test'),
  realPage('nova-star', 'n36', 'New Nova, living face')];
for (const p of PAGES) for (const r of p.runs) r.open = { c: p.c, ...r.open };   /* lib.cjs open() needs the page name; size and port come from the audit */
module.exports = { PAGES, SIZES, reach, run, tap, type, prep, begin, ready, KID };
