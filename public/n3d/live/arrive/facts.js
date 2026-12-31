/* THE TRUE THING (31 Dec 2026, lane n40 MAGIC): from what a game really counted to the one line she says, the tiles of the card and what is new since last time.
   Used by mods/bye.js (the ending) and mods/arrive.js ("Last time you ..."). Nothing here invents: a count of 0 gives no tile and no line. Plan part 6.
   A visit's facts (written by bye.js from the games' own events): { parts: ['wrist', ...], sent, lifts, row, levels, of, held, seen (0..1 of the time somebody was in the picture), src } */
export const gameOf = n => /wave/.test(n) ? 'wave' : /(^|-)up|uppulse|groove/.test(n) ? 'up' : /energy/.test(n) ? 'energy' : /freeze/.test(n) ? 'freeze' : /magic/.test(n) && !/demo/.test(n) ? 'magic' : /demo/.test(n) ? 'wave' : 'play';
export const GAMES = { wave: 'the Wave', up: 'the Up Groove', energy: 'Energy', freeze: 'Freeze', magic: 'Magic moments', play: 'a dance game' };
const J = ['wrist', 'elbow', 'shoulder'], fill = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => o[k]);
/* the one fact that is said: the best true thing of this visit. { id, o } or the plain 'played' */
export function best(s) { const f = s && s.facts || {}, g = s && s.game, p = (f.parts || []).filter(x => J.includes(x));
  if (g === 'wave') { if (p.length >= 3) return { id: 'wave_all', o: {} }; if (f.sent > 0) return { id: 'wave_sent', o: {} }; if (p.length) return { id: 'wave_part', o: { part: p[p.length - 1] } }; }
  if (g === 'up') { if (f.row >= 4 && f.row >= (f.lifts || 0) * .5) return { id: 'up_row', o: { n: f.row } }; if (f.lifts >= 2) return { id: 'up_lifts', o: { n: f.lifts } }; }
  if (g === 'energy') { if (f.levels > 0 && f.of && f.levels >= f.of) return { id: 'energy_all', o: {} }; if (f.levels >= 2) return { id: 'energy_lv', o: { n: f.levels } }; if (f.levels === 1) return { id: 'energy_one', o: {} }; }
  if (g === 'freeze') { if (f.held >= 2) return { id: 'freeze_n', o: { n: f.held } }; if (f.held === 1) return { id: 'freeze_one', o: {} }; }
  return { id: 'played', o: {} }; }
export const line = (F, b, which) => fill(F[b.id][which], b.o);
/* the name of that line for a recording: wave_part_elbow, up_lifts_14, played */
export const factId = b => b.id + (b.o.part ? '_' + b.o.part : b.o.n != null ? '_' + b.o.n : '');
/* was anything really counted? (a sticker, a cheer and stars need it) */
export const counted = s => best(s).id !== 'played';
/* the card: at most 3 tiles { icon, label, stars (0 = none drawn), n (a number shown big), isNew } */
export function tiles(s, prev) { const f = s.facts || {}, pf = prev && prev.facts || null, g = s.game, T = [], cap = x => x[0].toUpperCase() + x.slice(1);
  if (g === 'wave') { const pp = pf ? pf.parts || [] : null; for (const j of J) if ((f.parts || []).includes(j)) T.push({ icon: j, label: cap(j), stars: 1, isNew: !!pp && !pp.includes(j) }); if (f.sent > 0 && T.length < 3) T.push({ icon: 'send', label: 'Sent back', stars: 1, isNew: !!pf && !(pf.sent > 0) }); }
  if (g === 'up') { if (f.lifts > 0) T.push({ icon: 'up', label: 'Lifts', n: f.lifts, stars: f.lifts >= 16 ? 3 : f.lifts >= 8 ? 2 : 1 /* [CLI-FILL] 8 and 16 lifts = one and two rounds of eight counts */, isNew: !!pf && f.lifts > (pf.lifts || 0) }); if (f.row >= 4) T.push({ icon: 'row', label: 'In a row', n: f.row, stars: 0, isNew: !!pf && f.row > (pf.row || 0) }); }
  if (g === 'energy' && f.levels > 0) T.push({ icon: 'energy', label: f.levels > 1 ? 'Levels' : 'Level', n: f.levels, stars: Math.min(3, f.levels), isNew: !!pf && f.levels > (pf.levels || 0) });
  if (g === 'freeze' && f.held > 0) T.push({ icon: 'freeze', label: f.held > 1 ? 'Freezes' : 'Freeze', n: f.held, stars: Math.min(3, f.held), isNew: !!pf && f.held > (pf.held || 0) });
  if (!T.length) T.push({ icon: 'heart', label: 'You came to play', stars: 0, isNew: false });
  return T.slice(0, 3); }
/* plain words for the grown-up: what was practised, what is better than last time, what the camera cannot see */
export function grownUp(s, prev) { const f = s.facts || {}, g = s.game, pf = prev && prev.facts, P = [], B = [];
  if (g === 'wave') { P.push('The arm wave, joint by joint' + ((f.parts || []).length ? ': ' + f.parts.join(', ') + ' done.' : '.')); if (f.sent > 0) P.push('Sent a whole wave back.'); }
  if (g === 'up') P.push('The up groove: lifting on the beat' + (f.lifts ? '. ' + f.lifts + ' lifts counted' + (f.row >= 4 ? ', ' + f.row + ' in a row.' : '.') : '.'));
  if (g === 'energy') P.push('Moving with the whole body' + (f.levels ? '. ' + f.levels + ' energy level' + (f.levels > 1 ? 's' : '') + ' filled.' : '.'));
  if (g === 'freeze') P.push('Dancing, then standing still on the call' + (f.held ? '. ' + f.held + ' freeze' + (f.held > 1 ? 's' : '') + ' held.' : '.'));
  if (!P.length) P.push('A dance game with ' + (s.who === 'rio' ? 'Rio' : 'Nova') + '.');
  if (pf) { for (const t of tiles(s, prev)) if (t.isNew) B.push(t.label + (t.n ? ' ' + t.n : '')); }
  const blind = f.src !== 'cam' ? 'No camera was used, so nothing was counted this time.' : f.seen !== undefined && f.seen < .3 ? 'The camera saw nobody for most of the game, so little was counted.' : { wave: 'The camera sees where the arm joints are. It cannot judge how smooth the wave looks.', up: 'The camera counts lifts on the beat. It cannot judge style.', energy: 'The camera measures how much the body moves, not which moves.', freeze: 'The camera sees stillness, not the pose.' }[g] || 'The camera only follows body points. It keeps no picture.';
  return { practised: P, better: pf ? (B.length ? 'New since last time: ' + B.join(', ') + '.' : 'About the same as last time.') : 'First time in this game: nothing to compare yet.', blind }; }
