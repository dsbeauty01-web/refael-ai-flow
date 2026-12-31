import json,sys
cfg,port,out=sys.argv[1:4]; h=float(sys.argv[4]) if len(sys.argv)>4 else .36
do=[];st=[];t=0
for m in ['rest','warm','proud','listening','encouraging','thinking','joy','doubt','sleepy']:
    look={'thinking':"LIFE.look('up',3)"}.get(m,"LIFE.look('eyeL',4)")
    do.append([t,f"LIFE.mood('{m}');{look};LIFE.bk.last=LIFE.clk"]);st.append(t+1.9);t+=2.1
for m in ['surprised','nearly']:
    do.append([t,f"LIFE.mood('warm');LIFE.act('{m}',1);LIFE.look('eyeL',4)"]);st.append(t+.27 if m=='surprised' else t+.6);t+=2
do.append([t,"LIFE.look('eyeL',3);LIFE.blink('asked','full',.2)"]);st.append(t+.30)
json.dump([dict(out=out,cfg=cfg,port=int(port),cam=dict(h=h),do=do,stills=st,cols=6,size=[380,420],pre=.2,fps=30)],open('j_'+cfg+'.json','w'))
