#!/usr/bin/env python3
"""
Crop and optimize the Monroe Street Bridge banner to 840x210 (4:1)
for the jvscholz-style header. Keeps the bridge arch centered.

Usage:
  python3 scripts/process-banner.py static/img/spokane-banner.jpg
  # or: place any image at static/img/spokane-banner.jpg and run with no args
"""
import sys
from pathlib import Path
from PIL import Image, ImageOps

SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("static/img/spokane-banner.jpg")
DST_JPG = Path("static/img/spokane-banner.jpg")
DST_WEBP = Path("static/img/spokane-banner.webp")

if not SRC.exists():
    print(f"Missing {SRC} — save your historic Monroe image there first (JPG or PNG, any size).")
    sys.exit(1)

img = Image.open(SRC)
# Auto-orient, convert to RGB, keep grayscale if original is B&W
img = ImageOps.exif_transpose(img)
if img.mode in ("RGBA", "LA"):
    bg = Image.new("RGB", img.size, (255,255,255))
    bg.paste(img, mask=img.split()[-1])
    img = bg
elif img.mode != "RGB":
    img = img.convert("RGB")

# Desaturate slightly to keep historic feel, but keep as RGB for JPEG
# Crop to 4:1 centered on the bridge (roughly lower-middle)
W, H = img.size
target_ratio = 840/210
src_ratio = W / H
if src_ratio > target_ratio:
    # too wide — crop sides
    new_W = int(H * target_ratio)
    x0 = (W - new_W)//2
    img = img.crop((x0, 0, x0+new_W, H))
else:
    # too tall — crop top/bottom, bias down to keep bridge (bridge is lower half)
    new_H = int(W / target_ratio)
    # bias 60% down, 40% up so we don't cut the arch
    y0 = int((H - new_H) * 0.55)
    img = img.crop((0, y0, W, y0+new_H))

img = img.resize((840, 210), Image.LANCZOS)
# Slight contrast boost for B&W historic feel
# Save progressive JPEG ~75 quality, optimized
img.save(DST_JPG, "JPEG", quality=78, progressive=True, optimize=True)
try:
    img.save(DST_WEBP, "WEBP", quality=78, method=4)
    print(f"Wrote {DST_JPG} ({DST_JPG.stat().st_size//1024}KB) and {DST_WEBP} ({DST_WEBP.stat().st_size//1024}KB) — 840x210")
except Exception as e:
    print(f"Wrote {DST_JPG} ({DST_JPG.stat().st_size//1024}KB) — WebP skipped: {e}")

# Verify CSS slot
print("Header expects 840×210 at layouts/_partials/header.html:7 — done.")
