"""RIOWRAP step 1: TripoSG (MIT, VAST-AI-Research) on a CPU, in three small stages so 8 GB of memory is enough.
python sg_run.py enc NAME IMG_RGBA | den NAME STEPS TOKENS SEED [GUIDE] | dec NAME DEPTH"""
import sys, os, time, numpy as np, torch
sys.path.insert(0, '/home/claude/wrapbig/TripoSG')
Wd = '/home/claude/wrapbig/triposg_w'; O = '/dev/shm/wrap/s1/'; torch.set_num_threads(2); torch.set_grad_enabled(False)
cmd, name = sys.argv[1], sys.argv[2]; BF = torch.bfloat16
def ac(): return torch.autocast('cpu', dtype=BF)
if cmd == 'enc':
    from PIL import Image
    from transformers import Dinov2Model, BitImageProcessor
    im = Image.open(sys.argv[3]).convert('RGBA'); a = np.array(im); ys, xs = np.where(a[..., 3] > 8); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    rgb = a[..., :3].astype(float) / 255; al = a[..., 3:].astype(float) / 255; rgb = (rgb * al + 1 - al)[y0:y1, x0:x1]; h, w = rgb.shape[:2]; p = int(max(w, h) * .1); S = max(w, h) + 2 * p
    C = np.ones((S, S, 3)); C[(S - h) // 2:(S - h) // 2 + h, (S - w) // 2:(S - w) // 2 + w] = rgb; pil = Image.fromarray((C * 255).astype(np.uint8)); pil.save(O + name + '_input.png')
    fe = BitImageProcessor.from_pretrained(Wd + '/feature_extractor_dinov2'); m = Dinov2Model.from_pretrained(Wd + '/image_encoder_dinov2').eval()
    e = m(fe(pil, return_tensors='pt').pixel_values).last_hidden_state; torch.save(e, O + name + '_emb.pt'); print('emb', e.shape)
if cmd == 'den':
    steps, tokens, seed = int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]); g = float(sys.argv[6]) if len(sys.argv) > 6 else 7.0
    from triposg.models.transformers.triposg_transformer import TripoSGDiTModel
    from triposg.schedulers.scheduling_rectified_flow import RectifiedFlowScheduler
    t0 = time.time(); tr = TripoSGDiTModel.from_pretrained(Wd + '/transformer', torch_dtype=BF, low_cpu_mem_usage=True).eval(); print('loaded', time.time() - t0, flush=True)
    # this CPU has no fast half-size maths: keep the weights small (bfloat16) in memory and turn one block at a time to float32 for its own step
    F = torch.float32; import ctypes; trim = ctypes.CDLL('libc.so.6').malloc_trim   # give freed memory back after every block, or the process grows until it is killed
    for n_, m_ in tr.named_children():
        if n_ != 'blocks': m_.to(F)
    for b in tr.blocks:
        b.register_forward_pre_hook(lambda m, a: (m.to(F), None)[1]); b.register_forward_hook(lambda m, a, o: (m.to(BF), trim(0), None)[2])
    sch = RectifiedFlowScheduler.from_pretrained(Wd + '/scheduler'); sch.set_timesteps(steps); e = torch.load(O + name + '_emb.pt').float(); emb = torch.cat([torch.zeros_like(e), e])
    lat = torch.randn((1, tokens, 64), generator=torch.Generator().manual_seed(seed)); start = 0; ck = O + f'{name}_ck.pt'
    if os.path.exists(ck): start, lat = torch.load(ck); print('resume at', start)
    for i, t in enumerate(sch.timesteps):
        if i < start: continue
        t1 = time.time()
        n = tr(torch.cat([lat] * 2), t.expand(2), encoder_hidden_states=emb, return_dict=False)[0].float()
        u, c = n.chunk(2); lat = sch.step(u + g * (c - u), t, lat, return_dict=False)[0].float(); torch.save((i + 1, lat), ck); print(i, float(t), '%.1f s' % (time.time() - t1), flush=True)
    torch.save(lat, O + name + '_lat.pt')
if cmd == 'dec':
    BF = torch.float32; import contextlib; ac = contextlib.nullcontext   # full-size maths is 4 times faster on this CPU
    depth = int(sys.argv[3]); from triposg.models.autoencoders.autoencoder_kl_triposg import TripoSGVAEModel
    from skimage import measure; from scipy import ndimage; import trimesh
    vae = TripoSGVAEModel.from_pretrained(Wd + '/vae', torch_dtype=BF).eval(); lat = torch.load(O + name + '_lat.pt').to(BF); B = 1.005
    z = vae.post_quant(lat); kv = [None]
    def f(P):
        out = []
        for i in range(0, len(P), 40000):
            with ac():
                q = vae.embedder(torch.from_numpy(P[i:i + 40000]).float()[None]).to(BF); r, kv[0] = vae.decoder(z, q, kv[0])
            out.append(r.float().numpy().ravel())
        return np.concatenate(out)
    t0 = time.time(); n = 2 ** 7 + 1; ax = np.linspace(-B, B, n, dtype=np.float32); G = np.stack(np.meshgrid(ax, ax, ax, indexing='ij'), -1).reshape(-1, 3); V = f(G).reshape(n, n, n); print('coarse', n, time.time() - t0, float(V.min()), float(V.max()), flush=True)
    for d in range(8, depth + 1):
        n2 = 2 ** d + 1; up = ndimage.zoom(V, (n2 / n), order=1, grid_mode=False, mode='nearest') if False else None
        ax2 = np.linspace(-B, B, n2, dtype=np.float32); from scipy.interpolate import RegularGridInterpolator
        # points of the finer grid that lie near the surface of the coarser one
        occ = V > 0; band = ndimage.binary_dilation(occ, iterations=3) & ~ndimage.binary_erosion(occ, iterations=3)
        bi = np.kron(band[:-1, :-1, :-1] | band[1:, 1:, 1:], np.ones((2, 2, 2), bool)); bf = np.zeros((n2, n2, n2), bool); bf[:bi.shape[0], :bi.shape[1], :bi.shape[2]] = bi; bf[1:, 1:, 1:] |= bi[:n2 - 1, :n2 - 1, :n2 - 1]
        V2 = RegularGridInterpolator((ax, ax, ax), V, method='linear')(np.stack(np.meshgrid(ax2, ax2, ax2, indexing='ij'), -1).reshape(-1, 3)).reshape(n2, n2, n2).astype(np.float32)
        idx = np.argwhere(bf); P = np.stack([ax2[idx[:, 0]], ax2[idx[:, 1]], ax2[idx[:, 2]]], 1); print('depth', d, 'points', len(P), flush=True); V2[bf] = f(P); V, n, ax = V2, n2, ax2; print('done', d, time.time() - t0, flush=True)
    np.save(O + name + '_vol.npy', V.astype(np.float16)); v, fc, _, _ = measure.marching_cubes(V, 0); v = v / (n - 1) * 2 * B - B
    m = trimesh.Trimesh(v, fc[:, ::-1]); m.export(O + f'sg_{name}.glb'); print('mesh', len(v), len(fc), time.time() - t0)
