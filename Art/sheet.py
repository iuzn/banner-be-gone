#!/usr/bin/env python3
"""One picture of everything in build/shots."""
from PIL import Image, ImageDraw
import glob
f = sorted(glob.glob('build/shots/*.png')); w, h = 300, 652
o = Image.new('RGB', (w * 5, (h + 20) * ((len(f) + 4) // 5)))
for i, p in enumerate(f):
    o.paste(Image.open(p).convert('RGB').resize((w, h)), (i % 5 * w, i // 5 * (h + 20) + 20))
    ImageDraw.Draw(o).text((i % 5 * w + 5, i // 5 * (h + 20) + 4), p, fill='white')
o.save('build/sheet.png')
