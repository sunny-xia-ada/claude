#!/bin/bash
# two-pass loudness for the score, then H.264 + AAC for phones
set -e
I=-15; TP=-1.5; LRA=11
M=$(ffmpeg -hide_banner -i out/score.wav -af loudnorm=I=$I:TP=$TP:LRA=$LRA:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g(){ echo "$M" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -y -hide_banner -loglevel error -framerate 30 -i out/%05d.png -i out/score.wav \
 -af "loudnorm=I=$I:TP=$TP:LRA=$LRA:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000" \
 -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -preset slow -crf ${CRF:-23.5} -maxrate 14M -bufsize 20M -profile:v high -level 4.2 -g 60 \
 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 192k -movflags +faststart -shortest "${1:-out/before-birds.mp4}"
