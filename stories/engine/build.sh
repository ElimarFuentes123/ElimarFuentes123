#!/usr/bin/env bash
# Build an "In This Town" episode end to end.
#   stories/engine/build.sh <episode-folder-name> <piper-voices-dir> [voice]  (or set "tts" in script.json: {"engine":"kokoro","voice":"am_fenrir","speed":0.84,"pitch":5})
# Steps: narration (Piper + Whisper word timing) -> music/SFX -> 3D frames -> final MP4 in renders/
set -euo pipefail
EP="$1"; VOICES="$2"; VOICE="${3:-en_US-lessac-high}"
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT/stories/$EP"
python3 ../engine/tts.py "$VOICES" "$VOICE"
python3 ../engine/$(python3 -c 'import json;print(json.load(open("script.json")).get("audio","audio"))').py
MV=$(python3 -c 'import json;print(json.load(open("script.json")).get("mix",{}).get("music",0.16))')
SV=$(python3 -c 'import json;print(json.load(open("script.json")).get("mix",{}).get("sfx",0.55))')
rm -rf build/frames
node ../engine/render.cjs "$EP"
mkdir -p "$ROOT/renders"
# best-quality 1080p export: cleaned voice, music ducked under it, -14 LUFS, H.264 High@4.2 CRF 16, AAC 320k/48k
ffmpeg -loglevel error -y -framerate 30 -i build/frames/%05d.jpg -i build/narration.wav -i build/music.wav -i build/sfx.wav \
  -filter_complex "[1]aresample=48000,highpass=f=70,afftdn=nf=-32,deesser=i=0.35,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=140:makeup=2,pan=stereo|c0=c0|c1=c0,asplit=2[v][key];[2]aresample=48000,volume=${MV}[m0];[m0][key]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=400[m];[3]aresample=48000,volume=${SV}[s];[v][m][s]amix=inputs=3:duration=longest:normalize=0,loudnorm=I=-14:TP=-1:LRA=11,aresample=48000[a];[0]eq=saturation=1.1:contrast=1.04,format=yuv420p[vid]" \
  -map "[vid]" -map "[a]" -c:v libx264 -preset slow -crf 16 -tune animation -profile:v high -level:v 4.2 -pix_fmt yuv420p \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 320k -ar 48000 -movflags +faststart -shortest "$ROOT/renders/$EP.mp4"
echo "done: renders/$EP.mp4"
