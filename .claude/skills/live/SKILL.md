---
name: live
description: Guards the live feeling in every Nova (or other avatar) game or lesson - she never gives a speech, she stops when the player talks, answers like a person, and goes on at the same word. Use when building, changing or testing any page where a character talks and a person can talk back - intros, lessons, games, hosts - in live voice or recorded voice, and whenever somebody says "monologue", "she doesn't listen", "she talks over me", "feels like a robot".
---

# LIVE: somebody is there

Owner, 29 Dec 2026, after his own test: "she is monologuing. If the user interacts with her she finishes the sentence, but she must stop to respond like a human."

A game feels live when four parts work together and each keeps to its own job.

| Part | Its one job | It must never |
|---|---|---|
| VOICE (voice-to-voice) | listens, answers, in one voice | read the script like a list |
| PRODUCER (the page) | knows the lesson, the camera, the clock; hands over facts and lines | talk over her or over him |
| GUARD (`live.js`) | decides who has the floor; stops and starts the whole game | invent an answer or a praise |
| FALLBACK (recorded voice) | same behaviour with files when live voice is refused | become deaf |

Order when they disagree: **the person talking > her answer > the lesson > the music > effects.**

## The one road (seven steps)

1. **HEAR.** Words count, not noise. Take his words from what the microphone heard by removing the words she has said in the last 6 s (loudspeaker echo).
   - "Yeah, ok, wow, mhm" = he follows. She goes on. No answer, a small smile.
   - "Wait, stop, Nova, hey" = stop now.
   - Anything else = he wants the floor.
2. **YIELD.** Less than 1.2 s of her line left: finish it. Else stop at the next breath (at most .9 s away), else after the word. Never cut inside a word, never talk on.
3. **HOLD.** The WHOLE game stands still at that instant: script, count, judge, her move. The picture, her breathing and the camera go on. She looks at him. She starts no line while he talks, also when she was silent before.
4. **ANSWER** within 1 s of his last word. First the thing he said, in one short line. A question gets an answer, not "watch me". No fact, no praise that is not true. Does she not know: "Good question! I don't know that one."
5. **OPEN.** .75 s that belong to him. He goes on = back to 3.
6. **RESUME.** "Okay, so..." and the line again **from the sentence he cut**, not from the start of the lesson. The game's clock starts at the cut word, so moves and clicks still fit the words. Same line cut twice: only its last sentence. Three times: leave it out, he does not need it.
7. **INVITE.** After about 5 s of her talk with nothing from him: "Ready?" at the end of the line and 1.7 s of real waiting. Quiet = go on. "No" = "No rush! Say go when you're ready."

Not held: music on, a freeze, the end screen. There she answers over the music (music at 40 %) and the game runs on; in a freeze and its countdown she waits.

