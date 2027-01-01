"""Step 5: the colours. The Tripo head's colour picture is carried onto HER Face UVs (2048): every texel of her face knows its place on the fitted skin (fit.npz, Y1),
the nearest place on the Tripo surface gives the colour. Where Tripo shows hair, lashes, teeth, eyeball, cloth or the inside of the mouth nothing is taken: those texels are filled from the skin around them.
Far under the hair the old dark under-hair paint stays. The inside of her mouth and everything that is not Face or neck tube (the ankles use this picture too) keep the old picture.
Writes skin.webp into this folder (her own UVs, her finished face: allowed in the repo) and $W/head/out/skin_new.png."""
from common import *; import os, json
import sculpt
from scipy.spatial import cKDTree
from scipy import ndimage as ndi
WH = '/dev/shm/nw/head/'; HERE = os.path.dirname(os.path.abspath(__file__)); S = 2048
M = sculpt.Model(WH + 'm/nova', ['Face', 'FaceParts']); f = np.load(WH + 'fit.npz'); rz = np.load(WH + 'rest.npz'); tp = np.load(WH + 'tp.npz'); TX, TFc, cls, Tuv_ = tp['X'].astype(float), tp['F'], tp['cls'], tp['uv'].astype(float)
Y = f['Y1'][M.wi]; vis = f['vis'][M.wi]; inside = rz['inside'][M.wi]; NY = M.wnormals(f['Y1'])[M.wi]
old = np.asarray(Image.open(WH + 'm/nova/tex_skin_color.webp').convert('RGB'), np.float32) / 255
# ---- her texels -> places on her fitted skin
fid, bar, _ = rast(uv * S, np.zeros(len(uv)), F, S, S); m = fid >= 0; ff = F[fid[m]]; b = bar[m].astype(float); pos = (Y[ff] * b[:, :, None]).sum(1); nor = (NY[ff] * b[:, :, None]).sum(1); t_in = inside[ff].all(1); print('texels on the face', m.sum())
# ---- samples on the Tripo surface near her skin, with colour and class
ty = cKDTree(f['Y1']); cen = TX[TFc].mean(1); near = ty.query(cen, distance_upper_bound=.012)[0] < .012; Tn = TFc[near]; a_ = np.linalg.norm(np.cross(TX[Tn[:, 1]] - TX[Tn[:, 0]], TX[Tn[:, 2]] - TX[Tn[:, 0]]), axis=1) / 2
rng = np.random.default_rng(1); cnt = np.maximum(1, np.round(a_ / a_.sum() * 3.2e6).astype(int)); ti = np.repeat(np.arange(len(Tn)), cnt); r1 = np.sqrt(rng.random(len(ti))); r2 = rng.random(len(ti)); bc = np.stack([1 - r1, r1 * (1 - r2), r1 * r2], 1)
sp = (TX[Tn[ti]] * bc[:, :, None]).sum(1).astype(np.float32); su = (Tuv_[Tn[ti]] * bc[:, :, None]).sum(1); sc_ = cls[Tn].max(1)[ti]; fnT = np.cross(TX[Tn[:, 1]] - TX[Tn[:, 0]], TX[Tn[:, 2]] - TX[Tn[:, 0]]); fnT /= np.maximum(np.linalg.norm(fnT, axis=1), 1e-12)[:, None]; print('Tripo samples', len(sp))
tree = cKDTree(sp); d, j = tree.query(pos.astype(np.float32), workers=2); col = tex(timg, su[j])[:, :3]; c = sc_[j]; agree = (nor * fnT[ti[j]]).sum(1)
from scipy.sparse.csgraph import dijkstra
lg_ = dijkstra(M.G, indices=f['lidv'][:136], min_only=True, limit=.02); lg_ = np.where(np.isfinite(lg_), lg_, 9.)[M.wi]; rimd = (lg_[ff] * b).sum(1)   # [round 2] within 4 mm of her lid edge nothing is taken (the Tripo lashes smear brown there): skin colour from around fills it
lipz = (rz['m'][M.wi][ff] * b).sum(1); good = (c == 0) & (d < .0035) & (agree > .2) & ~t_in & ~((lipz > .05) & (col.max(1) < .5)) & (rimd > float(os.environ.get('RIMPX', .004)))
skl = np.median(col[good & (rimd > .02)].mean(1)); good &= ~((rimd < .016) & (col.mean(1) < .84 * skl))   # [round 3] round the eyes no colour darker than plain skin is taken: the Tripo head has lower lashes PAINTED on the skin, they came out as a brown hatch under the outer eye corner   # round the lips no dark colour is taken (shade between teeth and lip)
# under the hair: the nearest Tripo surface is hair
hairy = (c == 1) & (d < .02)
img = np.zeros((S, S, 3), np.float32); ok = np.zeros((S, S), bool); hz = np.zeros((S, S), bool); ins = np.zeros((S, S), bool); img[m] = col; ok[m] = good; hz[m] = hairy; ins[m] = t_in
dist = np.full((S, S), 9., np.float32); dist[m] = d
# ---- fill what was not taken: nearest taken colour, then soften inside the filled part only
ok = ndi.binary_erosion(ok, iterations=5)   # one texel ring back from every edge: no hair or lash colour creeps in
_, (iy, ix) = ndi.distance_transform_edt(~ok, return_indices=True); fill = img[iy, ix]; w = (~ok).astype(np.float32); dd = ndi.distance_transform_edt(~ok)
blur = fill.copy()
for sg in (3, 8, 20):
    g = cv2.GaussianBlur(blur, (0, 0), sg); k = np.clip(dd / (sg * 1.5), 0, 1)[..., None]; blur = blur * (1 - k) + g * k
