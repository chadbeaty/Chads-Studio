#!/usr/bin/env python3
"""Free clean product reference: cut the product out of a supplier/listing photo and put it on plain white.

  cutout.py PHOTO [PHOTO ...] --out refs/            -> refs/<name>-clean.png (white, centred, square)
  cutout.py PHOTO --out refs/ --bg none              -> transparent PNG
  cutout.py PHOTO --out refs/ --aspect 9:16          -> other frame shapes

Runs on this machine with the open-source rembg model (MIT licence): no account, no credits.
Needs `pip install "rembg[cpu]"` (check_setup.sh installs it); the model (~176 MB) downloads on first use.
Always look at the result: thin parts (straps, cables, see-through plastic) can get clipped.
"""
import argparse, pathlib, sys

try:
    from PIL import Image
    from rembg import new_session, remove
except ImportError:
    sys.exit('Missing tools: run  pip install "rembg[cpu]" pillow  then try again.')


def frame(cut, aspect, size, bg, margin):
    w, h = (int(x) for x in aspect.split(":"))
    W, H = (size, round(size * h / w)) if w >= h else (round(size * w / h), size)
    solid = cut.getchannel("A").point(lambda v: 255 if v > 16 else 0)  # ignore faint halo
    box = solid.getbbox() or (0, 0, *cut.size)
    item = cut.crop(box)
    scale = min(W * (1 - 2 * margin) / item.width, H * (1 - 2 * margin) / item.height)
    item = item.resize((max(1, round(item.width * scale)), max(1, round(item.height * scale))), Image.LANCZOS)
    canvas = Image.new("RGBA", (W, H), (255, 255, 255, 0 if bg == "none" else 255))
    canvas.alpha_composite(item, ((W - item.width) // 2, (H - item.height) // 2))
    return canvas if bg == "none" else canvas.convert("RGB")


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("photos", nargs="+")
    p.add_argument("--out", default="refs")
    p.add_argument("--bg", choices=["white", "none"], default="white")
    p.add_argument("--aspect", default="1:1")
    p.add_argument("--size", type=int, default=2048, help="long side in pixels")
    p.add_argument("--margin", type=float, default=0.08, help="space around the product, share of the frame")
    p.add_argument("--model", default="isnet-general-use", help="rembg model (u2net is the fallback)")
    a = p.parse_args()
    out = pathlib.Path(a.out); out.mkdir(parents=True, exist_ok=True)
    session = new_session(a.model)
    for f in a.photos:
        src = Image.open(f).convert("RGB")
        cut = remove(src, session=session).convert("RGBA")
        dest = out / f"{pathlib.Path(f).stem}-clean.png"
        frame(cut, a.aspect, a.size, a.bg, a.margin).save(dest)
        print(f"saved {dest}")


if __name__ == "__main__":
    main()
