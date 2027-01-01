/* INTRO: THE WAIT IS A SHOW (31 Dec 2026, lane n48 INTRO). Extends the arrival of lane n40 (boot.js, mods/arrive.js). Skill: arrival-and-comeback.
   Owner: "make it more interesting, put text over it that helps the user, make some animal animation that makes sense with it. The concept is approved."
   Loaded by live/arrive/boot.js ONLY on a page with "arrive": { "intro": 1 } (or &intro=1, or &in=1|2|3). Nothing here runs on any other page.
   1. Two of the room's animals get the room ready while the page loads (drawn in code: Pom the rabbit and Mog the green friend; small cut-outs of our own pictures: frog, monkey, tiger, dragon).
      Each does ONE act: peeks into the ring, sweeps, tests a lamp, stretches, carries her scarf. Another pair every visit. A tap gets an answer at once.
   2. One helping tip at a time in the ring: at most 4 words, 26 px, with a small moving picture for a child who cannot read. Tips come from the page ("arrive": { "tips": "body" | "finger" | "talk" }).
   3. Three entrances, &in=1|2|3 (or "arrive": { "in": 1 }): 1 she steps through the ring like a door, 2 she pops up from below with a spin, 3 the animals pull a curtain and she is caught dancing and laughs.
      Rio: 1 = he slides in and pops his collar. Every one has anticipation, a landing and its own sound made in code. She speaks at the landing.
   4. Return visit: an animal holds "You came back!", the entrance is shorter.
   5. Slow: after 10 s an animal holds "Still coming" and the other starts a new act; again every 10 s. Fast: the show plays 2.5 s before she comes, so the entrance is never skipped.
   Numbers marked [CLI-FILL] are our own choice, not measured on children. Test and film: tools/n3d/intro/. window.INTRO for tests. */
