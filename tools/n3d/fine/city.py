"""FINE: the city, baked in Blender (free, on the processor). Run: PYTHONPATH=<bpy> python3 city.py LOOK LAYER OUTDIR [width] [samples]
LOOK night | dusk | cloud    LAYER far | mid | near
The camera stands where the camera of the game stands (x .12, y .95, z 3.95, straight ahead). One picture covers x -.5 to +.5 and y -.18 to +.3825 of the view (tangents), so every layer has the same coordinates and only the distance of its card differs.
Writes LOOK-LAYER.npz (combined, emission, alpha, depth, sign, all linear). paint.py turns them into the small pictures of the game. All shapes are made by numbers here: nothing borrowed."""
import bpy, sys, math, random, numpy as np, os
LOOK, LAYER, OUT = sys.argv[1:4]; W = int(sys.argv[4]) if len(sys.argv) > 4 else 2048; SPP = int(sys.argv[5]) if len(sys.argv) > 5 else 64
H = round(W * .5625); R = random.Random({'far': 5, 'mid': 23, 'near': 41}[LAYER]); NIGHT = LOOK in ('night', 'hall')
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
COLS = dict(cyan=(.05, .72, 1), pink=(1, .10, .52), gold=(1, .55, .12), warm=(1, .62, .28), soft=(1, .80, .55), violet=(.42, .20, 1), mint=(.12, 1, .55), white=(.9, .95, 1), coral=(1, .25, .16))
def mat(name, col, rough=.6, metal=0., emit=0., attr=False):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; b = n['Principled BSDF']; b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if attr:
        a = n.new('ShaderNodeAttribute'); a.attribute_name = 'col'; m.node_tree.links.new(a.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = emit; b.inputs['Base Color'].default_value = (.02, .02, .03, 1)
    return m
BODY = [(.20, .15, .42), (.13, .16, .40), (.28, .15, .38), (.12, .20, .38), (.24, .20, .46)] if NIGHT else [(.50, .24, .36), (.36, .22, .42), (.56, .32, .34), (.30, .24, .46), (.48, .30, .44)]
MB = [mat(f'b{i}', c, .55) for i, c in enumerate(BODY)]; MG = mat('glass', (.02, .03, .08) if NIGHT else (.10, .08, .20), .12); ML = mat('lit', (0, 0, 0), .5, 0, 1, True); MT = mat('trim', (.34, .28, .56) if NIGHT else (.66, .42, .46), .4); SG = mat('sign', (0, 0, 0), .5, 0, 1, True); GREEN = mat('leaf', (.05, .22, .18) if NIGHT else (.30, .30, .16), .8)
class Geo:
    def __init__(s): s.v = []; s.f = []; s.c = []
    def quad(s, a, b, c, d, col=(0, 0, 0)): i = len(s.v); s.v += [a, b, c, d]; s.f.append((i, i + 1, i + 2, i + 3)); s.c += [col] * 4
    def poly(s, P, col): i = len(s.v); s.v += P; s.f.append(tuple(range(i, i + len(P)))); s.c += [col] * len(P)
    def box(s, x0, x1, y0, y1, z0, z1, col=(0, 0, 0)):
        p = [(x, y, z) for z in (z0, z1) for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))]; i = len(s.v); s.v += p; s.c += [col] * 8
        s.f += [tuple(i + k for k in q) for q in ((0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7))]
    def put(s, name, m, bevel=0):
        if not s.f: return
        me = bpy.data.meshes.new(name); me.from_pydata(s.v, [], s.f); a = me.color_attributes.new('col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', [x for c in s.c for x in (*c, 1)]); me.materials.append(m); o = bpy.data.objects.new(name, me); S.collection.objects.link(o)
        if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 2; b.limit_method = 'ANGLE'
        return o
