# Real speech tests of the live talk (28 Dec 2026)
The stand-in (`../mock-el.cjs`) cannot prove that she hears. This does: Chromium opens the real page address, a speech recording is the microphone, the real agent answers.
**It costs ElevenLabs credits: about 400 a minute, plus the model. The agent allows 20 talks a day.**

1. Speech, free: `say.py` (Kokoro ONNX, model files from the kokoro-onnx releases) makes the phrases; `mkwav.py out.wav -30 name@6 stop@11.2 wave@21` puts them at those seconds, at that loudness (dB); `far.py` makes a voice 2 m away with room echo.
2. Real: `node real.cjs <out> <wav> size=1280x720 secs=27 local=<checkout>/public js=sA.js`. `local=` serves the files of this checkout under the real address (the allowlist is not touched); without it the published page is tested. `norender=1` = no drawing (a computer without a graphics card draws too slowly to measure time).
3. Free, against the stand-in: `mock=<checkout>` (set PLAYWRIGHT_DISABLE_FORCED_CHROMIUM_PROXIED_LOOPBACK=1).

Scenarios (js=): A hidden for a moment at the microphone question · B the same and the camera never comes back · C the phone stops the sound clock while she talks · D a silent microphone · E the socket drops · F the microphone ends · G the sound wakes only by a tap · H the sound bar.

## What was wrong on 28 Dec 2026 (conversation conv_1501...: hello said, 76 s, no user sound, no model use)
The page nudges after 15 s of silence, and that makes the model talk. There was no nudge in 76 s, so the page believed she was STILL TALKING: her line never ended because the sound clock (AudioContext) stood still. The microphone hung on the same clock, so nothing was sent.
B and C give exactly this record on the old files. D (silent microphone) gives nudges, so it was not that. The service's filter for far voices was not it either: a voice at -34 dB with room echo was heard with the filter on.
Which moment on his phone stopped the clock is not proven (most likely: a permission question or the phone hiding the page for a moment).
