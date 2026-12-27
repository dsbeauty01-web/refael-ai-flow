// Repaint of the new Nova's colour picture (2048 x 2048), used by fit.mjs when LOOK is set.
// Why: the picture-to-3D maker gave her blood-red eyes with grey whites (one eye darker than the other), a mauve hoodie that melts into the
// lilac room, salmon skin and coral hair. The approved picture (NOVA-new-look.jpg) has brown eyes, a violet hoodie, peach skin, hot pink hair.
// Standalone preview: node paint.mjs in.jpg out.png ['{"hood":0}']
import sharp from 'sharp';

const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), st = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
const hsv = (r, g, b) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0; if (d > 1e-6) h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, mx ? d / mx : 0, mx]; };
const rgb = (h, s, v) => { h = ((h % 360) + 360) % 360 / 60; const i = Math.floor(h), f = h - i, p = v * (1 - s), q = v * (1 - s * f), t = v * (1 - s * (1 - f)); return i === 0 ? [v, t, p] : i === 1 ? [q, v, p] : i === 2 ? [p, v, t] : i === 3 ? [p, q, v] : i === 4 ? [t, p, v] : [v, p, q]; };
/* 1 inside the hue band a..b (degrees, may wrap), fading over e degrees outside */
const band = (h, a, b, e) => { const w = ((b - a) % 360 + 360) % 360, d = ((h - a) % 360 + 360) % 360; return d <= w ? 1 : Math.max(st(e, 0, d - w), st(e, 0, 360 - d)); };

/* the two eyeballs in the picture: centre and iris size in pixels of a 2048 picture (measured from the model, tools/n3d/look/README.md) */
export const EYES = [[1825.8, 129.5, 40.5], [1833.8, 388.6, 40.5]];

/* the openings between the lashes in the face piece of the picture (her right eye, her left eye) */
export const LIDS = [[[1077, 180], [1095, 168], [1118, 160], [1140, 155], [1165, 155], [1190, 160], [1210, 170], [1226, 183], [1237, 197], [1220, 199], [1190, 208], [1165, 209], [1140, 207], [1120, 201], [1106, 194], [1090, 187]],
  [[1455, 185], [1468, 165], [1490, 142], [1515, 137], [1540, 138], [1565, 142], [1590, 150], [1606, 157], [1615, 163], [1613, 170], [1590, 188], [1565, 195], [1540, 198], [1507, 197], [1473, 192]]];

