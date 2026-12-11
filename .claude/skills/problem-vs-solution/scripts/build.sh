#!/bin/bash
# Split-screen build, as used for the Blush & Bloom run (2026-12-11).
# Usage: build.sh <background.png> <output.mp4>
# Run from the run folder. Edit for a new product:
#   PROBLEM / SOLUTION: raw (uncaptioned) clips; *_SFX: their sound-effects versions.
#   Left panel = PROBLEM trimmed 0.3-8.04s. Right panel = four SOLUTION pieces
#   (dirty shown, spin, lift, clean reveal), then the last frame held.
#   DONE_AT / DIRTY_AT: when the tags appear (Done first). LEN: total length.
PROBLEM=${PROBLEM:-raw/oldway-v2-raw.mp4}; SOLUTION=${SOLUTION:-raw/clean-v2-raw.mp4}
PROBLEM_SFX=${PROBLEM_SFX:-clip1-oldway-v2-sfx.mp4}; SOLUTION_SFX=${SOLUTION_SFX:-clip3-clean-v2-sfx.mp4}
O=${OVERLAYS:-splitscreen}; LEN=${LEN:-7.75}; DONE_AT=${DONE_AT:-4.3}; DIRTY_AT=${DIRTY_AT:-4.9}
ffmpeg -v error -y -loop 1 -t $LEN -i "$1" \
 -i "$PROBLEM" -i "$SOLUTION" \
 -loop 1 -t $LEN -i "$O/done.png" -loop 1 -t $LEN -i "$O/dirty.png" \
 -i "$PROBLEM_SFX" -i "$SOLUTION_SFX" -filter_complex "
[1:v]trim=0.3:8.04,setpts=PTS-STARTPTS,scale=528:939,setsar=1[L];
[2:v]split=4[c1][c2][c3][c4];
[c1]trim=0.833:2.083,setpts=PTS-STARTPTS[r1];
[c2]trim=3.875:6.083,setpts=PTS-STARTPTS[r2];
[c3]trim=8.083:8.917,setpts=PTS-STARTPTS[r3];
[c4]trim=9.833:12.0,setpts=PTS-STARTPTS[r4];
[r1][r2][r3][r4]concat=n=4:v=1:a=0,tpad=stop_mode=clone:stop_duration=2,trim=0:7.75,scale=528:939,setsar=1[R];
[0:v]fps=24,format=yuv420p[bg];
[bg][L]overlay=8:546:shortest=0[t1];[t1][R]overlay=544:546[t2];
[t2][3:v]overlay=0:0:enable='gte(t,$DONE_AT)'[t3];[t3][4:v]overlay=0:0:enable='gte(t,$DIRTY_AT)',trim=0:7.74,format=yuv420p[v];
[5:a]atrim=0.3:8.04,asetpts=PTS-STARTPTS,volume=0.8[la];
[6:a]asplit=4[a1][a2][a3][a4];
[a1]atrim=0.833:2.083,asetpts=PTS-STARTPTS,afade=t=in:d=0.03,afade=t=out:st=1.2:d=0.05[b1];
[a2]atrim=3.875:6.083,asetpts=PTS-STARTPTS,afade=t=in:d=0.03,afade=t=out:st=2.15:d=0.05[b2];
[a3]atrim=8.083:8.917,asetpts=PTS-STARTPTS,afade=t=in:d=0.03,afade=t=out:st=0.78:d=0.05[b3];
[a4]atrim=9.833:12.0,asetpts=PTS-STARTPTS,afade=t=in:d=0.03,afade=t=out:st=1.7:d=0.45[b4];
[b1][b2][b3][b4]concat=n=4:v=0:a=1,volume=0.8[ra];
[la][ra]amix=inputs=2:normalize=0:duration=longest,atrim=0:7.74,afade=t=out:st=7.3:d=0.44,loudnorm=I=-16:TP=-1.5[a]" \
 -map "[v]" -map "[a]" -c:v libx264 -crf 17 -preset slow -r 24 -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$2"
