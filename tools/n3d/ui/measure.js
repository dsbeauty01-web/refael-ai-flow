/* Page side of the screen test agent (lane n41 SCREEN, 31 Dec 2026). Injected with addScriptTag; handle window.UIA.
   await UIA.measure() = plain JSON of everything a person can read or tap on the screen right now, of her face and body, of the
   player (the pretend child) and of the two panes. It reads the page; what it touches: one style tag is put in and taken out again inside the call (for the
   "what is painted on top" probes), and drawImage of 2D canvases is watched (see the first lines below).
   The rules that judge these numbers: tools/n3d/ui/rules.cjs. The rule text: SKILL-nova-screens.md.

   ROLE GUESS (what a thing IS, for the fixed places of part F), in this order:
     id                                         role
     dhome, hbtn, aria-label "home"             home
     cst                                        state     (Watching / Listening / Talking)
     lmic, smic, bmic, text Mic                 mic
     copen, a button that says Chat or Type     chat
     cbox and all inside it (cin, csend, cx, cq), clog, cseam   chatbox
     big, usign, c2sign, isign, wword, w3s      sign      (the big word)
     say, bcap, dtxt                            bubble    (her words)
     lsay, bkid, dheard                         heard     (his own words, shown back to him)
     ucin, wcin, c2cin and their children       dots      (the count dots; may sit on the pane line)
     enr, xsh, en, uct, wct, "stars"            stars
     cr, cred                                   credit
     lnote, cmic, ulater, yoff text, w3near, rnear   note
     dchip, ytag                                badge     (name chip, tag)
     [role=alert], xerr, guard, nb-boot, nb-lost, *err   alert
     buttons in #wb #uui #ui #go #yoff #mg*: yellow (r,g high, b low) or text next/play/start/go/yes/ok/turn = next;
                                             white or text again/back/no/skip/finger/more = again
     dname, din, dok, dgames buttons, other inputs      other
   Text painted INTO a canvas (the name tag and the word inside the camera picture) cannot be seen here: the look (L rules) has to catch it. */
