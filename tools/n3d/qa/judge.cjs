/* The fixed checklist of the robot players (n9, 28 Dec 2026). Every check gives pass (true / false / null = cannot be judged here) and ONE evidence line.
   judgeGame(result of one game, persona) · judgeDoor(result of one door leg, persona, first) · judgeTalk(result of a live talk) */
const PRAISE = /^(g_kP|g_hP|g_cP|g_j1|g_j2|g_end|v_1P|v_2P|v_3P|v_end|u_k[12]|u_h[12]|u_r[12]|u_s[12]|u_d[12]|u_row|u_mix|u_allP|u_flip|u_bigger|u_jamBeat|u_jamBig|u_jam1|held|r_high|r_low|r_lean|r_fast|a_got|a_end|c_wow|c_yes|w_p[123]|w_fur2?|r_got[WESR]|r_saw|w_you|w_got|w_fast|e_l[123]|e_win|e_full)$/;
const CHECKS = [
  ['answer', 'she answered every spoken line within 3 s'], ['mouth', 'never two mouths at once'], ['truth', 'never praised a move the body did not do'], ['stuck', 'never more than 12 s with nothing happening'],
  ['detect', 'detection right: hit when the body did it, miss when it did not'], ['lights', 'cue lights on the right body part, inside the right half'], ['cover', 'words never cover her face or the player'],
  ['end', 'the game reaches its end'], ['speed', 'frame rate (median, worst)'], ['clean', 'no red banner, no JS error'], ['lines', 'her lines short and not repeated'], ['bye', 'goodbye happens']];
const words = t => String(t || '').trim().split(/\s+/).filter(Boolean).length, pct = (a, b) => b ? Math.round(a / b * 100) + '%' : '-';

/* detection numbers of one game: per part, in a clean picture and in a bad one */
function detection(r) { const J = (r.robot || {}).judged || [], by = {}; for (const j of J) { if (j.part === 'WIN') continue; const clean = !j.cond, k = j.part, o = by[k] = by[k] || { hit: 0, falseHit: 0, falseMiss: 0, trueMiss: 0, small: 0, smallHit: 0, badHit: 0, badMiss: 0, badFalseHit: 0 };
    /* Freeze: a hold the page did not judge (it said "dance with me first") although the dummy danced a little and then truly stood still counts as a real move that was not counted */
    if (j.page === 'not measured') { if (j.true === 'did' && clean) o.falseMiss++; continue; } const yes = j.page === 'yes';
    if (j.true === 'small') { o.small++; if (yes) o.smallHit++; continue; }
    if (!clean) { if (j.true === 'did') yes ? o.badHit++ : o.badMiss++; else if (yes) o.badFalseHit++; continue; }
    if (j.true === 'did') yes ? o.hit++ : o.falseMiss++; else yes ? o.falseHit++ : o.trueMiss++; }
  return by; }

