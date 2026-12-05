#!/usr/bin/env bash
# Download the RULE TOWN narration voice (free Kokoro TTS, voice "am_liam") into a folder.
#   bash stories/engine/get_voice.sh [voices-dir]   (default: ./voices)
# Then build an episode with:  cd stories/<episode> && python3 ../engine/tts.py <voices-dir>
# RULE TOWN voice settings (script.json "tts"):
#   {"engine": "kokoro", "voice": "am_liam", "speed": 1.1, "pitch": 0}  and  "gap": 0.06  (~225 wpm, "sample 3")
set -euo pipefail
D="${1:-voices}"; mkdir -p "$D"
pip install -q kokoro-onnx soundfile faster-whisper
U=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
for f in kokoro-v1.0.onnx voices-v1.0.bin; do [ -s "$D/$f" ] || curl -fL -o "$D/$f" "$U/$f"; done
echo "voice ready in $D"
