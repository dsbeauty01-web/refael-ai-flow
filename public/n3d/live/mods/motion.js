/* MOTION (lane n49, 31 Dec 2026): plays a film clip that was transferred to this character, row by row, with nothing added.
   Test pages only: play.html?c=motion-nova and ?c=motion-rio. Page json: "mods": [..., "motion"] (LAST), "motion": { "bin": "motion/nova" }.
   Data: live/motion/<name>.bin + .json (tools/n3d/motion, one command: film in, checked clip out). A row is the same 109 numbers as real.bin and rio/moves.bin:
   20 joint turns x y z w | hips 3 | ankles 6 | toe bend 2 | finger curls 10 | spread 2 | face 4 | stands 2, int16 / 16000.
   The body of the page's own add-on (REAL or RIO) is used, so legs come from hips and ankles and a standing foot stays. Debug: window.MOTION. */
const NC = 109;
export async function make(API) {
  const { T, CFG } = API, O = Object.assign({ bin: 'motion/nova' }, CFG.motion, API.Q.get('mbin') ? { bin: API.Q.get('mbin').replace(/[^a-z0-9_\/-]/gi, '') } : null), host = window.REAL || window.RIO;
  const banner = t => { const d = document.createElement('div'); d.textContent = t; d.setAttribute('role', 'alert'); d.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:99;background:#c81e1e;color:#fff;font:700 15px/1.3 system-ui,sans-serif;padding:10px 14px;text-align:center'; document.body.append(d); console.error(t); };
  if (!host || !host.api || !host.api.BD) { banner('Motion test: the character body did not load.'); return {}; }
  let META, BIN; try { const u = f => new URL('../' + O.bin + f, import.meta.url).href, [m, b] = await Promise.all([fetch(u('.json')).then(r => { if (!r.ok) throw Error(r.status); return r.json(); }), fetch(u('.bin')).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); })]); META = m; BIN = new Int16Array(b); } catch (e) { banner('Motion clips did not load (' + O.bin + '). ' + e.message); return {}; }
  const BD = host.api.BD, P = BD.pose(), row = new Float32Array(NC), S = window.MOTION = { META, names: Object.keys(META), cur: null, t: 0, hold: false, pure: true, speed: 1, loop: true, row, BD };
  /* one row at clip time t (seconds): turns are mixed and made unit again, the rest is mixed straight */
  function read(n, t, o) { const m = META[n], f = Math.min(m.n - 1, Math.max(0, t * m.rate)), i = Math.min(m.n - 2, Math.floor(f)), k = m.n > 1 ? f - i : 0, a = m.o + Math.max(0, i) * NC, b = m.n > 1 ? a + NC : a;
    for (let c = 0; c < NC; c++) o[c] = (BIN[a + c] * (1 - k) + BIN[b + c] * k) / 16000;
    for (let j = 0; j < 20; j++) { const x = o[j * 4], y = o[j * 4 + 1], z = o[j * 4 + 2], w = o[j * 4 + 3], l = Math.hypot(x, y, z, w) || 1; o[j * 4] = x / l; o[j * 4 + 1] = y / l; o[j * 4 + 2] = z / l; o[j * 4 + 3] = w / l; } return o; }
  function put(r) { P.q.set(r.subarray(0, 80)); P.r.set(r[80], r[81], r[82]); for (const s of [0, 1]) { P.f[s].set(r[83 + s * 3], r[84 + s * 3], r[85 + s * 3]); P.t[s] = r[89 + s]; P.s[s] = r[101 + s]; } for (let i = 0; i < 10; i++) P.c[i] = r[91 + i]; BD.apply(P); }
  const feed = o => { if (S.cur) read(S.cur, S.t, o); return o; };
  S.play = (n, t = 0) => { if (!META[n]) { banner('Motion clip missing: ' + n); return; } S.cur = n; S.t = t; if (host.api.raw) { host.api.raw(feed); if (host.api.life) host.api.life(true); } else if (host.src) host.src(feed, { n: 'motion', fade: .001, look: 0 }); mark(); };
  S.stop = () => { S.cur = null; if (host.api.life) host.api.life(false); if (host.api.do) host.api.do('stop'); else if (host.play && host.api.META && host.api.META.rest) host.play('rest'); mark(); };
  /* buttons of the test page */
  const bar = document.createElement('div'); bar.id = 'mo'; bar.style.cssText = 'position:fixed;left:6px;right:6px;bottom:max(26px,env(safe-area-inset-bottom));z-index:20;display:flex;flex-wrap:wrap;gap:6px;justify-content:center';
  const mk = (t, fn) => { const b = document.createElement('button'); b.textContent = t; b.style.cssText = 'font:700 14px system-ui,sans-serif;border:0;border-radius:999px;padding:9px 13px;background:#ffffffe6;color:#34205f;cursor:pointer'; b.onclick = fn; bar.append(b); return b; };
  /* the credit line must stay readable: it sits above our buttons (New Nova's own test bar, which carries it, is hidden on this page) */ { const cr = API.$('cr'); if (cr) { cr.style.cssText = 'position:static;flex-basis:100%;max-width:none;text-align:center;font:10px/1.3 system-ui,sans-serif;opacity:1;color:#fff;background:#2a1b52cc;border-radius:8px;padding:3px 8px'; bar.append(cr); } }
  const BT = {}; for (const n of S.names) BT[n] = mk(META[n].label || n, () => S.play(n)); mk('Stop', () => S.stop()); if (!API.FILM || API.Q.get('ui')) document.body.append(bar);
  /* the page's own test buttons (New Nova's Dance, Groove..., Old Nova switch) would lie under ours: this page shows only the transferred clips */ { const st = document.createElement('style'); st.textContent = '#rb,#rt,#rn,#ab,#old{display:none!important}'; document.head.append(st); }
  function mark() { for (const n in BT) BT[n].style.background = n === S.cur ? '#ffd23f' : '#ffffffe6'; }
  if (O.start && META[O.start]) S.play(O.start);
  return { before(dt) { if (S.cur && !S.hold) { const m = META[S.cur], d = m.n / m.rate; S.t += Math.min(dt, .1) * S.speed; if (S.t >= d) S.t = S.loop ? S.t % d : d; } },
    after() { if (S.cur && S.pure) { put(read(S.cur, S.t, row)); API.root.updateMatrixWorld(true); } } };
}
