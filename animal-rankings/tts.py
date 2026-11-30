"""Narration for an episode: Piper TTS per line -> build/narration.wav + build/timings.json
(word start/end times from faster-whisper, fallback proportional).
Usage (from the episode folder): python3 ../tts.py"""
import io, json, re, wave, os
import numpy as np
from piper import PiperVoice
from piper.config import SynthesisConfig
from faster_whisper import WhisperModel

VOICES = os.environ.get("VOICES", "/home/user/voices")
S = json.load(open("script.json")); T = S["tts"]
voice = PiperVoice.load(f"{VOICES}/{T['voice']}.onnx")
cfg = SynthesisConfig(length_scale=T.get("length_scale", 0.9), noise_scale=0.667, noise_w_scale=0.8)
SR = voice.config.sample_rate
wm = WhisperModel("small", compute_type="int8")

import difflib
def synth1(text, ls):
    c = SynthesisConfig(length_scale=ls, noise_scale=0.5, noise_w_scale=0.6)
    buf = io.BytesIO()
    with wave.open(buf, "wb") as w: voice.synthesize_wav(text, w, syn_config=c)
    buf.seek(0)
    with wave.open(buf) as w: a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32)
    nz = np.where(np.abs(a) > 250)[0]
    return a[max(0, nz[0] - 150): nz[-1] + int(0.12 * SR)]

def words_of(s): return re.sub(r"[^a-z0-9' ]", " ", s.lower()).split()
def hear(a):
    x = np.interp(np.arange(0, len(a), SR / 16000), np.arange(len(a)), a) / 32768
    return " ".join(s.text for s in wm.transcribe(x.astype(np.float32), language="en")[0])

def synth(text):
    """Several takes at slightly different speeds; keep the one Whisper understands best."""
    base = T.get("length_scale", 0.9); best = None
    for ls in (base, base + 0.07, base + 0.14):
        a = synth1(text, ls)
        score = difflib.SequenceMatcher(None, words_of(text), words_of(hear(a))).ratio()
        if best is None or score > best[0] + 0.02: best = (score, a, ls)
        if score >= 0.999: break
    if best[0] < 0.999: print(f"  best {best[0]:.2f} @ {best[2]:.2f}: {text}")
    return best[1]

def align(a, n):
    x = np.interp(np.arange(0, len(a), SR / 16000), np.arange(len(a)), a) / 32768
    ws = [w for s in wm.transcribe(x.astype(np.float32), language="en", word_timestamps=True)[0] for w in s.words]
    return [(w.start, w.end) for w in ws] if len(ws) == n else None

out, t, lines, words = [np.zeros(int(SR * 0.1), np.float32)], 0.1, [], []
for i, ln in enumerate(S["lines"]):
    raw = ln["text"]; a = synth(raw.replace("*", "")); dur = len(a) / SR
    toks = raw.split(); tm = align(a, len(toks))
    if not tm:
        wt = [len(re.sub(r"[^\w]", "", w)) + 2 for w in toks]; acc = 0; tm = []
        for k in wt: tm.append((dur * acc / sum(wt), dur * (acc + k) / sum(wt))); acc += k
        print("fallback timing on line", i)
    for tok, (st, en) in zip(toks, tm):
        words.append({"w": tok.replace("*", ""), "start": round(t + st, 3), "end": round(t + en, 3), "line": i, "emph": "*" in tok})
    lines.append({"start": round(t, 3), "end": round(t + dur, 3), "seg": ln["seg"], "meme": ln.get("meme")})
    out.append(a); g = ln.get("pause", S.get("gap", 0.12))
    out.append(np.zeros(int(SR * g), np.float32)); t += dur + g
out.append(np.zeros(int(SR * 1.5), np.float32))
audio = np.concatenate(out); audio = audio / np.abs(audio).max() * 0.9 * 32767
os.makedirs("build", exist_ok=True)
with wave.open("build/narration_raw.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(audio.astype(np.int16).tobytes())
json.dump({"sr": SR, "total": round(len(audio) / SR, 3), "lines": lines, "words": words}, open("build/timings.json", "w"), indent=1)
print("total", round(len(audio) / SR, 2), "s")
