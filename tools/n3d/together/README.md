# TOGETHER: play.html?c=wave-together
The child is cut out of his camera picture, stands next to Nova in her world, and they pass a wave of light.

Files: live/wave-together.json (page), live/mods/together.js (game), live/together/cut.js (cut-out), live/together/*.mp3 (own sounds, sounds.py), live/voice-together (voice.py, free voice).
Nothing of the older pages was changed. Body shape, points and picture come from live/magic/track.js, the moves from live/wave3see.js, the place from mods/place.js.

Tests (NODE_PATH with playwright):
- node robots.cjs [names] [--size WxH]   13 pretend children
- node sheet.cjs good OUT.jpg 384x693 FROM TO EVERY PX   a strip of pictures
- KEEP=1 FPS=10 node film.cjs good OUT.mp4   film with sound
- FILM=DIR,N,FPS node stills.cjs film OUT WxH t1,t2   the real tracker on a film (never commit a film of a person)
- node cam.cjs CAM.mjpeg OUTDIR WxH SECONDS [SLOW]   the real camera road in real time
- bash pack.sh FRAMES OUT FPS   sheets for a judge
Debug: window.TG (step, passes, log), ?place=sky|dawn|hall chooses the place, ?cut=0 turns the cut-out off.
SCORES.md holds every score.
