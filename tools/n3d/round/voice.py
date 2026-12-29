# Lines of the clear round (r_*, 29 Dec 2026), in her same recorded voice: the free local pipeline of tools/n3d/voice, tools/n3d/door/voice and tools/n3d/wave/desk_voice.py
# (Chatterbox-turbo ONNX with the made-up speaker heartW.wav, best of up to 6 takes, every take read back by Whisper, Rhubarb mouth shapes).
#   cd <work folder with heartW.wav, wh/ (faster-whisper base.en), Rhubarb*/, raw/>;  CB=<chatterbox folder>/ python3 voice.py <repo>/public/n3d/live/voice-wave [line ...]
import os, sys
L = dict(
    r_intro="We make a wave with our arm. Wrist, elbow, shoulder. I go first, then you.",
    r_pick="Which arm? Left, or right?",
    r_pick2="Lift one arm, or say left or right.",
    r_pickme="Let's take this arm!",
    r_left="Left side! Let's go!",
    r_right="Right side! Let's go!",
    r_wrist="First the wrist. I do three, then you do three.",
    r_elbow="Next, the elbow. I do three, then you do three.",
    r_shoulder="Next, the shoulder. I do three, then you do three.",
    r_row="Now all three in a row. I do two, then you do two.",
    r_row2="Now your other arm. All three in a row. I go first.",
    r_all="Now the whole wave, from hand to hand. I go first, then you.",
    r_catch="Last one! I send you the wave. You catch it, and send it back.",
    r_you="Your turn! Three times.",
    r_youB="Now you! I'm watching.",
    r_youC="Your turn!",
    r_1="One.", r_2="Two.", r_3="Three.",
    r_gotW="Three! I saw your wrist go up.",
    r_gotE="Three! Your elbow floated right up.",
    r_gotS="Three! Your shoulder went up to your ear.",
    r_gotR="Wrist, elbow, shoulder. I saw it travel!",
    r_saw="I saw that go up!",
    r_again="One more time. I go first, then you.",
    r_slow="Okay, slower. I go first, then you.",
    r_see="I'm up here, in the top half. Watch my arm!",
    r_whoMe="I go first. Watch my arm. Then it's your turn.",
    r_whoYou="It's your turn! I'm watching you.",
    r_help="Watch my arm first. Then you do the same.",
    r_next="Okay, next one!",
)
if __name__ == '__main__':
    src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../wave/desk_voice.py')).read()
    a, b = src.index('L = dict('), src.index('OUT, only')
    sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../voice'))
    exec(compile(src[:a].replace("os.path.dirname(os.path.abspath(__file__)), '../voice'", "os.path.dirname(os.path.abspath(__file__)), '../voice'") + src[b:], 'desk_voice.py', 'exec'))
