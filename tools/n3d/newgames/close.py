import sys
from PIL import Image
# close.py out.jpg h x0 y0 x1 y1 (parts of the picture) files...
o,h=sys.argv[1],int(sys.argv[2]);b=list(map(float,sys.argv[3:7]));I=[]
for f in sys.argv[7:]:
    i=Image.open(f).convert('RGB');i=i.crop((int(b[0]*i.width),int(b[1]*i.height),int(b[2]*i.width),int(b[3]*i.height)));I.append(i.resize((round(i.width*h/i.height),h),Image.LANCZOS))
c=min(len(I),5);r=(len(I)+c-1)//c;w=I[0].width;S=Image.new('RGB',(c*w,r*h))
for k,i in enumerate(I):S.paste(i,(k%c*w,k//c*h))
S.save(o,quality=90)
