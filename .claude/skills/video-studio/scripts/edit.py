#!/usr/bin/env python3
"""Cut a finished vertical video from an edit list. No CapCut.

  edit.py EDL.json OUT.mp4

EDL (paths are relative to the EDL file):
{
  "size": [1080, 1920], "fps": 30,
  "audio": "song.m4a",                 # cut by audio.py; its song.json gives the drop and the beat
  "drop_on": 1,                        # index of the shot that starts on the beat drop (first B-roll)
  "broll_beats": 2,                    # B-roll shots after the drop last this many beats (default: their own dur)
  "max_broll": 2.0,                    # B-roll shots are never longer than this (owner's rule)
  "shots": [
    {"clip": "clips/hook-321_01.mp4", "in": 0.0, "dur": 5.8},
    {"clip": "clips/broll-kitchen_02.mp4", "in": 0.5, "dur": 1.6},
    ...
  ],
  "texts": [
    {"text": "Don't show this to a {niche person} 😮", "start": 0, "end": 3},
    {"text": "Comment {WORD} if you want one 👇", "start": "last", "end": "end", "y": 0.30}
  ]
}
Text defaults (from references/style.md): TikTok Sans ExtraBold, white with a black outline, centred, top of
the text at 30% of the height (clear of TikTok's buttons on the right and caption at the bottom). Per text you
may set "y" (0-1, top of the block), "size" (px), "style": "outline" | "box" | "plain".
"start"/"end" accept seconds, "last" (start of the last shot), "drop" (the beat drop) or "end".
The music is placed so its drop lands exactly on the cut into shot `drop_on`.
"""
import json, pathlib, re, subprocess, sys, tempfile
from PIL import Image, ImageDraw, ImageFont

HERE = pathlib.Path(__file__).resolve().parent
FONT = HERE.parent / "fonts" / "TikTokSans-800.ttf"
EMOJI_FONTS = ["/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf",
               "/System/Library/Fonts/Apple Color Emoji.ttc"]
EMOJI_RE = re.compile("([\U0001F000-\U0001FAFF\u2600-\u27BF\u2B00-\u2BFF\u2300-\u23FF\uFE0F\u200D"
                      "\U0001F1E6-\U0001F1FF\u00A9\u00AE\u203C\u2049\u2122\u2139\u3030\u303D]+)")
SAFE = dict(left=0.06, right=0.84, top=0.10, bottom=0.78)  # TikTok/Reels UI-free zone


def probe(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration:stream=codec_type",
                          "-of", "json", path], capture_output=True, text=True, check=True).stdout
    j = json.loads(out)
    return float(j["format"]["duration"]), any(s["codec_type"] == "audio" for s in j["streams"])


def _emoji_font(px):
    for f in EMOJI_FONTS:
        if pathlib.Path(f).exists():
            try:
                return ImageFont.truetype(f, 109), px / 109
            except OSError:
                continue
    return None, 1


def _runs(text):
    return [(p, bool(EMOJI_RE.fullmatch(p))) for p in EMOJI_RE.split(text) if p]


def _measure(word_runs, font, px):
    w = 0
    for t, is_emoji in word_runs:
        w += int(px * 1.15 * len([c for c in t if c not in "\uFE0F\u200D"])) if is_emoji else font.getlength(t)
    return w


