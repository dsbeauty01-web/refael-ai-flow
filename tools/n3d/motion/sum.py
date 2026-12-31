import json, glob, os, sys
W = {'position': 15, 'angle': 15, 'timing': 12, 'hits': 15, 'isolation': 8, 'waves': 5, 'slide': 8, 'contact': 7, 'through': 5, 'shake': 5, 'hands': 5}
d, c = sys.argv[1:3]; R = {os.path.basename(f)[:-5].split('-', 1)[1]: json.load(open(f)) for f in sorted(glob.glob(f'{d}/{c}-*.json')) if 'bones' not in f}
print(os.path.basename(d), c, 'MEAN', round(sum(r['score'] for r in R.values()) / len(R), 1), {k: r['score'] for k, r in R.items()}, 'worst timing', max(r['timing']['worst'] for r in R.values()))
print(' points lost, mean:', {k: round(sum((W[k] - r['parts'][k]) for r in R.values() if r['parts'][k] is not None) / max(1, sum(r['parts'][k] is not None for r in R.values())), 1) for k in W})