new = np.where(ok[..., None], img, blur)
# ---- far under the hair the old dark paint stays (it hides gaps between locks); the first centimetre behind the hairline is skin
isd = (old.mean(2) < .3) & m; far = ndi.binary_erosion(isd, iterations=int(os.environ.get('HAIRPX', 45))); farw = cv2.GaussianBlur(far.astype(np.float32), (0, 0), 12)[..., None]   # [round 3] today's dark paint under the hair stays, from 6 mm behind TODAY's hairline on (today's hair must still hide the scalp; in front of that: skin)
new = new * (1 - farw) + old * farw
# ---- the inside of the mouth keeps the old picture, with a soft edge
iw = cv2.GaussianBlur(ins.astype(np.float32), (0, 0), 2)[..., None]; new = new * (1 - iw) + old * iw
# ---- neck tube and ankles read ONE small colour patch in the corner of the picture (uv .992, .987 to .998): it gets the skin tone from under the chin, so neck and face match (the neck's own point colours shade it)
Nuv = A('Neck', 'uv.f32', 2); chin = m.copy(); chin[m] = good & (pos[:, 1] < pos[:, 1].min() + .03) & (pos[:, 2] < .05); tone = np.median(img[chin], 0) if chin.sum() > 500 else np.median(img[ok], 0)
x0, y0 = int(Nuv[:, 0].min() * S) - 6, int(Nuv[:, 1].min() * S) - 6; patch = np.zeros((S, S), bool); patch[y0:, x0:] = True; print('neck tone', tone.round(3), 'old', old[patch].mean(0).round(3), 'patch texels', patch.sum(), 'of them on the face', (patch & m).sum())
mask = m & ~patch; out = old.copy()
# ---- tone: her skin paint was made for a lighter picture (the old one); the Tripo colours are lifted part of the way to the old level, all colour differences inside the face are kept
TONE = float(os.environ.get('TONE', .8)); ref = m.copy(); ref[m] = good & (pos[:, 1] > 1.13) & (pos[:, 1] < 1.23) & (np.abs(pos[:, 0]) < .05); mo = np.median(old[ref], 0); mnw = np.median(img[ref], 0); gain = (mo / mnw) ** TONE; print('skin tone median: old picture', mo.round(3), 'Tripo', mnw.round(3), 'gain used', gain.round(3))
gain = gain * np.array([.985, .965, .985]) * np.array([float(v) for v in os.environ.get('PEACH', '1.0,1.03,1.05').split(',')]);  new = np.clip(new * gain, 0, 1); tone = np.clip(tone * gain, 0, 1)   # [round 2] measured on the page against the target picture: forehead, blush and chin within a few percent
# [round 2] a softer blush: where the skin is redder than her plain skin, a part of the extra red is taken out (not on the lips)
BL = float(os.environ.get('BLUSH', .3)); rg0 = np.median(new[ref][:, 0] / new[ref][:, 1]); rb0 = np.median(new[ref][:, 0] / new[ref][:, 2]); lipm = np.zeros((S, S), np.float32); lipm[m] = lipz; lipm = cv2.GaussianBlur(lipm, (0, 0), 4); k_ = (1 - np.clip(lipm * 6, 0, 1)) * BL
new[..., 1] *= np.maximum(new[..., 0] / np.maximum(new[..., 1], 1e-3) / rg0, 1) ** k_; new[..., 2] *= np.maximum(new[..., 0] / np.maximum(new[..., 2], 1e-3) / rb0, 1) ** k_; new = np.clip(new, 0, 1)
# ---- her own freckles (the target picture has them, the Tripo paint does not): the fine dark dots of the old picture, laid over the new one on nose and cheeks
fr = np.clip(old / np.maximum(cv2.GaussianBlur(old, (0, 0), 9), 1e-3), .55, 1.); fr = np.where(fr.min(2, keepdims=True) < .965, fr, 1.); yy, xx = np.mgrid[0:S, 0:S] / S; box = np.clip((xx - .22) / .04, 0, 1) * np.clip((.78 - xx) / .04, 0, 1) * np.clip((yy - .555) / .02, 0, 1) * np.clip((.70 - yy) / .02, 0, 1)
new = new * (1 + (fr - 1) * box[..., None] * float(os.environ.get('FRECK', 1.6)))
# [round 5] the lip paint stays inside HER lips: the Tripo lower lip is tall, on her mouth it read as a flat pink slab. Pink that lies outside the lips of today's picture is turned to the skin colour round it
lipm2 = np.zeros((S, S), np.float32); lipm2[m] = lipz; zone = cv2.GaussianBlur(lipm2, (0, 0), 6) > .02; org = old[..., 0] / np.maximum(old[..., 1], 1e-3); oldlip = cv2.GaussianBlur(((org > 1.22 * np.median(org[ref])) & zone).astype(np.float32), (0, 0), 3) > .35; oldlip = ndi.binary_dilation(oldlip, iterations=int(os.environ.get('LIPGROW', 4)))
nrg = new[..., 0] / np.maximum(new[..., 1], 1e-3); pink = zone & ~oldlip & (nrg > 1.12 * np.median(nrg[ref])) & m & ~ins; skl_ = cv2.GaussianBlur(np.where((zone & ~pink & ~oldlip & m)[..., None], new, 0), (0, 0), 18) / np.maximum(cv2.GaussianBlur((zone & ~pink & ~oldlip & m).astype(np.float32), (0, 0), 18), 1e-3)[..., None]
kp = cv2.GaussianBlur(pink.astype(np.float32), (0, 0), 2.5)[..., None] * float(os.environ.get('LIPCLEAN', .85)); new = np.where(skl_.sum(2, keepdims=True) > .2, new * (1 - kp) + skl_ * kp, new); print('lip paint: today lip texels', oldlip.sum(), 'pink outside them turned to skin', pink.sum())
# [round 4] brows a little lighter and thinner with a soft edge, as the target: the dark brow paint is mixed toward the skin round it, more at its rim
lumn = new.mean(2); skb = cv2.GaussianBlur(np.where((lumn > .55)[..., None], new, 0), (0, 0), 25) / np.maximum(cv2.GaussianBlur((lumn > .55).astype(np.float32), (0, 0), 25), 1e-3)[..., None]
brow = (lumn < .72 * skb.mean(2)) & m & (yy > .36) & (yy < .475) & (xx > .12) & (xx < .88); brow = ndi.binary_opening(brow, iterations=2); core = ndi.binary_erosion(brow, iterations=int(os.environ.get('BROWTHIN', 3)))
kb = cv2.GaussianBlur(brow.astype(np.float32) * float(os.environ.get('BROWRIM', 0.)) - core.astype(np.float32) * (float(os.environ.get('BROWRIM', 0.)) - float(os.environ.get('BROWLIGHT', 0.))), (0, 0), 2.5)[..., None]; new = new * (1 - np.clip(kb, 0, 1)) + skb * np.clip(kb, 0, 1); print('brow texels', brow.sum(), 'core', core.sum())
# texels just outside the triangles get the nearest colour (no seam lines), the rest of the picture is the old one
_, (iy, ix) = ndi.distance_transform_edt(~mask, return_indices=True); grow = ndi.binary_dilation(mask, iterations=6); out[grow] = new[iy, ix][grow]; out[patch] = old[patch]   # [round 3] the corner patch stays as it was (the ankles read it); the neck gets its tone through its own point colours (build.py)
np.save(HERE + '/necktint.npy', (tone / np.maximum(old[patch].mean(0), 1e-3)).astype(np.float32)); print('neck tint (point colours times)', (tone / old[patch].mean(0)).round(3))
Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).save(WH + 'out/skin_new.png')
q = int(os.environ.get('Q', 84)); Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).save(HERE + '/skin.webp', quality=q, method=6); print('skin.webp', os.path.getsize(HERE + '/skin.webp') // 1024, 'KB (old picture %d KB)' % (os.path.getsize(WH + 'm/nova/tex_skin_color.webp') // 1024), ' taken from Tripo: %.0f %% of the face texels' % (100 * good.mean()))
dbg = out.copy(); dbg[m & ~ok] = dbg[m & ~ok] * .6 + np.array([0, .4, .4]); Image.fromarray((np.clip(dbg[::2, ::2], 0, 1) * 255).astype(np.uint8)).save(WH + 'out/skin_dbg.jpg', quality=85)
np.savez_compressed(WH + 'bake.npz', d=dist[::2, ::2], ok=ok[::2, ::2])
