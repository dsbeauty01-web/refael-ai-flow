/* The test page of Rio star (c=rio-star, lane n35): how he stands when nothing happens, a few big buttons, no camera, nothing leaves the device.
   His rest pose has a reason: weight on his left leg, right shoulder lower, head to the side, one thumb at the pocket, the other hand loose. rest(r, clk) can be used by a game too: RIO.src(rest). */
export function restPose(A) {
  const { STAND, bend, arm, curl, noise } = A;
  return (r, clk) => { r.set(STAND); const b = noise(clk * .22, 3), c = noise(clk * .17, 9), w = .030 + .006 * b; r[80] = w; r[81] -= .012; r[82] -= .006;
    bend(r, 0, 0, .10, .055 + .008 * b); bend(r, 1, .015, 0, -.045); bend(r, 2, 0, -.03, -.055 - .01 * b); bend(r, 3, -.02, 0, -.030); bend(r, 5, -.035 + .012 * c, -.10 + .03 * b, -.125 + .02 * c);
    r[83] = .088; r[86] = -.128; r[88] += .060;   /* the free foot stands a little out and in front */
    arm(r, 0, [.30 + .02 * b, -1, .04], [.10, -1, .34 + .03 * c], [.02, -1, .30], .30, .15); arm(r, 1, [.50, -1, -.20], [-.34, -.80, .52], [-.62, -.62, .30], -.10, .35); curl(r, 0, [.25, .30, .42, .55, .62]); curl(r, 1, [.10, .50, .62, .70, .75]); r[103] = .55; };
}
/* the pose of his picture: elbow of the glove arm up at the shoulder, the hand hangs and points down, legs wide, hip out */
export function popPose(A) {
  const { STAND, bend, arm, curl, noise } = A;
  return (r, clk) => { r.set(STAND); const b = noise(clk * .25, 3), c = noise(clk * .19, 9), e = Math.max(0, Math.sin(clk * 1.7)) ** 6 * .05; r[80] = .042 + .005 * b; r[81] -= .014; r[82] -= .004;
    bend(r, 0, 0, -.10, .085 + .008 * b); bend(r, 1, 0, 0, -.05); bend(r, 2, 0, .02, -.05); bend(r, 3, -.02, .03, -.06); bend(r, 5, -.03 + .012 * c, .06 + .03 * b, -.21 + .02 * c);
    r[83] = .098; r[86] = -.205; r[85] += .02; r[88] += .045;
    arm(r, 1, [1, .24 + e, .16], [.16 + .05 * b, -1, .30], [-.10, -1, .34], -.2, .5); arm(r, 0, [.46 + .02 * b, -1, .02], [.26, -1, .30 + .03 * c], [.06, -1, .28], .30, .15); curl(r, 1, [.30, .06, .62, .74, .84], .5); curl(r, 0, [.25, .28, .40, .52, .60]); r[103] = .55; };
}
export function page(API, S) {
  const { $, T } = API, RIO = window.RIO, A = RIO.api, rest = restPose(A), pop = popPose(A), Q = API.Q, st = document.createElement('style'); st.textContent = `
  #sb{position:fixed;left:0;right:0;bottom:0;z-index:5;padding:30px 12px max(46px,calc(env(safe-area-inset-bottom) + 40px));background:linear-gradient(#2a154800,#2a1548cc 45%);display:flex;flex-direction:column;gap:7px;align-items:center}
  #sb .r{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;width:min(100%,440px)}#sb button{font:800 17px/1 "Baloo 2","Nunito",system-ui,sans-serif;border:0;border-radius:16px;height:46px;color:#34205f;background:#fff;cursor:pointer;touch-action:manipulation}#sb button.on{background:#ffd23f}#sb button:active{transform:scale(.97)}#sb button:focus-visible{outline:3px solid #8df5c8;outline-offset:2px}
  #sb #cr{position:static!important;max-width:none!important;text-align:center;opacity:1!important;font-size:9.5px!important;padding:3px 8px;border-radius:8px;background:#2a1548c9}#go{display:none!important}#say{z-index:6}
  @media (min-aspect-ratio:1/1){#sb{left:auto;right:0;width:250px;top:0;justify-content:center;background:none;padding:0 20px}#sb .r{grid-template-columns:1fr}}`; document.head.append(st);
  const el = (t, p, x) => { const e = document.createElement(t); if (x) e.textContent = x; p.append(e); return e; }, bar = el('div', document.body); bar.id = 'sb'; bar.append($('cr')); const g = el('div', bar); g.className = 'r'; const B = {};
  const SHOTS = { face: [40, 565, 400, 218], body: [36, 865, 1070, 470], dance: [0, 870, 1170, 560], wideface: [50, 512, 270], widebody: [90, 715, 690] }; let shot = Q.get('shot') || 'face', mode = 'rest', until = 0, i = 0;
  const frame = () => { const w = innerWidth > innerHeight; window.__shot = SHOTS[(w ? 'wide' : '') + (shot === 'dance' && w ? 'body' : shot)]; }, mark = () => { for (const k in B) B[k].classList.toggle('on', k === shot && mode !== 'dance' || k === mode); };
  let clk = 0; const calm = () => { mode = 'rest'; if (window.LIFEST) window.LIFEST = null; still(shot === 'body'); mark(); };
  let isPop = null, turnAt = 0; function still(p) { isPop = p; turnAt = clk + (p ? 9 : 7); RIO.src(p ? pop : rest, { n: p ? 'pop' : 'rest', look: .75, fade: .7 }); }
  const DA = ['up', 'side', 'arms', 'step', 'big', 'wide'].filter(n => A.META && A.META[n]), next = () => { RIO.play(DA[i++ % DA.length], { fade: .3 }); };
  let snd = null; const sound = () => snd = snd || API.sound().catch(() => 0), L = window.LIFE, act = (n, d) => { const l = window.LIFE; if (l) l.act(n, d); else { S.hold = { n, t: clk + d }; } };
  const LINES = ['hi', 'today', 'why', 'd_yes', 'd_new'].filter(n => API.LINES[n]); let li = 0;
  const DO = { face() { shot = 'face'; if (mode === 'dance') { API.halt && API.halt(); } calm(); }, body() { shot = 'body'; if (mode === 'dance') { API.halt && API.halt(); } calm(); }, async dance() { shot = 'dance'; mode = 'dance'; mark(); frame(); await Promise.race([sound(), new Promise(r => setTimeout(r, 4000))]); if (mode !== 'dance') return; API.play(); i = 0; next(); until = clk + 4.6; }, async talk() { if (mode === 'dance') { API.halt && API.halt(); shot = 'face'; calm(); } await sound(); if (shot !== 'face' && A.META && A.META.talk) { mode = 'talk'; RIO.play('talk', { look: .8, fade: .4 }); until = clk + 3.6; } API.say(LINES[li++ % LINES.length]); }, smile() { act('joy', 2.4); }, wow() { act('surprised', 1.8); } };
  for (const [k, t] of [['face', 'Face'], ['body', 'Whole body'], ['dance', 'Dance'], ['talk', 'Talk'], ['smile', 'Smile'], ['wow', 'Wow']]) { const b = B[k] = el('button', g, t); b.onclick = () => { DO[k](); frame(); mark(); }; }
  calm(); frame(); Object.assign(S, { do: k => { DO[k](); frame(); mark(); }, rest, get mode() { return mode; } });
  return dt => { clk += dt; if (mode === 'dance' && clk > until) { until = clk + 8 / ((API.CFG.song || {}).bps || 1.7); next(); } else if (mode === 'talk' && clk > until) calm(); else if (mode === 'rest' && clk > turnAt) still(!isPop); };
}