body = [Geo() for _ in MB]; glass = Geo(); lit = Geo(); trim = Geo(); dark = Geo(); sign = Geo(); leaf = []
mul = lambda c, k: tuple(x * k for x in c)
def rot(px, py, a, x, y): return (px + x * math.cos(a) - y * math.sin(a), py + x * math.sin(a) + y * math.cos(a))
def tower(cx, cy, w, d, h, st, sc):
    """one house. sc = size of its details. Windows differ in size, warmth and number, most of them are dark"""
    bi = R.randrange(len(MB)); g = body[bi]; warm = R.choices(['warm', 'soft', 'gold', 'cyan', 'pink', 'violet'], [5, 4, 2, 2.2, 1.5, 1.4] if NIGHT else [6, 6, 4, .4, .8, .2])[0]; base = COLS[warm]; on = R.uniform(.10, .36) * (1 if NIGHT else .8); z0 = -6
    def face_front(x0, x1, y, z0_, z1, side=0):
        """windows on a wall that looks at us; side: wall along depth at x0 between y..x1"""
        wd = x1 - x0; ht = z1 - z0_; cw = sc * R.choice([.20, .26, .34, .46]) * (1.5 if st == 2 else 1); ch = sc * R.choice([.26, .34, .44]) * (2.6 if st == 1 else 1); nx = max(1, int(wd / cw)); nz = max(1, int(min(ht, 12 * sc) / ch)); cw = wd / nx; fx = R.choice([.5, .62, .74]); fz = R.choice([.5, .62, .72]) if st != 2 else .5
        for k in range(nz):
            zt = z1 - (k + .18) * ch; row = R.random() < .07; i = 0
            while i < nx:
                n = R.choice([1, 1, 1, 2, 3]) if st == 2 else (2 if R.random() < .06 and i < nx - 1 else 1); n = min(n, nx - i); a = x0 + (i + .5 - fx / 2) * cw; b = x0 + (i + n - .5 + fx / 2) * cw; zb = zt - ch * fz; lit_ = R.random() < (on if not row else .8); e = .012 * sc
                P = [(a, y - e, zb), (b, y - e, zb), (b, y - e, zt), (a, y - e, zt)] if not side else [(y + side * e, a, zb), (y + side * e, b, zb), (y + side * e, b, zt), (y + side * e, a, zt)]
                if side > 0 or not side: pass
                else: P = P[::-1]
                if lit_: k_ = R.choice([.5, .8, 1.2, 2.2]) * (1 if NIGHT else .8); c = COLS['soft'] if R.random() < .22 else base; lit.quad(*P, mul(c, 1.6 * k_)); zc = zb + (zt - zb) * R.uniform(.3, .7); (lit.quad(*[(p[0], p[1] - (0 if side else .003), min(p[2], zc)) for p in P], mul(c, .55 * k_)) if R.random() < .5 and not side else None)
                else: glass.quad(*P)
                i += n
    if st == 3:   # round tower with ribbons of light
        r = w / 2; n = 28; g2 = g
        ring = lambda q, z: [(cx + q * math.cos(2 * math.pi * i / n), cy + q * math.sin(2 * math.pi * i / n), z) for i in range(n)]
        A, B_ = ring(r, z0), ring(r, h)
        for i in range(n): g2.quad(A[i], A[(i + 1) % n], B_[(i + 1) % n], B_[i])
        g2.poly(B_, (0, 0, 0)); z = h - .25 * sc
        while z > h - 11 * sc:
            A, B_ = ring(r * 1.012, z - .2 * sc), ring(r * 1.012, z); seg = R.random() < .3
            for i in range(n):
                if R.random() < (.75 if seg else on * 1.1): lit.quad(A[i], A[(i + 1) % n], B_[(i + 1) % n], B_[i], mul(base, 1.5 if seg else 2))
                else: glass.quad(A[i], A[(i + 1) % n], B_[(i + 1) % n], B_[i])
            z -= .46 * sc
        for q, zz in ((.80, .16), (.55, .34), (.28, .7)):
            A, B_ = ring(r * q, h), ring(r * q * .92, h + zz * sc)
            for i in range(n): trim.quad(A[i], A[(i + 1) % n], B_[(i + 1) % n], B_[i])
            trim.poly(B_, (0, 0, 0))
        return
    parts = [(w, d, h)]
    if st == 4: parts = [(w, d, h * 1.0 - .9 * sc), (w * .74, d * .74, h - .35 * sc), (w * .46, d * .46, h + .25 * sc)]
    elif st == 5: parts = [(w, d, h), (w * .55, d, h + R.uniform(.3, .8) * sc)]
    zl = z0; off = 0
    for j, (pw, pd, ph) in enumerate(parts):
        ox = cx + (R.choice([-1, 1]) * (w - pw) / 2 if st == 5 and j else 0); x0, x1, y0, y1 = ox - pw / 2, ox + pw / 2, cy - pd / 2, cy + pd / 2; g.box(x0, x1, y0, y1, zl, ph)
        t = .035 * sc; trim.box(x0 - t, x1 + t, y0 - t, y1 + t, ph - .02 * sc, ph + .05 * sc); face_front(x0 + .06 * sc, x1 - .06 * sc, y0, max(zl, ph - 12 * sc), ph - .12 * sc)
        sx = x1 if cx < 0 else x0; face_front(y0 + .05 * sc, y1 - .05 * sc, sx, max(zl, ph - 12 * sc), ph - .12 * sc, 1 if cx < 0 else -1); zl = ph
        if st == 1:
            k = x0; n = max(2, int(pw / (.3 * sc)))
            for i in range(n + 1): xx = x0 + pw * i / n; trim.box(xx - .02 * sc, xx + .02 * sc, y0 - .05 * sc, y0, max(z0, ph - 10 * sc), ph)
    top = parts[-1]; zt = top[2]
    if st == 6:   # a dome of light on the roof
        n = 20; r = min(w, d) * .36
        for a in range(5):
            f0, f1 = a * math.pi / 10, (a + 1) * math.pi / 10
            for i in range(n): u0, u1 = 2 * math.pi * i / n, 2 * math.pi * (i + 1) / n; q = lambda f, u: (cx + r * math.cos(f) * math.cos(u), cy + r * math.cos(f) * math.sin(u), zt + r * math.sin(f)); lit.quad(q(f0, u0), q(f0, u1), q(f1, u1), q(f1, u0), mul(COLS['cyan' if NIGHT else 'gold'], .35 + .2 * a))
    for _ in range(R.choice([1, 2, 3])):   # things on the roof
        a, b, q = cx + R.uniform(-.3, .3) * top[0], cy + R.uniform(-.3, .1) * top[1], R.uniform(.06, .16) * sc; trim.box(a - q, a + q, b - q, b + q, zt, zt + q * R.uniform(.8, 2))
    if R.random() < .5: a = cx + R.uniform(-.25, .25) * top[0]; hh = R.uniform(.5, 1.5) * sc; trim.box(a - .014 * sc, a + .014 * sc, cy - .014 * sc, cy + .014 * sc, zt, zt + hh); q = .045 * sc; lit.box(a - q, a + q, cy - q, cy + q, zt + hh, zt + hh + 2 * q, mul(COLS[R.choice(['pink', 'cyan', 'gold'])], 9))
    if R.random() < .34: c = COLS[R.choice(['cyan', 'pink', 'gold', 'violet'] if NIGHT else ['gold', 'coral', 'soft'])]; q = .022 * sc; lit.box(x0 - .05 * sc, x1 + .05 * sc, y0 - .07 * sc, y0 - .045 * sc, zt - q, zt + q, mul(c, 5))
    if R.random() < .3 and LAYER != 'far':
        for _ in range(5): leaf.append((cx + R.uniform(-.4, .4) * top[0], cy - top[1] * .3, zt + .1 * sc, R.uniform(.10, .2) * sc))
