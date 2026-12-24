/* nova-creatures.js — Bop, Pip and Lumi leave Nova's room and jump into the child's own picture (Refael 2026-12-23:
   "live effect on demand, the creatures cheer to the child when he succeeds"). Only with ?face=film.
     - success (a held freeze, a won challenge): one of them jumps over and cheers next to the child; every third time all three;
     - on demand: the child says or types a name, or taps the creature in Nova's room;
     - Lumi flies around the child's REAL head (the game's own body tracking);
     - never during a freeze: the child must be able to hold still, nothing crosses the picture then.
   Own characters, own sounds (made here from plain tones). Pictures: tools/n3d/nova_dance/crea2.py. */
const BASE = location.origin + '/n3d/film/';
const NAMES = { bop: /\b(bop|bob|bopp|bops|pop)\b|בופ|בוב/i, pip: /\b(pip|pips|peep|pep|pipp)\b|פיפ/i, lumi: /\b(lumi|loomi|loomy|lumie|lou ?me|luma)\b|לומי/i };
const JUMP = 620, BACK = 560;       // [CLI-FILL] ms over and back

export function mountCreatures({ head = () => window.__head, kid = () => null, pane, room, holding = () => false, dancing = () => false, body = () => null, lang = 'en', log = () => {}, fact = () => {} } = {}) {
  const layer = document.createElement('div'); layer.id = 'creatures'; layer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:28;overflow:hidden'; document.body.appendChild(layer);
  const C = {}; let meta = null, turn = 0, wins = 0;
  const order = ['bop', 'pip', 'lumi'];
  fetch(BASE + 'party.json').then(r => r.json()).then(m => { meta = m; for (const n of order) { const i = new Image(); i.src = BASE + 'party_' + n + '.webp'; const c = document.createElement('canvas'); c.width = m[n].w; c.height = m[n].h; c.style.cssText = 'position:absolute;left:0;top:0;transform-origin:50% 50%;display:none;will-change:transform'; layer.appendChild(c); C[n] = { n, img: i, c, g: c.getContext('2d'), on: false, m: m[n] }; } }).catch(e => console.warn('[creatures]', String(e)));

  /* BOP COPIES THE CHILD (Refael 2026-12-24): body and arms are separate pictures (tools/n3d/nova_dance/bopcopy.py), driven by the
     game's own body tracking: arms point where the child's arms point, he leans, ducks and hops with the child. Same picture side as
     the child sees in the mirror. body() = { k: {lWrist:{x,y,vis}..} raw camera points 0..1, A: height / width, t: ms }. */
  const BC = {}; for (const n of ['open', 'shut', 'arm']) { const i = new Image(); i.src = BASE + 'bop_' + n + '.webp'; BC[n] = i; }
  const bopReady = () => ['open', 'shut', 'arm'].every(n => BC[n].naturalWidth > 0);
  const bc = document.createElement('canvas'); bc.style.cssText = 'position:absolute;left:0;top:0;display:none;will-change:transform'; layer.appendChild(bc); const bg = bc.getContext('2d');
  const tag = document.createElement('div'); tag.textContent = lang === 'he' ? 'בופ מחקה אותך!' : 'Bop copies you!'; tag.dir = 'auto'; tag.style.cssText = "position:absolute;left:0;top:0;display:none;white-space:nowrap;background:#fff;color:#2b1a4d;font:800 14px 'Baloo 2',Nunito,system-ui;padding:4px 11px;border-radius:14px;box-shadow:0 2px 8px #0005"; layer.appendChild(tag);
  const P = { a: [.5, .5], len: [.8, .8], lean: 0, duck: 0, hop: 0, tops: [], last: 0, seen: 0 }; let tags = 0, lastCopy = performance.now();
  const near = (a, b) => { let d = (b - a) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return d; };
  /* the child's body now -> P (eased). Angles: 0 = arm straight down, + = outwards, PI = straight up */
  function follow(now) {
    const b = body(), dt = Math.min(.1, (now - (P.last || now)) / 1000); P.last = now; const e = 1 - Math.exp(-dt / .085), T = { a: [.45, .45], len: [.8, .8], lean: 0, duck: 0, hop: 0 };
    if (b && b.k && now - b.t < 600) { const A = b.A, pt = n => b.k[n] && b.k[n].vis >= .3 ? [1 - b.k[n].x, b.k[n].y * A] : null, L = pt('lShoulder'), R = pt('rShoulder');
      if (L && R) { P.seen = now; const flip = L[0] > R[0], left = flip ? 'r' : 'l', right = flip ? 'l' : 'r', sw = Math.max(.02, Math.hypot(L[0] - R[0], L[1] - R[1])), c = [(L[0] + R[0]) / 2, (L[1] + R[1]) / 2];
        [left, right].forEach((q, i) => { const s = pt(q + 'Shoulder'), w = pt(q + 'Wrist') || pt(q + 'Elbow'); if (!w) { T.a[i] = P.a[i]; T.len[i] = P.len[i]; return; } const dx = (w[0] - s[0]) * (i ? 1 : -1), dy = w[1] - s[1], d = Math.hypot(dx, dy); T.a[i] = Math.atan2(dx, dy); T.len[i] = Math.max(.55, Math.min(1, d / (sw * 1.5))); });
        const lh = pt('lHip'), rh = pt('rHip'); if (lh && rh) { const h = [(lh[0] + rh[0]) / 2, (lh[1] + rh[1]) / 2]; T.lean = Math.max(-.5, Math.min(.5, Math.atan2(c[0] - h[0], h[1] - c[1]) * 1.3)); }
        P.sw = P.sw ? P.sw + (sw - P.sw) * .03 : sw; P.tops.push([now, c[1]]); while (P.tops.length && P.tops[0][0] < now - 9000) P.tops.shift(); const o = P.tops.map(x => x[1]).sort((x, y) => x - y), stand = o[Math.floor(o.length * .35)], off = (c[1] - stand) / P.sw;      // + = lower than standing
        T.duck = Math.max(0, Math.min(1, (off - .18) / .9)); T.hop = Math.max(0, Math.min(1, (-off - .16) / .5)); } }
    for (const i of [0, 1]) { P.a[i] += near(P.a[i], T.a[i]) * e; P.len[i] += (T.len[i] - P.len[i]) * e; } P.lean += (T.lean - P.lean) * e; P.duck += (T.duck - P.duck) * e; P.hop += (T.hop - P.hop) * Math.min(1, e * 1.6);
  }
  /* s = his height on the screen */
  function drawBop(x, y, s, rot, now) {
    const px = Math.min(2, devicePixelRatio || 1), box = Math.ceil(s * 3), n = Math.round(box * px); if (Math.abs(bc.width - n) > 6) { bc.width = bc.height = n; bc.style.width = bc.style.height = box + 'px'; }
    const u = bc.width / box, S = s / 525; bg.setTransform(1, 0, 0, 1, 0, 0); bg.clearRect(0, 0, bc.width, bc.height); bg.translate(bc.width / 2, bc.height / 2); bg.scale(u * S, u * S);
    bg.translate(0, 262 - P.hop * 190); bg.rotate(rot + P.lean); bg.scale(1 + P.duck * .22, 1 - P.duck * .38); bg.translate(0, -262);                          // squash and lean around his feet
    const shut = now % 3600 < 150 || (now % 7300 < 420 && now % 7300 > 290), arm = (i, k) => { bg.save(); bg.translate((i ? 1 : -1) * 205, 10); bg.scale(1 / (1 + P.duck * .22), 1 / (1 - P.duck * .38)); bg.rotate((i ? -1 : 1) * P.a[i]); const w = 122, h = 330 * k; bg.drawImage(BC.arm, -w / 2, -22, w, h); bg.restore(); };
    const front = i => Math.sin(P.a[i]) < -.12;                                       // an arm that crosses the body is drawn over it, the others behind
    for (const i of [0, 1]) if (!front(i)) arm(i, P.len[i]);
    bg.drawImage(shut ? BC.shut : BC.open, -300, -300, 600, 600);
    for (const i of [0, 1]) if (front(i)) arm(i, P.len[i]);
    bc.style.transform = `translate(${(x - box / 2).toFixed(1)}px,${(y - box / 2).toFixed(1)}px)`;
  }

  /* little voices: plain tones, quiet */
  function voice(n) { const ac = window.__novaCtx; if (!ac || ac.state !== 'running') return; const t = ac.currentTime + .02;
    const tone = (at, f0, f1, d, type, v) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t + at); o.frequency.exponentialRampToValueAtTime(f1, t + at + d); g.gain.setValueAtTime(.0001, t + at); g.gain.exponentialRampToValueAtTime(v, t + at + .015); g.gain.exponentialRampToValueAtTime(.0001, t + at + d); o.connect(g).connect(ac.destination); o.start(t + at); o.stop(t + at + d + .02); };
    if (n === 'bop') { tone(0, 210, 340, .13, 'triangle', .16); tone(.17, 250, 430, .13, 'triangle', .16); tone(.36, 300, 190, .2, 'triangle', .13); }
    else if (n === 'pip') { for (let i = 0; i < 5; i++) tone(i * .085, 760 + i * 70, 1180 + i * 60, .07, 'sine', .09); tone(.5, 900, 1700, .16, 'sine', .08); }
    else [1046, 1318, 1568, 2093].forEach((f, i) => tone(i * .09, f, f * 1.002, .5, 'sine', .055)); }

  const vis = el => { const r = el && el.getBoundingClientRect(); return r && r.width > 20 ? r : null; };
  /* where each one stands in the child's picture; Lumi circles the head. All in screen pixels: x,y = his middle, s = his height */
  function spot(n, t, o = {}) {
    const r = vis(pane()) || { left: 0, top: innerHeight / 2, width: innerWidth, height: innerHeight / 2 }, k = kid(), H = Math.min(r.height, r.width * 1.3), size = H * (n === 'lumi' ? .24 : o.copy ? .25 : .36);
    const hx = k ? r.left + k.x * r.width : r.left + r.width / 2, hy = k ? r.top + k.y * r.height : r.top + r.height * .3, hr = k ? Math.max(H * .09, Math.min(H * .2, k.r * r.height)) : H * .14;
    if (n === 'lumi') { const a = t / 1000 * 3.4, d = Math.sin(a); return { x: hx + Math.cos(a) * (hr * 1.9 + size * .3), y: hy - hr * .5 + d * hr * .55, s: size * (1 + .16 * d) }; }
    const side = o.copy ? o.side : n === 'bop' ? -1 : 1, off = Math.max(hr * (o.copy ? 3.6 : 2.5), size * (o.copy ? 1.05 : .55) + hr * 1.4), x = Math.max(r.left + size * .42, Math.min(r.left + r.width - size * .42, hx + side * off));
    return { x, y: r.top + r.height * (o.copy ? .84 : .80) - size / 2, s: size };
  }
  function start(n) { const h = head(), q = h && h.spot && h.spot(n); if (q) return { x: q.x, y: q.cy, s: q.s }; const r = vis(room()) || { left: 0, top: 0, width: innerWidth, height: innerHeight / 2 }; return { x: r.left + r.width * (n === 'bop' ? .1 : .9), y: r.top + r.height * .75, s: r.height * .25 }; }

  function go(n, ms = 2300, why = '', copy = false) {
    const o = C[n]; copy = copy && n === 'bop' && bopReady(); if (!o || o.on || !o.img.complete || !o.img.naturalWidth || holding()) return false;
    o.on = true; o.copy = copy; o.t0 = performance.now(); o.ms = ms; o.from = start(n); (copy ? bc : o.c).style.display = 'block'; if (copy) { lastCopy = o.t0 + ms; P.last = 0; const k_ = kid(); o.side = k_ && k_.x < .5 ? 1 : -1; o.tag = tags++ < 3; } const h = head(); if (h && h.away) h.away.add(n);
    voice(n); log('creature', n + ' ' + why); requestAnimationFrame(() => step(o)); return true;
  }
  function step(o) {
    const now = performance.now(), t = now - o.t0, end = JUMP + o.ms, m = o.m;
    if (holding() && t < end) o.t0 = now - end;                       // a freeze starts: home at once
    if (t >= end + BACK) { o.on = false; o.c.style.display = 'none'; if (o.copy) { bc.style.display = tag.style.display = 'none'; lastCopy = now; } const h = head(); if (h && h.away) h.away.delete(o.n); return; }
    const p = spot(o.n, t, o); let x = p.x, y = p.y, s = p.s, rot = 0; const F = o.from;
    if (t < JUMP || t > end) { const k0 = t < JUMP ? t / JUMP : 1 - (t - end) / BACK, k = k0 * k0 * (3 - 2 * k0), arc = Math.sin(Math.PI * k0); if (t > end) o.from = start(o.n);
      x = F.x + (p.x - F.x) * k; y = F.y + (p.y - F.y) * k - arc * innerHeight * (o.n === 'lumi' ? .03 : .09); s = (F.s + (p.s - F.s) * k) * (1 + .28 * arc); rot = o.n === 'lumi' ? 0 : (t < JUMP ? 1 : -1) * 360 * k; }      // they fly towards the viewer, one somersault
    if (o.copy) { follow(now); const inn = t >= JUMP && t <= end; drawBop(x, y, s * 1.12, rot * Math.PI / 180, now);
      if (o.tag && inn && t < JUMP + 3200) { tag.style.display = 'block'; const w = tag.offsetWidth, r = vis(pane()) || { left: 0, width: innerWidth }; tag.style.transform = `translate(${Math.max(r.left + 6, Math.min(r.left + r.width - w - 6, x - w / 2)).toFixed(0)}px,${(y - s * .98 - 14).toFixed(0)}px)`; } else tag.style.display = 'none';
      requestAnimationFrame(() => step(o)); return; }
    const f = Math.floor(t / 1000 * 24) % m.N; if (f !== o.f) { o.f = f; o.g.clearRect(0, 0, m.w, m.h); o.g.drawImage(o.img, (f % m.cols) * m.w, Math.floor(f / m.cols) * m.h, m.w, m.h, 0, 0, m.w, m.h); }
    const k = s / (m.h * m.fill);
    o.c.style.transform = `translate(${(x - m.w / 2).toFixed(1)}px,${(y - m.h / 2).toFixed(1)}px) scale(${k.toFixed(3)}) rotate(${rot.toFixed(1)}deg)`;
    requestAnimationFrame(() => step(o));
  }
  /* success */
  function cheer(big = false) { wins++; if (big || wins % 3 === 0) { order.forEach((n, i) => setTimeout(() => go(n, 2500, 'all cheer'), i * 130)); return; } const n = order[turn++ % 3]; if (!go(n, 2100, 'cheer')) go(order[turn++ % 3], 2100, 'cheer'); }
  /* on demand: by name, or by a tap on them in Nova's room */
  const call = (n, how) => { const cp = n === 'bop' && !!body(); if (go(n, cp ? 9000 : 3200, 'called: ' + how, cp)) { if (cp) { fact("Bop just jumped out of your room into the child's picture because the child called him, and he copies every move the child makes. If the child talks about it, play along."); return true; } fact(`${n[0].toUpperCase() + n.slice(1)} just jumped out of your room into the child's picture because the child called him. If the child talks about it, play along.`); return true; } return false; };
  addEventListener('nova:kid', e => { const t = String(e.detail || ''); if (t.split(/\s+/).length > 8) return; let any = false; for (const n of order) if (NAMES[n].test(t)) any = call(n, 'name') || any; if (!any && /\b(friends|creatures|monsters?|everybody|all of (you|them))\b/i.test(t) && /\b(come|call|where|jump|dance)\b/i.test(t)) cheer(true); });
  document.addEventListener('pointerdown', e => { if (e.target && e.target.closest && e.target.closest('button,input,a')) return; for (const n of order) { const h = head(), q = h && h.spot && h.spot(n); if (q && !C[n]?.on && Math.abs(e.clientX - q.x) < q.s * .55 && Math.abs(e.clientY - q.cy) < q.s * .6) { call(n, 'tap'); break; } } }, { passive: true });
  /* while the music plays Bop comes over by himself now and then and copies the child */
  setInterval(() => { const now = performance.now(); if (!meta || holding() || !dancing() || C.bop?.on || now - lastCopy < 17000 || now - P0() > 600) return; go('bop', 8000, 'copies', true); }, 700);
  function P0() { const b = body(); return b ? b.t : -1e9; }
  return { P, go, cheer, call, state: () => Object.fromEntries(order.map(n => [n, !!C[n]?.on])), ready: () => !!meta && order.every(n => C[n]?.img.naturalWidth) };
}
