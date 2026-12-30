# Freeze and Energy as conversations (lane n23, 30 Dec 2026). The script: ../SCRIPT-freeze-energy.md. word lists after | = the words that get a mark k (second at which the word is heard)
L = dict(
    # Freeze
    z_today="Today, freeze. Watch me!|watch", z_music="When the music plays, we dance.|plays dance", z_stop="When it stops, we freeze!|stops freeze",
    z_still="First, only the freeze. Stand still, like me.|stand", z_yours="Now you. Don't move!", z_stillP="That's it. That's your freeze!", z_stillO="Okay! Now with music.",
    z_try="Now with music. Dance with me!|dance", z_got="You got it! Now the real game.", z_go="That's how it goes. Now the real game!",
    z_star="Star!", z_strong="Strong!", z_leg="One leg!", z_low="Low!",
    z_trick="Careful! One of these comes early.", z_last="Last one. This one is long!",
    z_p1="Rock solid!", z_p2="Nothing moved!", z_p3="You held it!", z_row="Three in a row!", z_ptrick="You held the trick!",
    z_close="So close! Hold until the music.", z_arms="Next one, lock your arms.", z_feet="Next one, heavy feet.", z_dance="Dance first. Then freeze!",
    z_bstar="Your star was the stillest one.", z_bstrong="Your strong one was the stillest.", z_bleg="Your one leg was the stillest one.", z_blow="Your low one was the stillest.", z_bstat="You stopped even on the trick!", z_bdance="You danced with me all the way!", z_b0="Next time, we dance it together!",
    z_b1="Your first freeze was the stillest one.", z_b2="Your second freeze was the stillest one.", z_b3="Your third freeze was the stillest one.", z_b5="Your fifth freeze was the stillest one.", z_b6="Your last freeze was the stillest one.",   # when the camera did not see the shape itself
    z_like="Just like me!", z_copy="So still! Now copy my shape, too.",
    # Energy
    e_today="Today, energy. Watch my light!|watch", e_small="Small move, small light.|small light", e_big="Big move, big light!|big light",
    e_try="Try it with me. Arms up, and down!|up down", e_got="There's your light!", e_on="Good, let's fill it up.",
    e_arms="First, only your arms. Big!|arms big", e_armsP="Your arms lit it up!", e_bounce="Now bounce! Down, and up.|down up", e_bounceP="That's a bounce!",
    e_all="Now everything. Arms and bounce!|everything", e_full="Full power!", e_dance="Now dance it out with me!",
    e_more="Bigger! Bigger!", e_half="Halfway!", n_here="Okay, we play right here!", e_bArms="Your arms made the most light!", e_bBounce="Your bounce made the most light!", e_bAll="Your whole body lit the room!", e_b1="You lit it up with me!", e_b0="Next time, we fill it together!")
# the Wave: words that only her live voice had (SET=wave python3 voice.py .../voice-wave2)
W = dict(f_1="There it is!", f_2="I saw that one!", f_3="Just like that!", f_4="Ha! You did it!", f_5="That one counts!", c_got="I caught it!", c_mine="My turn!", c_send="Send it back!")
import os
if os.environ.get('SET') == 'wave': L = W
MARK = {n: (t.split('|')[1].split() if '|' in t else []) for n, t in L.items()}; L = {n: t.split('|')[0] for n, t in L.items()}