# ---- big friendly signs: shapes, no words ----
def shape(kind, n=40):
    T = 2 * math.pi
    if kind == 'star': return [[(math.sin(i * T / 10) * (1 if i % 2 == 0 else .46), math.cos(i * T / 10) * (1 if i % 2 == 0 else .46)) for i in range(10)]]
    if kind == 'heart': return [[(.06 * 16 * math.sin(t) ** 3, .06 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))) for t in [T * i / n for i in range(n)]]]
    if kind == 'note': e = lambda cx, cy: [(cx + .30 * math.cos(a) * .95 - .12 * math.sin(a), cy + .22 * math.sin(a) + .08 * math.cos(a)) for a in [T * i / 24 for i in range(24)]]; return [e(-.52, -.66), e(.42, -.5), [(-.33, -.6), (-.21, -.6), (-.21, .8), (-.33, .8)], [(.61, -.45), (.73, -.45), (.73, .96), (.61, .96)], [(-.33, .55), (.73, .71), (.73, 1), (-.33, .84)]]
    if kind == 'bolt': return [[(.15, 1), (-.55, -.12), (-.05, -.12), (-.2, -1), (.55, .22), (.05, .22)]]
    if kind == 'moon': return [[(.95 * math.cos(a), .95 * math.sin(a)) for a in [math.radians(50 + 260 * i / 30) for i in range(31)]] + [(.28 + .72 * math.cos(a), .72 * math.sin(a)) for a in [math.radians(292 - 224 * i / 30) for i in range(31)]]]
    if kind == 'rings': return [q for r in (1, .56) for q in [[(r * math.cos(T * i / 36), r * math.sin(T * i / 36)), (r * math.cos(T * (i + 1) / 36), r * math.sin(T * (i + 1) / 36)), ((r - .2) * math.cos(T * (i + 1) / 36), (r - .2) * math.sin(T * (i + 1) / 36)), ((r - .2) * math.cos(T * i / 36), (r - .2) * math.sin(T * i / 36))] for i in range(36)]]
    if kind == 'wave': f = lambda x, o: .42 * math.sin(x * 5) + o; return [[(x0, f(x0, o)), (x1, f(x1, o)), (x1, f(x1, o) + .17), (x0, f(x0, o) + .17)] for o in (-.62, -.08, .46) for x0, x1 in [(-1 + i / 12, -1 + (i + 1.05) / 12) for i in range(24)]]
