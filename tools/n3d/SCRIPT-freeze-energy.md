# The script of Freeze and Energy (30 Dec 2026, lane n23)
Written in the owner's style: show the whole first, then the parts; the word and the move are the same thing at the same moment; one sign, one message; not childish. Code: `live/mods/freeze.js`, `live/mods/energy.js`, shared kit `live/talkkit.js`. Lines: `fe/lines.py`.

## Shared
- Start as in Up Groove and Wave (mods/start.js): name if unknown, else "Hi again!"; "Today, ..."; the whole thing once, nobody talks; two short sentences; card "Put the phone down. Step back" only when she cannot see him, and she waits; one try together; then the game.
- WATCH NOVA (gold frame on her half, his half dark) / YOUR TURN: ... or DANCE! (gold frame on his half). Never two.
- NEXT and AGAIN: finger, typed or spoken are the same.
- Nobody there for 2.2 s in the game: music waits, card, she waits, then the same dance begins again. After 60 s of nobody: a kind end.
- Praise only from the judge. A miss is never named; she gives the next target.
- End: a card with what he won and ONE true thing he did, then "Again, or a new game?". A word is a button there too.
- Somebody who was here before does not hear the two teaching sentences again.

## 1 Freeze
| She says | She does | He does | The camera must see | If not |
|---|---|---|---|---|
| Today, freeze. Watch me! | goes into the dance | watches | nothing | |
| (nobody talks) ... Freeze! | 9 beats of dance, the music is cut, she stands as a star, her room is ice, 2 s | watches | nothing | |
| When the music **plays**, we **dance**. | the music starts on "plays", she dances | | | NEXT = on |
| When it **stops**, we **freeze**! | the music stops on "stops", she stands as a star on "freeze" | | | AGAIN = both sentences once more |
| (card) Put the phone down and step back until I see your knees. | waits | steps back | head, shoulders, hips, a knee | after 15 s "Stay here" = top half only (star and strong) |
| First, only the freeze. **Stand** still, like me. | stands | | | |
| Now you. Don't move! | stands | stands 2 s, a ring fills | how still his still is; nothing is scored | |
| That's it. That's your freeze! | nods | | he really stood still | "Okay! Now with music." |
| Now with music. Dance with me! | dances 12 beats, he too | dances, freezes 2.5 s | 1 s of real dancing, then no part moving | "That's how it goes. Now the real game!" |
| You got it! Now the real game. | | | gold | |
| Star! / Strong! / One leg! / Low! | dances; the figure of the shape stands top left 8 beats before; goes into the shape half a beat before the cut | dances on | | he stands: the friends wave, JOIN IN! |
| (GET READY..., five rising ticks) Freeze! | stands in the shape | stands 2.5 s | nothing moves after .9 s | |
| Rock solid! / Nothing moved! / You held it! / Three in a row! | cheers | | gold star | almost: "So close! Hold until the music." arm moved: "Next one, lock your arms." body: "Next one, heavy feet." did not dance: "Dance first. Then freeze!" each twice at most |
| Careful! One of these comes early. | in the dance of the third | | | |
| (no warning) Freeze! ... You held the trick! | the fourth, 1.5 s after the music is back | | gold | as above |
| Last one. This one is long! | dance, 5 s of ice | holds 5 s | | |
| Your star / strong one / one leg / low one was the stillest. | cheers, medal card | | the calmest of his gold holds | no gold: "You danced with me all the way!" only if he danced in all six; else "Next time, we dance it together!" |
| Again, or a new game? | waves | says it or taps | | |
Six freezes: 20, 18, 18, 3 (early), 20, 18 beats of dance at 120 a minute.

## 2 Energy
| She says | She does | He does | The camera must see | If not |
|---|---|---|---|---|
| Today, energy. Watch my light! | | watches | nothing | |
| (nobody talks) | small groove, her light stands low; then her big dance, it runs to the top and bursts | watches | | |
| Small move, small **light**. | a small bounce, the light is small on "light" | | | |
| Big move, big **light**! | both arms high, the light is full on "light" | | | |
| (card) as in Freeze | waits | steps back | | "Stay here" = top half |
| Try it with me. Arms **up**, and **down**! | arms high on "up", down on "down", then with music | does it with her | movement for 2.2 s or 40 % of a star | "Good, let's fill it up." |
| There's your light! | | | yes | |
| First, only your **arms**. **Big**! | arms up on "arms", wide on "Big", then 4 beats, her light fills | watches | | |
| Your turn! | stands almost still, looks at him | moves his arms until the star is full (5 s of full movement) | arms against his own shoulders; any other movement fills at half speed | 6 s nothing: friends wave, JOIN IN! 9 s: "Let's do it together!" and she moves with him. Small moves: "Bigger! Bigger!" twice at most. 24 s nothing: "Let's try the next one." |
| Your arms lit it up! | cheers | | more than half of the star came from the arms | nothing is said |
| Now bounce! **Down**, and **up**. | sinks on "down", tall on "up", 4 beats | You! | shoulders going up and down | as above, sooner |
| That's a bounce! | | | as above | |
| Now everything. Arms and bounce! | her big dance | Now you! | all of him | |
| Full power! | cheers | | three stars | |
| Now dance it out with me! | recorded dance, 16 beats together | dances | he really moved in this game | left out |
| Your whole body lit the room! / Your arms made the most light! / Your bounce made the most light! / You lit it up with me! | card with his stars | | which part gave how much light, measured | "Next time, we fill it together!" |
| Again, or a new game? | waves | | | |

## Music
Both songs are ours: `fe/song.py` makes them from numbers (no samples). Freeze 120, Energy 126 beats a minute, 64 beats each, a clean loop. The old Freeze song (unknown licence) is not used.
