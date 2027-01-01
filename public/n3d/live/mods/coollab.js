/* COOL LAB (1 Jan 2027, lane n54-cool): the test page of the little touches (mods/cool.js). Page: play.html?c=cool-lab. No game, nothing is judged or praised:
   the secret handshake, then free play with music (trails, power sound, the room, she answers a jump, hands high, coming close), then the pose card.
   Address bar: &cool=trails (one touch alone), &cool=off (none), &labsec=20 (seconds of free play). */
export async function make(X) {
  const sec = +(X.Q.get('labsec') || (X.CFG.coollab && X.CFG.coollab.sec) || 40);
  return { name: 'coollab', *step() {
    X.P('lab'); X.shot = 'game'; X.go(X.mover('wave'), .4); X.smile = 1; yield 1.2; if (X.cool) yield* X.cool.shake();
    X.P('dance'); X.play(); X.go(X.mover('groove'), .4); const t0 = X.clock; while (X.clock - t0 < sec) yield .05; X.halt();
    X.P('end'); X.go(X.mover('wave'), .4); if (X.cool) X.cool.card('COOL LAB'); yield 2; } };
}
