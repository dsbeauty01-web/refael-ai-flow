"""The second half of sil.cjs: difference of the two stills -> a white shape with soft edge, cut to her outline, 220 px high, webp with alpha."""
import numpy as np
from PIL import Image, ImageFilter
import os
H=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.join(H,'../../../public/n3d/live/arrive/')
for who in ('nova','nn','rio'):
    a=np.asarray(Image.open(f'/dev/shm/magic/sil/{who}-a.png').convert('RGB')).astype(int); b=np.asarray(Image.open(f'/dev/shm/magic/sil/{who}-b.png').convert('RGB')).astype(int)
    d=np.abs(a-b).sum(2)>36; w=d.shape[1]; d[:, :int(w*.2)]=False; d[:, int(w*.8):]=False
    m=Image.fromarray((d*255).astype('uint8')).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(1.2))
    box=m.point(lambda v:255 if v>60 else 0).getbbox(); m=m.crop(box); m=m.resize((round(m.width*220/m.height),220),Image.LANCZOS)
    im=Image.new('RGBA',m.size,(255,255,255,0)); im.putalpha(m); im.save(OUT+f'sil-{who}.webp',quality=70,method=6); print(who,box,m.size,os.path.getsize(OUT+f'sil-{who}.webp'))
