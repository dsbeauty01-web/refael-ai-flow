# The film of a start, with sound: python3 film.py <film folder of robot.cjs --film> <out.mp4> [his voice .wav] . Pictures at 10 a second, her lines, music and clicks from the page's own sound log (script/mix.py), his voice laid over where he spoke.
import sys, json, subprocess, os
D, OUT = sys.argv[1:3]; he = sys.argv[3] if len(sys.argv) > 3 else ''; r = json.load(open(D + '/r.json')); T = r['t']; here = os.path.dirname(os.path.abspath(__file__))
json.dump({'legs': [{'kind': 'game', 'page': 't-up', 'end': T + 2.5, 'say': r['say'], 'cuts': r['cuts'], 'sound': [x for x in r['sound'] if isinstance(x[1], str)]}]}, open(D + '/result.json', 'w'))
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-framerate', '10', '-i', D + '/f%05d.jpg', '-c:v', 'libx264', '-crf', '20', '-pix_fmt', 'yuv420p', D + '/raw.mp4'], check=True); os.makedirs('/dev/shm/w/tmp', exist_ok=True)
subprocess.run([sys.executable, here + '/../script/mix.py', D + '/result.json', D + '/raw.mp4', D + '/mix.mp4'], check=True); t = next((x[0] for x in r['did'] if x[1].startswith('says')), None)
if he and t is not None: subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', D + '/mix.mp4', '-i', he, '-filter_complex', f'[1:a]aresample=44100,adelay={int(max(0, t - .7) * 1000)}:all=1,volume=1.4[b];[0:a][b]amix=inputs=2:normalize=0:duration=first[a]', '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', OUT], check=True)
else: os.replace(D + '/mix.mp4', OUT)
