"""Contact sheet of stills: python3 sheet.py out.jpg cols scale file1 file2 ..."""
import sys
from PIL import Image
out,cols,sc=sys.argv[1],int(sys.argv[2]),float(sys.argv[3]); fs=sys.argv[4:]
ims=[Image.open(f) for f in fs]; w,h=ims[0].size; w2,h2=int(w*sc),int(h*sc); rows=(len(ims)+cols-1)//cols
S=Image.new('RGB',(w2*cols,h2*rows),'white')
for i,im in enumerate(ims): S.paste(im.resize((w2,h2)),((i%cols)*w2,(i//cols)*h2))
S.save(out,quality=80)