function judgeGame(r, pers) {
  const C = [], add = (id, pass, why) => C.push({ id, pass, why }), R = r.robot || {}, nocam = !!pers.nocam;
  /* 1 answers */
  { const H = R.heard || [], late = H.filter(h => h.answer === -1 || h.answer > 3 || h.answer === null); if (!H.length) add('answer', null, pers.voice ? 'this robot said nothing in this game' : 'this robot never talks');
    else add('answer', !late.length, late.length ? `${late.length} of ${H.length} spoken lines got no answer in 3 s: ` + late.slice(0, 4).map(h => `"${h.text}" at ${h.t1} s in "${h.part}" -> ${h.answer > 3 ? h.answer + ' s' : 'nothing (' + (h.why || 'the game ended first') + ')'}`).join(' | ') : `${H.length} lines, answers after ${H.map(h => h.answer + ' s').join(', ')}`); }
  /* 2 one mouth */
  add('mouth', !(r.overlaps || []).length, (r.overlaps || []).length ? r.overlaps[0] + (r.overlaps.length > 1 ? ` (+${r.overlaps.length - 1})` : '') : `${(r.say || []).length} lines, none on top of another`);
  /* 3 truth */
  { const said = R.said || [], J = R.judged || []; if (nocam) { const p = said.filter(s => PRAISE.test(s.n)); add('truth', r.game === 'up' ? !p.length && !r.win : null, r.game === 'up' ? (p.length || r.win ? `no camera, but praise: ${p.map(s => s.n).join(' ')}${r.win ? ' + WIN' : ''}` : 'no camera: nothing praised, no win') : `no camera: the finger is the player (${p.length} praise lines, win ${r.win}); the robot cannot judge a finger`); }
    else { const lie = said.filter(s => PRAISE.test(s.n) && (!s.act && s.n !== 'held')), lieJ = J.filter(j => j.page === 'yes' && j.true === 'no');
      add('truth', !lie.length && !lieJ.length, lie.length || lieJ.length ? [...lie.slice(0, 3).map(s => `"${s.text}" (${s.n}) at ${s.t} s: the dummy had ${s.pres ? 'stood still for 8 s' : 'left the picture'}${s.cond ? ' [' + s.cond + ']' : ''}`), ...lieJ.slice(0, 3).map(j => `counted "${j.part}" at ${j.t} s, the dummy did not do it${j.cond ? ' [' + j.cond + ']' : ''}`)].join(' | ') + (lie.length + lieJ.length > 3 ? ` (${lie.length + lieJ.length} in all)` : '') : `${said.filter(s => PRAISE.test(s.n)).length} praise lines, ${J.filter(j => j.page === 'yes').length} counted moves, all after a real move`); } }
  /* 4 stuck */
  add('stuck', !(r.quiets || []).length, (r.quiets || []).length ? r.quiets.slice(0, 2).map(q => `${q[0]} s of nothing from ${q[1]} s (${q[2]})`).join(' | ') : `longest quiet ${(r.quiet || [0])[0]} s`);
  /* 5 detection */
  { const by = detection(r), parts = Object.keys(by); if (nocam) add('detect', null, 'no camera'); else if (!parts.length) add('detect', (R.track || {}).n ? null : false, (R.track || {}).n ? 'nothing was judged in this run' : 'the tracker never ran');
    else { let fh = 0, fm = 0, hit = 0; for (const k of parts) { fh += by[k].falseHit + by[k].badFalseHit; fm += by[k].falseMiss; hit += by[k].hit; } const rate = hit + fm ? fm / (hit + fm) : 0;
      add('detect', fh === 0 && !(hit + fm >= 4 && rate > .25) && !(hit + fm > 0 && hit === 0), `false hits ${fh}, false misses ${fm} of ${hit + fm} real moves (${pct(fm, hit + fm)}) · ` + parts.map(k => `${k}: ${by[k].hit}/${by[k].hit + by[k].falseMiss}` + (by[k].falseHit ? ` +${by[k].falseHit} false` : '') + (by[k].small ? ` small ${by[k].smallHit}/${by[k].small}` : '') + (by[k].badHit + by[k].badMiss ? ` bad picture ${by[k].badHit}/${by[k].badHit + by[k].badMiss}` : '')).join(', ')); } }
  /* 6 cue lights */
  { const Q = R.cues || [], all = [], outs = []; let clipped = 0; for (const q of Q) { for (const k in q.you) { const L = q.you[k]; if (/^(ribs|head)/.test(k) && !L.place) { all.push({ in: L.in }); } else all.push(L); if (L.place && /^NOT/.test(L.place)) outs.push(`his "${k}" light ${L.place} at ${q.t} s`); if (!L.in) clipped++; /* a light whose place is outside his half is cut off by the edge of his picture: not drawn, so not a fault */ } for (const k in q.nova) if (!q.nova[k].in) clipped++; }
    const offs = (r.game === 'wave' ? [] : all).filter(a => a.offSeen != null).map(a => a.offSeen).sort((a, b) => a - b), far = offs.filter(o => o > 6).length, tr = (r.game === 'wave' ? [] : all).filter(a => a.off != null).map(a => a.off).sort((a, b) => a - b);
    if (!Q.length) add('lights', null, R.cueErr ? 'could not be read: ' + R.cueErr : 'no cue light was drawn while the robot looked (this game or this player has none)');
    else add('lights', !outs.length && !(offs.length >= 10 && far / offs.length > .1), `${Q.length} looks · ${outs.length ? outs.slice(0, 2).join(' | ') + (outs.length > 2 ? ` (+${outs.length - 2})` : '') : 'every light inside its own half'}${clipped ? ` (${clipped} lights had their place past the edge of the half and were cut off there, not drawn)` : ''}` + (offs.length ? ` · light to the joint the tracker gave: middle ${offs[offs.length >> 1]}%, worst ${offs[offs.length - 1]}% of body height, ${far} of ${offs.length} over 6% · to the dummy's TRUE joint: middle ${tr[tr.length >> 1]}%, worst ${tr[tr.length - 1]}% (the tracker's own error on a drawing is in this number)` : ' · distance to the joint not measured')); }
  /* 7 words over faces: her face and the player's face under any words or buttons (looked at twice a second) */
  { const f = R.faces || {}, cov = Object.keys(f).filter(k => !(k === 'you over HER face' && f[k][1] === 'reveal')), other = Object.keys(r.cov || {}).filter(k => k !== 'say over big');
    add('cover', !cov.length, cov.length ? cov.slice(0, 4).map(k => `${k} at ${f[k][0]} s (${f[k][1]}${f[k][2] ? ': "' + f[k][2] + '"' : ''})`).join(' | ') : 'nothing on her face or on his' + (other.length ? ` (other things on each other: ${other.slice(0, 3).map(k => k + ' at ' + r.cov[k][0] + ' s').join(', ')})` : '')); }
  /* 8 the end */
  add('end', r.at === 'done', r.at === 'done' ? `ended after ${r.end} s` + (r.win ? ', with the win' : ', no win') : `NOT ended after ${r.end} s, still in "${r.at}"`);
  /* 9 speed: measured on a server that draws in software, so it is a cost, not a phone's frame rate */
  { const p = R.perf || []; add('speed', null, p.length ? `here (software drawing, not a phone): ${Math.round(1000 / Math.max(1, median(p.map(x => x.ms))))} pictures a second in the middle, ${Math.round(1000 / Math.max(1, Math.max(...p.map(x => x.worst))))} at worst · one picture = ${Math.max(...p.map(x => x.calls))} draw calls, ${Math.round(Math.max(...p.map(x => x.tris)) / 1000)}k triangles` : 'not measured'); }
  /* 10 clean */
  { const b = [...(r.banners || []).map(x => 'red banner: ' + x), ...(r.errors || []).map(x => 'error: ' + x), ...(r.bad || []).map(x => 'file: ' + x), ...((r.out || []).length ? ['opened a link out: ' + r.out.join(',')] : [])]; add('clean', !b.length, b.length ? b.slice(0, 3).join(' | ') : 'no banner, no error, every file loaded'); }
  /* 11 her lines */
  { const S = (r.say || []).filter(s => s[1] !== 'freeze' && !/^(r_[123]|v_up|v_lift)$/.test(s[1])) /* n16: her count "One. Two. Three." is the move itself; n17: so is "Up... up... up!" *//* the call "Freeze!" is the game itself, not a line that repeats */, long = S.filter(s => words(s[3]) > 18), cnt = {}; S.forEach(s => cnt[s[1]] = (cnt[s[1]] || 0) + 1); const rep = Object.keys(cnt).filter(k => cnt[k] > 3), A = r.say || [], twice = A.filter((s, i) => i && A[i - 1][1] === s[1] && s[1] !== 'freeze' && !(/^(g_[khcsd]|s_you\d?|s_go)$/.test(s[1]) && (r.chatLines || []).length) /* [n17] he asked something: this turn begins again, with its first line (the owner's rule) */);
    add('lines', !long.length && !rep.length && !twice.length, long.length || rep.length || twice.length ? [long.length ? `long: "${long[0][3]}" (${words(long[0][3])} words)` : '', rep.length ? 'said more than 3 times: ' + rep.map(k => `${k} x${cnt[k]} ("${(S.find(s => s[1] === k) || [])[3]}")`).join(', ') : '', twice.length ? `twice in a row: ${twice[0][1]} ("${twice[0][3]}")` : ''].filter(Boolean).join(' | ') : `${S.length} lines, longest ${Math.max(0, ...S.map(s => words(s[3])))} words, none more than 3 times`); }
  /* 12 goodbye */
  { const S = r.say || [], last = S.slice(-3), bye = last.find(s => /\bbye\b|see you (soon|next|later|tomorrow)|come back|next time|again soon|tomorrow|dance with me again|light is waiting|rest time|again, or a new game/i.test(s[3] || '')); add('bye', r.at === 'done' && !!bye, bye ? `"${bye[3]}" at ${bye[0]} s` : `no goodbye line; her last line: "${(S[S.length - 1] || [])[3] || ''}"`); }
  return C;
}
const median = a => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[b.length >> 1] : 0; };

