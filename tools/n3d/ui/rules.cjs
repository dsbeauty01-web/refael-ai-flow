/* The judge of the screen test agent (lane n41 SCREEN, 31 Dec 2026). Node side.
   judge(m, ctx) -> [{ rule: 'E5', why: 'Next: 40 % covered by #cr', box: [x0, y0, x1, y1], id }]   (+ .notes = what could not be measured, and why)
     m   = UIA.measure() of tools/n3d/ui/measure.js
     ctx = { lay: the layout the moment SHOULD have ('talk' | 'copy' | 'dance' | 'card'), size: '384x693', c: page, stepId, qa: the address has qa= or test=,
             pixels: { contrast: { [item index]: { ratio, fg, bg } }, face: { ratio, face, ring }, flat: { share, box } }, need: ['hands', 'feet'] (rule B3, optional) }
   The rule text: SKILL-nova-screens.md. All numbers are points (css pixels). Every number of a rule stands in the table T below, under its rule id. */
const T = {
  A1: { tol: .06, phone: { talk: .60, copy: .50, dance: .38 }, laptop: { talk: .50, copy: .50, dance: .40 }, card: 560 },   /* HER share: of the height on a phone, of the width on a laptop */
  A4: { tol: .01 },                                             /* share of the window that neither pane covers */
  B1: { talk: .24, copy: .15, dance: .09 },                     /* face height / short side */
  B2: { edge: 8 },
  HAIR: { up: .12, side: .12 },                                 /* B2 and G1: her hair around the face box, as parts of the box. The skill says 35 % up and 15 % sideways for a box from brow to chin;
                                                                   the box of the head bone (QA.boxes().face) already reaches from the top of her hair to her collar, so on Nova the hair that is left measures about 10 % (the bun, the pony tail) */
  B3: { air: { copy: .04, dance: 0 }, need: { copy: ['hands'], dance: ['hands', 'feet'] } },
  B5: { min: 1.1, max: 3, dark: .9, black: .33 },                                    /* middle brightness of the face / of the ring around it */
  C1: { above: .04 },                                           /* of his pane height, free above his head */
  C2: { cover: .985, win: .34 },                                /* the camera picture covers his pane; never smaller than this share of the window */
  C3: { phone: 240, laptop: .38 },
  C4: { hole: .015, flat: .12 },
  C5: { close: .45, word: /step\s*back|too close|farther away|move back/i },
  D1: { signs: 1, words: 3, letters: 14 },
  D2: { bubbles: 1 },
  D3: { lines: 2, letters: 80 },
  D4: { over: 3 },                                              /* points on BOTH sides of the pane line before it counts as "across" */
  E1: { text: 16, credit: 12, tol: .3, creditOk: /^(home)$/, creditStep: /^(loading|start|calm-start|file-missing)|end|done|card|grown|consent/i },
  E2: { size: 48, gap: 8, tol: .5 },
  E3: { picOnly: /^(home|close)$/ },
  E5: { cov: 0 },
  E6: { normal: 4.5, large: 3, largePt: 24, boldPt: 19 },
  E7: { off: .02 },
  F1: { corner: 24, row: 64, signBand: .34, big: [96, 56], dots: 20, starsH: 28, low: .55 },
  F2: { edge: 8, tol: 2 },                                      /* fails under edge - tol: one point is not a fault a person sees */
  F4: { bottom: 2, top: 4, topRow: 58, bottomRow: 120 },
  F5: { band: 48, rows: 1 },
  G1: { tol: 2 }, G2: { tol: 2 },
  H8: { words: /\b(log|test|qa|debug|bot)\b/i, file: /\b[\w-]+\.(js|cjs|json|mp3|glb|png|jpe?g|webp|html|bin)\b/i, unit: /\d\s?(fps|ms)\b/i }
};
/* rule F3: the box of the site badge "Edit with Lovable", bottom right, that we do not own: w x h, m from the right and the bottom edge, keep = the free room around it.
   The skill says 150 x 40 with 8. Measured on the live site on 31 Dec 2026 (node tools/n3d/ui/audit.cjs --badge): #lovable-badge is 148 x 24, 12 from the right edge and 12 from the
   bottom edge, the same on 384x693 and 1536x826; its left edge is 160 from the right edge, so the box here is 152 wide to hold it. audit.cjs may override it (--badge-box 148x24@12). */