def put_sign(kind, x, y, z, s, col, k=3.2, plate=True):
    if plate: dark.box(x - s * 1.3, x + s * 1.3, y + .03, y + .12, z - s * 1.3, z + s * 1.3); [sign.box(x - s * 1.34, x + s * 1.34, y, y + .05, z + q * s * 1.3 - .03 * s, z + q * s * 1.3 + .03 * s, mul(col, k * .9)) for q in (-1, 1)]; [sign.box(x + q * s * 1.3 - .03 * s, x + q * s * 1.3 + .03 * s, y, y + .05, z - s * 1.3, z + s * 1.3, mul(col, k * .9)) for q in (-1, 1)]
    for P in shape(kind): sign.poly([(x + p[0] * s, y - .02, z + p[1] * s) for p in P], mul(col, k))
TX = lambda t, dist: t * dist   # tangent -> metres at a distance
CZ = .95
CLOUD = LOOK == 'cloud'; HALL = LOOK == 'hall'; puffs = []
def arch(D, w, h, th, dp, col, k, lit_w=.05, n=40, panels=0):
    """one rib of the hall: a round arch with a line of light on its inner edge"""
    def P(r, i): a = math.pi * i / n; return (math.cos(a) * (w + r), CZ + .0 * D + max(0, math.sin(a)) ** .9 * (h + r) - .11 * D)
    for i in range(n):
        (x0, z0), (x1, z1), (x2, z2), (x3, z3) = P(0, i), P(0, i + 1), P(th, i + 1), P(th, i); trim.quad((x0, D, z0), (x1, D, z1), (x2, D, z2), (x3, D, z3)); trim.quad((x0, D, z0), (x1, D, z1), (x1, D + dp, z1), (x0, D + dp, z0)); q = lit_w
        (a0, b0), (a1, b1), (a2, b2), (a3, b3) = P(-q * .3, i), P(-q * .3, i + 1), P(q, i + 1), P(q, i); lit.quad((a0, D - .02, b0), (a1, D - .02, b1), (a2, D - .02, b2), (a3, D - .02, b3), mul(col, k))
        if panels and i % 2 == 0:
            for j in range(panels):
                if R.random() < .34: (a0, b0), (a1, b1), (a2, b2), (a3, b3) = P(th * (.2 + j * .8 / panels), i + .15), P(th * (.2 + j * .8 / panels), i + .85), P(th * (.2 + (j + .7) * .8 / panels), i + .85), P(th * (.2 + (j + .7) * .8 / panels), i + .15); lit.quad((a0, D - .015, b0), (a1, D - .015, b1), (a2, D - .015, b2), (a3, D - .015, b3), mul(COLS[R.choice(['mint', 'violet', 'cyan', 'gold'])], R.choice([.35, .8, 1.5])))
