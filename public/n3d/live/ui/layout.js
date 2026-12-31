/* NOVA SCREENS (lane n41 SCREEN, 31 Dec 2026): the one place that decides the layout of a moment and where the fixed things sit.
   Rules: tools/n3d/ui/SKILL-nova-screens.md. On with "ui": 1 in the page json; "&ui=off" in the address = the page as it was.
   - body.ui + ui.css: places and sizes (rules D, E, F, G).
   - body[data-lay] = talk | copy | dance | duo (one room) | solo (she alone, before the camera) | card: the layout of this moment (rule A). A game may say it itself: UI.lay('copy'); else it follows from the part of the game (LAY below).
   - the share of her pane follows the layout (split.js reads window.__uiShare), one step per change, never during a count or a freeze.
   - "Type" is called "Chat"; the test team's tools (Log, Send log, the recording question) show only with a test code (rule H8). */
const SHARE = { talk: [.6, .5], copy: [.5, .5], dance: [.38, .4], duo: [.5, .5], solo: [.5, .5], card: [.5, .5] };   /* her share: [upright phone = of the height, wide = of the width]. [CLI-FILL] see the skill, part A */
/* the part of the game -> the layout. First hit wins; a page may bring its own list as "ui": { "lay": [["^jam", "dance"], ...] } */
const LAY = [[/^(done|end|bye|ask|alive|wait|hello|intro|name|place|close)/, 'talk'], [/^(game|dance|jam|play|free|freeze|round|party)/, 'dance'], [/^(teach|iso|part|pair|reveal|arm|both|desk|together|you|try|lesson|learn|copy|watch)/, 'copy']];
export function makeUI(API, CFG, HALF, Q, part) {
  if (!CFG.ui || Q.get('ui') === 'off') return null;
  const d = document, B = d.body, root = d.documentElement.style, o = typeof CFG.ui === 'object' ? CFG.ui : {}, own = (o.lay || []).map(([a, b]) => [new RegExp(a), b]);
  const css = d.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('./ui.css', import.meta.url).href; d.head.append(css); B.classList.add('ui');
  let qa = false; try { qa = !!localStorage.getItem('nova.qa.v1'); } catch (e) { } if (Q.get('qa') || Q.get('log') || Q.get('test')) qa = true; B.classList.toggle('uiqa', qa);
  const H = () => root.setProperty('--H', innerHeight + 'px'); H(); addEventListener('resize', H);
  let said = null, lay = '', held = 0, share = null, stage = '';
  const U = window.UI = { get lay() { return lay; }, say(l) { said = l || null; tick(); }, share: SHARE, qa };
  const guess = () => { if (said) return said; if (B.classList.contains('w3duo') || window.__mgFull) return 'duo'; /* one room: he stands in her picture (the Wave game, a magic moment) */ if (!B.classList.contains('split')) return 'solo'; if (B.classList.contains('uiend')) return 'talk';
    /* Wave 3 says its own step: hello, place and the end are talk, the lesson is copy (the game itself is one room: body.w3duo) */ const w3 = window.W3; if (w3 && w3.on && w3.step) return /^(hello|place|end)$/.test(w3.step) ? 'talk' : 'copy';
    const P = part(), n = P && P.n ? String(P.n) : ''; /* "show" = she shows something: in the hello it is talk, inside a lesson or a game the layout stays as it is (no pumping, rule A3) */ if (n === 'show' && !own.length) return stage || 'talk'; for (const [re, l] of [...own, ...LAY]) if (re.test(n)) { if (l !== 'talk') stage = l; else if (/^(done|end|bye)/.test(n)) stage = ''; return l; } return B.classList.contains('door') ? 'talk' : 'copy'; };
  const busy = () => { const P = part(); return !!(P && /count|freeze|hold/.test(String(P.n || '') + ' ' + String(P.i || ''))); };
  function tick() {
    /* the end screen: the start buttons are back after a game */ const go = d.getElementById('go'), end = !!(go && !go.hidden && B.classList.contains('split') && !B.classList.contains('byeon') /* MAGIC's ending (mods/bye.js) brings its own card: then this is not our end card */ && getComputedStyle(go).display !== 'none'); if (end !== B.classList.contains('uiend')) B.classList.toggle('uiend', end); B.classList.toggle('uion', B.classList.contains('split'));
    /* "Type" -> "Chat" (chat.js keeps "Close" for the open box) */ const co = d.getElementById('copen'); if (co && co.lastChild && co.lastChild.textContent.trim() === 'Type') co.lastChild.textContent = 'Chat'; /* rule E3: a picture button gets its word (Magic's animals) */ for (const b of d.querySelectorAll('#mgu .b')) if (!b.querySelector('.uiw') && b.getAttribute('aria-label')) { const w = d.createElement('span'); w.className = 'uiw'; w.textContent = b.getAttribute('aria-label').replace(/^(be|become|i am|pick)\s+(a|an|the)?\s*/i, '').replace(/^./, c => c.toUpperCase()); b.append(w); }
    const ci = d.getElementById('cin'); if (ci && /^Type/.test(ci.placeholder)) ci.placeholder = ci.placeholder.replace(/^Type/, 'Write');
    const l = guess(); if (l !== lay) { const now = performance.now(); if (lay && busy() && l !== 'solo' && lay !== 'solo') return; /* rule A3: no pumping, never in a count */ lay = l; held = now; B.dataset.lay = l;
      const s = SHARE[l] || SHARE.copy; if (HALF && (!share || s[0] !== share[0] || s[1] !== share[1])) { share = s; window.__uiShare = s; dispatchEvent(new Event('resize')); } } /* TALK is a close-up: her face at least 26 % of the short side (rule B1 asks 24) */ window.__uiFace = lay === 'talk' ? Math.round(Math.min(innerWidth, innerHeight) * .26) : 0;
  }
  window.__uiShare = SHARE.copy; window.__uiPad = 56; /* the top row is 8 + 48 high */ tick(); setInterval(tick, 120); API.on && ['part', 'start', 'done', 'step'].forEach(e => { try { API.on(e, () => setTimeout(tick, 0)); } catch (x) { } });
  return U;
}
