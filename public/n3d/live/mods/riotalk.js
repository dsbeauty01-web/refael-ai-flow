/* RIOTALK, the door to his ears (2 Jan 2027, lane n74). The owner: "he looks nice, but he does not answer." Page json: "mods+": [..., "riotalk"], optional "riotalk": {...}. ?riotalk=0 = off.
   This file is small on purpose: the page starts as fast as before. The ears, his answers and the picture buttons (live/riotalk/) are fetched after he stands there and says hello. Notes, tests: tools/n3d/riotalk/README.md */
export async function make(API) {
  const R = window.RIO; if (!R || API.Q.get('riotalk') === '0') return {};
  const keep = { game: null, mine: false }, src = R.src; R.src = (f, o = {}) => { if (!keep.mine) keep.game = [f, o]; return src(f, o); };   /* what the game asked his body to do last: he goes back to it after a talk */
  let T = null, asked = 0;
  return { before(dt) { if (T) return T.before(dt); if (asked || !API.started || API.clock < .1 || !API.LINES.hi || !(window.RUP && RUP.on && RUP.sayN.hi)) return; asked = 1;
      const EARS = '../riotalk/talk.js'; import(EARS) /* by a name, not by its text: so the one pack of the page (n73) stays as small as before and the ears come later */.then(m => m.makeTalk(API, keep)).then(t => { T = t; }).catch(e => { console.error('riotalk', e); const d = document.createElement('div'); d.setAttribute('role', 'alert'); d.textContent = 'Rio\'s ears did not load. The game works, but he can not answer.'; d.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;background:#c8102e;color:#fff;font:700 13px/1.3 system-ui,sans-serif;padding:8px 12px;border-radius:12px;text-align:center;z-index:99'; document.body.append(d); }); },
    after(dt) { if (T) T.after(dt); } };
}
