#!/usr/bin/env bash
# Build FOLKLORE AT 3AM Ep 1 end to end: narration -> score/SFX -> 3D frames -> Earth intro swap -> captions -> MP4
set -euo pipefail
cd "$(dirname "$0")"
ROOT="$(cd ../.. && pwd)"
[ -f build/narration.wav ] || python3 ../engine/tts.py none
# keep SFX cues and shot lists in sync with script.json without re-voicing
python3 -c "
import json; S=json.load(open('script.json')); T=json.load(open('build/timings.json'))
for l,s in zip(T['lines'],S['lines']): l['sfx']=s.get('sfx',[]); l['shots']=s['shots']
T['music']=S.get('music',{}); json.dump(T,open('build/timings.json','w'),indent=1)"
python3 ../engine/horror_audio.py
rm -rf build/frames build/intro
node ../engine/render.cjs woods-call
python3 intro.py                                   # Earth intro for line 0 -> build/intro/*.jpg
cp build/intro/*.jpg build/frames/                 # replaces the black intro frames
python3 make_srt.py
mkdir -p "$ROOT/renders"
ffmpeg -loglevel error -y -framerate 30 -i build/frames/%05d.jpg -i build/narration.wav -i build/music.wav -i build/sfx.wav \
  -filter_complex "[1]aresample=48000,highpass=f=70,afftdn=nf=-32,deesser=i=0.35,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=140:makeup=2,pan=stereo|c0=c0|c1=c0,asplit=2[v][key];[2]aresample=48000,volume=0.3[m0];[m0][key]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=400[m];[3]aresample=48000,volume=0.62[s];[v][m][s]amix=inputs=3:duration=longest:normalize=0,loudnorm=I=-14:TP=-1:LRA=11,aresample=48000[a];[0]eq=saturation=1.1:contrast=1.04,format=yuv420p[vid]" \
  -map "[vid]" -map "[a]" -c:v libx264 -preset slow -crf 16 -tune animation -profile:v high -level:v 4.2 -pix_fmt yuv420p \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 320k -ar 48000 -movflags +faststart -shortest "$ROOT/renders/woods-call.mp4"
echo "done: renders/woods-call.mp4"
