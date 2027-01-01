/* The small bar of the two WORLD test pages (lane n55, 1 Jan 2027): c=room-lab and c=world-lab. Loaded only by mods/world.js when the page json has "world": {"clean": 1} or {"lab": 1}.
   room-lab: Old room | New room (the same girl, the same camera, one tap), Dance, Freeze, Gold, Party, Stop: so the room can be seen answering the music and the game.
   world-lab: the same, and a model: pick or drop a reduced GLB (tools/n3d/world/reduce.sh) and it stands in the room with the room's light. Size, place and turn by sliders.
   Its numbers are checked against the phone budget of PLAN-WORLD.md (kind: prop, friend, main). Nothing is sent anywhere: the file stays in this browser. */
export function lab(API, S, O) {
  const { $, bg } = API, st = document.createElement('style'); st.textContent = `
  #rb,#rt,#rn,#old{display:none!important}
  #wl{position:fixed;left:0;right:0;bottom:0;z-index:8;padding:18px 10px max(46px,calc(env(safe-area-inset-bottom) + 40px));background:linear-gradient(#1c103800,#1c1038cc 40%);display:flex;flex-direction:column;gap:6px;align-items:center;font-family:"Baloo 2","Nunito",system-ui,sans-serif}
  #wl .r{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;width:min(100%,560px)}#wl button,#wl label.b{font:800 16px/1 inherit;border:0;border-radius:14px;min-height:44px;padding:0 14px;color:#34205f;background:#fff;cursor:pointer;touch-action:manipulation;display:inline-flex;align-items:center}
  #wl button.on{background:#ffd23f}#wl button:focus-visible,#wl label.b:focus-within{outline:3px solid #8df5c8;outline-offset:2px}#wl #cr{position:static;max-width:none;opacity:.85;font-size:11px;text-align:center}
  #wm{position:fixed;left:10px;top:max(10px,env(safe-area-inset-top));z-index:8;width:min(300px,calc(100vw - 20px));background:#1c1038e6;color:#fff;border-radius:14px;padding:10px 12px;font:600 13px/1.35 system-ui,sans-serif}
  #wm b{font-size:14px}#wm table{border-collapse:collapse;width:100%;margin:6px 0}#wm td{padding:1px 0}#wm td:last-child{text-align:right;font-variant-numeric:tabular-nums}#wm .ok{color:#8df5c8}#wm .no{color:#ff9fb0}
  #wm input[type=range]{width:100%}#wm select{font:inherit;border-radius:8px;padding:3px}#wm.drop{outline:3px dashed #ffd23f}#wm small{opacity:.8}
  @media (max-width:520px){#wm{font-size:12px;padding:8px 10px}}`; document.head.append(st);
  const el = (t, p, x, c) => { const e = document.createElement(t); if (x) e.textContent = x; if (c) e.className = c; p.append(e); return e; };
  const bar = el('div', document.body); bar.id = 'wl'; bar.append($('cr')); const r1 = el('div', bar, '', 'r'), B = {};
  const press = k => { const R = window.REAL; if (R && R.ui) R.ui.press(k); };
  for (const [k, t] of [['old', 'Old room'], ['new', 'New room'], ['dance', 'Dance'], ['freeze', 'Freeze'], ['gold', 'Gold'], ['party', 'Party'], ['stop', 'Stop']]) B[k] = el('button', r1, t);
  let gold = 0, party = 0; B.new.className = 'on';
  B.old.onclick = () => { S.show(0); B.old.className = 'on'; B.new.className = ''; }; B.new.onclick = () => { S.show(1); B.new.className = 'on'; B.old.className = ''; };
  B.dance.onclick = () => press('dance'); B.freeze.onclick = () => press('freeze'); B.stop.onclick = () => { gold = party = 0; API.gold = 0; bg.uniforms.party.value = 0; B.gold.className = B.party.className = ''; press('stop'); };
  B.gold.onclick = () => { gold = gold ? 0 : 1; B.gold.className = gold ? 'on' : ''; }; B.party.onclick = () => { party = party ? 0 : 1; B.party.className = party ? 'on' : ''; };
  setInterval(() => { if (gold) API.gold = .62; else if (API.gold > 0 && !window.FX) API.gold = 0; if (party || B.party.className) bg.uniforms.party.value = party; }, 100);
  S.lab = { press, B };
  if (!O.lab) return;
  /* ---- the model panel ---- */
  const BUD = { prop: [8000, .6, 1024], friend: [15000, 1, 1024], main: [90000, 4, 2048] }, NAMES = { prop: 'a thing in the room', friend: 'a small friend', main: 'a main character' };
  const m = el('div', document.body); m.id = 'wm'; el('b', m, 'Model in the room'); const pick = el('label', m, '', ''); pick.style.cssText = 'display:block;margin:6px 0'; const fi = el('input', pick); fi.type = 'file'; fi.accept = '.glb,model/gltf-binary'; fi.setAttribute('aria-label', 'Pick a GLB file');
  el('small', m, 'Pick a reduced .glb or drop it here. It stays on this device.'); const kindRow = el('div', m); kindRow.style.margin = '6px 0'; el('span', kindRow, 'It is: '); const kind = el('select', kindRow); for (const k in BUD) { const o = el('option', kind, NAMES[k]); o.value = k; } kind.value = API.Q.get('kind') in BUD ? API.Q.get('kind') : 'prop';
  const tb = el('table', m), sl = {}; for (const [k, t, a, b, v, s] of [['h', 'Height (m)', .05, 2, .4, .01], ['x', 'Left / right', -2, 2, -.62, .01], ['z', 'Back / front', -1.9, 1.5, .55, .01], ['ry', 'Turn', -180, 180, 0, 1]]) { const l = el('label', m, t); l.style.display = 'block'; const i = sl[k] = el('input', l); i.type = 'range'; i.min = a; i.max = b; i.step = s; i.value = v; i.oninput = place; }
  let cur = null; function place() { if (!cur) return; const b = cur.baseH, k = +sl.h.value / b; cur.H.scale.setScalar(cur.k0 * k); cur.P.position.set(+sl.x.value, 0, +sl.z.value); cur.H.rotation.y = +sl.ry.value * Math.PI / 180; const s = cur.P.children[1]; s.scale.set(cur.sh[0] * k, cur.sh[1] * k, 1); }
  function show() { tb.replaceChildren(); if (!cur) { const r = el('tr', tb); el('td', r, S.info.error ? 'Did not load' : 'No model yet'); return; } const [T, MB, TX] = BUD[kind.value], mb = cur.bytes / 1048576, row = (a, b, ok) => { const r = el('tr', tb); el('td', r, a); el('td', r, b, ok == null ? '' : ok ? 'ok' : 'no'); };
    row('File', cur.name.slice(0, 26)); row('Triangles (limit ' + T.toLocaleString('en') + ')', cur.tri.toLocaleString('en'), cur.tri <= T); row('Size (limit ' + MB + ' MB)', cur.bytes ? mb.toFixed(2) + ' MB' : 'not known', cur.bytes ? mb <= MB : null); row('Pictures on it (largest, limit ' + TX + ')', cur.tex + ' (' + cur.texMax + ')', cur.texMax <= TX);
    const st2 = window.stats || {}; row('Whole page now', (st2.tri || 0).toLocaleString('en') + ' triangles, ' + (st2.calls || 0) + ' draws'); const ok = cur.tri <= T && (!cur.bytes || mb <= MB) && cur.texMax <= TX; row('For a phone', ok ? 'fits' : 'too heavy: run reduce.sh', ok); S.info.verdict = ok; }
  const take = rec => { cur = rec; cur.k0 = rec.H.scale.x; cur.baseH = rec.size[1]; const s = rec.P.children[1]; cur.sh = [s.scale.x, s.scale.y]; sl.h.value = rec.size[1]; sl.x.value = rec.P.position.x; sl.z.value = rec.P.position.z; sl.ry.value = rec.H.rotation.y * 180 / Math.PI; show(); };
  const file = async f => { if (!f) return; if (!/\.glb$/i.test(f.name)) { tb.replaceChildren(); el('td', el('tr', tb), 'Only .glb files. Run reduce.sh first.', 'no'); return; } const u = URL.createObjectURL(f); try { S.clear(); take(await S.prop(u, { h: +sl.h.value, ry: +sl.ry.value, at: [+sl.x.value, +sl.z.value], bytes: f.size, name: f.name })); } catch (e) { cur = null; S.info.error = String(e.message || e); show(); } finally { URL.revokeObjectURL(u); } };
  fi.onchange = () => file(fi.files[0]); kind.onchange = show; for (const ev of ['dragenter', 'dragover']) addEventListener(ev, e => { e.preventDefault(); m.classList.add('drop'); }); addEventListener('dragleave', () => m.classList.remove('drop')); addEventListener('drop', e => { e.preventDefault(); m.classList.remove('drop'); file(e.dataTransfer.files[0]); });
  S.ready.then(() => { const P = S.G.children.filter(c => c.isGroup), last = S.info.props.length ? S.info.props.length - 1 : -1; if (last >= 0) { const list = S._props && S._props(); if (list) take(list[last]); } show(); setInterval(() => { if (cur) show(); }, 1500); });
  S.lab.file = file;
}
