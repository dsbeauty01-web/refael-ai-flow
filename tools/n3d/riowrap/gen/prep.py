import sys, numpy as np
from PIL import Image
from rembg import remove, new_session
src=sys.argv[1]; out=sys.argv[2]
im=Image.open(src).convert('RGB')
im.save(out+'/in_raw.png')
s=new_session('isnet-general-use')
cut=remove(im, session=s)
cut.save(out+'/in_cut.png')
a=np.array(cut)[...,3]
ys,xs=np.where(a>128); print('bbox',xs.min(),xs.max(),ys.min(),ys.max())
# head only: cut below the chin line (collar starts about y=560 of 740), soft
def square(c, ratio, name, bg=(127,127,127)):
    a=np.array(c); al=a[...,3]
    ys,xs=np.where(al>128); x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max()
    crop=c.crop((x0,y0,x1+1,y1+1)); w,h=crop.size; S=int(max(w,h)/ratio)
    canvas=Image.new('RGBA',(S,S),(0,0,0,0)); canvas.paste(crop,((S-w)//2,(S-h)//2)); canvas=canvas.resize((1024,1024),Image.LANCZOS)
    canvas.save(out+'/'+name+'_rgba.png')
    b=Image.new('RGB',canvas.size,bg); b.paste(canvas,mask=canvas.split()[3]); b.save(out+'/'+name+'_grey.png')
square(cut,0.85,'shoulders')
h=cut.copy(); a=np.array(h); yy=np.arange(a.shape[0])[:,None]
fade=np.clip((600-yy)/30.0,0,1); a[...,3]=(a[...,3]*fade).astype(np.uint8)
square(Image.fromarray(a),0.85,'head')
