#!/usr/bin/env python3
"""Get the song, cut the window around the beat drop, and find the beat.

  audio.py SOURCE --out song.m4a [--drop 0:57] [--before 15] [--after 15]

SOURCE is a link (YouTube, TikTok sound page, SoundCloud... anything yt-dlp opens) or a local audio/video
file. --drop is where the beat drop is in the full song (m:ss or seconds). Without it, the biggest jump in
loudness is used and reported so the owner can confirm. Writes song.m4a plus song.json:
  {"drop": seconds into the cut, "bpm": .., "beat": seconds per beat, "beats": [...], "loudness_check": ..}
"""
import argparse, json, os, pathlib, shutil, subprocess, sys, tempfile
import numpy as np

SR = 22050


def t2s(t):
    if t is None:
        return None
    t = str(t)
    if ":" in t:
        m, s = t.split(":")
        return int(m) * 60 + float(s)
    return float(t)


def fetch(src, workdir):
    if os.path.exists(src):
        return src
    ytdlp = shutil.which("yt-dlp")
    cmd = [ytdlp] if ytdlp else [sys.executable, "-m", "yt_dlp"]
    out = str(pathlib.Path(workdir) / "full.%(ext)s")
    r = subprocess.run(cmd + ["-x", "--audio-format", "m4a", "--no-playlist", "-o", out, src],
                       capture_output=True, text=True)
    if r.returncode != 0:
        sys.exit("Couldn't download that link (" + r.stderr.strip().splitlines()[-1] + ").\n"
                 "Fix: put the song file (mp3/m4a, or a screen recording of it playing) in Drive and use that.")
    return str(next(pathlib.Path(workdir).glob("full.*")))


def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32)


def loudness(y, hop=512):
    n = len(y) // hop
    frames = y[: n * hop].reshape(n, hop)
    return np.sqrt((frames ** 2).mean(axis=1) + 1e-12), hop / SR


def biggest_jump(y):
    rms, dt = loudness(y)
    db = 20 * np.log10(rms)
    win = int(2.0 / dt)
    best, at = -1e9, 0
    for i in range(win, len(db) - win, 4):
        jump = db[i:i + win].mean() - db[i - win:i].mean()
        if jump > best:
            best, at = jump, i
    return at * dt, best


def beat_grid(y, anchor):
    """Tempo from the onset-strength autocorrelation; beats lined up so one lands on the drop."""
    rms, dt = loudness(y, hop=256)
    onset = np.maximum(0, np.diff(np.log(rms)))
    onset -= onset.mean()
    ac = np.correlate(onset, onset, mode="full")[len(onset) - 1:]
    lags = np.arange(len(ac)) * dt
    ok = (lags > 60 / 180) & (lags < 60 / 70)
    beat = lags[ok][np.argmax(ac[ok])]
    first = anchor % beat
    beats = list(np.round(np.arange(first, len(y) / SR, beat), 3))
    return 60 / beat, beat, beats


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("source"); ap.add_argument("--out", required=True)
    ap.add_argument("--drop"); ap.add_argument("--before", type=float, default=15)
    ap.add_argument("--after", type=float, default=15)
    a = ap.parse_args()
    with tempfile.TemporaryDirectory() as tmp:
        full = fetch(a.source, tmp)
        y = load(full)
        auto_drop, jump = biggest_jump(y)
        drop = t2s(a.drop) if a.drop else auto_drop
        start = max(0.0, drop - a.before)
        dur = a.before + a.after
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{start:.3f}", "-t", f"{dur:.3f}", "-i", full,
                        "-vn", "-c:a", "aac", "-b:a", "192k", a.out], check=True)
    cut = load(a.out)
    drop_in_cut = drop - start
    bpm, beat, beats = beat_grid(cut, drop_in_cut)
    check = ("agrees" if abs(auto_drop - drop) < 1.0 else
             f"the biggest loudness jump is at {int(auto_drop // 60)}:{auto_drop % 60:04.1f} instead")
    info = dict(source=a.source, song_start=round(start, 3), drop=round(drop_in_cut, 3),
                drop_in_song=round(drop, 3), bpm=round(bpm, 1), beat=round(beat, 4), beats=beats,
                loudness_check=check, length=round(len(cut) / SR, 3))
    pathlib.Path(a.out).with_suffix(".json").write_text(json.dumps(info, indent=1))
    print(f"saved {a.out}: {info['length']}s, drop at {info['drop']}s into the cut, "
          f"{info['bpm']} BPM ({info['beat']}s a beat). Loudness check: {check}.")


if __name__ == "__main__":
    main()
