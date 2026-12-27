# The door and the chat box (lane n3-door, 27 Dec 2026)
- `play.html?c=home` = the door. `play.html?c=home-talk` = the door with live voice prepared but OFF (no agent address).
- Code: `public/n3d/live/mods/door.js`, `chat.js`, `brain.js` (door tools). Contract and settings: `public/n3d/live/mods/README.md` (last section).
- Proof, all $0: `robot.cjs 390x844|1280x720` · `chat.cjs 390x844|1280x720` · `../brain/door.cjs` · `shots.cjs <page> <size> <seconds>`.
  Start the page server first: `cd /dev/shm/srv-door && python3 -m http.server 8981`; run with `NODE_PATH=/opt/npm-tools/node_modules PORT=8981 TMPDIR=/dev/shm/tmp`.
- Her new lines (`live/voice-door/d_*`, `live/voice-chat/k_*`) were made on this computer with the repo's free pipeline, same made-up speaker as `voice-up`:
  `voice/mkref.py` (Kokoro af_heart, pitch +1.5, melody x2 = `tools/n3d/voice/ref.py` + `ref2.py`), `tools/n3d/voice/batch.py` with `voice/lines.py`
  (Chatterbox Turbo ONNX from HuggingFace, each take checked by Whisper), `voice/pack2.py` (even loudness, mp3, Rhubarb mouth shapes).
  27 lines took about 40 minutes on 2 CPU cores. Nobody has LISTENED to them yet: the check was Whisper reading them back (all 0.94 to 1.0).
- A recorded voice cannot say a child's name. The name is on the screen (big, then a chip); her reaction lines need no name.
- Live listening is for the owner's own adult test only (ElevenLabs does not allow voices of under-18s): see `../brain/GO-LIVE.md`.