def speaker(x, y, z, s):
    dark.box(x - s * .5, x + s * .5, y, y + s * .5, z, z + s)
    for cz, r in ((.32, .30), (.76, .15)):
        for rr, c, g in ((1, .0, trim), (.82, 0, dark), (.34, 0, trim)): g.poly([(x + r * s * rr * math.cos(t), y - .01 - .01 * (1 - rr), z + s * cz + r * s * rr * math.sin(t)) for t in [2 * math.pi * k / 30 for k in range(30)]], (0, 0, 0))
        sign.poly([(x + r * s * 1.1 * math.cos(t), y - .005, z + s * cz + r * s * 1.1 * math.sin(t)) for t in [2 * math.pi * k / 40 for k in range(40)]], mul(COLS['mint' if r > .2 else 'violet'], 1.6))
def heap(t, z, s, D, n=26, flat=.5):
    for _ in range(n): u = R.gauss(0, .5); puffs.append((t * D + u * s, D + R.uniform(-.3, .3) * s, CZ + z * D + (abs(R.gauss(0, .5)) * flat - .1) * s * max(.15, 1 - abs(u) * .8), s * R.uniform(.16, .36) * max(.4, 1 - abs(u) * .5)))
def orb(t, z, r, D, col, k): bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=r * D, location=(t * D, D, CZ + z * D)); o = bpy.context.object; bpy.ops.object.shade_smooth(); m = mat('orb', (.9, .8, .8), .5); b = m.node_tree.nodes['Principled BSDF']; lw = m.node_tree.nodes.new('ShaderNodeLayerWeight'); rp = m.node_tree.nodes.new('ShaderNodeMapRange'); rp.inputs[3].default_value = k; rp.inputs[4].default_value = k * .35; m.node_tree.links.new(lw.outputs['Facing'], rp.inputs[0]); m.node_tree.links.new(rp.outputs[0], b.inputs['Emission Strength']); b.inputs['Emission Color'].default_value = (*col, 1); o.data.materials.append(m); o.pass_index = 1; trim.box(t * D - .012 * D / 9, t * D + .012 * D / 9, D - .01, D + .01, CZ + (z + r) * D, CZ + .7 * D)
if HALL:
    if LAYER == 'far':
        for i, D in enumerate((44, 38, 33, 29)): arch(D, D * (.115 + .03 * i), D * (.20 + .035 * i), D * .03, 1.5, COLS[['cyan', 'mint', 'violet', 'mint'][i]], 1.6, D * .0035)
        for i in range(40): x = R.uniform(-.5, .5) * 34; h = R.uniform(.5, 2.4); body[R.randrange(5)].box(x - .5, x + .5, 34, 35, -6, CZ - .09 * 34 + h)
    elif LAYER == 'mid':
        for i, (D, w) in enumerate(((24, .205), (19.5, .255), (16, .31))): arch(D, D * w, D * (w + .085), D * .05, 1.6, COLS[['violet', 'mint', 'cyan'][i]], 2.0, D * .0035, 48, 3)
        for k, x, z, c, s_ in [('note', -.235, .07, 'mint', .5), ('rings', .235, .07, 'violet', .5)]: put_sign(k, x * 15, 15, CZ + z * 15, s_, COLS[c], 2.6)
    else:
        arch(11.5, 11.5 * .40, 11.5 * .36, 1.6, 1.0, COLS['mint'], 2.2, .045, 56, 5)
        for sx in (-1, 1):
            for x, n_, s_ in ((.205, 3, .62), (.275, 4, .66), (.36, 5, .72), (.45, 5, .72)):
                for j in range(n_): speaker(sx * x * 9.4 + R.uniform(-.02, .02), 9.4 + x, -.62 + j * s_ * 1.02, s_)
        for i in range(80):
            a0, a1 = [math.radians(-62 + 124 * (i + q) / 80) for q in (0, 1)]; r_ = 4.9; y = lambda a: 3.6 + r_ * math.cos(a) * .9; x = lambda a: r_ * math.sin(a) * 1.25; P = [(x(a0), y(a0)), (x(a1), y(a1))]
            trim.quad((*P[0], -.9), (*P[1], -.9), (*P[1], .20), (*P[0], .20)); lit.quad((P[0][0], P[0][1] - .01, .12), (P[1][0], P[1][1] - .01, .12), (P[1][0], P[1][1] - .01, .15), (P[0][0], P[0][1] - .01, .15), mul(COLS['violet'], 1.6))