def text_card(text, width, px=78, style="outline"):
    """Render text (with colour emoji) to a transparent PNG, wrapped to `width`."""
    font = ImageFont.truetype(str(FONT), px)
    efont, escale = _emoji_font(px)
    words, lines, cur = text.split(" "), [], []
    for wd in words:
        trial = " ".join(cur + [wd])
        if cur and _measure(_runs(trial), font, px) > width:
            lines.append(" ".join(cur)); cur = [wd]
        else:
            cur.append(wd)
    if cur:
        lines.append(" ".join(cur))
    line_h = int(px * 1.22)
    stroke = max(3, px // 14) if style == "outline" else 0
    pad = 28 if style == "box" else stroke + 6
    widths = [_measure(_runs(l), font, px) for l in lines]
    W = int(max(widths) + 2 * pad); H = int(line_h * len(lines) + 2 * pad)
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if style == "box":
        d.rounded_rectangle([0, 0, W - 1, H - 1], radius=22, fill=(0, 0, 0, 150))
    for i, line in enumerate(lines):
        x = (W - widths[i]) / 2; y = pad + i * line_h
        for t, is_emoji in _runs(line):
            if is_emoji and efont:
                for ch in [c for c in re.findall(r".\uFE0F?", t) if c not in "\u200D"]:
                    tile = Image.new("RGBA", (140, 140), (0, 0, 0, 0))
                    ImageDraw.Draw(tile).text((0, 0), ch, font=efont, embedded_color=True)
                    bbox = tile.getbbox()
                    if bbox:
                        tile = tile.crop(bbox)
                        s = int(px * 1.0)
                        tile = tile.resize((int(tile.width * s / max(tile.height, 1)), s), Image.LANCZOS)
                        img.alpha_composite(tile, (int(x + px * 0.06), int(y + (line_h - s) / 2 - px * 0.02)))
                    x += px * 1.15
            else:
                d.text((x, y), t, font=font, fill="white", stroke_width=stroke, stroke_fill="black")
                x += font.getlength(t)
    return img


def resolve_time(v, marks, total):
    if isinstance(v, (int, float)):
        return float(v)
    return {"end": total, "last": marks["last"], "drop": marks["drop"]}[v]


def build(edl_path, out_path):
    edl_path = pathlib.Path(edl_path).resolve(); base = edl_path.parent
    e = json.loads(edl_path.read_text())
    W, H = e.get("size", [1080, 1920]); fps = e.get("fps", 30)
    shots = e["shots"]; drop_on = e.get("drop_on", 1)
    max_broll = e.get("max_broll", 2.0)
    song = beat = drop = None
    if e.get("audio"):
        song = base / e["audio"]
        meta = json.loads(song.with_suffix(".json").read_text())
        drop, beat = meta["drop"], meta["beat"]
    # B-roll after the drop: whole beats, never over max_broll
    for i, s in enumerate(shots):
        src_len, _ = probe(str(base / s["clip"]))
        s["_src"] = src_len
        if i >= drop_on and beat and e.get("broll_beats"):
            n = e["broll_beats"]
            while n > 1 and n * beat > max_broll:
                n -= 1
            s["dur"] = round(n * beat, 3)
        if i >= drop_on:
            s["dur"] = min(s["dur"], max_broll)
        s["dur"] = min(s["dur"], src_len - s.get("in", 0) - 0.02)
    starts, t = [], 0.0
    for s in shots:
        starts.append(t); t += s["dur"]
    total = round(t, 3)
    cut_at = starts[drop_on] if drop_on < len(shots) else 0
    marks = {"last": starts[-1], "drop": cut_at}
    with tempfile.TemporaryDirectory() as tmp:
        cmd = ["ffmpeg", "-v", "error", "-y"]
        for s in shots:
            cmd += ["-i", str(base / s["clip"])]
        fc = []
        for i, s in enumerate(shots):
            fc.append(f"[{i}:v]trim=start={s.get('in', 0)}:duration={s['dur']},setpts=PTS-STARTPTS,"
                      f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},fps={fps},"
                      f"setsar=1,format=yuv420p[v{i}]")
        fc.append("".join(f"[v{i}]" for i in range(len(shots))) + f"concat=n={len(shots)}:v=1:a=0[base]")
        last, n_in = "base", len(shots)
        for k, tx in enumerate(e.get("texts", [])):
            style = tx.get("style", "outline"); px = tx.get("size", 78)
            card = text_card(tx["text"], int(W * (SAFE["right"] - SAFE["left"]) - 40), px, style)
            png = pathlib.Path(tmp) / f"text{k}.png"; card.save(png)
            cmd += ["-loop", "1", "-t", str(total), "-i", str(png)]
            x0 = int(W * SAFE["left"] + (W * (SAFE["right"] - SAFE["left"]) - card.width) / 2)
            y0 = int(H * tx.get("y", 0.30))
            a = resolve_time(tx.get("start", 0), marks, total); b = resolve_time(tx.get("end", "end"), marks, total)
            tx["_box"] = [x0, y0, card.width, card.height]; tx["_t"] = [a, b]
            fc.append(f"[{last}][{n_in}:v]overlay={x0}:{y0}:enable='between(t,{a:.3f},{b:.3f})'[t{k}]")
            last, n_in = f"t{k}", n_in + 1
        maps = ["-map", f"[{last}]"]
        if song:
            offset = drop - cut_at  # song seconds to skip so the drop lands on the cut
            cmd += ["-i", str(song)]
            if offset >= 0:
                fc.append(f"[{n_in}:a]atrim=start={offset:.3f},asetpts=PTS-STARTPTS,"
                          f"atrim=duration={total},afade=t=out:st={max(0, total - 0.35):.3f}:d=0.35[aout]")
            else:
                fc.append(f"[{n_in}:a]adelay={int(-offset * 1000)}:all=1,atrim=duration={total},"
                          f"afade=t=out:st={max(0, total - 0.35):.3f}:d=0.35[aout]")
            maps += ["-map", "[aout]"]
        cmd += ["-filter_complex", ";".join(fc)] + maps + [
            "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
            "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-t", str(total), str(out_path)]
        subprocess.run(cmd, check=True)
    report = dict(out=str(out_path), total=total, cuts=[round(x, 3) for x in starts],
                  shots=[dict(clip=s["clip"], dur=s["dur"]) for s in shots],
                  drop_cut=round(cut_at, 3), song_offset=round(drop - cut_at, 3) if song else None,
                  texts=[dict(text=t["text"], t=t["_t"], box=t["_box"]) for t in e.get("texts", [])],
                  size=[W, H], fps=fps)
    pathlib.Path(out_path).with_suffix(".edit.json").write_text(json.dumps(report, indent=1))
    print(f"rendered {out_path}: {total}s, cuts at {report['cuts']}, drop on the cut at {cut_at:.2f}s")
    return report


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    build(sys.argv[1], sys.argv[2])
