/* n20: his three real talks of 30 Dec 2026, word for word, at his own seconds (seconds since the talk opened), and new talks for the whole games.
   say: [second, sentence of the voice folder, which talk of the visit (0 = the first)] */
const carry = { 'nova.live.v1': { live: true, name: 'Rafi', game: 'Wave', page: 't-wave' } };
exports.SC = {
  A: { c: 'home-talk', say: [[3, 'rafi'], [23, 'letsplay'], [42, 'wave']], max: 85, tap2: 1 },
  B: { c: 'home-talk', name: 'Rafi', say: [[24, 'hiletsplay']], max: 42 },
  C: { c: 't-wave', name: 'Rafi', session: carry, say: [[9, 'readyhear'], [20.4, 'okay'], [30.5, 'right'], [70.5, 'right'], [80.2, 'rightarm'], [85, 'okay'], [93, 'okay'], [109, 'next']], max: 215 },
};
/* whole games by voice only, from the first word to the end */
Object.assign(exports.SC, {
  W: { c: 't-wave', name: 'Rafi', session: carry, say: [[9, 'readyhear'], [40, 'right'], [75, 'hard'], [110, 'whatdo']], max: 260 },
  U: { c: 't-up', name: 'Rafi', session: { 'nova.live.v1': { live: true, name: 'Rafi', game: 'Up Groove', page: 't-up' } }, say: [[9, 'readyhear'], [45, 'hard'], [80, 'both'], [100, 'whatdo']], max: 220 },
  N: { c: 't-wave', say: [[5, 'rafi'], [40, 'right']], max: 90 },
});
exports.SC.D = { c: 'home-talk', name: 'Rafi', say: [[5, 'wave']], max: 32, tap2: 1 };   /* the change door -> game, short */
exports.SC.R = { c: 't-wave', name: 'Rafi', session: carry, say: [[4, 'hearme'], [26, 'hard'], [47, 'whatdo']], cut: [[20, 'stop']], max: 60 };   /* the line dies without a word (his 29 and 30 Dec endings) in the middle of a game; he goes on talking */
exports.SC.X = { c: 't-wave', name: 'Rafi', session: carry, say: [[4, 'hearme'], [30, 'hearme']], cut: [[20, 'drop']], max: 45 };      /* the line is cut (1006) */
exports.SC.H = { c: 't-wave', name: 'Rafi', session: carry, say: [[4, 'hearme'], [19, 'hard']], hang: [[17, 7000]], max: 34 };      /* the page stands still for 7 s while he talks: does the line live on? */
/* with the real agent (real=1): door -> name -> "Wave" -> the game, stopped by max. About 7 credits a second */
exports.SC.RW = { c: 'home-talk', name: 'Rafi', tap2: 1, say: [[7, 'wave'], [5, 'readyhear', 1], [26, 'right', 1]], max: 50 };   /* 30 Dec: 50 s = about 350 credits */
exports.SC.RU = { c: 't-up', name: 'Rafi', session: { 'nova.live.v1': { live: true, name: 'Rafi', game: 'Up Groove', page: 't-up' } }, say: [[8, 'readyhear'], [30, 'whatdo']], max: 48 };
/* the two films: door -> the whole game -> the end, by voice only */
exports.SC.FW = { c: 'home-talk', name: 'Rafi', tap2: 1, say: [[5, 'wave'], [5, 'readyhear', 1], [22.5, 'right', 1], [70, 'hard', 1], [105, 'whatdo', 1]], max: 290 };
exports.SC.FU = { c: 'home-talk', name: 'Rafi', tap2: 1, say: [[5, 'upgroove'], [6, 'readyhear', 1], [50, 'hard', 1], [83, 'both', 1], [118, 'whatdo', 1]], max: 280 };
/* his two talks on the PHONE, 30 Dec 16:38 Bangkok (door 56 s, Wave 185 s), word for word */
exports.SC.P = { c: 'home-talk', name: 'Rafi', tap2: 1, say: [[3, 'hihear'], [7.5, 'hearwell'], [11, 'canweplay'], [15.5, 'whatsay'], [23.5, 'playwave'], [36, 'imready'], [45, 'okay'], [49, 'supposed']], max: 75 };
exports.SC.Q = { c: 't-wave', name: 'Rafi', session: carry, say: [[7, 'looksgood'], [28, 'seemenow'], [44, 'okaynow'], [52, 'right'], [79, 'rightarm'], [90, 'okaynext'], [107, 'okaynext'], [126, 'okaynext'], [150, 'okaynext'], [169, 'playgame']], max: 215 };
exports.SC.QP = { c: 't-wave', name: 'Rafi', session: carry, say: [[28, 'seemenow'], [46, 'seemenow']], max: 66 };   /* with cam=<wave-desk2> on a phone: he is too close; "Can you see me now?" */
exports.SC.QN = { c: 't-wave', name: 'Rafi', session: carry, say: [[36, 'okaynext'], [48, 'okaynext'], [54.5, 'yesplease']], max: 85 };   /* two parts passed over: "Want the music now?" "Yes please!" */
exports.SC.QU = { c: 't-up', name: 'Rafi', session: { 'nova.live.v1': { live: true, name: 'Rafi', game: 'Up Groove', page: 't-up' } }, say: [[50, 'playgame']], max: 95 };
exports.SC.QM = { c: 't-wave', name: 'Rafi', session: carry, say: [[34, 'hard'], [45, 'playgame']], max: 80 };   /* he asks for the game and the song early */
/* the film of 30 Dec evening, phone size: his door talk in short, "Let's play Wave", the lesson, "Okay, next." twice, "Want the music now?" "Yes please!", the music, "A new game.", the door */
exports.SC.FP = { c: 'home-talk', name: 'Rafi', tap2: 1, say: [[3.5, 'hihear'], [8, 'hearwell'], [12, 'playwave'], [33, 'okaynext', 1], [45, 'okaynext', 1], [50.6, 'yesplease', 1]], max: 230 };
/* [n23] Freeze and Energy by voice only; a rude one, a sad one */
const at = (g, p) => ({ 'nova.live.v1': { live: true, name: 'Rafi', game: g, page: p } });
exports.SC.ZF = { c: 't-freeze', name: 'Rafi', session: at('Freeze', 't-freeze'), say: [[9, 'readyhear'], [40, 'hard'], [75, 'whatdo']], max: 170 };
exports.SC.ZE = { c: 't-energy', name: 'Rafi', session: at('Energy', 't-energy'), say: [[9, 'readyhear'], [40, 'hard'], [75, 'whatdo']], max: 170 };
exports.SC.ZR = { c: 't-freeze', name: 'Rafi', session: at('Freeze', 't-freeze'), say: [[9, 'stupid'], [40, 'boring'], [60, 'stopgame']], max: 100 };
exports.SC.ZS = { c: 't-energy', name: 'Rafi', session: at('Energy', 't-energy'), say: [[9, 'sad'], [40, 'cantdo'], [70, 'readyhear']], max: 120 };
exports.SC.ZX = { c: 't-freeze', name: 'Rafi', session: at('Freeze', 't-freeze'), say: [[4, 'hearme'], [40, 'hearme']], cut: [[20, 'drop']], max: 60 };
exports.SC.RZ = { c: 't-freeze', name: 'Rafi', session: at('Freeze', 't-freeze'), say: [[8, 'sad'], [27, 'stopgame']], max: 38 };   /* [n23] with the real agent (real=1): a sad one who wants to stop. About 300 credits */
