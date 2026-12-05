"""Turns the avatar renders into the web images the game loads.

For each you-<look>-<rank>-<name>.png it writes, into <out_dir>:
  you-<look>-<rank>.webp       full figure on its projector (576 x 768)
  you-<look>-<rank>-bust.webp  head and shoulders for story scenes (400 x 500)
  you-<look>-<rank>-face.webp  square head crop for the top bar (160 x 160)

Run: python avatar_assets.py <renders_dir> <out_dir>
"""
import glob
import os
import re
import sys

from PIL import Image

src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
CX = 0.49        # the figure's centre, as a share of the frame width (same camera for every render)
for f in sorted(glob.glob(os.path.join(src, "you-*-*-*.png"))):
    m = re.search(r"you-([ab])-(\d)-", os.path.basename(f))
    look, rank = m.group(1), m.group(2)
    im = Image.open(f).convert("RGBA")
    w, h = im.size
    im.resize((576, 768), Image.LANCZOS).save(os.path.join(out, f"you-{look}-{rank}.webp"), quality=86, method=6)
    bh = int(h * 0.42)
    bw = int(bh * 0.8)
    x0 = int(w * CX - bw / 2)
    y0 = int(h * 0.11)
    im.crop((x0, y0, x0 + bw, y0 + bh)).resize((400, 500), Image.LANCZOS).save(os.path.join(out, f"you-{look}-{rank}-bust.webp"), quality=86, method=6)
    s = int(h * 0.17)
    fx = int(w * CX - s / 2)
    fy = int(h * 0.125)
    im.crop((fx, fy, fx + s, fy + s)).resize((160, 160), Image.LANCZOS).save(os.path.join(out, f"you-{look}-{rank}-face.webp"), quality=88, method=6)
    print("assets", look, rank)
