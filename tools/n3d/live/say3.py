import re
s=open('../tools/n3d/live/say2.py').read(); a=s.index('L=dict('); b=s.index('\n',a)
s=s[:a]+'''L=dict(c_hi="Hi! I'm Nova. Do you want to become a creature?",c_hands="Put both hands up, high!",c_wow="WHOA! Look at you!",c_be="That's you! Move, and it moves with you.",c_jump="Can you jump?",c_dance="Okay okay! Let's dance!",c_five="High five!",c_yes="YESSS! We are a team!",c_end="I loved that. Come back and play with me!")'''+s[b:]
s=s.replace("../public/n3d/puppet/lines.json","../public/n3d/live/voice/lines.json"); open('say3r.py','w').write(s)
