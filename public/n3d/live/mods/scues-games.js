/* SMART CUES in the games (lane n53, 1 Jan 2027): small readers that turn a game's own state into the calls of mods/scues.js (seen, want, near, hit, help), so the game files stay as they are.
   Wave 3 (live/wave3*.js): API.game = { S, EY, SH }. Freeze 3 (mods/freeze3.js): window.FZ. Nothing is judged here: the game's own judge decides, this file only shows it.
   C.game = 'wave3' | 'freeze3' | '' tells the game's picture code that the smart cues are on (wave3show.js then leaves out its own ring on the asked joint, so there is one ring, not two). */
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export function makeAdapters(API, C) {
  const PART = ['wrist', 'elbow', 'shoulder']; let key = '', peak = 0, tipT = 0, tipN = 0, lastRes = null, t0 = 0;
  API.on('lift', d => { const G = API.game, W = G && G.S; if (W && G.EY && C.wanted && PART.includes(d.part) && !W.duo) C.hit(peak >= 2.2 ? 'perfect' : peak >= 1.5 ? 'good' : 'ok'); });
  function wave(W, EY) { C.game = 'wave3'; const j = W.j, on = W.on && j != null && j < 3 && !W.duo && ['wrist', 'elbow', 'shoulder'].includes(W.step), k = on ? W.step + j + W.first : '';
    C.opt.dots = !W.duo; if (k !== key) { key = k; peak = 0; tipN = 0; t0 = tipT = API.clock; if (on) C.want(PART[j], W.first ? 1 : 0, j === 0 ? 'wave' : '', { judged: true }); else C.want(null); }
    if (!on || !W.copy || W.paused) { if (on && !W.copy) tipT = API.clock; return; } const m = EY.m || {}, a = m.a || 0; peak = Math.max(peak, m.wild ? 0 : a);
    /* far = he moves the joint a little · nearly = clearly over his own shake · the ring fills with the seconds of good moving the game itself counts */
    C.near(m.active && !m.wild ? cl(.6 + .4 * (m.good || 0) / 2.4) : cl(.58 * a));
    if (API.clock - tipT > 4 && tipN < 2 && !(m.active && !m.wild)) { const k2 = C.help([m.wild && 'slow', m.other && 'watch', W.lead > .4 ? 'watch' : 'bigger', 'bigger']); if (k2) { tipN++; tipT = API.clock; } } }
  function freeze(F) { C.game = 'freeze3'; const ph = F.on ? F.phase : '', k = ph === 'dance' || ph === 'cue' ? 'd' + F.round : ph === 'hold' ? 'h' + F.round : '';
    if (k !== key) { key = k; if (k[0] === 'd') C.want('body', 2, '', { judged: false }); else if (k[0] === 'h') C.want('body', 2, 'hold', { judged: true }); else if (!ph || ph === 'show' || ph === 'look' || ph === 'end') C.want(null); }
    if (k[0] === 'd') C.near(F.danced ? 1 : cl((F.dancedS || 0) / 1.2) * .95);                                       /* "danced enough" was shown nowhere: now the rings fill while he dances */
    else if (k[0] === 'h') { const J = F.judge, st = J && J.st, thr = st && st.thr && st.thr.move; if (thr) { let m = 0; for (const n in st.joint) m = Math.max(m, st.joint[n]); C.near(cl(1.15 - m / (thr * 1.6))); } }
    if (F.res !== lastRes) { lastRes = F.res; if (F.res === 'star') C.hit('perfect'); else if (F.res === 'almost') C.hit('good'); else if (F.res === 'still') C.hit('try'); /* a statue that never danced: the game gives its ice star, the cue only a white sparkle, no star */ else if (F.res === 'notyet') C.help(['still']); else if (F.res === 'nodance') C.help(['move']); } }
  return () => { const G = API.game; if (G && G.S && G.EY && G.SH) return wave(G.S, G.EY); if (window.FZ) return freeze(window.FZ); C.game = ''; };
}
