/* A tiny list of screens for testing audit.cjs alone (the real list is screens.cjs, written by the other helper). Same shape as the contract in README.md. */
const run = t => P => P.p.evaluate(t => QA.until(() => window.P.n === 'done' || QA.t >= t, 400), t);
const steps = (c, game) => [
  { id: 'start', title: 'Start screen (loaded, nothing tapped)', lay: 'talk', go: async () => { } },
  { id: '3s', title: '3 s after the start, camera on', lay: 'talk', go: async (P, L) => { await L.person(P, { game: 'any', how: 'good', view: game ? 'mid' : 'desk' }); await L.begin(P, true); await run(3)(P); } },
  { id: '12s', title: '12 s after the start', lay: c === 'home' ? 'talk' : 'copy', go: async P => { await run(12)(P); } }];
exports.PAGES = [
  { c: 't-wave3', who: 'Nova', lane: 'free', runs: [{ name: 'camera, good player', open: { bot: false }, steps: steps('t-wave3', 'wave') }] },
  { c: 'home', who: 'Nova', lane: 'free', runs: [{ name: 'camera, child at a desk', open: { bot: false }, steps: steps('home', null) }] }];
