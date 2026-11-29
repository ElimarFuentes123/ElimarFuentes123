#!/usr/bin/env bash
# Build an "In This Town" episode end to end.
#   stories/engine/build.sh <episode-folder-name> <piper-voices-dir> [voice]  (or set "tts" in script.json: {"engine":"kokoro","voice":"am_fenrir","speed":0.84,"pitch":5})
# Steps: narration (Piper + Whisper word timing) -> music/SFX -> 3D frames -> final MP4 in renders/
set -euo pipefail
EP="$1"; VOICES="$2"; VOICE="${3:-en_US-lessac-high}"
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT/stories/$EP"
python3 ../engine/tts.py "$VOICES" "$VOICE"
python3 ../engine/audio.py
rm -rf build/frames
node ../engine/render.cjs "$EP"
mkdir -p "$ROOT/renders"
ffmpeg -loglevel error -y -framerate 30 -i build/frames/%05d.jpg -i build/narration.wav -i build/music.wav -i build/sfx.wav \
  -filter_complex "[1]aresample=48000,highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=120:makeup=2,pan=stereo|c0=c0|c1=c0,asplit=2[v][vsc];[2]aresample=48000,volume=0.2[m0];[m0][vsc]sidechaincompress=threshold=0.04:ratio=6:attack=20:release=300[m];[3]aresample=48000,volume=0.55[s];[v][m][s]amix=inputs=3:duration=longest:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a];[0]eq=saturation=1.08:contrast=1.03,format=yuv420p[vid]" \
  -map "[vid]" -map "[a]" -r 30 -c:v libx264 -preset slow -crf 16 -tune animation -profile:v high -level:v 4.2 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 320k -ar 48000 -movflags +faststart -shortest "$ROOT/renders/$EP.mp4"
echo "done: renders/$EP.mp4"
