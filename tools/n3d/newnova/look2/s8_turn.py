"""8 second turntable with a small arm wave: frames, then ffmpeg. python3 s8_turn.py [first last]"""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from stage import *
A=load(); studio(); N=192; os.makedirs(W+'/turn',exist_ok=True); cam((0,-7,1.02),(0,0,.86),108); sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(min(1,max(0,(x-a)/(b-a))))
lo,hi=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (0,N)
for f in range(lo,hi):
    fn=f'{W}/turn/{f:04d}.png'
    if os.path.exists(fn): continue
    t=f/24; w=sm(.2,.9,t)*(1-sm(2.6,3.3,t))+sm(6.0,6.7,t)*(1-sm(7.4,8.0,t)); q=2*math.pi*t/1.15; br=math.sin(2*math.pi*t/4)
    P=[('Hips',Y,1.5*math.sin(2*math.pi*t/2)*(.4+.6*w)),('Spine1',X,1.0*br),('Head',Y,5*w+1.5*br),('Head',Z,2*br),('LeftArm',Y,48),('LeftForeArm',X,-9),
       ('RightShoulder',Y,8*w),('RightArm',Y,-46+w*(86+7*math.sin(q))),('RightForeArm',X,-9*(1-w)),('RightForeArm',Y,w*(8+30*math.sin(q-.8))),('RightHand',Y,w*(-4+34*math.sin(q-1.7)))]+curlhand('Left',.9)+curlhand('Right',.9*(1-w))
    P+=[(f'RightHand{g}{j}',Y,w*10*math.sin(q-2.4)) for g in('Index','Middle','Ring','Pinky') for j in(1,2)]
    P+=[(f'Pony{i}',Y,(2.0+w*1.5)*math.sin(2*math.pi*t/2-.6*i)) for i in(1,2,3,4)]
    pose(A,P); A.rotation_euler[2]=2*math.pi*sm(1.0,7.0,t)*0+2*math.pi*(t/8 if t<8 else 1)
    b=max(math.exp(-((t-c)/.07)**2) for c in(1.9,5.9,7.2)); face(dict(smileOpen=.55+.35*w,browOuterUpLeft=.25+.2*w,browOuterUpRight=.25+.2*w,mouthSmileLeft=.15,mouthSmileRight=.15,eyeBlinkLeft=b,eyeBlinkRight=b)); render(fn,640,960,14,V_)
