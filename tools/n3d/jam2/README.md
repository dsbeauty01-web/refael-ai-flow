# JAM 2 (lane n78, 2 January 2027): c=jam2, the evening in which she listens
A new test page beside c=jam (which is unchanged). Owner's order of 2 January 2027 after two evenings on his phone: liveness first, then the teaching between the games, the way to her side, the size of his window, truth, the picture. No Rio. Live listening is for the adult owner's test only.

## Files
- `public/n3d/live/jam2.json` the page, `live/mods/jam2.js` the evening.
- `live/jam2/talk.js` = the PRODUCER between the evening and the three parts that were there before: `mods/brain.js` (the live agent "Nova 3D test"), `mods/live.js` (the guard, SKILL live), `mods/listen.js` with `live/voice-live` (recorded voice that still hears). It gives facts and a goal (`[STAGE] …`), waits for his word, his tap, his typing or his hand above his head, shows who has the floor, and keeps her quiet in a freeze. It never answers for her.
- `live/jam2/` stage (soft windows, badge, words, READY button, step-back picture, card, log), eyes (only what is clearly in the picture counts), band (music goes down under a talk; two sets of her words), actors (big show poses, walking, ice statue from his own outline), `voice.mp3` (recorded voice) and `voicel.mp3` (the same short lines in the live voice, for the music parts, so she has one voice).
- Lines in files of others: `play.html` (two places `^jam$` → `^jam2?$`), `tools/n3d/brain/mock-el.cjs` (answers for the jam), `ready73/first.json` (entry "jam2").
- Addresses as in c=jam: `&from=groove | freeze | wave | end`, `&cut=0`, `&cut=1`, `&voice=off`.

## The talk, in short
`T.stage(id, { cue, rec })` one note to her, waits for her line, says `rec` (recorded) when there is no live voice or no answer in 5 s. When he cuts in she answers him first and the note comes once more, shorter.
`T.ask('name' | 'ready' | 'again')` waits; one friendly word after 8 s of quiet, goes on by itself after 16 s more, so nobody is stuck.
Talk parts have a soft bed and NO engine song (`BD.soft`), so the guard may hold the game's clock there. In the freeze song nothing is held.
No setting of the agent was changed: the tag `[STAGE]` is explained to her by a note at the start of the visit.
Live talk ends after 280 s by the owner's older rule (five minutes at most). After that the recorded voice goes on and still hears him.

## Tools (this folder)
| | |
|---|---|
| `talk.cjs OUT PLAN mock / real / live` | a whole talk in real time with a pretend voice. mock = free stand-in, slow answer (EOT=2600). real = this checkout, real agent (COSTS credits, one of 20 talks a day). live = the published page. OPT='{"dead":[1,2]}', DROP=22, FAKE=1, UNTIL=groove |
| `robot.cjs [WxH] [case]` | 18 talk cases in recorded voice, on the page's clock, free |
| `kids.cjs` | 21 pretend children (new: face, hand, closeback); a part that is not in the picture is never asked, counted or praised |
| `skip.cjs`, `again.cjs`, `cost.cjs`, `doors.cjs` | an act with pictures; AGAIN and the next visit; processor time; camera or microphone refused |
| `film2.cjs REC OUT.mp4` | the film of a real talk: the messages of the voice service come back with their own times, the page runs again picture by picture, the sound is the page's own sound graph |
| `voice.py` | builds the two voice files |

## Traps
- `w` in a view means: his window hides her lower half, so the room is not drawn there (scissor). It is switched on only while the picture is drawn; a limit that stays on cuts the copy to the glass.
- The floor mirror copies the last picture: a film that skips pictures shows a dark band on the floor. Draw every picture.
- "yes" comes back from the service a second after he said it. Before that moment the page says nothing (`owe`), or two people talk.
- A first line that is spoken while she is not on the stage yet looks like a machine: on a second visit she comes in at once.
