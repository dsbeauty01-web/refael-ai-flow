# Up-pulse lines: Kokoro (local, free) + Rhubarb mouth shapes.
# Run in a folder with k.onnx, voices.bin and Rhubarb*/ ; argument = the voice folder; more arguments = only these lines.
import soundfile as sf, json, subprocess, glob, librosa, numpy as np, sys
from kokoro_onnx import Kokoro

L = dict(
    u_hi="Yo! I'm Nova. This is the up pulse. Watch!",
    u_what="Push the floor, and rise on the beat. Up. Up. Up.",
    u_knees="First, knees. Soft bounce. Up on the click!",
    u_kneesA="Bend a little, then push the floor away.",
    u_kneesB="Small bounce. Be tall on every click.",
    u_hips="Now hips. Lift them up on the click.",
    u_hipsA="Like a string pulls your hips up.",
    u_ribs="Ribs. Chest lifts up, hips stay.",
    u_ribsA="Like a proud bird. Chest up on the click.",
    u_shoulders="Shoulders. Both pop up!",
    u_shouldersA="Up to your ears, then let go.",
    u_head="Head. A tiny chin lift. Keep it soft.",
    u_headA="Just a little. Soft neck.",
    u_click="Listen to the click. Up when you hear it.",
    u_rush="No rush. I'm right here.",
    u_alone="Now you. I'm watching.",
    u_alone2="Your turn. Show me!",
    u_with="With me!",
    u_p1="Ohh, right on the beat!",
    u_p2="YESSS, I saw that lift!",
    u_p3="BOOM! Up on the click!",
    u_down1="Ooh, flip it! Be tall when you hear the click.",
    u_down2="So close! Rise on the click, sink after.",
    u_whole="Nice bounce! Next time, try just that one part.",
    u_soft="Ohh, softer. Small and easy.",
    u_chest="Let it travel up, all the way to your chest.",
    u_two="Now pick two parts. Any two!",
    u_twoA="Tap two buttons. Neighbours feel nice together.",
    u_twoGo="Ooh, nice mix. Together now!",
    u_all="Now everything rises on the beat. With music!",
    u_allA="Knees to head, all up on the count.",
    u_end="I felt that pulse! Come back and groove with me.",
    u_end0="Come back, we'll find the beat together.",
    u_back="Step back a little, so I can see you.",
)
D = sys.argv[1]
if len(sys.argv) > 2:
    L = {k: v for k, v in L.items() if k in sys.argv[2:]}
k = Kokoro('k.onnx', 'voices.bin')
rb = glob.glob('Rhubarb*/rhubarb')[0]
O = json.load(open(D + '/lines.json'))
for n, t in L.items():
    a, sr = k.create(t, voice='af_heart', speed=1.04 if len(t) > 12 else 1.0, lang='en-us')
    a = librosa.effects.pitch_shift(a.astype(np.float32), sr=sr, n_steps=1.6)
    a, _ = librosa.effects.trim(a, top_db=38)
    a = np.concatenate([a, np.zeros(int(sr * .12), np.float32)])
    a *= .89 / abs(a).max()
    sf.write(n + '.wav', a, sr)
    open('t.txt', 'w').write(t)
    cues = subprocess.run([rb, '-f', 'json', '-d', 't.txt', '--extendedShapes', 'GHX', n + '.wav'], capture_output=True, text=True).stdout
    O[n] = dict(t=t, d=round(len(a) / sr, 2), m=[[round(c['start'], 2), c['value']] for c in json.loads(cues)['mouthCues']])
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', n + '.wav', '-ac', '1', '-b:a', '80k', D + '/' + n + '.mp3'])
    print(n, O[n]['d'])
json.dump(O, open(D + '/lines.json', 'w'))
