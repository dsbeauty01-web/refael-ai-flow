/* n20: his three real talks of 30 Dec 2026, word for word, at his own seconds (seconds since the talk opened), and new talks for the whole games.
   say: [second, sentence of the voice folder, which talk of the visit (0 = the first)] */
const carry = { 'nova.live.v1': { live: true, name: 'Rafi', game: 'Wave', page: 't-wave' } };
exports.SC = {
  A: { c: 'home-talk', say: [[3, 'rafi'], [23, 'letsplay'], [42, 'wave']], max: 85, tap2: 1 },
  B: { c: 'home-talk', name: 'Rafi', say: [[24, 'hiletsplay']], max: 42 },
  C: { c: 't-wave', name: 'Rafi', session: carry, say: [[9, 'readyhear'], [20.4, 'okay'], [30.5, 'right'], [70.5, 'right'], [80.2, 'rightarm'], [85, 'okay'], [93, 'okay'], [109, 'next']], max: 215 },
};
