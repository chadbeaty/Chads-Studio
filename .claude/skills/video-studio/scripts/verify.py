#!/usr/bin/env python3
"""Check a finished video before the owner sees it.

  verify.py FINAL.mp4            (reads FINAL.edit.json written by edit.py)

Checks size, frame rate, length, audio, B-roll pacing, text timing and that every text sits inside the
TikTok/Reels safe zone. Writes FINAL.sheet.jpg: a contact sheet of frames at the text moments and every cut,
for Claude to look at. Exits 1 if any check fails.
"""
import json, pathlib, subprocess, sys

SAFE = dict(left=0.06, right=0.84, top=0.10, bottom=0.78)


def main(path):
    p = pathlib.Path(path)
    rep = json.loads(p.with_suffix(".edit.json").read_text())
    pr = json.loads(subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration:stream=codec_type,width,height,r_frame_rate",
         "-of", "json", str(p)], capture_output=True, text=True, check=True).stdout)
    v = next(s for s in pr["streams"] if s["codec_type"] == "video")
    has_audio = any(s["codec_type"] == "audio" for s in pr["streams"])
    dur = float(pr["format"]["duration"])
    W, H = rep["size"]
    checks = []
    checks.append(("size", (v["width"], v["height"]) == (W, H), f"{v['width']}x{v['height']}"))
    num, den = map(int, v["r_frame_rate"].split("/"))
    checks.append(("frame rate", abs(num / den - rep["fps"]) < 0.5, f"{num / den:.2f} fps"))
    checks.append(("length 7-35 s", 7 <= dur <= 35, f"{dur:.2f}s"))
    checks.append(("music", has_audio == (rep["song_offset"] is not None), "audio present" if has_audio else "silent"))
    long = [s for s in rep["shots"][1:] if s["dur"] > 2.0 + 1e-3]
    checks.append(("B-roll 2 s or less", not long, ", ".join(f"{s['clip']} {s['dur']}s" for s in long) or "ok"))
    for t in rep["texts"]:
        x, y, w, h = t["box"]
        inside = (x >= W * SAFE["left"] - 1 and x + w <= W * SAFE["right"] + 1 and
                  y >= H * SAFE["top"] - 1 and y + h <= H * SAFE["bottom"] + 1)
        checks.append((f"text in safe zone: {t['text'][:30]}", inside, f"box {t['box']}"))
        a, b = t["t"]
        checks.append((f"text timing: {t['text'][:30]}", 0 <= a < b <= dur + 0.05 and b - a >= 1.2,
                       f"{a:.2f}-{b:.2f}s"))
    # contact sheet: each text's middle, each cut + 0.3 s, and the last frame
    times = sorted({round((t["t"][0] + t["t"][1]) / 2, 2) for t in rep["texts"]} |
                   {round(c + 0.3, 2) for c in rep["cuts"]} | {round(dur - 0.1, 2)})
    sheet = p.with_suffix(".sheet.jpg")
    sel = "+".join(f"between(t,{x - 0.017},{x + 0.017})" for x in times)
    cols = min(len(times), 6); rows = (len(times) + cols - 1) // cols
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(p), "-vf",
                    f"select='{sel}',scale=270:-2,drawtext=text='%{{pts\\:hms}}':x=6:y=6:fontsize=20:"
                    f"fontcolor=yellow:box=1:boxcolor=black@0.6,tile={cols}x{rows}",
                    "-frames:v", "1", "-vsync", "vfr", str(sheet)], check=True)
    ok = all(c[1] for c in checks)
    for name, good, detail in checks:
        print(f"{'PASS' if good else 'FAIL'}  {name}: {detail}")
    print(f"contact sheet: {sheet}")
    print("ALL CHECKS PASSED" if ok else "SOME CHECKS FAILED")
    return ok


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    sys.exit(0 if main(sys.argv[1]) else 1)
