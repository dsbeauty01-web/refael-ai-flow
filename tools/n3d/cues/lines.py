# What Nova says about a try (lane n22, 30 Dec 2026). Every line is about what he DID, or an invitation. Never "wrong", never a trait ("you are great"), never a number.
L = dict(
 t_wrist="Your wrist is moving!", t_wrist2="I see your hand going!", t_elbow="Your elbow is moving!", t_elbow2="There goes that elbow!", t_shoulder="Your shoulder moved!", t_shoulder2="I see that shoulder!",
 t_arm="There goes your arm!", t_arm2="I see your arms moving!", t_knees="Your knees are going!", t_knees2="I see those knees!", t_hips="Your hips are moving!", t_hips2="I see those hips!", t_chest="Your chest is moving!", t_chest2="I see your chest!",
 t_shoulders="Your shoulders are moving!", t_shoulders2="I see those shoulders!", t_head="Your head is moving!", t_head2="I see your head going!", t_body="Your whole body is moving!", t_body2="You're moving! I see you!", t_dance="You're dancing!", t_dance2="Ooh, look at you move!",
 t_try="You're trying it! I see you.", t_try2="Yes! Keep trying that.", t_bigger="So close! A little bigger.", t_higher="Almost! A little higher.", t_back="There you go!", t_back2="You're back with me!",
 t_best="That was your biggest one!", t_best2="Whoa, that one was big!", t_got="You got it! You kept trying.", t_got2="There it is! You found it!",
 t_other="I like that! Now try this one.", t_other2="Fun move! Follow the light now.", t_come="Come dance with me!", t_tiny="Just a tiny one, with me.", t_tiny2="Let's do a small one, slowly.", t_show="Show me big, so I can see it!", t_part="Do you want another part? Say next!", t_stop="You stopped! I saw that.", t_stop2="Ooh, you slowed right down!",
 t_endMany="You kept trying! I love that.", t_endMany2="You tried again and again!", t_endGrew="It got bigger and bigger!", t_endOnce="You gave it a try!",
 t_byeMany="You tried so many times today. That's how dancers grow!", t_byeGrew="You started small, and then you got big. I saw it!", t_byeFew="You gave it a try today. I loved that!")
if __name__ == '__main__': print(len(L), 'lines', sum(len(v) for v in L.values()), 'letters')
