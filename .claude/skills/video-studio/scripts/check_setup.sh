#!/usr/bin/env bash
# "Check my setup": everything the video studio needs, in plain words.
HERE="$(cd "$(dirname "$0")" && pwd)"; ok=1
say() { printf '%-28s %s\n' "$1" "$2"; }
command -v ffmpeg >/dev/null && say "Video editor (ffmpeg)" "ready" || { say "Video editor (ffmpeg)" "MISSING"; ok=0; }
python3 -c "import requests, PIL, numpy" 2>/dev/null && say "Python tools" "ready" || {
  pip install -q requests pillow numpy >/dev/null 2>&1 && say "Python tools" "installed now" || { say "Python tools" "MISSING"; ok=0; }; }
python3 -c "import rembg" 2>/dev/null && say "Photo cutout (free)" "ready" || {
  pip install -q "rembg[cpu]" >/dev/null 2>&1 && say "Photo cutout (free)" "installed now" || say "Photo cutout (free)" "missing (pip install rembg[cpu])"; }
[ -f "$HERE/../fonts/TikTokSans-800.ttf" ] && say "Caption font" "ready" || { say "Caption font" "MISSING"; ok=0; }
fc-list 2>/dev/null | grep -qi "color emoji" && say "Emoji font" "ready" || say "Emoji font" "missing (emoji won't show in text)"
if out=$(python3 "$HERE/kie.py" balance 2>&1); then say "Kie.ai key" "works, $out"
else say "Kie.ai key (optional)" "not set up (fine: Higgsfield makes the clips)"; fi
say "Higgsfield" "connector: Claude checks credits with the balance tool"
[ $ok = 1 ] && echo "ALL SET" || echo "SOMETHING NEEDS FIXING (see above)"