elif CLOUD:
    PA = [(1, .62, .36), (1, .42, .62), (.55, .62, 1), (1, .80, .50), (.50, .95, .85)]
    if LAYER == 'far':
        for i in range(26): heap(R.uniform(-.58, .58), R.uniform(-.06, .03), R.uniform(2.5, 5), 34, 12)
        for i in range(12): t = R.uniform(-.5, .5); tower(t * 36, 36, R.uniform(.7, 1.2), 1, CZ + (R.uniform(.03, .10) + abs(t) * .15) * 36, R.choice([3, 6, 4]), 1.5)
    elif LAYER == 'mid':
        for i in range(17): t = -.56 + i * .07 + R.uniform(-.02, .02); heap(t, -.045 + .10 * abs(t) + R.uniform(-.02, .02), R.uniform(1.6, 2.8), 19, 26)
        for t, z in ((-.27, .14), (.24, .17), (.42, .10), (-.44, .09)): heap(t, z, 1.5, 19, 20, .35)
        for t, z, r, c in ((-.135, .085, .016, 3), (.115, .105, .020, 1), (.30, .235, .030, 0), (-.32, .24, .034, 2), (-.215, .20, .014, 4), (.20, .05, .012, 3)): orb(t, z, r, 18, PA[c], .95)
    else:
        for i in range(17): t = -.60 + i * .075; heap(t, -.135 + .22 * max(0, abs(t) - .12) + R.uniform(-.01, .01), R.uniform(1.0, 1.6), 9.5, 30)
        for t, z, r, c in ((-.185, .135, .030, 0), (.185, .175, .036, 3), (-.34, .22, .05, 1), (.36, .12, .045, 2), (.47, .25, .05, 4), (-.48, .10, .04, 3)): orb(t, z, r, 9, PA[c], .85)
elif LAYER == 'far':
    for i in range(150):
        D = R.uniform(30, 44); t = R.uniform(-.56, .56); q = abs(t); top = (.018 + .075 * min(1, q / .2) + R.uniform(-.014, .040) + (.05 if R.random() < .10 else 0)) * D + CZ; w = R.uniform(.7, 1.9); tower(t * D, D, w, w, top, R.choice([0, 0, 1, 2, 3, 4, 5, 6]), 1.5)
elif LAYER == 'mid':
    X = -.58
    while X < .58:
        D = R.uniform(17, 24); w = R.uniform(1.0, 2.1); q = abs(X + .01); hi = .026 + .095 * min(1, max(0, q - .03) / .2) ** 1.1; top = (hi + R.uniform(-.028, .042)) * D + CZ; tower((X + w / 2 / D) * D, D, w, w * .9, top, R.choice([0, 1, 2, 3, 4, 5, 6, 0, 1]), 1.0); X += w / D * R.uniform(.72, 1.02)
    for k, x, z, c, s in [('heart', -.245, .125, 'pink', .62), ('rings', .262, .118, 'mint', .62), ('star', .118, .052, 'gold', .42), ('wave', -.118, .050, 'cyan', .42), ('bolt', .395, .15, 'gold', .6), ('moon', -.40, .16, 'violet', .66)]: put_sign(k, x * 16.2, 16.2, CZ + z * 16.2, s, COLS[c] if NIGHT or c not in ('cyan', 'mint', 'violet') else COLS['soft'], 3.0)