const BADGE = { w: 152, h: 28, m: 8, keep: 8 };   /* [n41] height 28 = the measured 24 plus its own shadow; with m 8 and keep 8 the zone starts 44 above the bottom edge */

const area = b => Math.max(0, b[2] - b[0]) * Math.max(0, b[3] - b[1]), cut = (a, b) => [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3])];
const hit = (a, b, t = 0) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > t && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > t, inside = (a, b, t = 0) => a[0] >= b[0] - t && a[1] >= b[1] - t && a[2] <= b[2] + t && a[3] <= b[3] + t;
const grow = (b, d) => [b[0] - d, b[1] - d, b[2] + d, b[3] + d], uni = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];
const pct = v => Math.round(v * 100) + ' %', r1 = v => Math.round(v * 10) / 10, cx = b => (b[0] + b[2]) / 2, cy = b => (b[1] + b[3]) / 2;
const nameOf = it => (it.text ? '"' + it.text.slice(0, 28) + (it.text.length > 28 ? '…' : '') + '"' : it.aria ? '[' + it.aria.slice(0, 20) + ']' : it.role !== 'other' ? it.role : it.kind) + ' (#' + String(it.id).replace(/^#/, '') + ')';
const badgeBox = (W, H, B = BADGE) => [W - B.m - B.w, H - B.m - B.h, W - B.m, H - B.m];

function judge(m, ctx = {}) {
  const out = [], notes = [], F = (rule, why, box, id) => out.push({ rule, why, box: box ? box.map(r1) : null, id: id || null });
  const W = m.win.w, H = m.win.h, wide = W > H, short = Math.min(W, H), P = m.panes, her = P.her, his = P.his, win = [0, 0, W, H];
  /* [n41] what the step wants against what the page says: DUO (she and he in one room) is the DANCE layout of a one-room game; SOLO (she has the window, before the camera is on) is right for the loading and start screens;
     an end screen is the TALK layout with a card in his pane */
  let lay = ctx.lay || m.lay || 'talk'; const one = !!P.one || m.lay === 'duo' || m.lay === 'solo'; let layOk = !ctx.lay || m.lay === ctx.lay;
  if (m.lay === 'duo' && /^(dance|talk)$/.test(ctx.lay || '')) { lay = 'duo'; layOk = true; } /* the last words of a one-room game are still said in that room */ if (m.lay === 'solo' && /^(talk|card)$/.test(ctx.lay || '') && !his) { lay = ctx.lay === 'card' ? 'card' : 'solo'; layOk = true; } if (ctx.lay === 'card' && m.lay === 'talk' && his) { lay = 'talk'; layOk = true; } if (/\buiend\b/.test(m.cls || '')) { lay = 'card'; layOk = true; } /* the end screen: a card in his pane */
  const stage = lay !== 'card', b1 = lay === 'duo' ? 'dance' : lay === 'solo' ? 'talk' : lay;
  const items = m.items.filter(i => i.role !== 'alert' || true), vis = it => it.vis || it.box, taps = items.filter(i => i.kind !== 'text'), texts = items.filter(i => i.text), px = ctx.pixels || {};
  const pl = m.player, cam = pl && pl.src === 'cam', line = P.line, hair = m.face ? [m.face[0] - (m.face[2] - m.face[0]) * T.HAIR.side, m.face[1] - (m.face[3] - m.face[1]) * T.HAIR.up, m.face[2] + (m.face[2] - m.face[0]) * T.HAIR.side, m.face[3]] : null;

  /* ---------- A. the layout ---------- */
  if (!m.lay) F('A1', 'the page declares no layout (body[data-lay] is missing); this moment should be ' + lay.toUpperCase());
  else if (!layOk) F('A1', `the page says layout ${m.lay.toUpperCase()}, this moment should be ${ctx.lay.toUpperCase()}`);
  if (stage && !one) {
    const want = (wide ? T.A1.laptop : T.A1.phone)[lay], got = his ? (wide ? (her[2] - her[0]) / W : (her[3] - her[1]) / H) : 1;
    if (want && Math.abs(got - want) > T.A1.tol) F('A1', `her pane is ${pct(got)} of the ${wide ? 'width' : 'height'}, ${lay.toUpperCase()} wants ${pct(want)} (within ${pct(T.A1.tol)})`, her);
    if (!his) F('A4', 'there is no pane for the player: her picture takes the whole window' + (P.box ? '' : ''), null);
    else if (P.box) F('A4', `his picture is a small box (${Math.round(his[2] - his[0])} x ${Math.round(his[3] - his[1])}) on top of her picture, not a pane`, his);
    else { const free = 1 - (area(cut(her, win)) + area(cut(his, win)) - area(cut(cut(her, his), win))) / (W * H); if (free > T.A4.tol) F('A4', `${pct(free)} of the window belongs to neither pane`, null); if (area(cut(her, his)) > W * H * T.A4.tol) F('A4', 'the two panes lie on each other', cut(her, his)); }
  } else if (!stage) { const home = his || win, all = items.filter(i => i.role !== 'credit' && (!his || inside(vis(i), his, 2))).map(vis); if (all.length) { const u = all.reduce(uni); if (u[2] - u[0] > T.A1.card + 1) F('A1', `the card is ${Math.round(u[2] - u[0])} wide, at most ${T.A1.card}`, u); if (Math.abs(cx(u) - cx(home)) > (home[2] - home[0]) * T.A1.tol) F('A1', 'the card is not in the middle of the window', u); } }

  /* ---------- B. her size, her place, her light ---------- */
  if (stage) {
    if (!m.face) notes.push('B1 B2 B5 G1 not measured: her 3D picture is not on the screen (a poster or nothing stands there)');
    else { const f = m.face, fh = f[3] - f[1], need = T.B1[b1] * short;
      if (fh < need - .5) F('B1', `her face is ${Math.round(fh)} high, ${lay.toUpperCase()} wants at least ${Math.round(need)} (${pct(T.B1[b1])} of the short side ${short})`, f);
      if (!inside(f, grow(her, -T.B2.edge), .5)) F('B2', `her face is not fully inside her pane with ${T.B2.edge} points of room`, f);
      else if (hair[1] < her[1] - .5) F('B2', `the top of her hair is cut by ${Math.round(her[1] - hair[1])} points`, hair);
      if (px.face && px.face.ratio != null) { const q = px.face.ratio; if (q > T.B5.dark + .005 && q < T.B5.min - .005) F('B5', `her face does not stand out from the room around it (its brightness is ${Math.round(q * 100) / 100} times the room; it must be under ${T.B5.dark} or over ${T.B5.min})`, f); else if (q < T.B5.black) F('B5', `her face is too dark against the room (${r1(q)} times)`, f); else if (q > T.B5.max) F('B5', `her face is burnt out against the room (${r1(q)} times, at most ${T.B5.max})`, f); } else notes.push('B5 not measured: no pixels');
      if ((b1 === 'copy' || b1 === 'dance') && m.bones) { const air = T.B3.air[b1] * Math.min(her[2] - her[0], her[3] - her[1]), zone = grow(her, -air), need3 = ctx.need || T.B3.need[b1], B = m.bones, pts = [];
        if (need3.includes('hands')) pts.push(['left hand', B.handL], ['right hand', B.handR]); if (need3.includes('feet')) pts.push(['left foot', B.footL], ['right foot', B.footR]); pts.push(['head', B.head]);
        const tip = short * .03 /* a finger tip over the edge is not a hand outside */, outside = pts.filter(p => p[1] && !(p[1][0] >= zone[0] - tip && p[1][0] <= zone[2] + tip && p[1][1] >= zone[1] - tip && p[1][1] <= zone[3] + tip));
        if (outside.length) F('B3', `her ${outside.map(p => p[0]).join(', ')} ${outside.length > 1 ? 'are' : 'is'} outside her pane${air ? ' (with ' + pct(T.B3.air[lay]) + ' of air)' : ''}`, outside.map(p => [p[1][0] - 6, p[1][1] - 6, p[1][0] + 6, p[1][1] + 6]).reduce(uni));
        if (pts.some(p => !p[1])) notes.push('B3: some bones were not found: ' + pts.filter(p => !p[1]).map(p => p[0]).join(', ')); }
    }
  }

  /* ---------- C. the player ---------- */
  if (stage && his && !P.box) {
    const hh = his[3] - his[1], hw = his[2] - his[0];
    if (!wide && hh < T.C3.phone) F('C3', `his pane is ${Math.round(hh)} high, at least ${T.C3.phone} on a phone`, his);
    if (wide && hw / W < T.C3.laptop) F('C3', `his pane is ${pct(hw / W)} of the width, at least ${pct(T.C3.laptop)} on a laptop`, his);
    if (pl && pl.card) { if (area(cut(pl.card, his)) < area(his) * T.C2.cover) F('C4', 'the camera card does not fill his pane', pl.card); }
    else if (cam) {
      if (pl.cam) { const cov = area(cut(pl.cam, his)) / area(his);
        if (cov < T.C2.cover) { F('C2', `the camera picture covers ${pct(cov)} of his pane, not all of it (a box in a pane, the rest is a blurred copy or bars)`, pl.cam); if (1 - cov > T.C4.hole) F('C4', `${pct(1 - cov)} of his pane shows no camera picture and no card`, his); }
        if (area(pl.cam) < T.C2.win * W * H) F('C2', `the camera picture is ${pct(area(pl.cam) / (W * H))} of the window, at least ${pct(T.C2.win)}`, pl.cam); }
      if (pl.head) { const free = (pl.head[1] - his[1]) / hh;
        const near = pl.faceShare > T.C5.close && (items.some(i => T.C5.word.test(i.text || '')) || /close/i.test(ctx.stepId || '')); /* too close and the screen says so (or he chose to play close): his head cannot be whole */
        if (near) { } else if (!inside(pl.head, his, 1)) F('C1', 'his head is cut by the edge of his pane', pl.head); else if (free < T.C1.above) F('C1', `only ${pct(free)} of his pane is free above his head, at least ${pct(T.C1.above)}`, pl.head);
        if (pl.faceShare > T.C5.close && !items.some(i => T.C5.word.test(i.text || '')) && !/close/i.test(ctx.stepId || '')) F('C5', `his face fills ${pct(pl.faceShare)} of his pane (too close) and the screen does not say STEP BACK`, pl.head); }
      else if (pl.pretend) notes.push('C1 C5 G2 not measured: the pretend child is not seen by the tracker at this moment');
    } else if (!pl || pl.src !== 'bot') notes.push('C1 C2 C5 not measured: no camera picture (source: ' + (pl ? pl.src : 'none') + ')');
    if (wide && px.flat && px.flat.share > T.C4.flat) F('C4', `an area of ${pct(px.flat.share)} of the window is one flat colour or a blur only (at most ${pct(T.C4.flat)})`, px.flat.box);
  } else if (stage && his && P.box && pl && pl.cam) { if (area(pl.cam) < T.C2.win * W * H) F('C2', `the camera picture is a box of ${pct(area(pl.cam) / (W * H))} of the window, at least ${pct(T.C2.win)}`, pl.cam); }

  /* ---------- D. one message ---------- */
  const signs = items.filter(i => i.role === 'sign' && i.text), bubbles = items.filter(i => i.role === 'bubble' && i.text), notesOn = items.filter(i => i.role === 'note' && i.text);
  if (signs.length > T.D1.signs) F('D1', `${signs.length} signs at once: ${signs.map(s => '"' + s.text.slice(0, 20) + '"').join(' and ')}`, signs.map(vis).reduce(uni));
  for (const s of signs) { const words = s.text.trim().split(/\s+/).length, letters = s.text.replace(/\s/g, '').length; if (words > T.D1.words || letters > T.D1.letters) F('D1', `the sign "${s.text.slice(0, 30)}" has ${words} words and ${letters} letters (at most ${T.D1.words} and ${T.D1.letters})`, vis(s), s.id); }
  if (bubbles.length > T.D2.bubbles) F('D2', `${bubbles.length} speech bubbles at once`, bubbles.map(vis).reduce(uni));
  else if (bubbles.length && signs.length && notesOn.length) F('D2', `a bubble, a sign and a note together ("${notesOn[0].text.slice(0, 24)}")`, vis(notesOn[0]), notesOn[0].id);
  if (!wide) for (const b of bubbles) if ((b.lines || 1) > T.D3.lines || b.text.length > T.D3.letters) F('D3', `her bubble has ${b.lines || 1} lines and ${b.text.length} letters (at most ${T.D3.lines} and ${T.D3.letters} on a phone)`, vis(b), b.id);
  if (line) for (const it of items) { if (it.role === 'dots') continue; const v = vis(it), o = T.D4.over, across = line.y != null ? v[1] < line.y - o && v[3] > line.y + o : v[0] < line.x - o && v[2] > line.x + o;
    if (across) F('D4', `${nameOf(it)} sits across the line between the panes`, v, it.id); else if (it.role === 'sign' && !(inside(v, her, 1) || (his && inside(v, his, 1)))) F('D4', `the sign ${nameOf(it)} is not fully inside one pane`, v, it.id); }

  /* ---------- E. text and buttons ---------- */
  const creditOk = T.E1.creditOk.test(ctx.c || '') || T.E1.creditStep.test(ctx.stepId || '') || lay === 'card';
  for (const it of texts) { if (!/[\p{L}\p{N}]/u.test(it.text) || it.kind === 'input' && !it.font) continue; const min = it.role === 'credit' ? T.E1.credit : T.E1.text; if (it.role === 'credit' && !creditOk) continue; /* rule F1 says it should not be here at all */
    if (it.font < min - T.E1.tol) F('E1', `${nameOf(it)}: letters of ${r1(it.font)} points, at least ${min}`, vis(it), it.id); }
  for (const it of taps) { const w = it.box[2] - it.box[0], h = it.box[3] - it.box[1]; if (w < T.E2.size - T.E2.tol || h < T.E2.size - T.E2.tol) F('E2', `${nameOf(it)} is ${Math.round(w)} x ${Math.round(h)}, a thing to tap is at least ${T.E2.size} x ${T.E2.size}`, it.box, it.id); }
  for (let i = 0; i < taps.length; i++) for (let j = i + 1; j < taps.length; j++) { const a = taps[i].box, b = taps[j].box; if (inside(a, b, 1) || inside(b, a, 1)) continue; const g = Math.max(Math.max(a[0], b[0]) - Math.min(a[2], b[2]), Math.max(a[1], b[1]) - Math.min(a[3], b[3])); if (g < T.E2.gap - T.E2.tol) F('E2', `${nameOf(taps[i])} and ${nameOf(taps[j])} are ${g < 0 ? 'on each other' : r1(g) + ' apart'}, at least ${T.E2.gap}`, uni(a, b), taps[i].id); }
  for (const it of taps) { if (it.kind === 'input') continue; const word = /[\p{L}\p{N}]{2,}/u.test(it.text || '');
    if (!word) { if (!(it.aria && (T.E3.picOnly.test(it.role) || /home|close/i.test(it.aria)))) F('E3', `${nameOf(it)} is a button without its word` + (it.aria ? ' (only home and close may be a picture)' : ' and without a name for a screen reader'), it.box, it.id); }
    else if (/^#?cq\b/.test(String(it.id))) { /* the row of quick answers scrolls sideways */ } else { if ((it.lines || 1) > 1) F('E4', `the words of ${nameOf(it)} take ${it.lines} lines`, it.box, it.id); else if (it.clipped) F('E4', `the words of ${nameOf(it)} are cut: ${it.clipped}`, it.box, it.id); }
    if (it.cov > T.E5.cov) F('E5', `${nameOf(it)}: ${pct(it.cov)} covered by ${it.by.map(b => '#' + String(b).replace(/^#/, '')).join(', ') || 'something'}`, it.box, it.id); }
  m.items.forEach((it, i) => { const c = px.contrast && px.contrast[i]; if (!c || c.ratio == null || !it.text || !/[\p{L}\p{N}]/u.test(it.text)) return; if (it.disabled || it.op < .9) return; /* WCAG 1.4.3: a part that cannot be used right now (a dimmed or disabled button) has no contrast demand */ const large = it.font >= T.E6.largePt || (it.bold && it.font >= T.E6.boldPt), need = large ? T.E6.large : T.E6.normal;
    if (c.ratio < need) F('E6', `${nameOf(it)}: contrast ${r1(c.ratio)} to 1 against what is behind it, at least ${need} to 1`, vis(it), it.id); });
  for (const it of items) { if (/^#?(cq|clog)\b/.test(String(it.id))) continue; /* the row of quick answers scrolls sideways; the one line of the talk ends in three dots */ if (it.off > T.E7.off) F('E7', `${nameOf(it)} leaves the window (${pct(it.off)} of it)`, vis(it), it.id); else if (it.clipped && it.kind === 'text') F('E7', `${nameOf(it)} is cut: ${it.clipped}`, vis(it), it.id); }

  /* ---------- F. fixed places ---------- */
  const z = T.F1, home = items.find(i => i.role === 'home');
  for (const it of items) { const v = vis(it), b = it.box, w = b[2] - b[0], h = b[3] - b[1], bad = why => F('F1', `${nameOf(it)}: ${why}`, v, it.id);
    if (it.role === 'home') { if (b[0] > z.corner || b[1] > z.corner) bad('home belongs in the top left corner of the window'); }
    else if (it.role === 'state') { if (!inside(v, her, 1) || cy(v) > her[1] + z.row) bad('the state badge belongs at the top of HER pane'); else if (home && v[0] < home.box[2] - 1) bad('the state badge belongs right of home'); }
    else if ((it.role === 'mic' || it.role === 'chat') && it.kind === 'button') { if (!inside(v, her, 1) || cy(v) > her[1] + z.row || cx(v) < cx(her)) bad('Mic and Chat belong at the top right of HER pane'); }
    else if (it.role === 'bubble' && it.text) { if (!inside(v, her, 1)) bad('her bubble belongs inside HER pane'); else if (m.face && !one && v[1] < m.face[3] - 2) bad('her bubble belongs under her chin (it stands ' + (v[3] <= m.face[1] ? 'above her head' : 'at the height of her face') + ')'); if (w > her[2] - her[0] - 16 + .5) bad('her bubble is wider than her pane minus 16'); }
    else if (it.role === 'sign' && it.text) { if (his && !P.box && !wide) { /* [n41] upright phone: the sign stands on HER side of the line, in the band right above it (his head is right under the line) */ if (!inside(v, her, 1)) bad('the sign belongs inside HER pane, in the band above the line'); else if (v[1] < her[3] - (her[3] - her[1]) * z.signBand && v[3] > her[1] + (her[3] - her[1]) * z.signBand) bad('the sign belongs in the band at the bottom of HER pane (or, when she is a close-up, in the band under the top row)'); } else if (his && !P.box) { if (!inside(v, his, 1)) bad('the sign belongs inside HIS pane'); else if (v[3] > his[1] + (his[3] - his[1]) * z.signBand) bad('the sign belongs in the band at the top of HIS pane'); else if (cam && pl.head && v[3] > pl.head[1] + 2 && hit(v, pl.head)) bad('the sign belongs above his head'); } if ((it.lines || 1) > 1) bad('the sign takes ' + it.lines + ' lines, one line'); }
    else if (it.role === 'stars' && !/^#?en/.test(String(it.id))) { if (his && !P.box && !(inside(v, his, 1) && cx(v) > cx(his) && cy(v) < his[1] + (his[3] - his[1]) * z.signBand)) bad('stars and round dots belong at the top right of HIS pane'); }
    else if ((it.role === 'next' || it.role === 'again') && lay !== 'card') { const right = it.role === 'next'; if (his && !P.box && !(inside(v, his, 1) && (right ? cx(v) > cx(his) : cx(v) < cx(his)) && cy(v) > his[1] + (his[3] - his[1]) * z.low)) bad(right ? 'Next (yellow) belongs at the bottom right of HIS pane' : 'Again or the second choice (white) belongs at the bottom left of HIS pane'); if (w < z.big[0] - .5 || h < z.big[1] - .5) bad(`it is ${Math.round(w)} x ${Math.round(h)}, at least ${z.big[0]} x ${z.big[1]}`); }
    else if (it.role === 'dots' && line) { const d = line.y != null ? Math.abs(cy(v) - line.y) : Math.abs(cx(v) - line.x); if (d > z.dots) bad('the count dots belong on the line between the panes'); }
    else if (it.role === 'credit' && !creditOk) bad('the credit line belongs on the home page and the end card only'); }
  for (const it of items) { if (/^#?cq\b/.test(String(it.id))) continue; const v = cut(vis(it), win); if (area(v) <= 0) continue; const d = Math.min(v[0], v[1], W - v[2], H - v[3]), lim = T.F2.edge - T.F2.tol; if (d < lim && !(it.role === 'bubble' && false)) F('F2', `${nameOf(it)} is ${r1(Math.max(0, d))} from the edge of the window, at least ${T.F2.edge}`, v, it.id); }
  const bz = badgeBox(W, H, ctx.badge || BADGE), keep = grow(bz, (ctx.badge || BADGE).keep);
  for (const it of items) if (hit(vis(it), keep, .5)) F('F3', `${nameOf(it)} lies in the corner of the site badge (bottom right, ${(ctx.badge || BADGE).w} x ${(ctx.badge || BADGE).h} plus ${(ctx.badge || BADGE).keep})`, vis(it), it.id);
  { const top = pane => items.filter(i => (i.kind !== 'text' || i.plate) && i.role !== 'bubble' && i.role !== 'sign' && cy(vis(i)) < pane[1] + T.F4.topRow && inside(vis(i), pane, 2) && !items.some(o => o !== i && o.kind !== 'text' && inside(vis(i), o.box, 1)));
    for (const [nm, pane] of [['her', her], ['his', his && !P.box ? his : null]]) if (pane) { const t = top(pane).filter((i, k, a) => a.findIndex(o => String(vis(o)) === String(vis(i))) === k); if (t.length > T.F4.top) F('F4', `${t.length} things in the top row of ${nm} pane (at most ${T.F4.top}): ${t.map(i => i.text ? i.text.slice(0, 12) : i.role).join(', ')}`, t.map(vis).reduce(uni)); }
    if (his && !P.box) { const b = taps.filter(i => i.kind === 'button' && !/^#?cq\b/.test(String(i.id)) && inside(i.box, his, 2) && cy(i.box) > his[3] - T.F4.bottomRow && !taps.some(o => o !== i && inside(i.box, o.box, 1) && area(o.box) > area(i.box))); if (b.length > T.F4.bottom) F('F4', `${b.length} buttons in the bottom row of his pane (at most ${T.F4.bottom}): ${b.map(i => i.text ? i.text.slice(0, 12) : i.role).join(', ')}`, b.map(i => i.box).reduce(uni)); } }
  { const low = items.filter(i => { const v = vis(i); return Math.min(v[3], H) - Math.max(v[1], H - T.F5.band) >= 4; }).sort((a, b) => vis(a)[1] - vis(b)[1]), rows = []; for (const i of low) { const v = vis(i), r = rows.find(r => Math.min(r.b[3], v[3]) - Math.max(r.b[1], v[1]) > 3); if (r) { r.b = uni(r.b, v); r.n.push(i); } else rows.push({ b: v.slice(), n: [i] }); }
    if (rows.length > T.F5.rows) F('F5', `${rows.length} rows pile up at the bottom of the screen: ${rows.map(r => r.n.map(i => i.text ? '"' + i.text.slice(0, 14) + '"' : i.role).join(' + ')).join(' / ')}`, rows.map(r => r.b).reduce(uni)); }

  /* ---------- G. nothing over a face ---------- */
  if (stage && hair) for (const it of items) if (hit(vis(it), hair, T.G1.tol)) F('G1', `${nameOf(it)} lies over her ${hit(vis(it), m.face, T.G1.tol) ? 'face' : 'hair'}`, cut(vis(it), hair), it.id);
  if (stage && cam && pl.head && his && lay !== 'card' && !(pl.faceShare > T.C5.close) /* too close: rule C5 speaks, his face is everywhere */) for (const it of items) if (hit(vis(it), cut(pl.head, his), T.G2.tol) && area(cut(pl.head, his)) > 0) F('G2', `${nameOf(it)} lies over his head`, cut(vis(it), pl.head), it.id);

  /* ---------- H. no test words for families ---------- */
  if (!ctx.qa && !m.qa) for (const it of items) { const s = it.text || '' /* [n41] what a family READS: the visible words. "Type" counts as a test word when it is the label itself; "you can type" in a sentence is plain English */, w = (/^\s*type\s*$/i.exec(s)) || T.H8.words.exec(s) || T.H8.file.exec(s) || T.H8.unit.exec(s); if (w) F('H8', `the test word "${w[0]}" is on the screen for families: ${nameOf(it)}`, vis(it), it.id); }

  out.notes = notes; return out;
}
/* rules that the audit cannot judge from one picture */
const NOT_MEASURED = { A3: 'a change of layout needs a film of the change (two pictures in time), not one still' };
const hairBox = f => f ? [f[0] - (f[2] - f[0]) * T.HAIR.side, f[1] - (f[3] - f[1]) * T.HAIR.up, f[2] + (f[2] - f[0]) * T.HAIR.side, f[3]] : null;
module.exports = { judge, T, BADGE, badgeBox, hairBox, NOT_MEASURED };
