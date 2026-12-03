"""QC cloned narration: transcribe each cached line and compare with the script. Prints suspect lines.
Usage (episode folder): python3 ../engine/qc_voice.py [--delete-bad]"""
import json, hashlib, sys, re, difflib, soundfile as sf, numpy as np, librosa
from faster_whisper import WhisperModel
S = json.load(open("script.json")); TTS = S["tts"]; m = WhisperModel("small", compute_type="int8")
norm = lambda s: re.sub(r"[^a-z0-9 ]", "", s.lower().replace("-", " ")).split()
NUM = {"3": "three", "7": "seven", "6": "six", "2009": "two thousand nine", "30": "thirty", "50": "fifty", "307": "three oh seven"}
bad = []
for i, l in enumerate(S["lines"]):
    t = l["text"].replace("*", ""); p = "build/clone_cache/" + hashlib.sha1(json.dumps([TTS, t]).encode()).hexdigest()[:16] + ".wav"
    a, sr = sf.read(p, dtype="float32"); a = librosa.resample(a, orig_sr=sr, target_sr=16000)
    got = " ".join(s.text for s in m.transcribe(a, language="en", initial_prompt="balete, kapre, Lola, Jun, po")[0])
    w, g = norm(t), norm(" ".join(NUM.get(x, x) for x in got.split()))
    r = difflib.SequenceMatcher(None, w, g).ratio()
    flag = r < 0.85
    print(f"{i:2d} {r:.2f} {'BAD ' if flag else 'ok  '} {round(len(a)/16000,1)}s | {got.strip()}")
    if flag: bad.append(p)
if "--delete-bad" in sys.argv:
    import os
    for p in bad: os.remove(p)
    print("deleted", len(bad))
