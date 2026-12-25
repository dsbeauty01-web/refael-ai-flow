# Keepsake test (25 Dec 2026): the player becomes a creature and dances with Nova

Result: `KEEPSAKE-you-and-Nova.mp4` (14.6 s) and `REAL-creature-dance.mp4` (12.8 s).
Cost: $2.23 of the $5 cap. One RunPod A100 80GB (secure, $2.09/h), 64 minutes, including set-up and one redo of Nova. Machine deleted, none left.

## How it works
1. One picture of the player -> FLUX.2 klein 4B (Apache-2.0) redraws her as a creature that keeps her clothes: 3 seconds a picture.
2. The player's dance film -> Wan2.2-Animate-14B (Apache-2.0) + lightx2v 4-step helper moves the creature with the same body and face moves: 720x960, 24 fps.
3. Nova is moved by the SAME player film, so she dances the player's own moves next to them.
4. BiRefNet (MIT) cuts the bodies out; `comp.py` + `film.py` put them in Nova's room with floor shadows, a camera that follows, light wipes and our own song (150 bpm).

## Measured
| Step | Time on the A100 |
|---|---|
| Set-up from nothing (download about 95 GB) | about 7 min + 1.5 min to load |
| Creature picture | 3 s |
| 7.7 s of film (184 frames) | 380-400 s |
| 6.3 s of film (152 frames) | 275-292 s |
| Cutting out 184 frames | about 50 s (while the card was shared) |

So one 14 s body costs about 11 min = $0.38 at $2.09/h. Creature + Nova = about $0.80. The earlier guess of $0.10-0.20 was too low for this quality. Not tried yet: smaller picture, one body only (Nova from the free live puppet), a faster card, 2 cards.

## Traps paid for
- `onnxruntime-gpu` newest needs CUDA 13: pin 1.22.0 or the pose step runs on the processor.
- Closed or squinting eyes in the player film close the character's eyes: for Nova use only the open-eye frames of the face, played back and forth (`open` in keep.py).
- The model darkens slowly and steps every 77 frames: `even.py` measures the still background and brings each frame back (not for dark scenes).
- First frame of a clip can be wrong: skip 4 frames.
- A thin-clothed or see-through creature made from a child-like player is not acceptable: always write full clothes in the prompt. Avoid looks close to known film characters.
- RunPod GraphQL answered 401 with this key today (REST v2 works), so the balance could not be read.

## Not tested / open
- A real person's film. This test used the cartoon dancer from the dance-along video.
- The dance itself belongs to others: replace before selling.
- Children: parent consent and deletion rules first.
- Automatic run from the game (phone film in, clip out). Today it was done by hand.
- Nova here is a brighter, redrawn Nova (`r_nova_3.png`), not exactly the film Nova: Refael has to like her.
