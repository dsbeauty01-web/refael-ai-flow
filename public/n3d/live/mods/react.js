/* REACT add-on (27 Dec 2026). Page json: "mods": [..., "alive", "react"], optional "react": { gaze, grin, almost, joy, attend }.
   Her live answer to what the camera just saw, in the same instant, driven only by the games' events (live/mods/README.md):
     cue {part}    her eyes and head go to that part of YOU (down for knees, up for the head) for a moment: "that one, now"
     lift {grade}  a quick grin with the cheeks, brows pop on PERFECT (the nod itself is alive.js)
     near {part}   the "almost" face: soft brows, a small smile, a tiny forward tilt. Never a frown, never a head shake.
     streak {n}    joy grows with the row: a wider smile, and a small bounce of the shoulders on the beat from four in a row
     still {part}  the player stopped: she leans in and looks, curious, eyes a little wide
     lost / found  she looks for the player; relief when they are back
   Additive only, after the pose (like alive.js): no new voice lines, no pictures, no draw calls. Truth gate: every reaction has an event behind it.
   Sizes are look choices judged on stills (tools/n3d/cues). Debug: window.REACT. */
export async function make(API) {
  const { T, B, mo, on, CFG } = API, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), PI = Math.PI;
  const O = Object.assign({ gaze: 1, grin: 1, almost: 1, joy: 1, attend: 1 }, CFG.react), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const F = () => API.faces[0], get = n => { const f = F(), i = f && f.morphTargetDictionary[n]; return i === undefined ? 0 : f.morphTargetInfluences[i]; }, add = (n, v) => mo(n, cl(get(n) + v, 0, 1.2));
  const q = new T.Quaternion(), wq = new T.Quaternion(), pq = new T.Quaternion(), e = new T.Euler();
  const rot = (n, x, y, z) => { const b = B[n]; if (!b || !(x || y || z)) return; b.getWorldQuaternion(wq); b.parent.getWorldQuaternion(pq); q.setFromEuler(e.set(x, y, z, 'YXZ')); b.quaternion.copy(pq.invert().multiply(wq.premultiply(q))); b.updateMatrixWorld(true); };
  const GAZE = { knees: -.55, hips: -.34, ribs: -.14, shoulders: .04, head: .26 };          // how far down (-) or up (+) the part is on the player
  const S = { t: 0, gaze: 0, gy: 0, grin: 0, grinA: 0, almost: 0, joy: 0, joyT: 0, attend: 0, attendT: 0, relief: 0, frozen: false, log: [] };
  const note = (k, d) => { S.log.push([+S.t.toFixed(2), k, d || '']); if (S.log.length > 80) S.log.shift(); };
  window.REACT = S;
  on('freeze', () => { S.frozen = true; }); on('held', () => { S.frozen = false; });
  on('cue', d => { S.gaze = 1; S.gy = GAZE[d && d.part] ?? 0; S.attendT = 0; note('cue', d && d.part); });
  on('lift', d => { S.grin = 1; S.grinA = d && d.grade === 'perfect' ? 1 : d && d.grade === 'good' ? .75 : .55; S.attendT = 0; S.almost = 0; note('lift', d && d.grade); });
  on('near', d => { if (S.almost < .2) { S.almost = 1; note('near', d && d.part); } });
  on('streak', d => { S.joyT = d ? cl(d.n / 8) : 0; if (d && d.n) note('streak', d.n); });
  on('still', d => { S.attendT = 1; note('still', d && d.part); });
  on('lost', d => { S.attendT = 1; note('lost', d && d.part); }); on('found', d => { S.attendT = 0; S.relief = 1; note('found', d && d.part); });
  on('step', () => { S.joyT = 0; S.attendT = 0; }); on('win', () => { S.joyT = 1; });
  return {
    after(dt) {
      if (!F() || !API.started) return; S.t += dt; const k = r => 1 - Math.exp(-dt * r);
      S.gaze = Math.max(0, S.gaze - dt / 1.1); S.grin = Math.max(0, S.grin - dt / .7); S.almost = Math.max(0, S.almost - dt / .9); S.relief = Math.max(0, S.relief - dt / 1.5);
      S.joy += (S.joyT - S.joy) * k(S.joyT > S.joy ? 2.5 : .6); S.attend += (S.attendT - S.attend) * k(S.attendT ? 3 : 5); if (S.attendT) S.attendT = Math.max(0, S.attendT - dt / 5);   // she does not stare for ever
      if (S.frozen) return;
      const gz = Math.sin(cl(S.gaze * 1.6) * PI / 2) * O.gaze, gr = Math.sin(cl(S.grin) * PI) * S.grinA * O.grin, al = Math.sin(cl(S.almost) * PI) * O.almost, joy = S.joy * O.joy, at = S.attend * O.attend;
      /* face */
      if (gr > .01) { add('smileSoft', gr * .55); add('cheekSquintLeft', gr * .4); add('cheekSquintRight', gr * .4); if (S.grinA > .9) { add('browOuterUpLeft', gr * .45); add('browOuterUpRight', gr * .45); add('eyeWideLeft', gr * .2); add('eyeWideRight', gr * .2); } }
      if (al > .01) { add('browInnerUp', al * .5); add('smileSoft', al * .55); add('cheekSquintLeft', al * .2); add('cheekSquintRight', al * .2); add('eyeWideLeft', al * .12); add('eyeWideRight', al * .12); }
      if (joy > .02) { add('smileSoft', joy * .4); add('cheekSquintLeft', joy * .25); add('cheekSquintRight', joy * .25); }
      if (at > .02) { add('eyeWideLeft', at * .35); add('eyeWideRight', at * .35); add('browInnerUp', at * .3); add('browOuterUpLeft', at * .25); add('browOuterUpRight', at * .25); }
      if (S.relief > .01) add('smileSoft', S.relief * .35);
      /* eyes to the part that just lit */
      const y = gz * S.gy * .9; if (Math.abs(y) > .01) { const v = get('eyeLookUpLeft') - get('eyeLookDownLeft') + y; for (const s of ['Left', 'Right']) { mo('eyeLookUp' + s, cl(v)); mo('eyeLookDown' + s, cl(-v)); } }
      if (calm) return;
      /* head and body */
      const beat = API.beat ? Math.max(0, Math.cos(API.beat() * 2 * PI)) : 0;
      const hx = -gz * S.gy * .16 + al * .05 + at * .06 - gr * .02, hz = al * .05;                 // x + = chin down
      rot('Neck', hx * .4, 0, hz * .3); rot('Head', hx * .6, 0, hz * .7);
      const ln = at * .055 + al * .02; if (ln) { rot('Spine', ln, 0, 0); rot('Spine1', ln * .5, 0, 0); }
      if (joy > .45) { const bn = (joy - .45) * beat * .05; rot('LeftShoulder', 0, 0, bn); rot('RightShoulder', 0, 0, -bn); }
    }
  };
}
