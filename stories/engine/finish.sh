#!/usr/bin/env bash
# Best-quality export (1080x1920, phone-safe H.264 level 4.2) from rendered PNG frames.
#   stories/engine/finish.sh <episode>   (frames in stories/<episode>/build/frames/*.png)
set -euo pipefail
EP="$1"; ROOT="$(cd "$(dirname "$0")/../.." && pwd)"; cd "$ROOT/stories/$EP"; mkdir -p "$ROOT/renders"
ffmpeg -loglevel error -y -framerate 30 -i build/frames/%05d.png -i build/narration.wav -i build/music.wav -i build/sfx.wav \
  -filter_complex "[1]aresample=48000,highpass=f=70,deesser=i=0.4,acompressor=threshold=-20dB:ratio=3:attack=5:release=120:makeup=2,pan=stereo|c0=c0|c1=c0,asplit=2[v][vk];[2]aresample=48000,volume=0.16[m0];[m0][vk]sidechaincompress=threshold=0.05:ratio=4:attack=20:release=300[m];[3]aresample=48000,volume=0.55[s];[v][m][s]amix=inputs=3:duration=longest:normalize=0,loudnorm=I=-14:TP=-1:LRA=11,aresample=48000[a];[0]eq=saturation=1.12:contrast=1.04,format=yuv420p[vid]" \
  -map "[vid]" -map "[a]" -c:v libx264 -preset slow -crf 16 -tune animation -profile:v high -level:v 4.2 -pix_fmt yuv420p \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 -r 30 -c:a aac -b:a 320k -ar 48000 -movflags +faststart -shortest "$ROOT/renders/$EP.mp4"
ffprobe -v error -show_entries format=duration,bit_rate -of default=nw=1 "$ROOT/renders/$EP.mp4"
