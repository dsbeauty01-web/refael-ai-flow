"""NOVA-WRAP body (run B): the baked pictures as webp for the repo.  python3 towebp.py BAKEDIR DATADIR"""
import sys
from PIL import Image
for n in ('A_color2', 'B_color2', 'B_normal'):
    Image.open(f'{sys.argv[1]}/tex_{n}.png').save(f'{sys.argv[2]}/tex_{n}.webp', quality=88, method=6)
