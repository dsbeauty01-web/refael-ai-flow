#!/usr/bin/env python3
"""Makes the launcher icons and the splash picture of the Android package from the web app's own icons.
   Run from the repo root or anywhere:  python3 tools/app/android/make-icons.py
   Needs Pillow (pip install pillow). The results are small and are kept in the repo."""
import os
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
IMG = os.path.join(HERE, '..', '..', '..', 'public', 'app', 'img')
RES = os.path.join(HERE, 'app', 'src', 'main', 'res')
icon = Image.open(os.path.join(IMG, 'icon-512.png')).convert('RGBA')
mask = Image.open(os.path.join(IMG, 'icon-maskable-512.png')).convert('RGBA')

DENS = {'mdpi': 1, 'hdpi': 1.5, 'xhdpi': 2, 'xxhdpi': 3, 'xxxhdpi': 4}
for name, k in DENS.items():
    d = os.path.join(RES, 'mipmap-' + name); os.makedirs(d, exist_ok=True)
    # old phones (before Android 8): the plain icon, 48 dp
    icon.resize((round(48 * k),) * 2, Image.LANCZOS).save(os.path.join(d, 'ic_launcher.png'), optimize=True)
    # Android 8 and newer: a 108 dp layer of which the middle 72 dp is shown under the phone's own mask.
    # The whole maskable icon is put on those 72 dp, so its safe middle stays inside every mask shape.
    full, inner = round(108 * k), round(72 * k)
    fg = Image.new('RGBA', (full, full), (0, 0, 0, 0))
    fg.paste(mask.resize((inner, inner), Image.LANCZOS), ((full - inner) // 2,) * 2)
    fg.save(os.path.join(d, 'ic_launcher_foreground.png'), optimize=True)

d = os.path.join(RES, 'drawable-nodpi'); os.makedirs(d, exist_ok=True)
icon.resize((384, 384), Image.LANCZOS).save(os.path.join(d, 'splash.png'), optimize=True)
print('corner colour of the maskable icon (the adaptive background should be this):', '#%02X%02X%02X' % mask.getpixel((2, 2))[:3])