(() => {
  /* The one thing this file adds to the page: a note of where the page draws the camera picture. Every drawImage(camera, ...) into the You canvas is written down
     with the transform that was on at that moment (canvas.__uiaCam), so the test maps the pretend child's body points to the screen through the page's OWN sums,
     whichever game drew it (cuekit.js camPaint, wave3show.js, the old small box). The drawing itself is passed on unchanged. */
  const D0 = CanvasRenderingContext2D.prototype.drawImage;
  if (!D0.__uia) { const f = function (src, ...a) { try { const n = window.__n, v = n && n.api && n.api.vid, cv = this.canvas; if (v && src === v && cv && cv.isConnected && (cv.id === 'yc' || cv.id === 'yc2' || cv.closest('#you'))) { const t = this.getTransform(), vw = src.videoWidth || src.width, vh = src.videoHeight || src.height; cv.__uiaCam = { s: a.length >= 8 ? a.slice(0, 4) : [0, 0, vw, vh], d: a.length >= 8 ? a.slice(4, 8) : a.length >= 4 ? a.slice(0, 4) : [a[0], a[1], vw, vh], m: [t.a, t.b, t.c, t.d, t.e, t.f], at: performance.now(), vw, vh }; } } catch (e) { } return D0.call(this, src, ...a); }; f.__uia = 1; CanvasRenderingContext2D.prototype.drawImage = f; }
  const R = v => Math.round(v * 10) / 10, box = q => [R(q.left), R(q.top), R(q.right), R(q.bottom)];
  const TAP = 'button,[role=button],a[href],input,select,textarea,summary,[onclick]';
  const ROLE_ID = [[/^(dhome|hbtn)$/, 'home'], [/^cst$/, 'state'], [/^(lmic|bmic)$/, 'mic'], [/^copen$/, 'chat'], [/^(cbox|cin|csend|cx|cq|clog|cseam)$/, 'chatbox'], [/^(big|isign|uturn|wword|w3s)$/, 'sign'], [/^(usign|c2sign)$/, 'note'] /* [n41] usign is a note of a whole sentence between the two buttons, not the big word; smic is the "Say it" key of the name row, not the Mic of the top row */, [/^(say|bcap|dtxt)$/, 'bubble'], [/^(lsay|bkid|dheard)$/, 'heard'],
    [/^(ucin|wcin|c2cin)$/, 'dots'], [/^(xsh|uct|wct)$/, 'stars'] /* [n41] the energy meter (en, enr) is a bar on his left side with its own stars: not the row of round dots */, [/^(cr|cred)$/, 'credit'], [/^(lnote|cmic|ulater|w3near|rnear|ent)$/, 'note'], [/^(dchip|ytag)$/, 'badge'], [/^(xerr|guard|nb-boot|nb-lost|\w*err|\w*red)$/, 'alert']];
  const rgb = s => { const m = /rgba?\(([^)]+)\)/.exec(s || ''); if (!m) return null; const a = m[1].split(/[, /]+/).map(Number); return [a[0], a[1], a[2], a.length > 3 && !isNaN(a[3]) ? a[3] : 1]; };
  function path(e) { if (e.id) return e.id; const a = []; let x = e; while (x && x !== document.body && a.length < 4) { if (x.id) { a.unshift('#' + x.id); break; } const p = x.parentNode, same = p ? [...p.children].filter(c => c.tagName === x.tagName) : []; a.unshift(x.tagName.toLowerCase() + (same.length > 1 ? ':nth-of-type(' + (same.indexOf(x) + 1) + ')' : '')); x = p; } return a.join('>'); }
  /* is it there for the eye: not hidden, not see-through, with a size. Gives the opacity of the whole chain. */
  function seen(e) { let o = 1; for (let x = e; x && x.nodeType === 1; x = x.parentNode) { if (x.hidden) return 0; const s = getComputedStyle(x); if (s.display === 'none' || s.visibility === 'hidden' || s.visibility === 'collapse') return 0; o *= +s.opacity; if (o < .05) return 0; } return o; }
  /* the part of a box that the boxes above it (overflow hidden) and the window let through */
  function clipOf(e) { let c = [-1e5, -1e5, 1e5, 1e5]; for (let x = e; x && x.nodeType === 1 && x !== document.body && x !== document.documentElement; x = x.parentNode) { if (getComputedStyle(x).position === 'fixed') break; const p = x.parentNode; if (!p || p.nodeType !== 1 || p === document.body) break; if (getComputedStyle(p).overflow !== 'visible') { const q = p.getBoundingClientRect(); c = [Math.max(c[0], q.left), Math.max(c[1], q.top), Math.min(c[2], q.right), Math.min(c[3], q.bottom)]; } } return c; }
  const area = b => Math.max(0, b[2] - b[0]) * Math.max(0, b[3] - b[1]), cut = (a, b) => [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3])];
  function bgOf(e) { for (let x = e; x && x.nodeType === 1; x = x.parentNode) { const s = getComputedStyle(x), c = rgb(s.backgroundColor); if (c && c[3] > .5) return { c: c.slice(0, 3), own: x === e, a: c[3] }; if (s.backgroundImage && s.backgroundImage !== 'none') return { c: null, own: x === e, img: 1 }; if (x.tagName === 'CANVAS' || x.tagName === 'IMG' || x.tagName === 'VIDEO') break; } return { c: null, own: false }; }
  /* what a canvas shows at a point: a small copy of every canvas that is not the 3D stage, made without touching the canvas (a see-through canvas over a button covers nothing) */
  const ALPHA = new Map();
  async function alphas() { ALPHA.clear(); const stage = window.__n && __n.renderer && __n.renderer.domElement; for (const c of document.querySelectorAll('canvas')) { if (c === stage || !c.width || !c.height || !seen(c)) continue; try { const k = Math.min(1, 320 / Math.max(c.width, c.height)), w = Math.max(1, Math.round(c.width * k)), h = Math.max(1, Math.round(c.height * k)), bm = await createImageBitmap(c, { resizeWidth: w, resizeHeight: h }), t = document.createElement('canvas'); t.width = w; t.height = h; const g = t.getContext('2d', { willReadFrequently: true }); g.drawImage(bm, 0, 0); bm.close && bm.close(); ALPHA.set(c, { w, h, d: g.getImageData(0, 0, w, h).data }); } catch (e) { } } }
  const painted = (e, x, y) => { const s = getComputedStyle(e), c = rgb(s.backgroundColor); if (c && c[3] > .12) return true; if (s.backgroundImage !== 'none') return true; if (e.tagName === 'CANVAS') { const a = ALPHA.get(e); if (!a) return true; const q = e.getBoundingClientRect(), ix = Math.min(a.w - 1, Math.max(0, Math.floor((x - q.left) / q.width * a.w))), iy = Math.min(a.h - 1, Math.max(0, Math.floor((y - q.top) / q.height * a.h))); return a.d[(iy * a.w + ix) * 4 + 3] > 40; } if (/^(IMG|VIDEO|SVG|svg|path|rect|circle)$/i.test(e.tagName)) return true; if (parseFloat(s.borderTopWidth) > 1 && (rgb(s.borderTopColor) || [0, 0, 0, 0])[3] > .2 && s.borderTopStyle !== 'none') return true;
    for (const n of e.childNodes) if (n.nodeType === 3 && n.nodeValue.trim()) { const g = document.createRange(); g.selectNodeContents(n); for (const q of g.getClientRects()) if (x >= q.left - 1 && x <= q.right + 1 && y >= q.top + q.height * .15 && y <= q.bottom - q.height * .15) return true; } return false; };
  function roleOf(e, kind, text, st) { for (let x = e, d = 0; x && x.nodeType === 1 && d < 5; x = x.parentNode, d++) { const id = x.id || ''; for (const [re, r] of ROLE_ID) if (re.test(id)) { if (r === 'alert' && !/err|red|guard|nb-|xerr/.test(id)) continue; return d && (r === 'sign' || r === 'bubble') && kind === 'button' ? 'other' : r; } if (x.getAttribute && x.getAttribute('role') === 'alert') return 'alert'; }
    const al = (e.getAttribute('aria-label') || '') + ' ' + (e.title || ''); if (/\bhome\b/i.test(al)) return 'home'; if (/\bmic/i.test(al + ' ' + text) && kind === 'button') return 'mic'; if (/^(chat|type)\b/i.test(text) && kind === 'button') return 'chat';
    if (kind === 'button' && e.closest('#yoff,#go,#kcard')) return 'other'; /* [n41] buttons of a card (camera off, start, end, win): not the Next and Again of a game */ if (kind === 'button' && e.closest('#wb,#uui,#ui,#rui,#mgu,#mgb,#nqend')) { const c = rgb(st.backgroundColor); if (/\b(again|back|no|skip|finger|more|later|other)\b/i.test(text)) return 'again'; if (/\b(next|play|start|go|yes|ok|turn|ready|let|camera|done)\b/i.test(text)) return 'next'; if (c && c[3] > .5) return c[0] > 200 && c[1] > 170 && c[2] < 140 ? 'next' : c[0] > 225 && c[1] > 225 && c[2] > 225 ? 'again' : 'other'; }
    if (/★|⭐|✦/.test(text)) return 'stars'; return 'other'; }

  function items() {
    const taps = new Set(); for (const e of document.querySelectorAll(TAP)) taps.add(e);
    for (const e of document.body.querySelectorAll('*')) { if (taps.has(e)) continue; if (typeof e.onclick === 'function') { taps.add(e); continue; } const s = getComputedStyle(e); if (s.cursor === 'pointer' && s.pointerEvents !== 'none' && !(e.parentNode && e.parentNode.nodeType === 1 && getComputedStyle(e.parentNode).cursor === 'pointer')) taps.add(e); }
    for (const e of [...taps]) { if (e === document.body || e === document.documentElement || e.tagName === 'CANVAS') taps.delete(e); else { let p = e.parentNode; while (p && p.nodeType === 1) { if (taps.has(p) && /^(BUTTON|A|SUMMARY)$/.test(p.tagName)) { taps.delete(e); break; } p = p.parentNode; } } }
    /* text: every visible text node belongs to the nearest box around it that is not "inline", or to the button it sits in */
    const own = new Map(), tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = tw.nextNode(); n; n = tw.nextNode()) { if (!n.nodeValue.trim()) continue; const p = n.parentNode; if (!p || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|OPTION)$/.test(p.tagName)) continue; let o = p, t = null; for (let x = p; x && x.nodeType === 1; x = x.parentNode) if (taps.has(x)) { t = x; break; } if (t) o = t; else while (o.parentNode && o.parentNode.nodeType === 1 && o !== document.body && /^inline$|^contents$/.test(getComputedStyle(o).display) && !o.id) o = o.parentNode; if (!own.has(o)) own.set(o, []); own.get(o).push(n); }
    const out = [], els = new Set([...taps, ...own.keys()]), W = innerWidth, H = innerHeight;
    for (const e of els) { const op = seen(e); if (!op) continue; const q = e.getBoundingClientRect(); if (q.width < 2 || q.height < 2) continue; const st = getComputedStyle(e), tap = taps.has(e), isIn = /^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName), nodes = (own.get(e) || []).filter(n => seen(n.parentNode));
      let text = nodes.map(n => n.nodeValue.replace(/\s+/g, ' ')).join(' ').replace(/\s+/g, ' ').trim(); if (isIn) text = (e.value || e.placeholder || '').trim(); if (!tap && !text) continue;
      const b = box(q), clip = cut(clipOf(e), [0, 0, W, H]), vb = cut(b, clip); if (area(vb) < 4 && !(b[2] < 0 || b[0] > W || b[3] < 0 || b[1] > H)) continue;   /* fully cut away by the box above it: not there for the eye */
      const it = { id: path(e), kind: isIn ? 'input' : tap ? 'button' : 'text', text: text.slice(0, 160), box: b, op: R(op) };
      /* the text itself: the rectangles of its lines */
      let rects = [], fs = parseFloat(st.fontSize), fw = +st.fontWeight || 400, col = st.color, long = 0, tst = st;
      for (const n of nodes) { const g = document.createRange(); g.selectNodeContents(n); for (const r of g.getClientRects()) if (r.width > .5 && r.height > .5) rects.push(r); const ps = getComputedStyle(n.parentNode), len = n.nodeValue.trim().length; if (len > long) { long = len; fs = parseFloat(ps.fontSize); fw = +ps.fontWeight || 400; col = ps.color; tst = ps; } }
      const sc = e.offsetWidth > 0 ? q.width / e.offsetWidth : 1; if (Math.abs(sc - 1) > .02) fs *= sc;   /* a box made smaller or bigger by a transform: the letters too */
      if (isIn) { rects = []; }
      if (rects.length) { const tb = [Math.min(...rects.map(r => r.left)), Math.min(...rects.map(r => r.top)), Math.max(...rects.map(r => r.right)), Math.max(...rects.map(r => r.bottom))]; const tops = []; for (const r of rects) { const m = (r.top + r.bottom) / 2; if (!tops.some(t => Math.abs(t - m) < r.height * .5)) tops.push(m); } it.lines = tops.length; it.tbox = tb.map(R);
        /* the ink: the letters without the empty room of the line above and below them (about .95 of the letter size a line) */
        const lh = (tb[3] - tb[1]) / tops.length, pad = Math.max(0, (lh - fs * .95) / 2); it.ink = [tb[0], tb[1] + pad, tb[2], tb[3] - pad].map(R); }
      it.font = R(fs); it.bold = fw >= 600; it.color = (rgb(col) || [0, 0, 0]).slice(0, 3); it.stroke = parseFloat(tst.webkitTextStrokeWidth) > 0 || (tst.textShadow && tst.textShadow !== 'none') ? 1 : 0; if (it.stroke) it.strokeC = ((parseFloat(tst.webkitTextStrokeWidth) > 0 ? rgb(tst.webkitTextStrokeColor) : rgb(tst.textShadow)) || [0, 0, 0]).slice(0, 3);
      const bg = bgOf(e); it.bg = bg.c; it.plate = bg.own ? 1 : 0;   /* plate = it has its own background: the box is what the eye sees, not only the letters */
      const bw = parseFloat(st.borderTopWidth) || 0; if (!it.plate && bw >= 1 && st.borderTopStyle !== 'none') it.plate = 1;
      /* cut text: more inside than the box shows, or the letters leave the box sideways, or a box above cuts it */
      const why = []; if (st.overflow !== 'visible' || isIn) { if (e.scrollWidth > e.clientWidth + 1 && !isIn) why.push('wider than its box by ' + (e.scrollWidth - e.clientWidth)); if (e.scrollHeight > e.clientHeight + 2 && !isIn && e.clientHeight > 0) why.push('taller than its box by ' + (e.scrollHeight - e.clientHeight)); }
      if (it.tbox && (tap || it.plate) && (it.tbox[0] < b[0] - 1.5 || it.tbox[2] > b[2] + 1.5)) why.push('letters leave the box sideways'); if (it.ink && (tap || it.plate) && (it.ink[1] < b[1] - 2 || it.ink[3] > b[3] + 2)) why.push('letters leave the box up or down');
      const see = it.tbox && !it.plate && !tap ? it.ink : b, cs = cut(see, clip); if (area(see) > 0 && area(cs) < area(see) * .97) why.push('cut by the box above it or the window'); if (why.length) it.clipped = why.join('; ');
      it.off = R(1 - area(cut(see, [0, 0, W, H])) / Math.max(1, area(see)));
      it.vis = (it.tbox && !it.plate && !tap ? it.ink : b);   /* what the eye sees of it: the plate, or the letters */
      if (!tap && !it.plate && it.tbox) for (let x = e.parentNode, d = 0; x && x.nodeType === 1 && x !== document.body && d < 3 && !taps.has(x); x = x.parentNode, d++) { const s = getComputedStyle(x), c = rgb(s.backgroundColor), q2 = x.getBoundingClientRect(); if (((c && c[3] > .3) || (parseFloat(s.borderTopWidth) >= 1 && s.borderTopStyle !== 'none')) && q2.width * q2.height <= 8 * area(it.tbox) && q2.height <= 3.2 * (it.tbox[3] - it.tbox[1])) { it.vis = box(q2); it.plate = 2; it.pid = path(x); break; } }   /* the letters stand on a small plate of the box around them (a pill): the pill is the thing */
      if (tap) { it.disabled = e.disabled ? 1 : 0; it.aria = e.getAttribute('aria-label') || e.title || ''; it.pic = e.querySelector('svg,img,canvas') ? 1 : 0; it.pe = st.pointerEvents === 'none' ? 0 : 1; }
      it.role = roleOf(e, it.kind === 'text' ? 'text' : 'button', text, st); it._e = e; out.push(it); }
    /* a thing inside the count dots is a dot */
    return out;
  }
  /* covered: 5 probe points of every button (middle + 4 inset corners). tap = the browser would give the tap to something else;
     eye = something painted lies on top (probed with pointer-events forced on, so a see-through, tap-through sticker is found too) */
  function covers(list) { const W = innerWidth, H = innerHeight, pts = it => { const [x0, y0, x1, y1] = it.box, i = .3 * Math.min(x1 - x0, y1 - y0); return [[(x0 + x1) / 2, (y0 + y1) / 2], [x0 + i, y0 + i], [x1 - i, y0 + i], [x0 + i, y1 - i], [x1 - i, y1 - i]]; };
    const B = list.filter(i => i.kind !== 'text'), rel = (e, t) => t && (t === e || e.contains(t) || t.contains(e));
    for (const it of B) { let bad = 0, n = 0; const by = new Set(); for (const [x, y] of pts(it)) { if (x < 0 || y < 0 || x >= W || y >= H) continue; n++; const t = document.elementFromPoint(x, y); if (it.pe && !rel(it._e, t)) { bad++; by.add(t ? path(t) : 'nothing'); } } it.cov = n ? R(bad / n) : 0; it.by = [...by]; }
    const st = document.createElement('style'); st.textContent = '*{pointer-events:auto!important}'; document.head.append(st);
    try { for (const it of B) { let bad = 0, n = 0; const by = new Set(it.by); for (const [x, y] of pts(it)) { if (x < 0 || y < 0 || x >= W || y >= H) continue; n++; for (const t of document.elementsFromPoint(x, y)) { if (rel(it._e, t)) break; if (seen(t) > .25 && painted(t, x, y)) { bad++; by.add(path(t)); break; } } } it.cov = Math.max(it.cov, n ? R(bad / n) : 0); it.by = [...by]; } } finally { st.remove(); }
  }
  function panes() { const W = innerWidth, H = innerHeight, split = document.body.classList.contains('split'), c = document.getElementById('c'), you = document.getElementById('you'), cs = getComputedStyle(document.documentElement), v = k => parseFloat(cs.getPropertyValue('--' + k));
    let her = c && seen(c) ? box(c.getBoundingClientRect()) : [0, 0, W, H], his = null; if (window.__vp && !split) her = [0, 0, R(__vp.w), R(__vp.h)];
    if (split && isFinite(v('nw')) && isFinite(v('hw'))) { her = [0, 0, v('nw'), v('nh')]; his = [v('hx'), v('hy'), v('hx') + v('hw'), v('hy') + v('hh')]; } else if (you && seen(you) > .3) his = box(you.getBoundingClientRect()); /* [n41] one room: she and he stand in ONE picture (Wave 3 game), or she has the window alone (loading, start) */ const one = document.body.classList.contains('w3duo') || document.body.dataset.lay === 'duo' || document.body.dataset.lay === 'solo' && !split; if (document.body.classList.contains('w3duo') || document.body.dataset.lay === 'duo') { her = [0, 0, W, H]; his = null; }
    const side = his && his[0] >= her[2] - 2 && his[1] < her[3] - 2; return { her, his, split, one: one ? 1 : 0, line: his && split ? (side ? { x: his[0] } : { y: his[1] }) : null, box: his && !split ? 1 : 0 }; }
  /* her bones on the screen (her pane is where her picture is drawn) */
  function body(P) { const n = window.__n; if (!n || !n.B || !n.cam || !n.T) return null; const c = document.getElementById('c'); if (!c || !seen(c)) return null; const poster = document.getElementById('poster'); if (poster && seen(poster) > .5 && getComputedStyle(poster).display !== 'none' && !(window.ready === true)) return null;
    const T = n.T, vp = window.__vp || { w: P.her[2] - P.her[0], h: P.her[3] - P.her[1] }, x0 = window.__vp ? 0 : P.her[0], y0 = window.__vp ? 0 : P.her[1]; try { n.scene.updateMatrixWorld(); n.cam.updateMatrixWorld(); n.cam.matrixWorldInverse.copy(n.cam.matrixWorld).invert(); } catch (e) { }
    const pr = v => { v.project(n.cam); return v.z > 1 || v.z < -1 ? null : [R(x0 + (v.x + 1) / 2 * vp.w), R(y0 + (1 - v.y) / 2 * vp.h)]; }, at = k => { const b = n.B[k]; return b && b.getWorldPosition ? pr(b.getWorldPosition(new T.Vector3())) : null; }, o = { bones: {} };
    const pick = re => Object.keys(n.B).filter(k => re.test(k));
    for (const [k, re] of [['head', /^Head$/i], ['handL', /^(LeftHand|Hand[._]?L|hand\.L)$/i], ['handR', /^(RightHand|Hand[._]?R|hand\.R)$/i], ['footL', /^(LeftFoot|Foot[._]?L|foot\.L)$/i], ['footR', /^(RightFoot|Foot[._]?R|foot\.R)$/i], ['hips', /^(Hips|Pelvis|hips|spine)$/i], ['toeL', /^(LeftToeBase|toe\.L)$/i], ['toeR', /^(RightToeBase|toe\.R)$/i]]) { const ks = pick(re); if (ks.length) { const p = at(ks[0]); if (p) o.bones[k] = p; } }
    const head = n.B.Head; if (head) { const hb = head.getWorldPosition(new T.Vector3()), top = hb.clone(); top.y += .2; const a = pr(hb.clone()), t = pr(top); if (a && t) { const rad = Math.abs(a[1] - t[1]) * .9; if (rad > 2) { o.face = [a[0] - rad, a[1] - rad * 1.3, a[0] + rad, a[1] + rad * .6].map(R); const fh = o.face[3] - o.face[1], fw = o.face[2] - o.face[0]; o.hair = [o.face[0] - fw * .15, o.face[1] - fh * .35, o.face[2] + fw * .15, o.face[3]].map(R); } } }
    o.names = Object.keys(n.B).length; return o; }
  /* the player: where the camera picture really lies on the screen, and his head, through the page's own transform (cuekit.js camPaint: g.__cam, split.js fit: g.__m) */
  function player(P) { const n = window.__n; if (!n || !n.pl) return null; const y2 = document.getElementById('yc2'), cv = y2 && y2.style.display !== 'none' ? y2 : document.getElementById('yc'); if (!cv || !seen(cv)) return null; const yoff = document.getElementById('yoff'), card = yoff && seen(yoff) ? box(yoff.getBoundingClientRect()) : null;
    const R1 = cv.getBoundingClientRect(), g = cv.getContext('2d'), c = g && g.__cam, m = (g && g.__m) || { x: 0, y: 0, k: 1 }, vid = n.api && n.api.vid, o = { canvas: box(R1), src: n.pl.src, card, pretend: !!(window.QA && QA.person), head: null, cam: null, faceShare: 0 };
    if (n.pl.src !== 'cam' || !vid || !vid.videoWidth) return o; const vw = vid.videoWidth, vh = vid.videoHeight, ux = u => R1.left + (u + m.x) * m.k / cv.width * R1.width, uy = u => R1.top + (u + m.y) * m.k / cv.height * R1.height;
    const H = cv.__uiaCam && performance.now() - cv.__uiaCam.at < 3000 ? cv.__uiaCam : null; let at = null;   /* at(x, y) = a point of the camera picture (camera pixels) on the screen */
    if (H) { const [sx, sy, sw_, sh_] = H.s, [dx, dy, dw, dh] = H.d, [a, b, c2, d, e, f] = H.m; at = (X, Y) => { const u = dx + (X - sx) / sw_ * dw, v = dy + (Y - sy) / sh_ * dh; return [R1.left + (a * u + c2 * v + e) / cv.width * R1.width, R1.top + (b * u + d * v + f) / cv.height * R1.height]; }; const p = at(sx, sy), q = at(sx + sw_, sy + sh_); o.cam = cut([Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[0], q[0]), Math.max(p[1], q[1])], [R1.left, R1.top, R1.right, R1.bottom]).map(R); o.by = 'drawImage'; }
    else if (c) { const ax = m.x * c.Wp / c.w, ay = m.y * c.Hp / c.h, ix0 = Math.max(0, c.sx - ax), iy0 = Math.max(0, c.sy - ay), ix1 = Math.min(vw, c.sx + c.Wp + ax), iy1 = Math.min(vh, c.sy + c.Hp + ay);
      o.cam = cut([ux(c.w - (ix1 - c.sx) / c.Wp * c.w), uy((iy0 - c.sy) / c.Hp * c.h), ux(c.w - (ix0 - c.sx) / c.Wp * c.w), uy((iy1 - c.sy) / c.Hp * c.h)], [R1.left, R1.top, R1.right, R1.bottom]).map(R); o.by = '__cam'; at = (X, Y) => [ux(c.w - (X - c.sx) / c.Wp * c.w), uy((Y - c.sy) / c.Hp * c.h)]; }
    if (at) { const k = n.pl.pts; if (k && n.pl.seen && k[0] && k[11] && k[12]) { const P_ = i => at(k[i].x * vw, k[i].y * vh), a = P_(11), b2 = P_(12), sw = Math.hypot(a[0] - b2[0], a[1] - b2[1]), hd = P_(0), e1 = k[7] ? P_(7) : hd, e2 = k[8] ? P_(8) : hd, hw = Math.max(Math.abs(e1[0] - e2[0]) / 2 * 1.3, sw * .4);   /* a child's head with hair: wider than ear to ear */
        o.head = [hd[0] - hw, hd[1] - sw * .55, hd[0] + hw, hd[1] + sw * .42].map(R); o.shoulders = R(sw); o.pts = {}; for (const [nm, i] of [['nose', 0], ['shL', 11], ['shR', 12], ['wrL', 15], ['wrR', 16], ['hipL', 23], ['hipR', 24], ['footL', 27], ['footR', 28]]) if (k[i] && k[i].visibility > .45) o.pts[nm] = P_(i).map(R);
        if (P.his) o.faceShare = R(Math.max((o.head[2] - o.head[0]) / (P.his[2] - P.his[0]), (o.head[3] - o.head[1]) / (P.his[3] - P.his[1]))); } }
    else o.cam = o.canvas.slice(), o.guess = 1;   /* the old small box: the page draws the whole camera picture into the canvas */
    return o; }

  const UIA = window.UIA = {
    async measure() { await alphas(); const W = innerWidth, H = innerHeight, P = panes(), list = items(); covers(list); ALPHA.clear(); for (const it of list) delete it._e;
      const bd = body(P), m = { win: { w: W, h: H, dpr: devicePixelRatio }, panes: P, lay: document.body.dataset.lay || null, cls: document.body.className, items: list, face: bd && bd.face || null, hair: bd && bd.hair || null, bones: bd ? bd.bones : null, player: player(P),
        qa: /[?&](qa|test)=/.test(location.search), part: (window.P && window.P.n) || null, t: window.QA ? R(QA.t) : null, title: document.title };
      const qb = window.QA && QA.boxes ? (() => { try { return QA.boxes(true).face || null; } catch (e) { return null; } })() : null; if (qb) { m.face = qb; const fh = qb[3] - qb[1], fw = qb[2] - qb[0]; m.hair = [qb[0] - fw * .15, qb[1] - fh * .35, qb[2] + fw * .15, qb[3]].map(R); }
      if (!bd) { m.face = null; m.hair = null; }   /* her 3D picture is not on the screen (a poster stands there): nothing to measure */
      /* the camera picture and his pane: does the canvas cover the pane */
      if (P.his && m.player) { const c = m.player.canvas, h = P.his; m.player.covers = R(area(cut(c, h)) / Math.max(1, area(h))); m.player.camCovers = m.player.cam ? R(area(cut(m.player.cam, h)) / Math.max(1, area(h))) : 0; }
      return m; } };
})();
