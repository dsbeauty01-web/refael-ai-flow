/* PALS add-on (28 Dec 2026, "alive" lane). Page json: "mods": [..., "fx", "pals", ...], optional "pals": { ...numbers below }.
   Nova's two room friends, original designs built here in code (no model file, no picture, no borrowed asset):
   POM, a cream rabbit with a yellow scarf, and MOG, a small green monster with two eyes of different size, cream horns and a purple tuft.
   They LIVE: breathe, blink, look around, twitch an ear, scratch, hop in place, bounce on the beat, look at the player and at Nova when she talks.
   They CHEER only for what the game measured (events lift, streak, stepdone, win, held good, level) or on demand; they are never sad
   (a miss = a friendly nod), they hold still in a freeze, and they sleep when nobody is there (before the start, player gone, page paused).
   On demand: API.cheer('big' | 'small' | 'clap' | 'wave' | 'party'), the event `cheer {kind}`, or window.PALS.cheer().
   Place: "at": [x, z] on the floor of the room (world metres), or "px": [x, y, height] in parts of her picture + "z" (the door: they peek in at the bottom corners).
   Cost: 2 draw calls (one skinned mesh each, about 4,700 triangles each) + 1 for the two floor shadows. No shadow-map pass. Paper comes from fx.js (API.fx.paper).
   Every size and timing is a look choice judged on stills and films in /dev/shm/out (28 Dec 2026). */
