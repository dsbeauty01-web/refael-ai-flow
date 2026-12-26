# A dance video -> a move for Nova (free, no GPU)
1. Body: `cap.py clip.mp4 x.npz` (MediaPipe Pose heavy). Hands: `hands.py clip.mp4 x.npz x.hand.npz`.
2. Beat: `beat.py x` prints the low points of the body. Put them in `jobs.json` (lows, start, beats).
3. `motion.py jobs.json out` -> `motions.bin/json` (copy to public/n3d/live). The lift is moved ON the count; loops melt over one beat; `mirror` adds a left/right copy.
4. Look: `look.cjs out move beats fps` (0 = stills). A page uses it with `"motions": true` and move names (`hype`, `hypeM`, `base`, `baseM`).
Body shape: `"shape": {head, arm, leg, shoulder, hand}` in the page's json (live/shape.js).
Sources: dance-project freezegame/dance-hype.mp4 and dance-active.mp4 (Refael through Kling).
