"""python3 compare.py picture.png mine.png out.png  -> side by side at the same height"""
import sys; from PIL import Image
a,b=[Image.open(p).convert('RGB') for p in sys.argv[1:3]]; h=960; a=a.resize((int(a.width*h/a.height),h)); b=b.resize((int(b.width*h/b.height),h)); o=Image.new('RGB',(a.width+b.width,h)); o.paste(a,(0,0)); o.paste(b,(a.width,0)); o.save(sys.argv[3])
