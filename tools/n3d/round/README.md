# The clear round (lane n16, 29 Dec 2026)
Code: `public/n3d/live/round.js` (the round, the sign, the map, the words), used by `live/wave.js` when the page json says `"wave": {"round": {}}` (only `t-wave.json`). Other pages and games are unchanged.

## One round
1. One line: what, how many, who first ("First the wrist. I do three, then you do three.")
2. MY TURN: purple sign on her half, she does it, 1 2 3 fill in gold, his half is dark. Moves he makes now are not counted and nothing is said about them.
3. YOUR TURN: the sign jumps to his half, big and yellow, his half lights up, three empty rings, one fills green for every lift the judge really counted.
4. One true reaction ("Three! I saw your wrist go up.") said together with the next line. Moved on without a count = "Okay, next one!", never praise.

Kind path: nothing for 9 s = one small invitation after 5 s, then she shows it once more, then she goes on. One real lift is enough to go on (shoulder two; at a desk all). Three parts in a row without a move = a kind goodbye.

## Using it in another game
`const R = makeRound(X, cfg)` · `reset()`: `R.reset()` · every picture: `R.tick()` · `yield* R.play({ id, what, n, line, again, prep(), *mine(k, top), rest(), yours(), count(), counted(c), busy(), *watch(), enough, waits, hint(c) })` ·
`yield* R.tell(line | [lines])` = a teaching line that can not get lost · `R.sign('me' | 'you' | '', n, k, words)` · `R.map(labels, at)`.
The game hands out `leads: true, read: R.read, act: R.act`; then the chat box, the free hearing and the live voice all end in `R.act`.

## Words = buttons (`readWords`, `R.act`)
left / right (this side, that side) · again · slower · skip / next · I'm ready · stop / I'm tired · what do I do? · whose turn is it? · where are you / I don't see you. The same wish by voice and by finger within 2.5 s = once.
Any other question of his: she answers, then the round starts again from its beginning. A plain remark in his turn: his turn goes on.

## Why the teaching lines were missing (measured with the free stand-in, `live.cjs`, on the page of that day)
| | game lines lost | among them |
|---|---|---|
| calm room, a player who does everything | 6 of 25 | reactions, "three in a row", "whole wave" |
| the same with the owner's own sentences at his own seconds | 11 of 25 | wrist, elbow, shoulder, three in a row: all four first lessons |

Causes in `mods/brain.js`: (1) one waiting place, a new line pushed the old one out; (2) a line lived 2.5 s, her answer to him alone takes longer; (3) "[GAME] first clean lift" reactions took the gap.
Now `API.voice.lead()`: lines wait in order, his words first, the game is told how it went; no sound within 3.4 s or no gap within 7 s = the recorded line. Lost lines after the change: 0 in every run.
His last talk also ended without a goodbye ("No user message received"): the page was frozen or gone. The page never kept the phone's screen awake. Now it does (wake lock) and it closes the talk when the phone freezes the page. Which of the two it was on his phone is NOT proven.

## Tools
- `live.cjs [quiet noise owner words drop]` $0, real time, live voice against the stand-in: every teaching line and how it was said.
- `talk.cjs <short|owner|words> max=..` REAL VOICE, costs about 7.5 credits a second. `mock=1` = free.
- `stills.cjs <out> sizes=..` pictures of every part. `trace.cjs [good|shy]` what the judge sees of every lift. `measure.cjs <before> <after>` the four numbers from robot runs.
- `voice.py` the recorded lines `r_*` (31, free local voice, read back by Whisper).

## Before and after (robots in front of the real tracker on the drawn child, 390x844, recorded voice)
| | before (main c802e49) | after |
|---|---|---|
| good kid, whole game | 199 s | 152 s |
| shy kid | 315 s, win | 243 s, win |
| talkative kid | 214 s | 182 s |
| statue | 180 s, nothing counted | 101 s, nothing counted |
| longest time without a sign whose turn it is | 11 to 22 s | 5 s (he turns into the animal: nobody's turn) |
| teaching lines lost in live voice (stand-in) | 6 of 25, with his questions 11 of 25 | 0 |
First own move that counts: 17 to 21 s. Before it was 11 s, but that was the child copying her inside her own show; that no longer counts.
A real round trip with the real agent (conv_8901mb0p1rmfff5r1np0y89sej3f, 27 s): "Side right" -> the page did it in the same instant as his words arrived; "You start or me start? Who starts?" -> "I go first! Watch my wrist, then it's your turn."; "First the wrist" said in full by her.
The second, long real talk was refused: the agent's 20 talks of the day were used up (code 4300). That run showed the other road: the whole game went on with recorded lines.

## Weak
- The shoulder: the tracker sees .1 to 1.0 of the bar for the drawn child's true shoulder lifts. The bar was not lowered (a still arm would pass). She asks once, then goes on without praise.
- She restarts the round after every question of his. Three questions in one round make that round about a minute long.
- Nobody has listened to the 31 new recorded lines; Whisper read all of them back.
- NOT proven: a real phone, a real person, live voice to the end of a whole game with the real agent, the wake lock on his phone.
