# python3 flash.py film.mp4 ...   flashes a second, the way WCAG 2.3.1 counts: a flash = the relative light of a place on the picture goes up and down again by 10 % or more (darker side under .8).
# The picture is cut in 16 x 28 squares; a general flash counts when at least a quarter of the picture flashes inside one second. Prints the worst second: share of squares with MORE than 3 flashes, and the most flashes of the whole picture's mean.
import sys, subprocess, numpy as np
W, H = 16, 28
def flashes(x):                       # x: light over time of one square -> the times of opposite changes >= .1
    ev = []; lo = hi = x[0]; d = 0
    for i, v in enumerate(x):
        if d <= 0 and v - lo >= .1 and lo < .8: ev.append(i); d = 1; hi = v
        elif d >= 0 and hi - v >= .1 and v < .8: ev.append(i); d = -1; lo = v
        lo = min(lo, v) if d <= 0 else v if v < lo else lo; hi = max(hi, v) if d >= 0 else hi
        if d == 1: hi = max(hi, v); lo = v if v < hi - .1 else lo
        if d == -1: lo = min(lo, v)
    return ev
for f in sys.argv[1:]:
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-vf', f'scale={W}:{H}:flags=area', '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'], capture_output=True).stdout
    a = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3) / 255.; lin = np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4); L = lin @ np.array([.2126, .7152, .0722]); n = len(L)
    E = [[flashes(L[:, y, x]) for x in range(W)] for y in range(H)]; worst = 0; many = 0
    for s in range(0, max(1, n - 29)):
        c = np.array([[sum(s <= t < s + 30 for t in E[y][x]) / 2 for x in range(W)] for y in range(H)]); worst = max(worst, c.max()); many = max(many, (c > 3).mean())
    m = L.mean((1, 2)); print(f'{f}: {n} pictures, mean light {m.mean():.3f} (min {m.min():.3f} max {m.max():.3f}), flashes of the whole picture {len(flashes(m))}, most flashes a second in one square {worst}, share of the picture with more than 3 a second {many:.3f} (limit .25)')
