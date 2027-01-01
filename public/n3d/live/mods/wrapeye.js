/* The key "wrapeye" (1 Jan 2027, lane n56, HEAD helper): bigger iris and pupil for New Nova, without touching live/novastar.js.
   In the list of mods after "star", before "life". Page key: "wrapeye": { "iris": 1.18 }  (1 = as drawn by novastar.js; her target picture has an iris of about 0.7 of the eye opening width, novastar.js draws 0.59).
   How: the eye paint of novastar.js works the iris out per pixel with the number R=.462 (iris edge, as the sine of its angle on the eyeball). This add-on wraps the eye material's own program hook and changes that one number;
   pupil and highlights are measured in parts of R there, so they grow with it. If the text is not found (novastar.js changed) nothing is changed and a warning is written. Off: ?wrapeye0=1. Debug: window.WRAPEYE. */
export async function make(API) {
  const { CFG, Q } = API, k = +((CFG.wrapeye || {}).iris || 1.18), W = window.WRAPEYE = { iris: k, done: 0, miss: 0 }, S = window.STAR;
  if ((Q && Q.get('wrapeye0')) || !(k > 0) || Math.abs(k - 1) < 1e-4) return {};
  if (!S || !S.mats) { console.warn('wrapeye: the key "star" must come before "wrapeye" in the list of mods; nothing changed'); return {}; }
  const R0 = 'R=.462', R1 = 'R=' + Math.min(.462 * k, .80).toFixed(4);
  for (const key in S.mats) { const m = S.mats[key]; if (!/eye/.test(m.name || '') || !/eye(true|false)$/.test(key)) continue;
    const old = m.onBeforeCompile, oldKey = m.customProgramCacheKey ? m.customProgramCacheKey.bind(m) : () => '';
    m.onBeforeCompile = (h, r) => { if (old) old(h, r); if (h.fragmentShader.includes(R0)) { h.fragmentShader = h.fragmentShader.replace(R0, R1); W.done++; } else { W.miss++; console.warn('wrapeye: "' + R0 + '" not found in the eye paint (live/novastar.js changed?); iris size not changed'); } };
    m.customProgramCacheKey = () => oldKey() + '-wrapeye' + R1; m.needsUpdate = true; }
  return {};
}