elif LAYER == 'near':
    for t, w, top, st in [(-.225, 1.15, .200, 4), (-.335, 1.35, .33, 1), (-.455, 1.5, .27, 2), (-.56, 1.4, .36, 0), (-.155, .62, .060, 3), (.178, .78, .150, 3), (.262, 1.1, .235, 0), (.365, 1.3, .31, 2), (.475, 1.4, .25, 4), (.57, 1.4, .36, 1), (.118, .5, .018, 6), (-.095, .5, .0, 5)]:
        D = 10.5 + R.uniform(-.4, 1.2); tower(t * D, D, w, w, top * D + CZ, st, .62)
    for k, x, z, c, s in [('note', -.190, .112, 'cyan', .30), ('star', .196, .098, 'pink', .28), ('wave', -.305, .215, 'pink', .42), ('heart', .33, .20, 'gold', .40), ('rings', -.44, .15, 'cyan', .42), ('note', .45, .16, 'mint', .42)]: put_sign(k, x * 9.5, 9.5, CZ + z * 9.5, s, COLS[c] if NIGHT or c not in ('cyan', 'mint') else COLS['soft'], 2.8)
    # the edge of the square: a low wall with a line of light, lamps, round trees, a string of bulbs
    for i in range(80):
        a0, a1 = [math.radians(-62 + 124 * (i + q) / 80) for q in (0, 1)]; r = 4.9; y = lambda a: 3.6 + r * math.cos(a) * .9; x = lambda a: r * math.sin(a) * 1.25
        P = [(x(a0), y(a0)), (x(a1), y(a1))]; trim.quad((*P[0], -.9), (*P[1], -.9), (*P[1], .24), (*P[0], .24)); trim.quad((*P[0], .24), (*P[1], .24), (P[1][0], P[1][1] + .2, .24), (P[0][0], P[0][1] + .2, .24)); lit.quad((P[0][0], P[0][1] - .01, .13), (P[1][0], P[1][1] - .01, .13), (P[1][0], P[1][1] - .01, .165), (P[0][0], P[0][1] - .01, .165), mul(COLS['cyan' if NIGHT else 'gold'], 1.5)); 
        if i % 8 == 3: q = .02; X_, Y_ = P[0]; trim.box(X_ - q, X_ + q, Y_ - q, Y_ + q, .2, 1.02); [lit.poly([(X_ + .085 * math.cos(u) * math.cos(f), Y_ - .085 * math.sin(f), 1.08 + .085 * math.sin(u) * math.cos(f)) for u in [2 * math.pi * k / 16 for k in range(16)]], mul(COLS['soft'], 5)) for f in (0, .5, 1)]
        if i % 8 == 7: leaf.extend([(P[0][0] + R.uniform(-.17, .17), P[0][1] + .35 + R.uniform(-.1, .1), .42 + R.uniform(-.04, .26), R.uniform(.09, .17)) for _ in range(14)])
for i, g in enumerate(body): g.put(f'body{i}', MB[i], .02 if LAYER != 'far' else 0)
glass.put('glass', MG); dark.put('dark', mat('dark', (.03, .025, .08) if NIGHT else (.16, .07, .16), .3)); lit.put('lit', ML); trim.put('trim', MT, .006 if LAYER == 'near' else 0); so = sign.put('sign', SG)
for i, (x, y, z, r) in enumerate(leaf): bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=r, location=(x, y, z)); bpy.context.object.data.materials.append(GREEN); bpy.ops.object.shade_smooth()
if puffs:
    me = bpy.data.meshes.new('p'); import bmesh; bm = bmesh.new()
    for x, y, z, r in puffs: from mathutils import Matrix; bmesh.ops.create_icosphere(bm, subdivisions=3, radius=r, matrix=Matrix.Translation((x, y, z)))
    bm.to_mesh(me); o = bpy.data.objects.new('p', me); S.collection.objects.link(o); u = {'far': 36, 'mid': 19, 'near': 9.5}[LAYER]; m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = u * .005; m.use_smooth_shade = True; q = o.modifiers.new('s', 'SMOOTH'); q.iterations = 6; tx = bpy.data.textures.new('n', 'CLOUDS'); tx.noise_scale = u * .018; dd = o.modifiers.new('d', 'DISPLACE'); dd.texture = tx; dd.strength = u * .010; mc = mat('cloud', (.96, .84, .92), 1); b = mc.node_tree.nodes['Principled BSDF']; b.inputs['Subsurface Weight'].default_value = .0; b.inputs['Emission Color'].default_value = (.40, .26, .55, 1); b.inputs['Emission Strength'].default_value = .0; o.data.materials.append(mc)
