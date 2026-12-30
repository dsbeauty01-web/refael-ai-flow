#!/usr/bin/env python3
"""Join the pieces of the owner's test link (public/n3d/live/mods/qa.js): one mp4, one full log, stills every 5 s.
     python3 tools/n3d/qa/join.py FOLDER [OUT]
FOLDER = one visit's downloaded pieces (or a folder with several visits in it). OUT = where to write (default FOLDER/joined).
Writes film.mp4 (all pages in order), film-NN-PAGE.mp4 (each recording), log.txt (summary + every line of every page), sheet-NN.jpg (a still every 5 s), report.txt (what is there, what is missing).
Needs ffmpeg and ffprobe. Never commit what it writes: it shows a real person."""
import json, re, subprocess, sys, os, glob
from collections import defaultdict
VID = re.compile(r'^vid-(p\d+)([a-z0-9]{2})-([a-z0-9]+)-(\d{4})([a-z]?)\.(mp4|webm)$'); TXT = re.compile(r'^(log|head|meta)-(p\d+)([a-z0-9]{2})-(\d{4})\.(txt|json)$')
def run(*a): return subprocess.run(a, capture_output=True, text=True)
def probe(f):
    r = run('ffprobe', '-v', 'error', '-show_entries', 'format=duration:stream=codec_type,codec_name,width,height', '-of', 'json', f)
    try: return json.loads(r.stdout)
    except ValueError: return {}
def missing(ns): return [n for n in range(1, max(ns) + 1) if n not in ns] if ns else []
def visit(src, out):
    os.makedirs(out, exist_ok=True); names = sorted(os.listdir(src)); rep = ['visit ' + os.path.basename(src.rstrip('/'))]; vids = defaultdict(list)
    for n in names:
        m = VID.match(n)
        if m: vids[(m[1], m[3], m[6])].append((int(m[4]), m[5], n))
    pages = defaultdict(lambda: defaultdict(list))
    for n in names:
        m = TXT.match(n)
        if m: pages[m[2] + m[3]][m[1]].append((int(m[4]), n))
    film = {}; headtxt = ''; logs = []
    rd = lambda n: open(os.path.join(src, n), encoding='utf-8', errors='replace').read()
    order = []
    for pid, k in pages.items():
        m = json.loads(rd(sorted(k['meta'])[-1][1])) if k['meta'] else {}
        for f in m.get('films', []): film[f['id']] = {**f, 'page': m.get('page', '?')}
        order.append((m.get('startMs', 0), pid, k, m))
    order.sort(key=lambda o: (o[0], o[1]))
    for _, pid, k, m in order:
        if k['head']: headtxt = rd(sorted(k['head'])[-1][1])
        miss = missing([n for n, _ in k['log']]); rep.append(f"page {pid} {m.get('page', '?')}: {len(k['log'])} log pieces" + (f', MISSING {miss}' if miss else '') + f", start {m.get('startUTC', '?')}")
        logs.append(f"===== page {pid} {m.get('page', '?')} =====\n" + ''.join(rd(n) for _, n in sorted(k['log'])))
    open(os.path.join(out, 'log.txt'), 'w', encoding='utf-8').write(headtxt + '\n'.join(logs))
    parts = []
    for i, ((p, rid, ext), l) in enumerate(sorted(vids.items(), key=lambda e: (film.get(e[0][1], {}).get('startMs', 0), e[0]))):
        l.sort(); nums = sorted({x[0] for x in l}); miss = missing(nums); f = film.get(rid, {}); raw = os.path.join(out, f'raw-{rid}.{ext}')
        want = [x[0] for x in f.get('pieces', [])]; have = {x[2] for x in l}; miss2 = [w for w in want if w not in have]
        with open(raw, 'wb') as o:
            for _, _, n in l: o.write(open(os.path.join(src, n), 'rb').read())
        mp4 = os.path.join(out, f"film-{i + 1:02d}-{re.sub(r'[^a-z0-9-]', '', f.get('page', p))}.mp4")
        r = run('ffmpeg', '-y', '-v', 'error', '-fflags', '+genpts+discardcorrupt', '-err_detect', 'ignore_err', '-i', raw, '-vf', 'scale=540:1170:force_original_aspect_ratio=decrease,pad=540:1170:(ow-iw)/2:(oh-ih)/2,fps=20,setsar=1', '-af', 'aresample=async=1:first_pts=0', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '24', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', mp4)
        q = probe(mp4); dur = float(q.get('format', {}).get('duration', 0) or 0); kinds = [s.get('codec_type') for s in q.get('streams', [])]
        rep.append(f"film {os.path.basename(mp4)}: {len(l)} pieces, {dur:.0f} s, {'picture' if 'video' in kinds else 'NO PICTURE'}, {'sound' if 'audio' in kinds else 'NO SOUND'}, {f.get('mime', ext)}, start {f.get('startUTC', '?')}" + (f', MISSING pieces {miss or miss2}' if miss or miss2 else '') + (f' | ffmpeg: {r.stderr.strip()[:200]}' if r.stderr.strip() else ''))
        if dur > 0:
            os.remove(raw); parts.append((mp4, 'audio' in kinds))
            run('ffmpeg', '-y', '-v', 'error', '-i', mp4, '-vf', f"fps=1/5:start_time=0:round=down,scale=180:-2,tile=8x{max(1, min(4, -(-int(dur // 5 + 1) // 8)))}:padding=4", os.path.join(out, f'sheet-{i + 1:02d}-%02d.jpg'))
    if parts:
        inp = []; fc = ''
        for j, (f, snd) in enumerate(parts): inp += ['-i', f]
        if all(s for _, s in parts):
            fc = ''.join(f'[{j}:v][{j}:a]' for j in range(len(parts))) + f'concat=n={len(parts)}:v=1:a=1[v][a]'; maps = ['-map', '[v]', '-map', '[a]']
        else: fc = ''.join(f'[{j}:v]' for j in range(len(parts))) + f'concat=n={len(parts)}:v=1[v]'; maps = ['-map', '[v]']; rep.append('film.mp4 has no sound: one of the recordings has none')
        r = run('ffmpeg', '-y', '-v', 'error', *inp, '-filter_complex', fc, *maps, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '24', '-c:a', 'aac', '-movflags', '+faststart', os.path.join(out, 'film.mp4'))
        rep.append('film.mp4: all recordings one after the other' if r.returncode == 0 else 'film.mp4 FAILED ' + r.stderr[:300])
    else: rep.append('NO FILM')
    open(os.path.join(out, 'report.txt'), 'w').write('\n'.join(rep) + '\n'); print('\n'.join(rep)); return bool(parts)
if __name__ == '__main__':
    if len(sys.argv) < 2: sys.exit(__doc__)
    src = sys.argv[1].rstrip('/'); isv = lambda d: any(VID.match(n) or TXT.match(n) for n in os.listdir(d)); ok = True
    vs = [src] if isv(src) else [d for d in sorted(glob.glob(src + '/**/', recursive=True)) if isv(d)]
    if not vs: sys.exit('no pieces in ' + src)
    for v in vs: v = v.rstrip('/'); ok &= visit(v, (os.path.join(sys.argv[2], os.path.basename(v)) if len(vs) > 1 else sys.argv[2]) if len(sys.argv) > 2 else os.path.join(v, 'joined'))
    sys.exit(0 if ok else 1)