## Meaning before wit (learned the hard way: first version 3 out of 10 from an honest tester)
Stopping fast is half. If she then says "got it!" to "my dog died", it is worse than a monologue. Decide what he MEANS in this order, and let the first that fits win:
1. **Body** (hurts, dizzy, can't breathe, fell): "Stop. Are you okay?" and wait. No lesson until he says yes. "No" = "Sit down, and call somebody near you."
2. **Heart** (somebody died, sad, nobody likes me): "Oh, I'm so sorry. We can dance, or stop. You choose." Wait. Words about ending his life: "Please talk to somebody you trust, right now", and the lesson does not come back by itself.
3. **He can't stand** (wheelchair): "Do it sitting", and really take the knees out of the lesson.
4. **Leaving or waiting.** Only a clear short wish ("stop", "I'm tired", "bye") counts, and she asks once: "Shall we go on?". "Please don't stop", "I'm not tired", "when does it stop" are not a goodbye. "My mom is calling" = "Say go when you're ready", and keep that promise.
5. **He does not understand** (any broken English, "what?"): say it another way, then "Okay?" and wait. Never the same sentence twice.
6. **Sound**: "your voice is loud" = really make it softer.
7. Questions about the lesson, then about her, then small talk. Two questions in one breath get two answers.
8. **Nothing fits: say so.** "Hm, I didn't get that. Say it another way?" Never "got it", never "I hear you" as a cover.
Every sentence that went wrong goes into the table (`meaning.mjs`) before it is fixed.

## When he complains about her
"You talk too much", "just start", "I know this", "I'm a dancer" = the talking part is over. One line ("You're right, less talking. Let's move!") and straight to the first thing HE does. Never explain why she explained.
"Stop" = she stops and asks "Shall we go on?". Yes = on. No = back to the games. 8 s of nothing = on.
"It hurts" = "Then stop, and rest." No joke, no praise.

## Writing a step so that it can be live
- One idea a line, 1 to 3 s, at most 12 words. Two ideas = two lines with a move of his or a question between.
- Every 5 s something of HIS: a word, a move, a choice. The first own move inside 30 s.
- A line that names a move carries marks (the second of the word), and the move is drawn from the marks. Then a cut line can go on anywhere.
- Never build the waiting for him into a line ("...did you see that? Great!"). Ask, wait, look, then react.
- The answers must be true at any moment of any game. What only fits one game goes into that game's page (`"about"`).

## Live voice or recorded
- Live voice: the service answers by itself. The page only stops and starts the game around it, and says the cut line again (a page file from its sentence; a line she speaks herself as a new [SAY] note). A page trigger on top of her own answer = two mouths.
- Lines that must sit on a beat are files in the live voice's own voice. A live line comes about a second late.
- Noise over a file: lower her voice first (35 %), stop after .55 s of his voice. No words in 1.9 s = false alarm, go on. Two false alarms in a visit: from then on only words stop her.
- Live voice refused (daily limit, no net, no yes): say so once, in one line, and go on in the recorded voice WITH listening on. **A character that shows a listening sign and does not hear is the worst bug of all.** The note about who writes the words stands on the screen before the microphone opens.

## The guard's numbers (LIVE.report(), and in every robot run)
| What | Limit |
|---|---|
| She talks on after he began (a phrase of 2 words or more) | 2.0 s |
| His last word to her first word | 1.5 s robot (the recognizer itself needs .5 s), 2.5 s live |
| Lines she starts while he talks | 0 |
| Things he said without an answer | 0 |
| Her longest talk with nothing from him | 8 s; 10 s when she answers a question of his (12 s at the long opening of the Wave). "Ready?" with a real wait ends a stretch; a move she counts aloud is dancing, not talk |
| "Yeah" that stops her | 0 |
| Game still held at the end of a talk | 0 |
| Two voices at once | 0 |

## Test like a rude friend
Robots first (free): `node tools/n3d/talk/robot.cjs t-up V=1`, then **read the talk aloud as a play**. Numbers can be green and the talk still wrong. Cases that must be in every game: a question in her first line, "yeah", "stop", "stop" + "yes", "you talk too much", a story, the same line cut three times, two questions in a row, a question in his turn, during a count, during music, a 20-word sentence, her own echo, silence, typed.
Then a fresh reader (an agent that has not seen the code) plays the person, writes down every moment that felt like a machine, and does not get the list of fixes.
Then the owner on his phone. Only a real phone shows: the echo of her loudspeaker, the gap when Chrome on Android starts listening again, children's voices.

## Traps already paid for
- The microphone ignored everything said while she talked, and showed only a small text. That IS the monologue.
- Beginning the turn again after a question: the third time he hears the same sentence. Go on at the word.
- "I didn't get that one. Try a button!" after a real sentence. Say "Ohh, okay! I hear you." and go on.
- "Shall we go on?" / "Yes go on": the echo filter took his yes for her own words. While she waits for a yes or a no, a yes or a no is his.
- One "listening" flag for the page and another for the service: they drift apart. One place decides who has the floor.
- A pause made by stopping the sound only: the count runs on and every later word sits off the beat. Pause the clock, not the sound.

## Where the numbers come from
Finish a short rest, yield, then summarise and resume: Cao et al., "Interruption Handling for Conversational Robots" (RSS 2025, arxiv.org/abs/2501.01568): finish when under 2 s are left 13 of 13 good, yield at once 17 of 17, short "yeah" = go on 11 of 12; a system that ignores the person is right in 27 %.
Backchannel or interruption decided from words and sound, first and last second of a line treated apart: docs.livekit.io, adaptive interruption handling.
People mostly adapt, they do not only stop or go on (continue 15 %, adapt 46 %, yield 39 %): arxiv.org/abs/2609.13117.
Turn gap of about .2 s: Levinson and Torreira. One voice boss, script as states: skill voice-first-avatar. Steps with an exit and a ladder: skill nova-lead-orchestra. Values marked [CLI-FILL] in `live.js` are our own choice, not measured on people yet.

## Code (repo refael-ai-flow)
`public/n3d/live/mods/live.js` (the guard, all games: `"mods": [..., "chat", "listen", "start", "live", "log", "brain"]`, `"live": {"about": "v_...", "turn": "s_you"}`), `engine.js` `hold()` / `release()` (the game's own clock), `live/voice-live/` (her answers), `tools/n3d/talk/` (robot, lines, voice).
