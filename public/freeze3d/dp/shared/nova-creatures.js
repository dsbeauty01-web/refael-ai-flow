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

export function mountCreatures({ head = () => window.__head, kid = () => null, pane, room, holding = () => false, log = () => {}, fact = () => {} } = {}) {
  const layer = document.createElement('div'); layer.id = 'creatures'; layer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:28;overflow:hidden'; document.body.appendChild(layer);
  const C = {}; let meta = null, turn = 0, wins = 0;
  const order = ['bop', 'pip', 'lumi'];
  fetch(BASE + 'party.json').then(r => r.json()).then(m => { meta = m; for (const n of order) { const i = new Image(); i.src = BASE + 'party_' + n + '.webp'; const c = document.createElement('canvas'); c.width = m[n].w; c.height = m[n].h; c.style.cssText = 'position:absolute;left:0;top:0;transform-origin:50% 50%;display:none;will-change:transform'; layer.appendChild(c); C[n] = { n, img: i, c, g: c.getContext('2d'), on: false, m: m[n] }; } }).catch(e => console.warn('[creatures]', String(e)));

  /* little voices: plain tones, quiet */
  function voice(n) { const ac = window.__novaCtx; if (!ac || ac.state !== 'running') return; const t = ac.currentTime + .02;
    const tone = (at, f0, f1, d, type, v) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t + at); o.frequency.exponentialRampToValueAtTime(f1, t + at + d); g.gain.setValueAtTime(.0001, t + at); g.gain.exponentialRampToValueAtTime(v, t + at + .015); g.gain.exponentialRampToValueAtTime(.0001, t + at + d); o.connect(g).connect(ac.destination); o.start(t + at); o.stop(t + at + d + .02); };
    if (n === 'bop') { tone(0, 210, 340, .13, 'triangle', .16); tone(.17, 250, 430, .13, 'triangle', .16); tone(.36, 300, 190, .2, 'triangle', .13); }
    else if (n === 'pip') { for (let i = 0; i < 5; i++) tone(i * .085, 760 + i * 70, 1180 + i * 60, .07, 'sine', .09); tone(.5, 900, 1700, .16, 'sine', .08); }
    else [1046, 1318, 1568, 2093].forEach((f, i) => tone(i * .09, f, f * 1.002, .5, 'sine', .055)); }

  const vis = el => { const r = el && el.getBoundingClientRect(); return r && r.width > 20 ? r : null; };
  /* where each one stands in the child's picture; Lumi circles the head. All in screen pixels: x,y = his middle, s = his height */
  function spot(n, t) {
    const r = vis(pane()) || { left: 0, top: innerHeight / 2, width: innerWidth, height: innerHeight / 2 }, k = kid(), H = Math.min(r.height, r.width * 1.3), size = H * (n === 'lumi' ? .24 : .36);
    const hx = k ? r.left + k.x * r.width : r.left + r.width / 2, hy = k ? r.top + k.y * r.height : r.top + r.height * .3, hr = k ? Math.max(H * .09, Math.min(H * .2, k.r * r.height)) : H * .14;
    if (n === 'lumi') { const a = t / 1000 * 3.4, d = Math.sin(a); return { x: hx + Math.cos(a) * (hr * 1.9 + size * .3), y: hy - hr * .5 + d * hr * .55, s: size * (1 + .16 * d) }; }
    const side = n === 'bop' ? -1 : 1, off = Math.max(hr * 2.5, size * .55 + hr * 1.4), x = Math.max(r.left + size * .42, Math.min(r.left + r.width - size * .42, hx + side * off));
    return { x, y: r.top + r.height * .80 - size / 2, s: size };
  }
  function start(n) { const h = head(), q = h && h.spot && h.spot(n); if (q) return { x: q.x, y: q.cy, s: q.s }; const r = vis(room()) || { left: 0, top: 0, width: innerWidth, height: innerHeight / 2 }; return { x: r.left + r.width * (n === 'bop' ? .1 : .9), y: r.top + r.height * .75, s: r.height * .25 }; }

  function go(n, ms = 2300, why = '') {
    const o = C[n]; if (!o || o.on || !o.img.complete || !o.img.naturalWidth || holding()) return false;
    o.on = true; o.t0 = performance.now(); o.ms = ms; o.from = start(n); o.c.style.display = 'block'; const h = head(); if (h && h.away) h.away.add(n);
    voice(n); log('creature', n + ' ' + why); requestAnimationFrame(() => step(o)); return true;
  }
  function step(o) {
    const now = performance.now(), t = now - o.t0, end = JUMP + o.ms, m = o.m;
    if (holding() && t < end) o.t0 = now - end;                       // a freeze starts: home at once
    if (t >= end + BACK) { o.on = false; o.c.style.display = 'none'; const h = head(); if (h && h.away) h.away.delete(o.n); return; }
    const p = spot(o.n, t); let x = p.x, y = p.y, s = p.s, rot = 0; const F = o.from;
    if (t < JUMP || t > end) { const k0 = t < JUMP ? t / JUMP : 1 - (t - end) / BACK, k = k0 * k0 * (3 - 2 * k0), arc = Math.sin(Math.PI * k0); if (t > end) o.from = start(o.n);
      x = F.x + (p.x - F.x) * k; y = F.y + (p.y - F.y) * k - arc * innerHeight * (o.n === 'lumi' ? .03 : .09); s = (F.s + (p.s - F.s) * k) * (1 + .28 * arc); rot = o.n === 'lumi' ? 0 : (t < JUMP ? 1 : -1) * 360 * k; }      // they fly towards the viewer, one somersault
    const f = Math.floor(t / 1000 * 24) % m.N; if (f !== o.f) { o.f = f; o.g.clearRect(0, 0, m.w, m.h); o.g.drawImage(o.img, (f % m.cols) * m.w, Math.floor(f / m.cols) * m.h, m.w, m.h, 0, 0, m.w, m.h); }
    const k = s / (m.h * m.fill);
    o.c.style.transform = `translate(${(x - m.w / 2).toFixed(1)}px,${(y - m.h / 2).toFixed(1)}px) scale(${k.toFixed(3)}) rotate(${rot.toFixed(1)}deg)`;
    requestAnimationFrame(() => step(o));
  }
  /* success */
  function cheer(big = false) { wins++; if (big || wins % 3 === 0) { order.forEach((n, i) => setTimeout(() => go(n, 2500, 'all cheer'), i * 130)); return; } const n = order[turn++ % 3]; if (!go(n, 2100, 'cheer')) go(order[turn++ % 3], 2100, 'cheer'); }
  /* on demand: by name, or by a tap on them in Nova's room */
  const call = (n, how) => { if (go(n, 3200, 'called: ' + how)) { fact(`${n[0].toUpperCase() + n.slice(1)} just jumped out of your room into the child's picture because the child called him. If the child talks about it, play along.`); return true; } return false; };
  addEventListener('nova:kid', e => { const t = String(e.detail || ''); if (t.split(/\s+/).length > 8) return; let any = false; for (const n of order) if (NAMES[n].test(t)) any = call(n, 'name') || any; if (!any && /\b(friends|creatures|monsters?|everybody|all of (you|them))\b/i.test(t) && /\b(come|call|where|jump|dance)\b/i.test(t)) cheer(true); });
  document.addEventListener('pointerdown', e => { if (e.target && e.target.closest && e.target.closest('button,input,a')) return; for (const n of order) { const h = head(), q = h && h.spot && h.spot(n); if (q && !C[n]?.on && Math.abs(e.clientX - q.x) < q.s * .55 && Math.abs(e.clientY - q.cy) < q.s * .6) { call(n, 'tap'); break; } } }, { passive: true });
  return { go, cheer, call, state: () => Object.fromEntries(order.map(n => [n, !!C[n]?.on])), ready: () => !!meta && order.every(n => C[n]?.img.naturalWidth) };
}
