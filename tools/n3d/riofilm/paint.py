"""Cloth pictures of rio-star -> film: seams are no longer white outlines. The thin light stitches go, light rests inside the jacket become cloth, the white piping of his picture stays but thinner, warmer and shaded. python3 paint.py DIR   reads DIR/rio_A_color.webp, writes DIR/A_film.png; ao.npz -> DIR/ao_NAME.bin"""
import sys,numpy as np,cv2; D=sys.argv[1]; a=cv2.imread(D+'/rio_A_color.webp').astype(np.float32); H,W=a.shape[:2]; k=W/1000; out=a.copy(); j=np.zeros((H,W),bool); j[:int(832*k),:int(690*k)]=1
hsv=cv2.cvtColor(a.astype(np.uint8),cv2.COLOR_BGR2HSV).astype(int); h,s,v=hsv[...,0],hsv[...,1],hsv[...,2]; b,g,r=[a[...,i] for i in range(3)]
white=j&(s<70)&(v>165); body=cv2.morphologyEx(white.astype(np.uint8),cv2.MORPH_OPEN,np.ones((int(4*k)|1,)*2,np.uint8)); wide=cv2.dilate(body,np.ones((3,3),np.uint8))&white   # real piping
light=j&~wide.astype(bool)&((v>172)&(h>75)&(h<105)&(s<215)&(r>40)|white)                                    # stitches, light rests
light=cv2.dilate(light.astype(np.uint8),np.ones((3,3),np.uint8)).astype(bool)&j
out=cv2.inpaint(np.clip(out,0,255).astype(np.uint8),light.astype(np.uint8)*255,5,cv2.INPAINT_TELEA).astype(np.float32)
big=light&(cv2.morphologyEx(light.astype(np.uint8),cv2.MORPH_OPEN,np.ones((int(9*k)|1,)*2,np.uint8))>0); out[big]=np.array([140,132,6])*.62      # inside of the jacket: dark cloth
thin=cv2.erode(wide,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5))); edge=wide.astype(bool)&~thin.astype(bool); t2=cv2.inpaint(out.astype(np.uint8),wide*255,5,cv2.INPAINT_TELEA).astype(np.float32); m=cv2.GaussianBlur(thin.astype(np.float32),(0,0),1.1*k)[...,None]; pip=np.array([196,212,226],np.float32)*.93; jm=(wide.astype(bool)|cv2.dilate(wide,np.ones((7,7),np.uint8)).astype(bool))[...,None]; mix=t2*(1-m)+pip*m; out=np.where(jm&j[...,None],mix,out)
sh=cv2.GaussianBlur(cv2.dilate(thin,np.ones((9,9),np.uint8)).astype(np.float32),(0,0),4*k)[...,None]; out*=1-.22*sh*(1-m)*j[...,None]     # the cloth sinks a little beside the piping
cv2.imwrite(D+'/A_film.png',np.clip(out,0,255).astype(np.uint8))
z=np.load(D+'/ao.npz')
for n in('Top','Legs','Skin','Face'): z[n].astype('<f4').tofile(f'{D}/ao_{n}.bin')
print('piping',int(wide.sum()),'stitches and rests',int(light.sum()),'inside',int(big.sum()))
