/* The pretend children (n9 robots, 28 Dec 2026). One entry = one whole child: a VOICE (which voice, how loud, what room), a BODY for each game, what it SAYS and TAPS and when.
   Body per game goes to body.js (ROBOT.body). `room` = [from s, to s, what is wrong with the picture]; `rests` = seconds where the child just stands.
   Speech in a game: [seconds after the game starts | 'talking' (while she speaks: an interruption), line name from lines.json]. */
const MESSY = [[0, 9, { zoom: 2.4, cy: .34 }] /* too close: head and chest only */, [24, 33, { away: 1 }] /* walks out */, [47, 60, { dx: .34 }] /* half in the picture */, [74, 86, { light: .13, noise: .06 }] /* the light goes off */, [100, 112, { zoom: .5, cy: .62 }] /* far away */, [130, 137, { away: 1 }], [160, 172, { dx: -.34 }]];
const P = {
  good: { n: 1, title: 'Good kid', who: 'says the name, picks by voice, does the moves well', voice: 'kid', gain: -22, order: ['wave', 'up', 'freeze', 'energy'],
    door: { name: ['maya', 'Maya'], pick: { wave: 'wave', up: 'up', freeze: 'freeze1', energy: 'energy' }, bye: 'bye' },
    body: { up: { amp: 1 }, wave: { spec: { amp: .8, pickAfter: 8.6 /* lets her finish the question */ } }, freeze: { spec: { hold: 'star' }, holds: ['hold', 'hold'] }, energy: { spec: { dance: 'hype' } } }, wb: 'good',
    talk: { any: [[18, 'yes']] } },
  shy: { n: 2, title: 'Shy kid', who: 'long silences, one-word answers, slow, small moves', voice: 'kid2', gain: -31, order: ['freeze', 'wave', 'energy', 'up'],
    door: { silence: 24, name: ['dana', 'Dana'], pickSilence: 20, pick: { wave: 'wave', up: 'up', freeze: 'freeze1', energy: 'energy' }, oneWord: true },
    body: { up: { amp: .5 }, wave: { spec: { amp: .45, wb: 'slow' }, small: 1 }, freeze: { spec: { hold: 'bear', dance: 'active', react: .6 }, holds: ['hold', 'hold'] }, energy: { spec: { dance: 'active' }, small: 1 } }, wb: 'slow',
    talk: { any: [[40, 'um']] } },
  chatty: { n: 3, title: 'Chatty kid', who: 'asks questions in the game, interrupts her', voice: 'kid3', gain: -20, order: ['energy', 'freeze', 'up', 'wave'],
    door: { name: ['leo', 'Leo'], ask: ['whatfreeze', 'hearme'], pick: { wave: 'wave', up: 'up', freeze: 'freeze1', energy: 'energy' }, bye: 'tired' },
    body: { up: { amp: 1, rests: [[28, 36], [60, 66]] }, wave: { spec: { amp: .8 }, rests: [[28, 36]] }, freeze: { spec: { hold: 'frog' }, holds: ['hold', 'move', 'hold', 'hold', 'move'] }, energy: { spec: { dance: 'hype' }, rests: [[10, 16]] } }, wb: 'good',
    talk: { any: [[11, 'hearme'], [29, 'whatdo'], ['talking', 'waitwait', 38], [58, 'hard'], [76, 'again']], energy: [[9, 'hearme'], [11.5, 'whatdo'], ['talking', 'waitwait', 14], [24, 'hard']] } },
  messy: { n: 4, title: 'Messy room', who: 'half in the picture, too close, too far, walks out and back, bad light', voice: 'kid', gain: -30, far: true, order: ['up', 'energy', 'wave', 'freeze'],
    door: { name: ['noa', 'Noa'], pick: { wave: 'wave', up: 'up', freeze: 'freeze1', energy: 'energy' }, room: [[6, 14, { dx: .36 }]] },
    body: { up: { amp: 1, room: MESSY, messy: 1 }, wave: { spec: { amp: .8 }, room: MESSY, messy: 1 }, freeze: { spec: { hold: 'star' }, holds: ['hold', 'gone', 'hold', 'hold', 'gone'], room: [[0, 9, { zoom: 2.4, cy: .34 }], [22, 28, { dx: .34 }], [60, 70, { light: .13, noise: .06 }]], messy: 1 }, energy: { spec: { dance: 'hype' }, room: [[0, 7, { zoom: 2.4, cy: .34 }], [16, 24, { away: 1 }], [30, 38, { light: .13, noise: .06 }]], messy: 1 } }, wb: 'good',
    talk: {} },
  finger: { n: 5, title: 'Finger kid', who: 'never talks, only taps buttons, no camera', voice: null, order: ['up', 'wave', 'freeze', 'energy'], nocam: true,
    door: { skipName: true, tap: true }, body: {}, wb: '',
    taps: [[9, 'chat:hi'], [24, 'chat:help'], [44, 'chat:again'], [70, 'chat:skip']] },
  adult: { n: 6, title: 'Adult tester', who: 'like the owner: asks for help choosing, says hi three times, changes his mind', voice: 'adult', gain: -24, order: ['wave', 'freeze', 'energy', 'up'],
    door: { hi3: true, name: ['refael', 'Refael'], ask: ['choose'], wrong: ['freeze1', 'notfreeze'], change: ['playwave', 'changed'], pick: { wave: 'playwave', up: 'up', freeze: 'freeze1', energy: 'energy' } },
    body: { up: { amp: .9 }, wave: { spec: { amp: .8 } }, freeze: { spec: { hold: 'bear' }, holds: ['hold', 'hold'] }, energy: { spec: { dance: 'hype' } } },
    /* at a laptop he sits: head and chest (Up Groove), down to the waist with a bent-arm wave (Wave), leaning back (Freeze, Energy) */
    wide: { up: { amp: .9, view: 'desk' }, wave: { view: 'desk2', spec: { amp: .8, bent: true, base: 'bear', baseWin: [1.5, 3.7] } }, freeze: { view: 'desk2', spec: { hold: 'bear' }, holds: ['hold', 'hold'] }, energy: { view: 'desk2', spec: { dance: 'hype' } } }, wb: 'good',
    talk: { any: [[13, 'hi'], [16, 'hi'], [19, 'hi'], [34, 'choose'], [52, 'notfreeze'], [70, 'skip']], energy: [[8, 'hi'], [10.5, 'hi'], [13, 'hi'], [20, 'choose']] } },
  /* not a child of the brief: the control. Stands in the picture, does nothing, says nothing. Every praise and every counted move here is a false one. */
  statue: { n: 7, title: 'Statue (control)', who: 'stands in the picture and does nothing: every praise is untrue', voice: null, order: ['up', 'wave', 'freeze', 'energy'],
    door: { skipName: true, tap: true }, body: { up: { amp: 0 }, wave: { spec: { kind: 'stand' } }, freeze: { spec: { dance: 'walk' }, holds: ['move', 'move'], holdsRest: 'move' }, energy: { spec: { kind: 'stand' } } }, wb: 'still', talk: {} }
};
const GAMES = { up: 't-up', wave: 't-wave', freeze: 't-freeze', energy: 't-energy' };
module.exports = { P, GAMES, MESSY };
