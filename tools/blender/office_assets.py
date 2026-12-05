"""Finishes the office renders for the web: adds bloom to the lights and screens, matches the
foreground layer to the bloomed background, and writes WebP files and the JSON the game reads.

Run: python office_assets.py <render_dir> <public_out_dir> <json_out_dir>
"""
import glob
import json
import os
import shutil
import sys

import numpy as np
from PIL import Image, ImageFilter

src, out, jout = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(out, exist_ok=True)
os.makedirs(jout, exist_ok=True)


def blur(arr, r):
    im = Image.fromarray(np.clip(arr * 255, 0, 255).astype(np.uint8))
    return np.asarray(im.filter(ImageFilter.GaussianBlur(r))).astype(np.float32) / 255


bg = np.asarray(Image.open(f"{src}/office-bg.png").convert("RGBA")).astype(np.float32) / 255
rgb, a = bg[..., :3] * bg[..., 3:4], bg[..., 3]           # premultiplied
lum = rgb @ np.array([0.2126, 0.7152, 0.0722], np.float32)
mx, mn = rgb.max(axis=2), rgb.min(axis=2)
sat = (mx - mn) / np.maximum(mx, 1e-4)
# glow from coloured lights and screens, and from the very brightest whites (lamps), not from lit white desks
weight = np.clip((lum - 0.45) / 0.3, 0, 1) * np.clip((sat - 0.25) / 0.3, 0, 1) + np.clip((lum - 0.93) / 0.07, 0, 1)
bright = rgb * np.clip(weight, 0, 1)[..., None]
glow = 0.55 * blur(bright, 6) + 0.45 * blur(bright, 26)
rgb2 = np.clip(rgb + glow, 0, 1)
a2 = np.clip(np.maximum(a, glow.max(axis=2) * 1.2), 0, 1)
out_rgb = np.where(a2[..., None] > 1e-4, rgb2 / np.maximum(a2[..., None], 1e-4), 0)
bg_final = np.dstack([np.clip(out_rgb, 0, 1), a2])
Image.fromarray((bg_final * 255).astype(np.uint8), "RGBA").save(f"{out}/office-bg.webp", quality=86, method=6)

fg = np.asarray(Image.open(f"{src}/office-fg.png").convert("RGBA")).astype(np.float32) / 255
fg_final = np.dstack([bg_final[..., :3], fg[..., 3]])
Image.fromarray((fg_final * 255).astype(np.uint8), "RGBA").save(f"{out}/office-fg.webp", quality=88, method=6)
print("office layers done")

for f in sorted(glob.glob(f"{src}/you-*-*-*.png")):
    name = os.path.basename(f)[:-4]
    Image.open(f).convert("RGBA").save(f"{out}/{name}.webp", quality=88, method=6)
print("sprites done")
for j in ("office-map.json", "office-sprites.json"):
    if os.path.exists(f"{src}/{j}"):
        shutil.copy(f"{src}/{j}", f"{jout}/{j}")
print("json copied")
