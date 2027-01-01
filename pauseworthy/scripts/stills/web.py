# Turns final/<name>.png into the sizes the site serves. Run from this folder: python web.py
import glob, os
from PIL import Image
OUT = "../../public/work/"
for f in sorted(glob.glob("final/*.png")):
    name, im = os.path.basename(f)[:-4], Image.open(f).convert("RGB")
    for w in (320, 480, 720):
        k = im.resize((w, w * 16 // 9), Image.LANCZOS)
        k.save(f"{OUT}{name}-{w}.avif", quality=62, speed=5)
        k.save(f"{OUT}{name}-{w}.webp", quality=80, method=6)