function judgeDoor(d, pers, first) {
  const C = [], add = (id, pass, why) => C.push({ id, pass, why }), H = (d.heard || []).filter(Boolean);
  const R = d.robot || {}; if (d.error) { add('end', false, d.error); return C; }
  { const late = H.filter(h => h.answer === -1 || h.answer > 3); add('answer', H.length ? !late.length : null, H.length ? (late.length ? `${late.length} of ${H.length} spoken lines got no answer in 3 s: ` + late.slice(0, 4).map(h => `"${h.text}" -> ${h.answer > 3 ? h.answer + ' s' : 'nothing (' + (h.why || '?') + ')'}`).join(' | ') : `${H.length} lines, answers after ${H.map(h => h.answer + ' s').join(', ')}`) : 'no spoken line'); }
  add('mouth', !(d.overlaps || []).length, (d.overlaps || []).length ? d.overlaps[0] : 'one voice');
  if (first && !pers.door.skipName) add('name', d.nameOk && !d.nameTyped, d.nameTyped ? `the spoken name "${pers.door.name[1]}" was not taken; the robot typed it` : d.nameOk ? 'the spoken name is on the screen' : 'no name');
  add('offer', !!d.offered, d.offered ? 'she offered the games and waited' : 'the games were not offered');
  if (d.silentPick) add('nopick', d.silentPick === 'waited', d.silentPick === 'waited' ? `silent for ${pers.door.pickSilence} s: she invited again and did not pick` : d.silentPick);
  add('pick', d.rightGame && !/after the voice/.test(d.pickBy || '') && !d.tookQuestionAsPick, d.tookQuestionAsPick ? `the QUESTION "${d.tookQuestionAsPick}" was taken as a pick: the page opened ${d.opened}` : d.rightGame ? `opened ${d.opened} (${d.pickBy})` : `wanted ${d.next}, the page opened ${d.opened}`);
  { const f = R.faces || {}, cov = Object.keys(f); add('cover', !cov.length, cov.length ? cov.slice(0, 3).map(k => `${k} at ${f[k][0]} s${f[k][2] ? ' ("' + f[k][2] + '")' : ''}`).join(' | ') : 'nothing on her face or his'); }
  add('clean', !(d.banners || []).length, (d.banners || []).length ? 'red banner: ' + d.banners[0] : 'no banner');
  return C;
}
module.exports = { judgeGame, judgeDoor, detection, CHECKS, PRAISE };
