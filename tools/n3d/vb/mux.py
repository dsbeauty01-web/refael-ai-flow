"""Put Nova's real voice (and the challenge music) back on the silent page recording, at the times they played."""
import sys, json, base64, subprocess, glob, numpy as np, wave
run, song, out = sys.argv[1], sys.argv[2], sys.argv[3]
d = json.load(open(f"{run}/run.json")); webm = glob.glob(f"{run}/*.webm")[0]
off = (d["timeOrigin"] - d["pageCreated"]) / 1000.0          # page clock -> video clock
dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", webm]).decode().strip() or 90)
sr = 16000; mix = np.zeros(int((dur + 2) * sr), np.float32)
for r in d["rec"]:
    a = np.frombuffer(base64.b64decode(r["b64"])[: len(base64.b64decode(r["b64"])) // 2 * 2], np.int16).astype(np.float32) / 32768
    t = off + (d["actxPerf"] + r["t"] * 1000) / 1000.0; i = int(t * sr)
    if 0 <= i < len(mix): mix[i:i + len(a)] += a[: len(mix) - i]
if d.get("songAt"):
    s = subprocess.check_output(["ffmpeg", "-v", "error", "-i", song, "-ac", "1", "-ar", str(sr), "-f", "s16le", "-"])
    s = np.frombuffer(s, np.int16).astype(np.float32) / 32768 * 0.5
    t0 = off + d["songAt"] / 1000.0; t1 = off + d["songStop"] / 1000.0; i0 = int(t0 * sr); n = int((t1 - t0) * sr)
    mix[i0:i0 + n] += s[:n]
mix = np.clip(mix, -1, 1)
with wave.open(f"{run}/voice.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((mix * 32767).astype(np.int16).tobytes())
subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-i", webm, "-i", f"{run}/voice.wav", "-c:v", "libx264", "-preset", "veryfast", "-crf", "23",
                       "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "96k", "-shortest", "-movflags", "+faststart", out])
print("ok", out, "offset", round(off, 3), "dur", round(dur, 1))