# ---- light ----
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes['Background']; tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); ramp = nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(tc.outputs['Generated'], sep.inputs[0]); mp = nt.nodes.new('ShaderNodeMapRange'); mp.inputs[1].default_value = -1; nt.links.new(sep.outputs[2], mp.inputs[0]); nt.links.new(mp.outputs[0], ramp.inputs[0]); nt.links.new(ramp.outputs[0], bg.inputs[0]); e = ramp.color_ramp.elements
if NIGHT: e[0].color = (.55, .10, .50, 1); e[1].color = (.05, .10, .42, 1); m_ = e.new(.5); m_.color = (.36, .10, .62, 1); bg.inputs[1].default_value = .55
elif LOOK == 'cloud': e[0].color = (.85, .40, .62, 1); e[1].color = (.24, .28, .85, 1); m_ = e.new(.5); m_.color = (.72, .48, .80, 1); bg.inputs[1].default_value = .8
else: e[0].color = (.9, .34, .26, 1); e[1].color = (.20, .22, .62, 1); m_ = e.new(.5); m_.color = (1, .46, .34, 1); bg.inputs[1].default_value = .75
def sun(col, k, d, ang=8): l = bpy.data.lights.new('s', 'SUN'); l.color = col; l.energy = k; l.angle = math.radians(ang); o = bpy.data.objects.new('s', l); S.collection.objects.link(o); from mathutils import Vector; o.rotation_euler = Vector(d).to_track_quat('-Z', 'Y').to_euler()
if HALL: sun((.3, 1, .8), 1.5, (.7, .5, -.6)); sun((.55, .4, 1), 1.8, (-.8, .5, -.4))
elif CLOUD: sun((1, .66, .52), 2.6, (.6, .55, -.5), 20); sun((.55, .6, 1), 1.5, (-.9, -.3, -.3), 20)
elif NIGHT: sun((.25, .75, 1), 3.6, (.75, -.9, -.55)); sun((1, .28, .72), 3.2, (-.8, -.75, -.5)); sun((.6, .55, 1), .5, (.15, 1, -.5), 30)
else: sun((1, .55, .25), 6.5, (.1, -1, -.26)); sun((1, .50, .55), 2.0, (-.9, -.1, -.5)); sun((.55, .5, 1), .8, (.3, 1, -.5), 30)
# light from the streets below
for q in range(9):
    l = bpy.data.lights.new('a', 'AREA'); D = {'far': 34, 'mid': 15.2, 'near': 8.8}[LAYER]; l.size = D * .16; l.energy = D * D * (2.2 if NIGHT else 1.3); l.color = [(1, .35, .55), (1, .6, .3), (.3, .7, 1)][q % 3] if NIGHT else (1, .6, .3); o = bpy.data.objects.new('a', l); o.location = ((q - 4) * D * .125, D, -1.2); o.rotation_euler = (math.pi - .5, 0, 0); S.collection.objects.link(o)
c = bpy.data.cameras.new('c'); c.sensor_width = 36; c.lens = 36; c.shift_y = (.3825 - .18) / 2; c.clip_end = 200; co = bpy.data.objects.new('c', c); co.location = (0, 0, CZ); co.rotation_euler = (math.pi / 2, 0, 0); S.collection.objects.link(co); S.camera = co
if so: so.pass_index = 1
S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = SPP; S.cycles.use_denoising = True; S.cycles.max_bounces = 4; S.cycles.use_adaptive_sampling = True; S.render.film_transparent = True; S.render.resolution_x = W; S.render.resolution_y = H; S.render.resolution_percentage = 100; S.view_settings.view_transform = 'Standard'
VL = S.view_layers[0]; VL.use_pass_emit = True; VL.use_pass_z = True; VL.use_pass_object_index = True; S.render.image_settings.media_type = 'MULTI_LAYER_IMAGE' if hasattr(S.render.image_settings, 'media_type') else None
S.render.image_settings.file_format = 'OPEN_EXR_MULTILAYER'; S.render.filepath = f'{OUT}/{LOOK}-{LAYER}.exr'; bpy.ops.render.render(write_still=True); print('done', LOOK, LAYER)