(function () {
  'use strict';
  var W = window, D = document, A = W.ARRIVE; if (!A || !A.introOn || W.INTRO) return;
  var now = function () { return performance.now(); }, rio = A.who === 'rio', back = A.visits > 0, calm = A.calm, O = A.cfg || {};
  var I = W.INTRO = { n: A.inN, t: {}, taps: 0, lastTap: null, tips: [], acts: [] };
  var MIN = 2500, STILL = 10000;   /* task: the show plays at least 2.5 s; "Still coming" after 10 s */
  var SLOW = A.slow || 1;

  /* ---------- sound made in code ---------- */
  function ac() { return A.ac && A.ac(); }
  function sweep(f0, f1, at, len, vol, type) { var c = ac(); if (!c) return; try { var o = c.createOscillator(), g = c.createGain(), t = c.currentTime + (at || 0); o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol || .1, t + Math.min(.02, len / 3)); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g).connect(c.destination); o.start(t); o.stop(t + len + .05); } catch (e) { } }
  var nb = null;
  function noise(at, len, vol, f0, f1, q) { var c = ac(); if (!c) return; try { if (!nb) { nb = c.createBuffer(1, c.sampleRate, c.sampleRate); var d = nb.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + (at || 0); s.buffer = nb; s.loop = true; f.type = 'bandpass'; f.Q.value = q || 1.2; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + len * .3); g.gain.exponentialRampToValueAtTime(.0008, t + len); s.connect(f).connect(g).connect(c.destination); s.start(t); s.stop(t + len + .05); } catch (e) { } }
  var lo = rio ? .5 : 1;
  var SND = {
    squeak: function (i) { var f = [760, 560, 900, 640, 480, 820][i % 6]; sweep(f, f * 1.7, 0, .09, .09, 'triangle'); sweep(f * 1.5, f * 2.1, .08, .08, .06, 'triangle'); },
    step: function (at) { sweep(150, 62, at, .13, .2); noise(at, .07, .04, 900, 300); },
    shimmer: function () { [1047, 1319, 1568, 2093].forEach(function (f, i) { sweep(f, f * 1.01, i * .09, .5, .05); }); },
    whistle: function (len) { sweep(260 * lo, 1250 * lo, 0, len, .075); },
    whirl: function (len) { for (var i = 0; i < 7; i++) sweep((500 + i * 130) * lo, (760 + i * 150) * lo, i * len / 8, .09, .05, 'triangle'); },
    boing: function () { sweep(420 * lo, 150 * lo, 0, .16, .13); sweep(150 * lo, 330 * lo, .15, .22, .1); sweep(90, 45, 0, .2, .2); },
    swish: function (at, up) { noise(at, .38, .1, up ? 500 : 3200, up ? 3600 : 500, .8); },
    roll: function (len) { for (var i = 0, t = 0; t < len; i++) { sweep(190, 120, t, .05, .1, 'triangle'); t += Math.max(.045, .13 - i * .012); } },
    oh: function () { sweep(520 * lo, 980 * lo, 0, .13, .1, 'triangle'); },
    giggle: function () { var n = rio ? 3 : 5, f = rio ? 420 : 1250; for (var i = 0; i < n; i++) sweep(f * (1 - i * .06), f * (1 - i * .06) * .78, i * (rio ? .15 : .11), rio ? .12 : .09, .085, 'triangle'); },
    slide: function (len) { noise(0, len, .11, 600, 2600, .7); sweep(1900, 2700, len - .05, .07, .06, 'square'); sweep(115, 48, len, .28, .24); },
    ting: function (at) { sweep(2637, 2640, at, .6, .07); sweep(3951, 3955, at + .02, .4, .03); },
    open: function (len) { noise(0, len + .05, .07, 400, 2400, .7); sweep(330, 660, 0, len, .05); },   /* the door of light opens; then nothing sounds until her first stride */
    leap: function (at, len) { sweep(300 * lo, 1100 * lo, at, len * .8, .07); },
    land: function (big) { sweep(big ? 150 : 120, big ? 38 : 50, 0, big ? .34 : .22, big ? .3 : .22); if (big) { noise(0, .16, .13, 1400, 240, .6); sweep(2093, 2100, .05, .5, .045); sweep(3136, 3140, .09, .4, .03); } if (A.chord) A.chord(!!big); }
  };
  I.SND = SND;

  /* ---------- the animals ---------- */
  var S = function (w, h, vb, d, st) { return '<svg width="' + w + '" height="' + h + '" viewBox="' + vb + '" style="' + (st || '') + '" aria-hidden="true">' + d + '</svg>'; };
  var eye = function (x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#2a1a3e"/><circle cx="' + (x + r * .35) + '" cy="' + (y - r * .35) + '" r="' + (r * .34) + '" fill="#fff"/>'; };
  var FEET = function (c) { return '<ellipse cx="37" cy="123" rx="13" ry="7" fill="' + c + '"/><ellipse cx="63" cy="123" rx="13" ry="7" fill="' + c + '"/>'; };
  var ARM = function (c) { return S(18, 34, '0 0 18 34', '<rect x="2" y="1" width="14" height="32" rx="7" fill="' + c + '"/>'); };
  var CAST = {
    pom: { name: 'Pom', c: '#f6ead8', drawn: 1,
      head: S(100, 80, '0 0 100 80', '<g class="inear"><ellipse cx="36" cy="22" rx="8" ry="21" fill="#f6ead8" transform="rotate(-9 36 40)"/><ellipse cx="36" cy="23" rx="4" ry="15" fill="#ffb3cf" transform="rotate(-9 36 40)"/><ellipse cx="64" cy="22" rx="8" ry="21" fill="#f6ead8" transform="rotate(9 64 40)"/><ellipse cx="64" cy="23" rx="4" ry="15" fill="#ffb3cf" transform="rotate(9 64 40)"/></g><ellipse cx="50" cy="54" rx="26" ry="23" fill="#f6ead8"/>' + eye(40, 51, 4.2) + eye(60, 51, 4.2) + '<ellipse cx="34" cy="60" rx="5" ry="3" fill="#ffb3cf" opacity=".8"/><ellipse cx="66" cy="60" rx="5" ry="3" fill="#ffb3cf" opacity=".8"/><ellipse cx="50" cy="58" rx="3" ry="2.2" fill="#ff7fae"/><path d="M45 63q5 5 10 0" fill="none" stroke="#2a1a3e" stroke-width="2" stroke-linecap="round"/>'),
      body: S(100, 130, '0 0 100 130', FEET('#efdcc4') + '<ellipse cx="50" cy="98" rx="24" ry="27" fill="#f6ead8"/><ellipse cx="50" cy="103" rx="14" ry="16" fill="#fff"/><path d="M29 77q21 12 42 0l-2 9q-19 9 -38 0z" fill="#ffc928"/><path d="M60 83l9 14-10-2z" fill="#f5b400"/>') },
    mog: { name: 'Mog', c: '#63cf55', drawn: 1,
      head: S(100, 80, '0 0 100 80', '<path d="M31 30l-6-17 14 10zM69 30l6-17-14 10z" fill="#f6ead8"/><path d="M44 22q6-16 12 0z" fill="#9b5de5"/><ellipse cx="50" cy="52" rx="29" ry="25" fill="#63cf55"/><circle cx="39" cy="48" r="10" fill="#fff"/><circle cx="62" cy="50" r="6.5" fill="#fff"/>' + eye(40, 49, 4.6) + eye(62, 51, 3.2) + '<path d="M38 64q12 9 24 0" fill="none" stroke="#1f5c20" stroke-width="2.4" stroke-linecap="round"/><path d="M46 67l3 5 3-4.6z" fill="#fff"/>'),
      body: S(100, 130, '0 0 100 130', FEET('#4fb845') + '<ellipse cx="50" cy="99" rx="27" ry="26" fill="#63cf55"/><ellipse cx="50" cy="104" rx="15" ry="14" fill="#8fe07f"/>') },
    frog: { name: 'frog', c: '#4fc437', b2: '#f1f7c8' }, monkey: { name: 'monkey', c: '#8b5225', b2: '#f0c9a0' }, tiger: { name: 'tiger', c: '#f08b1d', b2: '#fff3df' }, dragon: { name: 'dragon', c: '#3fc3b1', b2: '#e9f5c9' }
  };
  ['frog', 'monkey', 'tiger', 'dragon'].forEach(function (n) { var c = CAST[n]; c.pic = 'live/magic/cut-' + n + '.webp'; c.head = '<img src="' + c.pic + '" width="104" height="104" alt="" draggable="false" style="display:block">';
    c.body = S(100, 130, '0 0 100 130', FEET(c.c) + '<ellipse cx="50" cy="97" rx="33" ry="28" fill="' + c.c + '"/><ellipse cx="50" cy="104" rx="17" ry="15" fill="' + c.b2 + '"/>'); });
  /* another pair and other acts every visit: a counter of our own on the device (not the saved play, which belongs to live/memory.js) */
  var nth = 0; try { nth = +localStorage.getItem('nova.intro.n') || 0; localStorage.setItem('nova.intro.n', String(nth + 1)); } catch (e) { }
  var q = new URLSearchParams(location.search); if (q.get('pair')) nth = +q.get('pair') || 0;
  var PAIRS = [['pom', 'mog'], ['frog', 'tiger'], ['monkey', 'dragon'], ['mog', 'pom'], ['tiger', 'monkey'], ['dragon', 'frog'], ['pom', 'mog'], ['frog', 'monkey'], ['tiger', 'dragon']];   /* a pair is always of one drawing style (review round 1) */
  var ACTS = ['peek', 'sweep', 'light', 'stretch', 'carry'], ACTP = [[0, 1], [4, 2], [3, 0], [1, 4], [2, 3], [0, 4], [1, 2], [3, 1], [4, 0], [2, 1]];
  var pair = PAIRS[nth % PAIRS.length], ap = ACTP[nth % ACTP.length]; I.pair = pair; I.acts = [ACTS[ap[0]], ACTS[ap[1]]];
  var scarf = rio ? '#1fb5a6' : '#ffc928';
  var PROP = {
    sweep: '<div class="inprop inbroom">' + S(70, 100, '0 0 70 100', '<rect x="32" y="2" width="6" height="66" rx="3" fill="#c98b4a"/><path d="M18 66h34l8 30H10z" fill="#ffd86b"/><path d="M18 66h34v9H18z" fill="#ff8fc7"/><path d="M20 80v14M30 80v15M40 80v15M50 80v14" stroke="#e0a92e" stroke-width="2"/>') + '</div><i class="indust"></i><i class="indust d2"></i>',
    light: '<div class="inprop inlamp">' + S(60, 120, '0 0 60 120', '<path class="incone" d="M22 26L-6 -64h72L38 26z" fill="#fff6a8"/><rect x="27" y="42" width="6" height="66" rx="3" fill="#6b4fb8"/><path d="M10 114q20-12 40 0z" fill="#6b4fb8"/><rect x="14" y="22" width="32" height="24" rx="8" fill="#34205f"/><ellipse class="inbulb" cx="30" cy="24" rx="13" ry="6" fill="#fff6a8"/>', 'overflow:visible') + '</div>',
    carry: '<div class="inprop inscarf">' + S(90, 34, '0 0 90 34', '<path d="M4 8q20-10 41 0t41 0v14q-20 10-41 0t-41 0z" fill="' + scarf + '"/><path d="M78 20l10 12-14-3z" fill="' + scarf + '"/><path d="M14 9v13M28 7v14M60 9v14M74 7v13" stroke="#0002" stroke-width="2"/>') + '</div>',
    peek: '', stretch: '<i class="instar">\u2726</i>'
  };
  function actor(id, i) { var c = CAST[id], e = D.createElement('div'); e.className = 'ina'; e.dataset.i = i;
    e.innerHTML = '<div class="insign"></div><div class="inw"><div class="inb"><div class="inbody">' + c.body + '</div><div class="inarm l">' + ARM(c.c) + '</div><div class="inarm r">' + ARM(c.c) + '</div><div class="inhead' + (c.drawn ? '' : ' cut') + '">' + c.head + '</div><div class="inprops"></div><i class="intap"></i></div></div>';
    return { id: id, c: c, el: e, i: i, act: '', hits: 0 }; }
  function setAct(a, act) { ACTS.concat(['sign', 'cheer', 'pull']).forEach(function (n) { a.el.classList.remove('a-' + n); }); a.act = act; a.el.classList.add('a-' + act); a.el.querySelector('.inprops').innerHTML = PROP[act] || ''; }
  function sign(a, html) { var s = a.el.querySelector('.insign'); s.innerHTML = html; s.classList.toggle('on', !!html); if (html) setAct(a, 'sign'); }

  /* ---------- the tips: a moving picture and at most 4 words ---------- */
  var FIG = function (x, y, k, cls) { return '<g class="' + (cls || '') + '" transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><circle cx="0" cy="-30" r="8" fill="#ffd23f"/><path d="M0-21V2M0-14l-11 9M0-14l11 9M0 2l-8 18M0 2l8 18" fill="none" stroke="#ffd23f" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>'; };
  var PIC = {
    back: '<rect x="12" y="34" width="22" height="40" rx="5" fill="#fff"/><rect x="16" y="39" width="14" height="27" rx="2" fill="#9d86d6"/><g class="tp-back">' + FIG(56, 62, .95) + '</g><circle class="tp-f1" cx="62" cy="88" r="4" fill="#ff8fc7"/><circle class="tp-f2" cx="86" cy="88" r="4" fill="#ff8fc7"/><path d="M52 96h44m-8-6l8 6-8 6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>',
    body: '<path d="M24 26V12h14M96 26V12H82M24 82v14h14M96 82v14H82" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><g class="tp-fit">' + FIG(60, 62, 1.25) + '</g><g class="tp-ok"><circle cx="92" cy="22" r="12" fill="#5ad1b0"/><path d="M86 22l4 5 8-9" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></g>',
    sound: '<path d="M22 44h16l20-17v54L38 64H22z" fill="#fff"/><path class="tp-w1" d="M68 42q8 12 0 24" fill="none" stroke="#ffd23f" stroke-width="6" stroke-linecap="round"/><path class="tp-w2" d="M80 33q14 21 0 42" fill="none" stroke="#ffd23f" stroke-width="6" stroke-linecap="round"/><path class="tp-w3" d="M92 24q20 30 0 60" fill="none" stroke="#ffd23f" stroke-width="6" stroke-linecap="round"/>',
    room: '<g class="tp-bl"><rect x="34" y="60" width="20" height="22" rx="4" fill="#ff8fc7"/></g><g class="tp-br"><rect x="66" y="56" width="20" height="26" rx="4" fill="#5ad1b0"/></g><g class="tp-spin">' + FIG(60, 60, 1) + '</g><path d="M30 96H10m8-6l-8 6 8 6M90 96h20m-8-6l8 6-8 6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>',
    knees: '<path d="M24 26V12h14M96 26V12H82M24 82v14h14M96 82v14H82" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><g class="tp-fit">' + FIG(60, 58, 1.2) + '<circle class="tp-kn" cx="54.5" cy="72" r="6" fill="none" stroke="#ff8fc7" stroke-width="3.5"/><circle class="tp-kn" cx="65.5" cy="72" r="6" fill="none" stroke="#ff8fc7" stroke-width="3.5"/></g><g class="tp-ok"><circle cx="92" cy="22" r="12" fill="#5ad1b0"/><path d="M86 22l4 5 8-9" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></g>',
    arms: '<path d="M14 30V16h14M106 30V16H92M14 78v14h14M106 78v14H92" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(60 62) scale(1.15)"><circle cx="0" cy="-30" r="8" fill="#ffd23f"/><path d="M0-21V2M0 2l-8 18M0 2l8 18" fill="none" stroke="#ffd23f" stroke-width="6" stroke-linecap="round"/><g class="tp-arm"><path d="M0-14l-30-4M0-14l30-4" fill="none" stroke="#ffd23f" stroke-width="6" stroke-linecap="round"/><circle class="tp-kn" cx="-32" cy="-18" r="6" fill="none" stroke="#ff8fc7" stroke-width="3.5"/><circle class="tp-kn" cx="32" cy="-18" r="6" fill="none" stroke="#ff8fc7" stroke-width="3.5"/></g></g><g class="tp-ok"><circle cx="96" cy="20" r="11" fill="#5ad1b0"/><path d="M90 20l4 5 8-9" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></g>',
    tap: '<circle class="tp-rip" cx="60" cy="44" r="14" fill="none" stroke="#ffd23f" stroke-width="5"/><g class="tp-fing"><path d="M53 50v-20a7 7 0 0 1 14 0v22l14 3q7 2 6 9l-3 22H56L42 66q-3-6 3-8z" fill="#fff"/></g>'
  };
  var TXT = { nova: { back: '2 big steps back', body: 'Show your whole body', sound: 'Turn the sound up', room: 'Make room to dance', tap: 'Tap to play', knees: 'Show me your knees', arms: 'Show both your arms' },
    rio: { back: 'Back up 2 steps', body: 'Whole body in view', sound: 'Sound way up', room: 'Clear the floor', tap: 'Tap to play', knees: 'Knees in view', arms: 'Both arms in view' } };
  var SETS = { body: ['back', 'body', 'sound', 'room'], knees: ['back', 'knees', 'sound', 'room'], arms: ['back', 'arms', 'sound', 'room'], move: ['back', 'sound', 'room'], finger: ['sound', 'tap'], talk: ['sound'] };   /* knees: games that need the child down to the knees (Freeze, Energy, Up Groove) · arms: the Wave · move: a camera game with no set framing */
  var kind = SETS[O.tips] ? O.tips : 'body', tips = SETS[kind].slice(); if (back && tips.length > 2) tips = [tips[nth % 2 ? 1 : 0], 'sound'];   /* return visit: shorter */
  I.tipSet = kind;

  /* ---------- the stage ---------- */
  var css = D.createElement('style'); css.textContent =
    '#intro{position:fixed;inset:0;z-index:4;pointer-events:none;overflow:hidden;font-family:"Baloo 2","Nunito",system-ui,sans-serif;-webkit-user-select:none;user-select:none}' +
    '.ina{position:absolute;width:0;height:0;transform:scale(var(--k,1));transition:left .45s cubic-bezier(.4,0,.3,1),top .45s,opacity .4s}' +
    '.inw{position:absolute;left:0;top:0;width:0;height:0;will-change:transform}' +
    '.inb{position:absolute;left:-50px;top:-130px;width:100px;height:130px;transform-origin:50% 100%;will-change:transform;animation:inbr 1.9s ease-in-out infinite;pointer-events:auto;cursor:pointer;touch-action:manipulation}' +
    '.inb>*{position:absolute;will-change:transform}.inbody{left:0;top:0}.inhead{left:0;top:0;transform-origin:50% 85%;animation:inht 3.1s ease-in-out infinite}.inhead.cut{left:-2px;top:-4px}' +
    '.inarm{top:74px;transform-origin:50% 4px}.inarm.l{left:17px;transform:rotate(14deg)}.inarm.r{left:65px;transform:rotate(-14deg)}.inhead.cut~.inprops{}' +
    '.inprops{left:0;top:0;width:100px;height:130px}.inprop{position:absolute;will-change:transform}' +
    '@keyframes inbr{50%{transform:scale(1.035,.965)}}@keyframes inht{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}}' +
    /* a tap: three different answers */
    '.ina.hit0 .inb{animation:inhit0 .55s cubic-bezier(.3,1.5,.5,1)}.ina.hit1 .inb{animation:inhit1 .6s ease-out;transform-origin:50% 60%}.ina.hit2 .inb{animation:inhit2 .55s ease-in-out}' +
    '@keyframes inhit0{0%{transform:scale(1.18,.78)}40%{transform:translateY(-42px) scale(.9,1.12)}75%{transform:translateY(0) scale(1.1,.9)}100%{transform:none}}' +
    '@keyframes inhit1{0%{transform:scale(1.15,.8)}50%{transform:translateY(-34px) rotate(200deg)}85%{transform:translateY(0) rotate(360deg) scale(1.08,.92)}100%{transform:rotate(360deg)}}' +
    '@keyframes inhit2{0%,100%{transform:none}20%{transform:rotate(-16deg) scale(1.08)}45%{transform:rotate(14deg) scale(1.08)}70%{transform:rotate(-9deg)}}' +
    '.intap{position:absolute;left:24px;top:40px;width:52px;height:52px;border-radius:50%;border:4px solid #fff;box-sizing:border-box;opacity:0;pointer-events:none}.ina.hint .intap{animation:inrip 1.3s ease-out infinite}@keyframes inrip{0%{opacity:.95;transform:scale(.5)}100%{opacity:0;transform:scale(1.7)}}' +
    /* the acts */
    '.a-sweep .inw,.a-carry .inw{animation:inwalk 5.2s linear infinite}@keyframes inwalk{0%{transform:translateX(0) scaleX(var(--f,1))}46%{transform:translateX(var(--walk,40px)) scaleX(var(--f,1))}50%{transform:translateX(var(--walk,40px)) scaleX(calc(var(--f,1)*-1))}96%{transform:translateX(0) scaleX(calc(var(--f,1)*-1))}100%{transform:translateX(0) scaleX(var(--f,1))}}' +
    '.a-sweep .inb,.a-carry .inb{animation:inhop .42s ease-in-out infinite}@keyframes inhop{50%{transform:translateY(-6px) rotate(3deg)}}' +
    '.inbroom{left:52px;top:30px;transform-origin:50% 10%;animation:inbroom .55s ease-in-out infinite alternate}@keyframes inbroom{0%{transform:rotate(-20deg)}100%{transform:rotate(16deg)}}.a-sweep .inarm.r{transform:rotate(-58deg)}' +
    '.indust{position:absolute;left:86px;top:116px;width:12px;height:12px;border-radius:50%;background:#fff;opacity:0;animation:indust 1.1s ease-out infinite}.indust.d2{animation-delay:.55s;left:98px}@keyframes indust{0%{opacity:.75;transform:scale(.4)}100%{opacity:0;transform:translate(18px,-16px) scale(1.5)}}' +
    '.a-peek .inw{animation:inpeek 3.6s cubic-bezier(.4,0,.3,1) infinite}@keyframes inpeek{0%,12%{transform:translateY(0)}18%{transform:translateY(6px) scaleY(.9)}34%,60%{transform:translateY(calc(var(--jump,60px)*-1))}74%{transform:translateY(0) scaleY(.92)}80%,100%{transform:translateY(0)}}' +
    '.a-peek .inhead{animation:inlook 3.6s ease-in-out infinite}@keyframes inlook{0%,30%,66%,100%{transform:rotate(0)}38%{transform:rotate(calc(var(--f,1)*16deg))}50%{transform:rotate(calc(var(--f,1)*-6deg))}58%{transform:rotate(calc(var(--f,1)*16deg))}}.a-peek .inarm.l{animation:inup 3.6s infinite}.a-peek .inarm.r{animation:inup2 3.6s infinite}' +
    '@keyframes inup{0%,28%,66%,100%{transform:rotate(14deg)}34%,60%{transform:rotate(165deg)}}@keyframes inup2{0%,28%,66%,100%{transform:rotate(-14deg)}34%,60%{transform:rotate(-165deg)}}' +
    '.inlamp{left:70px;top:8px}.incone{opacity:0;animation:incone 2.4s steps(1) infinite;transform-origin:30px 30px}@keyframes incone{0%{opacity:0}30%{opacity:.4;fill:#fff6a8}45%{opacity:0}55%{opacity:.42;fill:#ffb3e6}70%{opacity:.42;fill:#9ff3dc}85%{opacity:0}}.inbulb{animation:inbulb 2.4s steps(1) infinite}@keyframes inbulb{0%,45%,85%{fill:#7a68b8}30%{fill:#fff6a8}55%{fill:#ffb3e6}70%{fill:#9ff3dc}}' +
    '.a-light .inarm.r{animation:inpoke 2.4s ease-in-out infinite}@keyframes inpoke{0%,20%,48%,100%{transform:rotate(-14deg)}28%,40%{transform:rotate(-112deg)}52%,80%{transform:rotate(-112deg)}}.a-light .inhead{animation:inlookup 2.4s ease-in-out infinite}@keyframes inlookup{0%,100%{transform:rotate(0)}40%,80%{transform:rotate(calc(var(--f,1)*-14deg))}}' +
    '.a-stretch .inb{animation:instr 3.4s ease-in-out infinite}@keyframes instr{0%,100%{transform:none}14%{transform:scale(.9,1.13)}30%{transform:scale(.94,1.08) rotate(-13deg)}46%{transform:scale(.9,1.13)}62%{transform:scale(.94,1.08) rotate(13deg)}78%{transform:scale(1.13,.84)}90%{transform:scale(.97,1.04)}}' +
    '.a-stretch .inarm.l{animation:insa 3.4s ease-in-out infinite}.a-stretch .inarm.r{animation:insb 3.4s ease-in-out infinite}@keyframes insa{0%,100%{transform:rotate(14deg)}14%,62%{transform:rotate(168deg)}78%{transform:rotate(80deg)}}@keyframes insb{0%,100%{transform:rotate(-14deg)}14%,62%{transform:rotate(-168deg)}78%{transform:rotate(-80deg)}}' +
    '.instar{position:absolute;left:78px;top:6px;color:#fff6a8;font:700 22px/1 system-ui;font-style:normal;animation:instar 3.4s ease-in-out infinite}@keyframes instar{0%,10%,70%,100%{opacity:0;transform:scale(.3)}20%,55%{opacity:1;transform:scale(1.2) rotate(40deg)}}' +
    '.inscarf{left:5px;top:-6px;transform-origin:10% 50%;animation:inflap .45s ease-in-out infinite alternate}@keyframes inflap{0%{transform:skewY(-7deg)}100%{transform:skewY(7deg) translateY(-3px)}}.a-carry .inarm.l{transform:rotate(160deg)}.a-carry .inarm.r{transform:rotate(-160deg)}.a-carry .inhead.cut{top:2px}' +
    /* the sign an animal holds up: over its own head, never over a face */
    '.insign{position:absolute;z-index:3;left:0;bottom:146px;transform:translateX(-50%) scale(0) rotate(-8deg);transform-origin:50% 120%;transition:transform .35s cubic-bezier(.34,1.6,.64,1);background:#fff;color:#34205f;border:4px solid #ffd23f;border-radius:14px;padding:6px 12px;font-weight:800;font-size:22px;line-height:1.15;white-space:nowrap;box-shadow:0 5px 0 #34205f33}.insign.on{transform:translateX(calc(-50% + var(--sx,0px))) scale(calc(1/var(--k,1))) rotate(-3deg)}.insign:after{content:"";position:absolute;left:calc(50% - 3px - var(--sx,0px));top:100%;width:6px;height:26px;background:#c98b4a;border-radius:0 0 3px 3px}' +
    '.insign b{display:inline-block;width:8px;height:8px;margin-left:4px;border-radius:50%;background:#ff8fc7;animation:indot 1s ease-in-out infinite}.insign b+b{animation-delay:.15s}.insign b+b+b{animation-delay:.3s}@keyframes indot{0%,60%,100%{transform:none}30%{transform:translateY(-7px)}}.insign em{font-style:normal;color:#ff5c9a;display:inline-block;animation:inbeat .8s ease-in-out infinite}@keyframes inbeat{50%{transform:scale(1.3)}}' +
    '.a-sign .inarm.l{transform:rotate(165deg)}.a-sign .inarm.r{transform:rotate(-165deg)}.a-sign .inb{animation:inhop 1s ease-in-out infinite}' +
    '.a-cheer .inb{animation:incheer .5s ease-in-out infinite}@keyframes incheer{50%{transform:translateY(-22px) scale(.95,1.08)}}.a-cheer .inarm.l{transform:rotate(155deg)}.a-cheer .inarm.r{transform:rotate(-155deg)}' +
    '.a-pull .inb{animation:inpull .38s ease-in-out infinite}@keyframes inpull{50%{transform:rotate(calc(var(--f,1)*-14deg)) scale(1.04,.96)}}.a-pull .inarm.l{transform:rotate(calc(90deg + var(--f,1)*-20deg))}.a-pull .inarm.r{transform:rotate(calc(-90deg + var(--f,1)*-20deg))}' +
    /* the tip card */
    '#intip{position:absolute;z-index:3;left:50%;transform:translate(-50%,-50%) scale(.6);opacity:0;transition:opacity .28s,transform .28s cubic-bezier(.34,1.5,.64,1);background:#34205fd9;border-radius:26px;padding:10px 18px 12px;text-align:center;color:#fff;font-weight:800;font-size:24px;line-height:1.12;white-space:nowrap;width:max-content;max-width:94vw;box-shadow:0 0 0 3px #ffffff40}#intip.on{opacity:1;transform:translate(-50%,-50%) scale(1)}#intip svg{display:block;margin:0 auto 2px;width:112px;height:100px;overflow:hidden}' +
    '.tp-back{animation:tpback 2.6s ease-in-out infinite}@keyframes tpback{0%,12%{transform:translateX(-14px)}30%,36%{transform:translateX(6px)}54%,82%{transform:translateX(28px)}100%{transform:translateX(-14px)}}.tp-f1,.tp-f2{opacity:0;animation:tpf 2.6s steps(1) infinite}.tp-f2{animation-name:tpf2}@keyframes tpf{0%,26%{opacity:0}27%,90%{opacity:1}}@keyframes tpf2{0%,50%{opacity:0}51%,90%{opacity:1}}' +
    '.tp-fit{transform-origin:60px 40px;animation:tpfit 2.8s ease-in-out infinite}@keyframes tpfit{0%,18%{transform:scale(1.75) translateY(14px)}50%,100%{transform:scale(1)}}.tp-ok{transform-origin:92px 22px;animation:tpok 2.8s ease-in-out infinite}.tp-kn{transform-box:fill-box;transform-origin:center;animation:tpkn 1.1s ease-in-out infinite}@keyframes tpkn{50%{transform:scale(1.5);opacity:.5}}.tp-arm{transform-origin:0 -14px;animation:tparm 2.2s ease-in-out infinite}@keyframes tparm{0%,100%{transform:scaleX(.45)}40%,80%{transform:scaleX(1)}}@keyframes tpok{0%,48%{transform:scale(0)}60%{transform:scale(1.25)}68%,96%{transform:scale(1)}100%{transform:scale(0)}}' +
    '.tp-w1,.tp-w2,.tp-w3{opacity:.15;animation:tpw 1.8s steps(1) infinite}.tp-w2{animation-name:tpw2}.tp-w3{animation-name:tpw3}@keyframes tpw{20%,100%{opacity:1}}@keyframes tpw2{0%{opacity:.15}45%,100%{opacity:1}}@keyframes tpw3{0%{opacity:.15}70%,100%{opacity:1}}' +
    '.tp-bl{animation:tpbl 2.6s ease-in-out infinite}.tp-br{animation:tpbr 2.6s ease-in-out infinite}@keyframes tpbl{0%,15%{transform:none}55%,100%{transform:translateX(-26px)}}@keyframes tpbr{0%,15%{transform:none}55%,100%{transform:translateX(26px)}}.tp-spin{transform-origin:60px 56px;animation:tpspin 2.6s ease-in-out infinite}@keyframes tpspin{0%,55%{transform:scale(.8)}70%{transform:scale(1.05) rotate(-12deg)}85%{transform:scale(1.05) rotate(12deg)}100%{transform:scale(.8)}}' +
    '.tp-fing{animation:tpfing 1.2s ease-in-out infinite}@keyframes tpfing{0%,100%{transform:translateY(10px)}40%{transform:translateY(0)}}.tp-rip{transform-origin:60px 44px;animation:tprip 1.2s ease-out infinite}@keyframes tprip{0%,38%{opacity:0;transform:scale(.4)}45%{opacity:1}100%{opacity:0;transform:scale(1.7)}}' +
    /* entrance props */
    '.inripple{position:absolute;width:240px;height:60px;margin:-30px -120px;border-radius:50%;border:5px solid #fff;box-sizing:border-box;box-shadow:0 0 16px 4px #fff8;pointer-events:none;animation:inripple .6s ease-out forwards}@keyframes inripple{0%{transform:scale(.15);opacity:1}100%{transform:scale(1.25);opacity:0}}' +
    '.inha{position:absolute;z-index:5;transform:translate(-50%,-50%);font-style:normal;font-weight:800;font-size:32px;color:#ffd23f;text-shadow:3px 3px 0 #34205f,-3px 3px 0 #34205f,3px -3px 0 #34205f,-3px -3px 0 #34205f,0 3px 0 #34205f,0 -3px 0 #34205f,3px 0 0 #34205f,-3px 0 0 #34205f;pointer-events:none;opacity:0;animation:inha 1.1s ease-out forwards}@keyframes inha{0%{opacity:0;transform:translate(-50%,-30%) scale(.4) rotate(-8deg)}20%{opacity:1;transform:translate(-50%,-60%) scale(1.25) rotate(6deg)}40%{transform:translate(-50%,-50%) scale(1) rotate(-6deg)}60%{transform:translate(-50%,-58%) scale(1.15) rotate(5deg)}85%{opacity:1}100%{opacity:0;transform:translate(-50%,-90%) scale(1)}}' +
    '#inside{position:absolute;left:-46px;top:22%;height:52%;width:96px;border-radius:50%;background:radial-gradient(ellipse,#fff 0,#c9fff6cc 40%,#1fb5a600 72%);opacity:0;transition:opacity .3s;pointer-events:none}' +
    '#inbead{position:absolute;pointer-events:none;animation:inorbit 3.4s linear infinite}#inbead:before{content:"";position:absolute;left:50%;top:0;width:22px;height:22px;margin:-11px;border-radius:50%;background:#fff6a8;box-shadow:0 0 0 4px #ffffffb0,0 0 14px 8px #ffd23f,0 0 34px 14px #ff9fe0}#inbead:after{content:"";position:absolute;left:50%;top:0;width:60px;height:10px;margin:-5px 0 0 -64px;border-radius:5px;background:linear-gradient(90deg,#ffd23f00,#ffd23fcc);transform-origin:64px 5px;transform:rotate(-9deg)}@keyframes inorbit{to{transform:rotate(360deg)}}' +
    '#inhand{position:absolute;left:6px;top:-30px;width:44px;height:52px;pointer-events:none;opacity:0;transition:opacity .3s;animation:tpfing 1s ease-in-out infinite;z-index:3}#inhand.on{opacity:1}' +
    '#inprog{position:absolute;z-index:3;left:50%;transform:translateX(-50%);display:flex;gap:7px;padding:6px 12px;border-radius:999px;background:#34205fb8;transition:opacity .3s}#inprog i{width:22px;height:22px;display:block;background:#ffffff38;clip-path:polygon(50% 0,62% 35%,98% 36%,69% 58%,80% 93%,50% 72%,20% 93%,31% 58%,2% 36%,38% 35%)}#inprog i.on{background:#ffd23f;transform:scale(1.18);transition:transform .3s}#inprog i.now{animation:inbeat .7s ease-in-out infinite;background:linear-gradient(90deg,#ffd23f var(--f,0%),#ffffff55 var(--f,0%))}' +
    '.infly{position:absolute;z-index:3;font-style:normal;font-size:22px;line-height:1;color:#ff6fa8;text-shadow:0 0 6px #fff;transform:translate(-50%,-50%) scale(1.8);transition:left .55s cubic-bezier(.3,0,.2,1),top .55s cubic-bezier(.5,-.6,.6,1),transform .55s,opacity .3s;pointer-events:none}' +
    '#inglow{position:absolute;border-radius:50%;background:radial-gradient(circle,#fff 0,#fff6d6 45%,#ffd9f2aa 70%,#ffd9f200 100%);opacity:0;transform:scale(.2);pointer-events:none}' +
    '#inspot{position:absolute;width:190px;height:54px;margin:-27px -95px;border-radius:50%;background:radial-gradient(ellipse,#fff 0,#fff3a8cc 40%,#ffd23f00 72%);opacity:0;pointer-events:none}' +
    '.incur{position:absolute;z-index:3;top:-2%;bottom:-2%;width:52%;background:repeating-linear-gradient(90deg,#7a2fb0 0,#5a1f8c 22px,#8a3cc4 44px);box-shadow:inset 0 -26px 0 #ffd23f,inset 0 -32px 0 #b5890c;will-change:transform}.incur.l{left:0;transform:translateX(-104%);border-right:6px solid #ffd23f;transform-origin:0 0}.incur.r{right:0;transform:translateX(104%);border-left:6px solid #ffd23f;transform-origin:100% 0}' +
    '#inval{position:absolute;z-index:3;left:-2%;right:-2%;top:0;height:9%;background:radial-gradient(ellipse 34px 100% at 34px 0,#8a3cc4 98%,#0000) 0 0/68px 100%;transform:translateY(-110%)}' +
    '#inglint{position:absolute;width:0;height:0;pointer-events:none;opacity:0}#inglint:before,#inglint:after{content:"";position:absolute;left:-26px;top:-3px;width:52px;height:6px;border-radius:3px;background:#fff;box-shadow:0 0 12px 4px #fff}#inglint:after{transform:rotate(90deg)}#inglint.on{animation:inglint .6s ease-out}@keyframes inglint{0%{opacity:0;transform:scale(.2) rotate(0)}35%{opacity:1;transform:scale(1.1) rotate(40deg)}100%{opacity:0;transform:scale(.5) rotate(90deg)}}' +
    '@media (prefers-reduced-motion:reduce){#intro *{animation:none!important;transition:none!important}}';
  D.head.appendChild(css);
  var st = D.createElement('div'); st.id = 'intro'; st.setAttribute('aria-hidden', 'true');
  st.innerHTML = '<div id="inglow"></div><div id="inbead"></div><div id="inspot"></div><div id="inside"></div><div id="inhand"><svg viewBox="36 20 56 70" width="44" height="52"><path d="M53 50v-20a7 7 0 0 1 14 0v22l14 3q7 2 6 9l-3 22H56L42 66q-3-6 3-8z" fill="#fff" stroke="#34205f" stroke-width="3" stroke-linejoin="round"/></svg></div><div id="intip" role="status"></div><div id="inprog"><i></i><i></i><i></i><i></i><i></i></div><div class="incur l"></div><div class="incur r"></div><div id="inval"></div><div id="inglint"></div>';
  var $ = function (i) { return st.querySelector('#' + i); }, tipEl = $('intip'), cast = [actor(pair[0], 0), actor(pair[1], 1)];
  cast.forEach(function (a) { st.insertBefore(a.el, $('inglint')); });
  var G = {};
  function layout() { var iw = innerWidth, ih = innerHeight, r = A.px(A.RING[0], A.RING[1]), R = A.RING[2] * A.scale(), H = Math.max(116, Math.min(196, ih * .225)), k = H / 130, fy = ih - Math.max(46, ih * .075), xs = [Math.max(H * .42, iw * .19), Math.min(iw - H * .42, iw * .81)];
    G = { iw: iw, ih: ih, ring: r, R: R, k: k, fy: fy, xs: xs, feet: A.feet || [iw / 2, ih * .9] };
    cast.forEach(function (a, i) { var e = a.el, f = i ? -1 : 1; e.style.setProperty('--k', k.toFixed(3)); e.style.setProperty('--f', f); if (!a.moved) { e.style.left = xs[i] + 'px'; e.style.top = fy + 'px'; }
      e.style.setProperty('--walk', (f * Math.min(iw * .2, 110) / k).toFixed(0) + 'px'); e.style.setProperty('--jump', Math.max(30, Math.min(150, (fy - (r[1] + R * .55)) / k + 46, (fy - H - (Math.max(ih * .27, Math.min(ih * .46, r[1])) + 122)) / k)).toFixed(0) + 'px'); e.style.setProperty('--sx', ((Math.max(128, Math.min(iw - 128, xs[i])) - xs[i]) / k).toFixed(0) + 'px'); });
    tipEl.style.left = (iw / 2) + 'px'; var ty = Math.max(ih * .27, Math.min(ih * .46, r[1])); tipEl.style.top = ty + 'px'; $('inprog').style.top = (ty + 82) + 'px';
    var g = $('inglow'); g.style.width = g.style.height = (R * 2.1) + 'px'; g.style.left = (r[0] - R * 1.05) + 'px'; g.style.top = (r[1] - R * 1.05) + 'px';
    var bd = $('inbead'); bd.style.width = bd.style.height = (R * 2) + 'px'; bd.style.left = (r[0] - R) + 'px'; bd.style.top = (r[1] - R) + 'px'; var hi = cast[0].act === 'sweep' || cast[0].act === 'carry' ? 1 : 0, hd = $('inhand'), hw = cast[hi].el.querySelector('.inw'); G.hi = hi; if (hd.parentNode !== hw) hw.appendChild(hd);
    var s = $('inspot'); s.style.left = G.feet[0] + 'px'; s.style.top = Math.min(ih - 30, G.feet[1]) + 'px'; }
  function mount() { if (!D.body) return requestAnimationFrame(mount); D.body.appendChild(st); layout(); I.t.first = Math.round(now()); }
  setAct(cast[0], I.acts[0]); setAct(cast[1], I.acts[1]); mount(); W.addEventListener('resize', function () { if (st.parentNode) layout(); });
  if (back) setTimeout(function () { if (state === 'wait') { sign(cast[1], 'You came back! <em>\u2665</em>'); setTimeout(function () { if (state === 'wait' && !still) { sign(cast[1], ''); setAct(cast[1], I.acts[1]); } }, 3200); } }, 200);
  var lastT = 0; function hint(on) { layout(); cast.forEach(function (c, i) { c.el.classList.toggle('hint', on && i === (G.hi || 0)); }); $('inhand').classList.toggle('on', on && cast[G.hi || 0].act !== 'sweep' && cast[G.hi || 0].act !== 'carry'); }
  setTimeout(function () { if (!I.taps && state === 'wait') hint(true); }, 1200); var hintT = setInterval(function () { if (state !== 'wait') { clearInterval(hintT); return hint(false); } if (now() - lastT > 6000 && !$('inhand').classList.contains('on')) hint(true); }, 1000);   /* nobody has tapped: a ring on one animal says "tap me" without a word */

  /* a tap on an animal: answered in the same event (under 0.1 s) */
  st.addEventListener('pointerdown', function (e) { var b = e.target.closest && e.target.closest('.ina'); if (!b) return; var a = cast[+b.dataset.i], t = now(); I.taps++; A.taps++; lastT = now(); hint(false);
    var h = a.hits++ % 3; b.classList.remove('hit0', 'hit1', 'hit2'); void b.offsetWidth; b.classList.add('hit' + h); clearTimeout(a.hT); a.hT = setTimeout(function () { b.classList.remove('hit' + h); }, 650);
    SND.squeak(a.i * 3 + a.hits); if (A.pop) A.pop(e.clientX, e.clientY - 30, 8, 1); I.lastTap = { who: a.id, ms: +(now() - e.timeStamp).toFixed(1), n: I.taps }; if (state === 'wait') { fly(e.clientX, e.clientY - 40); if (I.taps % 5 === 0) party(); } if (A.fire) A.fire('pet', a.id); });

  /* every tap sends a heart into the ring, where they are kept and counted; every fifth tap both animals party and the ring bursts */
  function fly(x, y) { var h = D.createElement('i'); h.className = 'infly'; h.textContent = '\u2665'; h.style.left = x + 'px'; h.style.top = y + 'px'; st.appendChild(h); var n = I.taps, tx = G.iw / 2 + ((n - 1) % 5 - 2) * 26, ty = parseFloat(tipEl.style.top) - 80 - Math.floor(((n - 1) % 10) / 5) * 24;   /* kept above the tip: clear of the stars, the signs and every face */
    requestAnimationFrame(function () { requestAnimationFrame(function () { h.style.left = tx + 'px'; h.style.top = ty + 'px'; h.style.transform = 'translate(-50%,-50%) scale(1)'; }); }); if (n > 10) setTimeout(function () { h.remove(); }, 700); }
  function party() { var acts = cast.map(function (c) { return c.act; }); cast.forEach(function (c) { if (c.act !== 'sign') setAct(c, 'cheer'); }); if (A.chord) A.chord(true); if (A.pop) A.pop(G.ring[0], G.ring[1], 46, 2.2); var rg = root && root.querySelector('#arvring'); if (rg) { rg.style.animation = 'inbeat .3s ease-in-out 4'; }
    st.querySelectorAll('.infly').forEach(function (h, i) { h.style.animation = 'inbeat .3s ease-in-out ' + (i * .04) + 's 3'; });
    setTimeout(function () { if (state !== 'wait') return; cast.forEach(function (c, i) { if (c.act === 'cheer') setAct(c, acts[i]); }); if (rg) rg.style.animation = ''; }, 1500); }
  /* tips, one at a time */
  var ti = -1, tipT = 0, state = 'wait', still = 0;
  function tip() { if (state !== 'wait') return; ti++; var id = tips[ti % tips.length], t = (TXT[rio ? 'rio' : 'nova'])[id]; tipEl.classList.remove('on');
    setTimeout(function () { if (state !== 'wait') return; tipEl.innerHTML = '<svg viewBox="0 0 120 108">' + PIC[id] + '</svg>' + t; tipEl.classList.add('on'); if (I.tips.indexOf(t) < 0) I.tips.push(t); }, ti ? 300 : 0);
    tipT = setTimeout(tip, ti === 0 ? 3000 : 3600); }   /* [CLI-FILL] 3 to 3.6 s a tip: long enough to copy the little figure once */
  setTimeout(tip, 60);   /* [round 6] the first tip is there with the first picture */
  /* slow: every 10 s something new happens */
  var slowT = setInterval(function () { if (state !== 'wait') return clearInterval(slowT); still++; var a = cast[still % 2 ? 0 : 1], b = cast[still % 2 ? 1 : 0];
    sign(b, ''); setAct(b, ACTS[(ap[still % 2] + still + 1) % 5]); sign(a, (rio ? 'Still coming' : 'Still coming') + '<b></b><b></b><b></b>'); if (I.acts.indexOf(b.act) < 0) I.acts.push(b.act); SND.squeak(still); if (A.stat) A.stat('introStill'); }, STILL);

  /* ---------- the entrance ---------- */
  var out = function (k) { return 1 - Math.pow(1 - k, 3); }, io = function (k) { return k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }, bk = function (k) { var c = 2.2; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); }, cl = function (x) { return Math.min(1, Math.max(0, x)); }, sin = Math.sin, PI = Math.PI;
  var V = I.n === 2 ? 'pop' : I.n === 3 ? 'curtain' : rio ? 'slide' : 'door'; I.way = V;
  var DO = .12, DB = .26, DW = .74, DL = .8;   /* [CLI-FILL] the parts of entrance 1: door open, end of the held beat, end of the strides, start of the leap */
  /* her real body, as numbers (mods/arrive.js puts them on the 3D body every picture). ph: hide | ant | in | settle, k 0..1.
     s = size, sy = height, x y z = metres, ry rz = turn (rad), move = which move she is in */
  I.body = function (ph, k) { var o = { s: 1, sy: 1, x: 0, y: 0, z: 0, ry: 0, rz: 0, move: '' }, hid = ph === 'hide' || ph === 'ant';
    if (hid) { ph = 'in'; k = 0; }   /* while hidden she already stands where the entrance starts, so nothing eases across the picture */
    if (V === 'door') { if (ph === 'in') { /* [round 6] 0-.12 the door opens, she is seen in the light and ducks · .12-.26 THE HELD BEAT: nothing moves, no sound · .26-.74 three strides towards us · .74-.8 she dips · .8-1 the leap */
        var q = cl((k - DB) / (DW - DB)), dip = cl((k - DW) / (DL - DW)), h = cl((k - DL) / (1 - DL)), duck = out(cl(k / DO));
        o.z = -2.1 + 1.72 * io(q) + .38 * out(h); o.x = sin(q * PI * 3) * .07 * (1 - q * .5); o.rz = -sin(q * PI * 3) * .06 * (1 - q * .4);
        o.y = Math.abs(sin(q * PI * 3)) * .1 * (q < 1 ? 1 : 0) + sin(h * PI) * .2;   /* .2 m: higher and her head leaves a phone's picture */
        o.sy = (1 - .1 * duck * (1 - cl(q * 5))) * (1 - .09 * sin(dip * PI / 2) * (h > 0 ? 0 : 1)) * (1 + .05 * sin(h * PI)); o.s = 1 + .03 * duck * (1 - cl(q * 5));
        o.move = k < DB ? 'idle' : k < DW - .06 ? 'step|groove' : 'cheer|groove'; }   /* her arms go up as she dips, so they are up in the air */
      else { var sp = Math.exp(-4.6 * k) * sin(k * PI * 3.1); o.sy = 1 - .17 * sp; o.s = 1 + .075 * sp; o.move = 'idle'; } }
    else if (V === 'pop') { if (ph === 'in') { var u = cl(k / .62); o.y = -2.4 * (1 - out(u)) + .3 * sin(PI * cl((k - .3) / .7)); o.ry = -(1 - io(cl((k - .22) / .68))) * PI * 2; o.sy = 1 + .06 * (1 - u); } else { o.sy = 1 - .055 * sin(cl(k * 1.4) * PI); o.s = 1 + .03 * sin(cl(k * 1.4) * PI); } }
    else if (V === 'curtain') { if (ph === 'in') { o.move = k < .3 ? 'groove' : k < .76 ? 'cheer' : 'idle'; if (k >= .76 && k < .86) o.y = sin((k - .76) / .1 * PI) * .12; if (k >= .86) { o.y = Math.abs(sin((k - .86) / .14 * PI * 2)) * .07; o.sy = 1 + .04 * sin((k - .86) / .14 * PI * 4); o.laugh = 1; } } else { o.move = 'idle'; o.y = Math.abs(sin(k * PI * 2)) * .06 * (1 - k); o.laugh = k < .5 ? 1 : 0; } }
    else { if (ph === 'in') { var p = cl(k / .9), e = 1 - Math.pow(1 - p, 1.6); o.x = -.66 * (1 - e) + .14 * sin(PI * cl((p - .62) / .38)); o.rz = .2 * (1 - p) - .1 * sin(cl((k - .8) / .2) * PI); o.ry = -.55 * (1 - p); o.sy = .97; o.move = p < .85 ? 'groove|step' : 'idle'; }   /* he comes from the left of the picture, leans into the slide, skids a little past his spot and rocks back */ else { o.rz = .045 * sin(k * PI); o.sy = 1 - .05 * sin(cl(k * 1.5) * PI); } }
    if (hid && V !== 'slide' && V !== 'pop') o.s = o.sy = .0001;   /* slide and pop wait outside the picture at full size (the loading room covers them): a body that grows in one picture is seen for a moment in the wrong place */
    return o; };
  var cb0 = null, root = A.root, rim = root && root.querySelector('#arvrim'), flash = A.flashEl, tCharge = 0;
  function hole(x, y, r, edge) { var m = 'radial-gradient(circle at ' + x + 'px ' + y + 'px,transparent ' + Math.max(0, r - (edge || 22)) + 'px,#000 ' + r + 'px)'; root.style.webkitMaskImage = m; root.style.maskImage = m; }
  function ringRim(x, y, r, o) { if (!rim) return; rim.style.left = x + 'px'; rim.style.top = y + 'px'; rim.style.width = rim.style.height = (2 * r) + 'px'; rim.style.margin = (-r) + 'px'; rim.style.opacity = o; }
  function fadeCast(ms) { cast.forEach(function (a, i) { a.el.style.transition = 'left ' + (ms / 1000) + 's cubic-bezier(.5,0,.9,.5),opacity .15s ' + (ms / 1000 - .12) + 's'; a.el.style.left = (i ? G.iw + 90 * G.k : -90 * G.k) + 'px'; a.el.style.opacity = 0; }); }
  function ripple(x, y) { var e = D.createElement('i'); e.className = 'inripple'; e.style.left = x + 'px'; e.style.top = y + 'px'; st.appendChild(e); setTimeout(function () { e.remove(); }, 700); }
  /* her laugh also shows with the sound off: two small "ha!" beside her shoulders, never over her face */
  function haha() { var at = [G.iw / 2, G.ih * .45]; try { if (A.at3) at = A.at3(); } catch (e) { } [-1, 1].forEach(function (d, i) { var e = D.createElement('i'); e.className = 'inha'; e.textContent = 'ha!'; e.style.left = Math.max(34, Math.min(G.iw - 34, at[0] + d * Math.min(G.iw * .36, 190))) + 'px'; e.style.top = (at[1] - G.ih * .02 + i * 26) + 'px'; e.style.animationDelay = (i * .14) + 's'; st.appendChild(e); setTimeout(function () { e.remove(); }, 1300); }); }
  function bump(f) { var c = A.cv; if (!c || !c.animate || calm) return; try { var r = c.getBoundingClientRect(); c.animate([{ transform: 'none' }, { transform: 'translateY(9px) scale(1.055)', offset: .16 }, { transform: 'translateY(-3px) scale(1.012)', offset: .5 }, { transform: 'translateY(1px) scale(1.003)', offset: .78 }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = function () { }; c.style.transformOrigin = (f[0] - r.left) + 'px ' + (f[1] - r.top) + 'px'; } catch (e) { } }
  A.introEnter = function (cb) { if (cb) cb0 = cb; };
  /* THE CHARGE (anticipation) starts while the last parts still load, so the longer entrance costs almost no time: the ring glows and beats, the animals run to their places and cheer.
     It holds until her body is really ready (never a timer), at least ANT. Then the entrance itself (IN) and the landing (SET). */
  var IN0 = { door: 1450, pop: 1400, slide: 1300, curtain: 2100 }[V] * (back ? .9 : 1), ANT0 = V === 'curtain' ? 700 : back ? 400 : 500, SET0 = back ? 400 : 500;   /* [CLI-FILL] within the task's 2 to 3 s */
  function charge() { state = 'charge'; tCharge = now(); I.t.charge = Math.round(tCharge); clearTimeout(tipT); clearInterval(slowT); if (tipEl.innerHTML) tipEl.classList.add('on'); layout();
    var ring = root.querySelector('#arvring'), glow = $('inglow'), spot = $('inspot');
    cast.forEach(function (a, i) { sign(a, ''); a.el.classList.remove('hint'); a.moved = 1; setAct(a, V === 'curtain' ? 'pull' : 'cheer'); a.el.style.left = (i ? G.iw - 38 * G.k : 38 * G.k) + 'px'; if (V === 'curtain') a.el.style.zIndex = 4; });
    $('inhand').style.display = 'none'; if (ring) ring.style.animation = 'inbeat .5s ease-in-out infinite';
    if (V === 'pop') { spot.style.transition = 'opacity .3s'; spot.style.opacity = 1; spot.style.animation = 'inbeat .3s ease-in-out infinite'; }
    else if (V === 'door') { glow.style.transition = 'opacity .45s,transform .45s cubic-bezier(.3,0,.3,1.4)'; glow.style.opacity = .9; glow.style.transform = 'scale(1)'; glow.style.animation = 'inbeat .5s ease-in-out .45s infinite'; }
    else if (V === 'slide') { var sd = $('inside'); sd.style.opacity = 1; sd.style.animation = 'inbeat .32s ease-in-out infinite'; }
    SND.shimmer(); }
  function unCharge() { state = 'off'; st.style.transition = 'opacity .4s'; st.style.opacity = 0; setTimeout(function () { st.remove(); }, 450); }
  var poll = setInterval(function () { var B = W.BOOT || {}, t = now(), s = A.state, ap = A.p || 0, pf = ap < .3 ? ap / .3 : ap < .72 ? 1 + (ap - .3) / .42 * 3 : ap < 1 ? 4 + (ap - .72) / .28 * .9 : 5   /* the long part, the body file, fills stars 2 to 4 */, pn = Math.min(5, Math.floor(pf)), ps = $('inprog').children; for (var pi = 0; pi < 5; pi++) { var cn = pi < pn ? 'on' : pi === pn ? 'now' : ''; if (ps[pi].className !== cn) ps[pi].className = cn; if (pi === pn) ps[pi].style.setProperty('--f', Math.round((pf - pn) * 100) + '%'); }
    if (s === 'fail' || ((s === 'in' || s === 'here') && state !== 'in' && state !== 'here')) { clearInterval(poll); clearTimeout(tipT); clearInterval(slowT); return unCharge(); }   /* loading failed, or the plain entrance ran (reduce motion, simple version) */
    if (calm || A.simple) return;
    if (state === 'wait' && (B.parts !== undefined || s === 'ready') && t - (I.t.first || 0) >= MIN - ANT0) charge();
    if (state === 'charge' && s === 'ready' && t - tCharge >= ANT0 * SLOW && (cb0 || t - (A.t.ready || t) > 1500)) { clearInterval(poll); run(); } }, 40);
  function run() { state = 'in'; I.t.enter = Math.round(now()); tipEl.style.transition = 'opacity .14s,transform .14s'; tipEl.classList.remove('on'); A.begin(); $('inprog').style.opacity = 0; st.querySelectorAll('.infly').forEach(function (h) { h.remove(); });
    var t0 = now(), IN = IN0 * SLOW, SET = SET0 * SLOW, r = G.ring, R = G.R, f = [G.feet[0], Math.min(G.ih - 20, G.feet[1])], FULL = Math.hypot(G.iw, G.ih) + 60, landed = false, cue = {}, once = function (n, fn) { if (!cue[n]) { cue[n] = 1; fn(); } };
    var ring = root.querySelector('#arvring'), glow = $('inglow'), spot = $('inspot'); if (ring) { ring.style.animation = 'none'; } glow.style.animation = 'none'; spot.style.animation = 'none'; var bead = $('inbead'); if (bead) bead.style.display = 'none'; var cl_ = st.querySelector('.incur.l'), cr_ = st.querySelector('.incur.r'), val = $('inval');
    if (V === 'door') { glow.style.transition = 'opacity .16s'; glow.style.opacity = .42; setTimeout(function () { glow.style.transition = 'opacity .5s ease-in'; glow.style.opacity = 0; }, DB * IN);   /* the light thins at once, so she is seen clearly in the held beat */ SND.open(DO * IN / 1000); [1, 2, 3].forEach(function (i) { SND.step((DB + (DW - DB) * i / 3) * IN / 1000); }); SND.leap(DL * IN / 1000, (1 - DL) * IN / 1000); setTimeout(function () { fadeCast(420); }, DB * IN); }
    else if (V === 'slide') { var sd2 = $('inside'); sd2.style.animation = 'none'; sd2.style.transition = 'opacity .5s'; sd2.style.opacity = 0; SND.slide(IN * .72 / 1000); fadeCast(350); }
    else if (V === 'pop') { spot.style.transition = 'opacity .12s'; spot.style.opacity = 0; SND.boing(); SND.whirl(IN * .7 / 1000); if (A.pop) A.pop(f[0], f[1], 26, 1.8); fadeCast(350); }
    else { SND.swish(0, false); cast.forEach(function (a) { a.el.style.transition = 'opacity .3s'; }); }
    function land() { if (landed) return; landed = true; I.t.land = Math.round(now()); A.done(); if (A.pop && A.fxLayer) { A.fxLayer(); A.pop(f[0], f[1], 22, 1.5); setTimeout(function () { if (A.fxOff) A.fxOff(); }, 900); }
      if (V === 'slide') { SND.ting(.1); var g = $('inglint'), at = [G.iw / 2, G.ih * .42]; try { if (A.at3) at = A.at3(); } catch (e) { } g.style.left = (at[0] - G.iw * .07) + 'px'; g.style.top = (at[1] + G.ih * .01) + 'px'; setTimeout(function () { g.classList.add('on'); }, 100); } else if (V !== 'curtain') SND.land(V === 'door'); else if (A.chord) A.chord(false);
      if (V === 'door') { bump(f); setTimeout(function () { ripple(f[0], f[1]); }, 130); if (A.pop) { A.pop(f[0] - G.iw * .16, f[1], 10, 1.2); A.pop(f[0] + G.iw * .16, f[1], 10, 1.2); } }
      if (V === 'door' || V === 'pop') ripple(f[0], f[1]); if (V === 'slide') ripple(f[0] + G.iw * .1, f[1]); }
    (function fr() { var t = now() - t0, k, ph;
      if (t < IN) { ph = 'in'; k = t / IN;
        if (V === 'door') { var a = cl(k / DO), bt = cl((k - DO) / (DB - DO)), b = cl((k - DB) / .5), rr = R * .96 * out(a) * (1 - .07 * sin(bt * PI / 2) * (b > 0 ? 0 : 1)) + FULL * Math.pow(b, 2.2); hole(r[0], r[1], rr, 18 + b * 40); ringRim(r[0], r[1], rr, cl(3 * (1 - b)) * a); if (ring && rr > R * .9) ring.style.opacity = cl(1 - (rr - R * .9) / (R * .5)); }
        else if (V === 'slide') { var e2 = out(cl(k / .3)), hy = G.ih * .48; hole(0, hy, FULL * e2, 150); ringRim(0, hy, FULL * e2, cl(1.2 * (1 - e2))); if (k > .25 && k < .8 && A.pop) A.pop(G.iw * (.1 + k * .5), f[1], 1, .5); }
        else if (V === 'pop') { var e3 = out(cl(k / .3)); hole(f[0], f[1], FULL * e3, 40); ringRim(f[0], f[1], FULL * e3, cl(2 * (1 - e3))); if (k > .7) spot.style.opacity = cl((1 - k) / .3); }
        else { /* the curtain: the two animals hold its edges, run it shut, tug twice, and pull it open. Every picture is placed here, so they really carry it */
          var c = k < .22 ? io(k / .22) : k < .4 ? 1 - .05 * Math.pow(sin((k - .22) / .18 * PI * 2), 2) : k < .64 ? 1 - io((k - .4) / .24) : 0, w2 = G.iw * .52;
          cl_.style.transform = 'translateX(' + (-(1 - c) * 104) + '%) skewX(' + (k > .4 && k < .64 ? -5 * sin((k - .4) / .24 * PI) : 0) + 'deg)'; cr_.style.transform = 'translateX(' + ((1 - c) * 104) + '%) skewX(' + (k > .4 && k < .64 ? 5 * sin((k - .4) / .24 * PI) : 0) + 'deg)'; val.style.transform = 'translateY(' + (-(1 - Math.min(1, c * 3)) * 110) + '%)';
          cast.forEach(function (a, i) { var ex = Math.max(34 * G.k, w2 * c - 62 * G.k); a.el.style.left = (i ? G.iw - ex : ex) + 'px'; if (k > .58) a.el.style.opacity = 0; });
          if (k > .22) once('hide', function () { root.style.opacity = 0; SND.roll(IN * .17 / 1000); });
          if (k > .4) once('open', function () { SND.swish(0, true); });
          if (k > .76) once('oh', function () { SND.oh(); }); if (k > .86) once('ha', function () { SND.giggle(); haha(); }); } }
      else if (t < IN + SET) { ph = 'settle'; k = (t - IN) / SET; land(); }
      else { land(); if (cb0) cb0('settle', 1); state = 'here'; I.t.end = Math.round(now()); setTimeout(function () { st.remove(); }, 900); return; }
      if (cb0) cb0(ph, k); requestAnimationFrame(fr); })(); }
  I.report = function () { var t = I.t, w = A.t.word || 0; return { entrance: I.n + ' ' + V, pair: pair.join('+'), acts: I.acts, tips: I.tips, tipSet: kind, taps: I.taps, lastTap: I.lastTap, back: back, first: t.first, enter: t.enter, land: t.land, word: w, landToWord: w && t.land ? w - t.land : null, showMs: t.enter && t.first ? t.enter - t.first : null, chargeMs: t.enter && t.charge ? t.enter - t.charge : null, entranceMs: t.land && t.enter ? t.land - t.enter : null, readyToWord: w && A.t.ready ? w - A.t.ready : null }; };
})();
