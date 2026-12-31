/* rio.js: the page of another character. Words made for Nova say his name instead. Page json: "mods": ["rio", ...], "rio": {"name": "Rio"}. Changes text on the page only, no game logic. */
export async function make(API) {
  const N = (API.CFG.rio || {}).name || 'Rio', fix = n => { if (n.nodeType === 3) { if (/nova/i.test(n.data) && !/NovaGuard/.test(n.data)) n.data = n.data.replace(/NOVA/g, N.toUpperCase()).replace(/Nova/g, N).replace(/\bher\b/g, 'his').replace(/\bShe\b/g, 'He').replace(/\bshe\b/g, 'he'); } else if (n.childNodes && !/SCRIPT|STYLE/.test(n.nodeName)) n.childNodes.forEach(fix); };
  fix(document.body); new MutationObserver(l => l.forEach(m => { if (m.type === 'characterData') fix(m.target); else m.addedNodes.forEach(fix); })).observe(document.body, { childList: true, subtree: true, characterData: true });
  document.getElementById('c').setAttribute('aria-label', N + ', a 3D dancer in his room'); return {};
}