export async function paint(img, o = {}) {
  const { data: D, info } = await sharp(img).removeAlpha().raw().toBuffer({ resolveWithObject: true }), W = info.width, H = info.height, K = W / 2048;
  const O = { hood: -25, hoodSat: 1.5, hoodVal: .96, skin: 7, skinSat: .86, skinVal: 1.03, hair: -8, hairSat: 1.12, hairVal: 1.05, pants: .82, nose: 8, iris: 1.14, eyes: true, ...o };
  /* 1. colours by family. The eye and mouth pieces of the picture are left alone here. */
  const skip = (x, y) => (x > 1650 * K && y < 525 * K) || (x < 840 * K && y > 1835 * K) || (x > 1480 * K && x < 1700 * K && y > 400 * K && y < 700 * K);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (skip(x, y)) continue; const i = (y * W + x) * 3; let r = D[i] / 255, g = D[i + 1] / 255, b = D[i + 2] / 255; const [h, s, v] = hsv(r, g, b);
    const face = x > 1010 * K && x < 1662 * K && y < 428 * K && !(v < .5 && s > .45) /* brows, lashes */;
    const wHood = band(h, 264, 318, 8) * st(.10, .20, s) * st(.20, .34, v), wHair = face ? 0 : band(h, 326, 357, 6) * st(.26, .40, s) * st(.28, .42, v), wSkin = (face ? band(h, 336, 32, 5) : band(h, 0, 32, 5)) * st(.14, .24, s) * st(.50, .66, v), wPants = (1 - st(.10, .20, s)) * st(.14, .22, v) * (1 - st(.52, .64, v));
    const tw = wHood + wHair + wSkin + wPants; if (tw < .004) continue; let R = 0, G = 0, B = 0, c;
    if (wHood) { c = rgb(h + O.hood, cl(s * O.hoodSat + .03), cl(v * O.hoodVal)); R += c[0] * wHood; G += c[1] * wHood; B += c[2] * wHood; }
    if (wHair) { c = rgb(h + O.hair, cl(s * O.hairSat), cl(v * O.hairVal)); R += c[0] * wHair; G += c[1] * wHair; B += c[2] * wHair; }
    if (wSkin) { const pink = face ? st(12, 0, ((h + 180) % 360) - 180) : 0; /* how far into pink: the baked red nose and cheeks are calmed more */ c = rgb(h + O.skin + pink * O.nose, cl(s * O.skinSat * (1 - pink * .22)), cl(v * O.skinVal)); R += c[0] * wSkin; G += c[1] * wSkin; B += c[2] * wSkin; }
    if (wPants) { const l = v * O.pants; R += l * .95 * wPants; G += l * .92 * wPants; B += l * 1.07 * wPants; }
    const k = Math.min(1, tw); D[i] = Math.round(255 * cl(mix(r, R / tw, k))); D[i + 1] = Math.round(255 * cl(mix(g, G / tw, k))); D[i + 2] = Math.round(255 * cl(mix(b, B / tw, k)));
  }
  /* 2. eyes: clean whites (both the same), a warm brown iris a little bigger, dark edge, lighter lower half, and two painted sparkles.
        In the picture, left is the viewer's left and up is up for both eyes, so the big sparkle sits up-left, towards the room's main lamp. */
  if (O.eyes) for (const [ex, ey, er] of EYES) {
    const cx = ex * K, cy = ey * K, ri = er * K * O.iris, R0 = 128 * K;
    for (let y = Math.max(0, Math.floor(cy - R0)); y < Math.min(H, cy + R0); y++) for (let x = Math.max(0, Math.floor(cx - R0)); x < Math.min(W, cx + R0); x++) {
      const dx = x + .5 - cx, dy = y + .5 - cy, d = Math.hypot(dx, dy); if (d > R0) continue; const i = (y * W + x) * 3, e = st(R0, R0 - 6 * K, d), q = d / ri;
      /* white of the eye: bright in the middle, a soft warm grey towards the back */
      const sh = st(1.5, 2.9, q); let c = [mix(.985, .86, sh), mix(.975, .80, sh), mix(.97, .80, sh)];
      if (q < 1.08) { /* iris */
        const up = cl(-dy / ri * .5 + .5), a = Math.atan2(dy, dx), fib = .5 + .5 * Math.sin(a * 37) * Math.sin(a * 11 + 1.3), rim = st(.80, 1.0, q), inner = st(.50, .62, q);
        let ir = [mix(.80, .40, up), mix(.50, .21, up), mix(.24, .10, up)];                          // amber below, deep brown above
        ir = ir.map((v, k) => v * (.90 + .14 * fib * st(.5, .9, q)) * mix(1, .34, rim));                // soft fibres, dark outer edge
        const pu = [.055, .035, .035], pk = 1 - st(.46, .52, q); ir = ir.map((v, k) => mix(v, pu[k], pk));   // pupil
        const ia = 1 - st(1.0, 1.08, q); c = c.map((v, k) => mix(v, ir[k], ia));
        /* sparkles */
        const s1 = 1 - st(.25, .31, Math.hypot(dx + .36 * ri, dy + .40 * ri) / ri), s2 = (1 - st(.10, .15, Math.hypot(dx - .40 * ri, dy - .42 * ri) / ri)) * .8; c = c.map(v => mix(v, 1, Math.max(s1, s2)));
      }
      for (let k = 0; k < 3; k++) D[i + k] = Math.round(mix(D[i + k], 255 * cl(c[k]), e));
    }
  }
  /* 2b. between the lashes the maker left smears of the old iris (dark wedges in the inner corners: she looked cross-eyed).
         Clean fill: dark under the top lashes, soft pink-white below. Outlines measured on the picture (tools/n3d/look/README.md). */
  for (const pg of O.lids || LIDS) { const xs = pg.map(q => q[0] * K), ys = pg.map(q => q[1] * K), x0 = Math.floor(Math.min(...xs)), x1 = Math.ceil(Math.max(...xs)), y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { let inn = false; for (let a = 0, b = pg.length - 1; a < pg.length; b = a++) if ((ys[a] > y) !== (ys[b] > y) && x < (xs[b] - xs[a]) * (y - ys[a]) / (ys[b] - ys[a]) + xs[a]) inn = !inn; if (!inn) continue;
      /* top of the opening above this x */ let top = y; while (top > y0) { let t = false; for (let a = 0, b = pg.length - 1; a < pg.length; b = a++) if ((ys[a] > top - 1) !== (ys[b] > top - 1) && x < (xs[b] - xs[a]) * (top - 1 - ys[a]) / (ys[b] - ys[a]) + xs[a]) t = !t; if (!t) break; top--; }
      const k = st(3 * K, 11 * K, y - top), i = (y * W + x) * 3; D[i] = Math.round(mix(52, 240, k)); D[i + 1] = Math.round(mix(24, 216, k)); D[i + 2] = Math.round(mix(22, 212, k)); } }
  /* 3. small dark marks (the scratch on her sleeve): listed spots are filled with the colour around them */
  for (const [sx, sy, sr] of O.spots || []) { const cx = sx * K, cy = sy * K, r = sr * K; let R = 0, G = 0, B = 0, n = 0; for (let a = 0; a < 48; a++) { const x = Math.round(cx + Math.cos(a / 48 * 6.2832) * r * 1.25), y = Math.round(cy + Math.sin(a / 48 * 6.2832) * r * 1.25); if (x < 0 || y < 0 || x >= W || y >= H) continue; const i = (y * W + x) * 3; R += D[i]; G += D[i + 1]; B += D[i + 2]; n++; }
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) { const d = Math.hypot(x - cx, y - cy); if (d > r || x < 0 || y < 0 || x >= W || y >= H) continue; const i = (y * W + x) * 3, k = st(r, r * .55, d); D[i] = Math.round(mix(D[i], R / n, k)); D[i + 1] = Math.round(mix(D[i + 1], G / n, k)); D[i + 2] = Math.round(mix(D[i + 2], B / n, k)); } }
  return sharp(D, { raw: { width: W, height: H, channels: 3 } }).png().toBuffer();
}

if (process.argv[1] && process.argv[1].endsWith('paint.mjs')) { const fs = await import('fs'), [a, b, j] = process.argv.slice(2); fs.writeFileSync(b, await paint(fs.readFileSync(a), j ? JSON.parse(j) : {})); console.log('painted', b); }