export async function make(API) {
  const { T, scene, cam, on, CFG, Q, sm, pl } = API, PI = Math.PI, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, LITE = Q.get('lite') === '1';
  const O = Object.assign({ size: .56, sleep: 12, lift: 1.3, rabbit: { at: [-.63, -1.0] }, monster: { at: [.6, -1.05] } }, CFG.pals);
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = x => { x = cl(x); return x * x * (3 - 2 * x); }, bell = x => Math.sin(PI * cl(x)), ez = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

  /* ---------- one mesh per friend: every part is glued to one bone (a tiny skeleton), colours sit in the points ---------- */
  function builder() {
    const P = [], N = [], C = [], SI = [], I = [], m = new T.Matrix4(), nm = new T.Matrix3(), v = V(), col = new T.Color(), q = new T.Quaternion(), e = new T.Euler();
    return {
      add(geo, hex, bone, pos, scl = [1, 1, 1], rot = [0, 0, 0]) {
        const base = P.length / 3, p = geo.attributes.position, n = geo.attributes.normal; m.compose(V(...pos), q.setFromEuler(e.set(...rot)), V(...scl)); nm.getNormalMatrix(m); col.set(hex);
        for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); C.push(col.r, col.g, col.b); SI.push(bone, 0, 0, 0); }
        if (geo.index) for (const i of geo.index.array) I.push(base + i); else for (let i = 0; i < p.count; i++) I.push(base + i); geo.dispose();
      },
      done() { const g = new T.BufferGeometry(), n = P.length / 3, w = new Float32Array(n * 4); for (let i = 0; i < n; i++) w[i * 4] = 1;
        g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
        g.setAttribute('skinIndex', new T.Uint16BufferAttribute(SI, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(w, 4)); g.setIndex(I); return g; }
    };
  }
  const sph = (r = 1, w = 12, h = 8) => new T.SphereGeometry(r, w, h), cone = (r, h, w = 8) => new T.ConeGeometry(r, h, w), cap = (r, l) => new T.CapsuleGeometry(r, l, 3, 8);
  /* bones: 0 root, 1 body, 2 head, 3 ear/horn L, 4 ear/horn R, 5 eye L, 6 eye R, 7 mouth, 8 arm L (+x), 9 arm R, 10 foot L, 11 foot R, 12 tail */
  const PARENT = [-1, 0, 1, 2, 2, 2, 2, 2, 1, 1, 0, 0, 1];
  const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .78, metalness: 0 }); mat.envMapIntensity = .7;
  mat.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight += diffuseColor.rgb * pow(1. - saturate(dot(normalize(normal), normalize(vViewPosition))), 2.4) * .5;\n#include <opaque_fragment>'); };   /* a soft light edge = reads as plush */
  function rig(geo, piv, height) {
    const bones = piv.map(() => new T.Bone()); piv.forEach((p, i) => { const a = PARENT[i] < 0 ? [0, 0, 0] : piv[PARENT[i]]; bones[i].position.set(p[0] - a[0], p[1] - a[1], p[2] - a[2]); if (PARENT[i] >= 0) bones[PARENT[i]].add(bones[i]); });
    const mesh = new T.SkinnedMesh(geo, mat); mesh.add(bones[0]); mesh.updateMatrixWorld(true); mesh.bind(new T.Skeleton(bones)); mesh.frustumCulled = false; mesh.castShadow = false; mesh.receiveShadow = false;
    const g = new T.Group(); g.add(mesh); scene.add(g); return { g, b: bones, rest: bones.map(b => b.position.clone()), H: height };
  }
  function rabbit() {
    const B = builder(), CR = '#fff0dc', WH = '#ffffff', PK = '#ff9dbb', DK = '#2a1a33';
    B.add(sph(.24, 18, 12), CR, 1, [0, .27, 0], [1, 1.08, .92]); B.add(sph(.17, 14, 10), WH, 1, [0, .25, .095], [1, 1.05, .8]);
    B.add(new T.TorusGeometry(.15, .04, 8, 18), '#ffc93f', 1, [0, .445, .01], [1, 1, 1], [PI / 2, 0, 0]); B.add(sph(.05, 8, 6), '#ffc93f', 1, [.1, .40, .15], [1, 1.3, .7], [0, 0, .5]); B.add(sph(.045, 8, 6), '#f5b52a', 1, [.03, .39, .165], [1, 1.2, .7], [0, 0, -.4]);
    B.add(sph(.075, 10, 8), WH, 12, [0, .2, -.235]);
    B.add(sph(.215, 20, 14), CR, 2, [0, .62, .02], [1.08, .95, 1]); B.add(sph(.05, 8, 6), '#ffb3c7', 2, [.135, .565, .165], [1, .7, .45]); B.add(sph(.05, 8, 6), '#ffb3c7', 2, [-.135, .565, .165], [1, .7, .45]);
    B.add(sph(.075, 12, 8), WH, 2, [0, .565, .19], [1.25, .8, .7]); B.add(sph(.026, 8, 6), '#ff7fa5', 2, [0, .6, .245], [1.2, .9, 1]); B.add(new T.BoxGeometry(.03, .024, .01), WH, 2, [0, .542, .246]);
    B.add(sph(.024, 10, 6), '#5a2a3a', 7, [0, .54, .236], [1.1, .6, .45]);
    for (const s of [1, -1]) { const b = s > 0 ? 5 : 6; B.add(sph(.047, 12, 8), DK, b, [s * .094, .652, .182], [1, 1.2, .6]); B.add(sph(.017, 6, 5), WH, b, [s * .094 + .014, .674, .212]);
      const e = s > 0 ? 3 : 4; B.add(sph(1, 12, 10), CR, e, [s * .09, .99, -.01], [.062, .205, .036]); B.add(sph(1, 10, 8), PK, e, [s * .09, .98, .015], [.036, .155, .02]);
      B.add(sph(1, 10, 8), CR, s > 0 ? 8 : 9, [s * .235, .27, .05], [.055, .11, .055]); B.add(sph(1, 10, 6), CR, s > 0 ? 10 : 11, [s * .11, .045, .08], [.078, .052, .125]); B.add(sph(1, 6, 4), PK, s > 0 ? 10 : 11, [s * .11, .04, .195], [.04, .03, .02]); }
    return rig(B.done(), [[0, 0, 0], [0, .06, 0], [0, .44, 0], [.09, .8, 0], [-.09, .8, 0], [.094, .652, .182], [-.094, .652, .182], [0, .545, .236], [.2, .37, .03], [-.2, .37, .03], [.11, .04, .02], [-.11, .04, .02], [0, .2, -.2]], 1.19);
  }
  function monster() {
    const B = builder(), G = '#7fd65c', G2 = '#56b23c', BL = '#cdf291', WH = '#ffffff', DK = '#2a1a33', HN = '#fff0c8', PU = '#9b6bff';
    B.add(sph(.3, 22, 16), G, 1, [0, .36, 0], [1, 1.12, .9]); B.add(sph(.2, 14, 10), BL, 1, [0, .27, .125], [1, 1, .72]);
    for (const [x, y, z, r] of [[.2, .56, .1, .05], [-.24, .4, .08, .042], [.25, .3, -.05, .05], [-.12, .6, -.14, .055], [.06, .22, -.24, .05], [-.22, .22, -.1, .04]]) B.add(sph(r, 8, 6), G2, 1, [x, y, z], [1, 1, .5], [0, Math.atan2(x, z), 0]);
    for (const [x, r] of [[-.05, -.35], [0, 0], [.05, .35]]) B.add(cone(.03, .11, 6), PU, 1, [x, .725, 0], [1, 1, 1], [0, 0, -r]);
    B.add(cone(.07, .16, 8), G2, 12, [0, .13, -.29], [1, 1, 1], [-1.9, 0, 0]);
    for (const s of [1, -1]) { const b = s > 0 ? 5 : 6, r = s > 0 ? .088 : .07, c = [s * (s > 0 ? .105 : .11), s > 0 ? .5 : .49, s > 0 ? .2 : .215]; B.add(sph(r, 14, 10), WH, b, c); B.add(sph(r * .5, 10, 8), DK, b, [c[0], c[1], c[2] + r * .72], [1, 1, .55]); B.add(sph(r * .16, 6, 5), WH, b, [c[0] + r * .2, c[1] + r * .22, c[2] + r * .98]);
      B.add(cone(.048, .14, 8), HN, s > 0 ? 3 : 4, [s * .15, .7, 0], [1, 1, 1], [0, 0, -s * .35]);
      B.add(cap(.036, .17), G, s > 0 ? 8 : 9, [s * .315, .3, .02], [1, 1, 1], [0, 0, s * .25]); B.add(sph(.055, 10, 8), G, s > 0 ? 8 : 9, [s * .35, .175, .03]);
      B.add(sph(1, 10, 6), G2, s > 0 ? 10 : 11, [s * .14, .045, .07], [.105, .052, .15]); }
    B.add(sph(.1, 14, 8), '#3a1438', 7, [0, .325, .262], [1.25, .42, .3]); B.add(sph(.05, 8, 6), '#ff7fa5', 7, [.01, .3, .272], [1.2, .5, .3]); B.add(cone(.022, .045, 4), WH, 2, [-.05, .335, .29], [1, 1, .6], [PI, 0, 0]);
    return rig(B.done(), [[0, 0, 0], [0, .06, 0], [0, .36, 0], [.15, .64, 0], [-.15, .64, 0], [.105, .5, .2], [-.11, .49, .215], [0, .335, .262], [.27, .4, 0], [-.27, .4, 0], [.14, .04, .02], [-.14, .04, .02], [0, .15, -.24]], .79);
  }
  const mk = (kind, r, conf, i) => Object.assign(r, { kind, conf, i, t: i * 3.7, ph: i * 2.1, act: null, aT: 0, aD: 1, aN: 1, aP: 1, aV: 0, pri: 0, next: 1.5 + i * 1.3, blinkT: -9, nextBlink: 1 + i, yaw: 0, hy: 0, hp: 0, y: 0, py: 0, ear: 0, sleep: 1, lastCheer: -9, later: null, pos: V(), k: 1, lookNova: 0, wide: 0 });
  const pals = [mk('rabbit', rabbit(), O.rabbit, 0), mk('monster', monster(), O.monster, 1)];

  /* two soft floor shadows, one draw call */
  const btex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.5, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
  const sh = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-PI / 2), new T.MeshBasicMaterial({ map: btex, color: 0x2a1238, transparent: true, opacity: .42, depthWrite: false }), 2); sh.frustumCulled = false; sh.renderOrder = 1; scene.add(sh); const M = new T.Matrix4(), Q1 = new T.Quaternion(), S1 = V();

  /* ---------- what they do ---------- */
  const S = { t: 0, frozen: false, party: 0, idle: 0, started: false, log: [], away: false }, note = k => { S.log.push([+S.t.toFixed(1), k]); if (S.log.length > 80) S.log.shift(); };
  const DUR = { cheer: .78, clap: 1.0, wave: 1.5, look: 1.8, twitch: .5, scratch: 1.4, hop: .5, spin: .8, wake: 1.0, nod: .8, lean: .9, dance: 7 }, PRI = { look: 1, twitch: 1, scratch: 1, hop: 1, nod: 2, lean: 2, wave: 2, clap: 2, wake: 3, cheer: 3, spin: 3, dance: 4 };
  function act(p, name, o = {}) { if (S.frozen) return false; const pr = PRI[name] || 1; if (p.act && pr < p.pri && p.aT < p.aD) return false; p.act = name; p.aT = 0; p.aN = o.n || 1; p.aD = (o.d || DUR[name]) * p.aN; p.aP = o.p || 1; p.aV = o.v || 0; p.pri = pr; p.sleepHold = 0; return true; }
  const later = (p, delay, name, o) => { p.later = { at: S.t + delay, name, o }; };
  const awake = () => { S.idle = 0; };
  function both(name, o = {}, gap = .14) { awake(); pals.forEach((p, i) => later(p, .06 + i * gap + Math.random() * .08, name, o)); }
  const paper = (p, n, pw = 1) => { if (!calm && !LITE && API.fx && API.fx.paper) API.fx.paper(p.pos.x, p.pos.y + p.H * p.k * .9, p.pos.z + .05, n, pw); };
  function cheer(kind = 'big') { note('cheer ' + kind); if (kind === 'party') return party(5); if (kind === 'wave' || kind === 'clap') return both(kind); if (kind === 'small') return both('cheer', { p: .7 });
    both('cheer', { n: 2, p: 1.1 }); setTimeout(() => pals.forEach(p => paper(p, 8, 1)), 330); }
  function party(sec = 7) { note('party'); awake(); S.party = sec; pals.forEach((p, i) => { later(p, .1 + i * .15, 'cheer', { n: 2, p: 1.2 }); }); }
  API.cheer = cheer; on('cheer', d => cheer(d && d.kind));
  let lead = 0;
  on('start', () => { S.started = true; awake(); pals.forEach((p, i) => { if (p.sleep > .5) { later(p, .25 + i * .35, 'wake'); p.wave = S.t + 1.5 + i * .3; } else later(p, .5 + i * .25, 'wave'); }); });
  on('lift', d => { awake(); const perfect = d && d.grade === 'perfect'; lead ^= 1; pals.forEach((p, i) => { const mine = perfect || i === lead; if (S.t - p.lastCheer < O.lift) { if (mine) later(p, .08, 'hop', { p: .8 }); return; } if (mine) { p.lastCheer = S.t; later(p, .07 + i * .1, 'cheer', { p: perfect ? 1 : .75 }); } else later(p, .2, 'clap', { d: .7 }); }); });
  on('streak', d => { if (d && d.n >= 4 && d.n % 4 === 0) cheer('big'); });
  on('stepdone', () => both('clap')); on('level', () => cheer('big'));
  on('win', () => party(7)); on('done', () => { if (S.party <= 0) both('wave', {}, .3); });
  on('miss', () => { awake(); later(pals[lead ^= 1], .3, 'nod'); });                      // never negative: "go on, try again"
  on('near', () => { awake(); later(pals[lead], .1, 'lean'); });
  on('freeze', () => { S.frozen = true; pals.forEach(p => { p.later = null; }); }); on('held', d => { S.frozen = false; awake(); if (d && d.good) cheer('big'); });
  on('wave', () => both('wave', {}, .25)); on('name', d => { if (d && d.by !== 'session' && d.by !== 'memory') both('cheer', { p: .8 }); }); on('pick', () => both('clap'));
  on('pause', () => { S.away = true; }); on('resume', () => { S.away = false; awake(); });
  window.PALS = { S, pals, cheer, act: (i, n, o) => act(pals[i], n, o), party };

  const A = V(), Bv = V(), Cv = V();
  function place(p) {
    const c = p.conf; if (c.px) { /* a place on the screen: feet at (x, y) of her picture, as tall as `height` of it, `z` metres towards the camera */
      const z = c.z ?? 1.3, ray = (sx, sy, o) => { o.set(sx * 2 - 1, 1 - sy * 2, .5).unproject(cam).sub(cam.position).normalize(); return o.multiplyScalar((z - cam.position.z) / o.z).add(cam.position); };
      ray(c.px[0], c.px[1], p.pos); const h = ray(.5, 0, A).y - ray(.5, 1, Bv).y; p.k = c.px[2] * h / p.H; p.floor = false;
    } else { p.pos.set(c.at[0], 0, c.at[1]); p.k = (c.size || O.size * (p.kind === 'monster' ? .72 : 1)) / p.H; p.floor = true; }
  }
  function live(p, dt) {
    const b = p.b, t = p.t += dt, song = API.song(), beat = API.beat(), talk = API.talking;
    if (p.later && S.t >= p.later.at) { const l = p.later; p.later = null; act(p, l.name, l.o); }
    if (p.wave && S.t >= p.wave) { p.wave = 0; act(p, 'wave'); }
    /* asleep or awake */
    const wantSleep = (!S.started || S.away || S.idle > O.sleep) && !p.act; p.sleep = ez(p.sleep, wantSleep ? 1 : 0, wantSleep ? 1.2 : 5, dt); const sl = ss(p.sleep);
    /* small things by themselves */
    if (!p.act && sl < .3 && t > p.next && !calm) { const r = Math.random(), n = r < .34 ? 'look' : r < .56 ? 'twitch' : r < .72 ? 'scratch' : r < .86 ? 'hop' : 'look'; act(p, n, { v: (Math.random() * 2 - 1) * .8 }); p.next = t + 2.2 + Math.random() * 3.6 + (song ? 2 : 0); }
    if (S.party > 0 && !p.act) act(p, Math.random() < .25 ? 'spin' : 'dance', { d: Math.min(S.party, 1.6 + Math.random()) });
    let y = 0, sq = -.022 * Math.sin(t * 2.1 + p.ph), lean = 0, roll = 0, yawAdd = 0, hy = null, hp = 0, hr = .04 * Math.sin(t * .7 + p.ph), aL = 0, aR = 0, fwd = 0, wav = 0, clap = 0, mouth = .22, eye = 0, earT = 0, tail = 0;
    if (song && sl < .5) { const bt = beat - Math.floor(beat), k = Math.exp(-bt * 5); sq += .075 * k; roll += .07 * Math.sin(beat * PI); aL = aR = .1 + .08 * k; hr += .07 * Math.sin(beat * PI + p.i); mouth = .4; tail = .6; }
    if (talk && !song) p.lookNova = ez(p.lookNova, 1, 3, dt); else p.lookNova = ez(p.lookNova, 0, 2, dt);
    if (p.act) { p.aT += dt; const u = cl(p.aT / p.aD), P = p.aP;
      switch (p.act) {
        case 'cheer': { const uu = (u * p.aN) % 1 || (u >= 1 ? 1 : 0); if (uu < .18) sq += .2 * Math.sin(uu / .18 * PI / 2); else if (uu < .7) { const k = (uu - .18) / .52; y = .42 * P * 4 * k * (1 - k); sq -= .13 * (1 - Math.abs(2 * k - 1)); } else { const k = (uu - .7) / .3; sq += .17 * Math.exp(-k * 4) * Math.cos(k * 9); }
          const up = ss(u / .12) * (1 - ss((u - .88) / .12)); aL = aR = up; wav = Math.sin(t * 24) * .18 * up; mouth = .35 + .65 * up; eye = -.25 * up; tail = 1; hp = -.18 * up; break; }
        case 'clap': { const up = bell(u) ** .4; fwd = up; clap = .5 + .5 * Math.sin(t * 27); y = .05 * Math.abs(Math.sin(u * PI * 4)); mouth = .3 + .5 * up; tail = 1; break; }
        case 'wave': { const up = ss(u / .15) * (1 - ss((u - .85) / .15)); if (p.kind === 'rabbit') aL = up; else aR = up; wav = Math.sin(t * 11.5) * .42 * up; hr += (p.kind === 'rabbit' ? -.14 : .14) * up; mouth = .3 + .4 * up; break; }
        case 'look': hy = p.aV * bell(u) ** .5; hp = -.08 * bell(u); break;
        case 'twitch': earT = Math.sin(u * PI * 3) * .55 * (1 - u); if (u > .3 && u < .5) eye = 1; break;
        case 'scratch': { const up = bell(u) ** .5; if (p.kind === 'rabbit') { aR = .86 * up; hr -= .22 * up; earT = -.3 * up; } else { fwd = .7 * up; clap = .2; } wav = Math.sin(t * 31) * .1 * up; eye = .7 * up; mouth = .15; break; }
        case 'hop': { const k = cl((u - .2) / .6); if (u < .2) sq += .14 * Math.sin(u / .2 * PI / 2); else if (u < .8) y = .16 * P * 4 * k * (1 - k); else sq += .1 * (1 - (u - .8) / .2); mouth = .4; break; }
        case 'spin': yawAdd = 2 * PI * ss(u); y = .2 * 4 * u * (1 - u); aL = aR = .7 * bell(u); mouth = .9; tail = 1; break;
        case 'wake': { const k = bell(u); sq -= .1 * k; aL = aR = k * .9; mouth = k * .9; eye = Math.max(1 - ss(u * 2.2), .5 * k); hp = -.2 * k; break; }
        case 'nod': hp = .24 * Math.sin(u * PI * 2) * (1 - u * .5); mouth = .45; aL = .25 * bell(u); break;
        case 'lean': lean = .2 * bell(u); eye = -.25 * bell(u); mouth = .5; break;
        case 'dance': { const s = Math.sin(beat * PI + p.i * PI); roll += .2 * s; y = .1 * Math.abs(Math.sin(beat * PI)); aL = .55 + .45 * s; aR = .55 - .45 * s; mouth = .85; tail = 1; hr += .12 * s; break; }
      }
      if (p.aT >= p.aD) { p.act = null; p.pri = 0; } }
    /* sleeping: eyes shut, head down, slow big breath, ears low */
    if (sl > .01) { eye = Math.max(eye, sl); hp += .42 * sl; sq += .045 * sl * Math.sin(t * 1.15 + p.ph); mouth = mouth * (1 - sl) + .12 * sl; earT += 0; }
    /* blink */
    if (t > p.nextBlink) { p.blinkT = t; p.nextBlink = t + (Math.random() < .18 ? .3 : 1.6 + Math.random() * 3.4); } const bk = (t - p.blinkT) / .16; if (bk >= 0 && bk < 1) eye = Math.max(eye, Math.sin(bk * PI));
    /* eyes and head: the player (the camera), or Nova while she talks */
    const toCam = Math.atan2(cam.position.x - p.pos.x, cam.position.z - p.pos.z), toNova = Math.atan2(API.root.position.x - p.pos.x, (API.root.position.z + .1) - p.pos.z), nv = p.lookNova * (p.conf.px ? .55 : .8);
    const base = toCam + (pl.seen ? sm.x * .22 : 0), want = hy !== null ? base + hy : base + (toNova - toCam) * nv * (.55 + .45 * Math.sin(t * .31 + p.ph)); p.hy = ez(p.hy, want, 6, dt); p.hp = ez(p.hp, hp + (hy === null && nv > .3 && !p.conf.px ? -.12 : 0), 9, dt);
    /* ears follow late */
    const vy = (y - p.py) / Math.max(dt, 1e-3); p.py = y; p.ear = ez(p.ear, cl(vy * .55, -.9, .9), 9, dt); p.wide = ez(p.wide, eye < 0 ? -eye : 0, 12, dt);
    /* onto the bones */
    const K = p.k; p.g.position.set(p.pos.x, p.pos.y + y * p.H * K, p.pos.z); p.g.scale.setScalar(K); p.yaw = p.hy * .35 + yawAdd; p.g.rotation.y = p.yaw;
    b[1].scale.set(1 + sq * .8, 1 - sq, 1 + sq * .8); b[1].rotation.set(lean, 0, roll);
    b[2].rotation.set(p.hp, p.hy * .65, hr, 'YXZ');
    const sgn = [1, -1]; for (const s of [0, 1]) { const e = b[3 + s], g = sgn[s];
      if (p.kind === 'rabbit') e.rotation.set(-.12 - p.ear * .7 - sl * .5 + (s === 0 ? earT * .3 : 0), 0, -g * (.1 + sl * .55 + Math.max(0, -p.ear) * .5) + (s === 1 ? earT : 0)); else e.rotation.set(0, 0, (s ? earT : -earT) * .4 + p.ear * g * .15);
      const ey = b[5 + s]; ey.scale.set(1 + p.wide * .12, cl(1 - Math.max(0, eye), .07, 1) * (1 + p.wide * .2), 1); if (p.kind === 'monster') ey.rotation.set(p.hp * -.3, (p.hy - toCam) * .5, 0);
      const raise = s ? aR : aL, arm = b[8 + s]; arm.rotation.set(-fwd * 1.25, 0, g * (raise * 2.55 + (raise > .05 ? wav : 0)) - g * fwd * (.25 + clap * .5) + (fwd > .05 ? g * wav : 0));
      b[10 + s].rotation.x = y > .01 ? Math.min(.6, y * 3) : 0; }
    if (p.kind === 'monster') b[7].scale.set(.8 + mouth * .2, .35 + mouth * 1.15, 1); else b[7].scale.set(1 + mouth * .15, .3 + mouth * 1.9, 1); b[12].rotation.y = tail * Math.sin(t * 15) * .45;
  }

  return {
    after(dt) {
      S.t += dt; if (S.party > 0) { const a = Math.floor(S.party); S.party -= dt; if (Math.floor(S.party) !== a && a > 1 && a % 2 === 0) pals.forEach(p => paper(p, 6, 1.1)); }
      /* nobody there, nothing happens: they nod off; anybody or anything wakes them */
      const here = pl.src === 'cam' ? pl.seen : true; if (!here) S.idle += dt; else if (pl.src === 'cam' || API.talking || API.song()) S.idle = 0; else S.idle += dt * .3;
      const lite2 = API.level >= 2 || LITE, skip = lite2 && (S.n = (S.n || 0) + 1) % 2;      // a slow phone: their bones move every second picture
      pals.forEach((p, i) => { place(p); if (S.frozen) { p.g.position.set(p.pos.x, p.pos.y + p.py * p.H * p.k, p.pos.z); p.g.scale.setScalar(p.k); p.b[5].scale.y = p.b[6].scale.y = 1.15; }
        else if (!skip) live(p, lite2 ? dt * 2 : dt); else { p.g.position.x = p.pos.x; p.g.position.z = p.pos.z; p.g.scale.setScalar(p.k); }
        const h = p.py; if (p.floor) { S1.set(.5 * p.k * (1 - h * .8), 1, .34 * p.k * (1 - h * .8)); M.compose(A.set(p.pos.x, .004, p.pos.z + .02), Q1.identity(), S1); } else M.makeScale(0, 0, 0); sh.setMatrixAt(i, M); });
      sh.instanceMatrix.needsUpdate = true;
    }
  };
}
