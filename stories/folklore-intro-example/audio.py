# Sound design for the Earth intro: drone, wind, whoosh, pin hit, flash hit, boom + voice
import numpy as np, soundfile as sf, os
HERE = os.path.dirname(os.path.abspath(__file__))
SR, DUR, VO = 48000, 8.2, 0.2
n = int(SR * DUR); t = np.arange(n) / SR
rng = np.random.default_rng(1)

def env(t0, a, d, peak=1.0):
    e = np.zeros(n); i0 = int(t0 * SR)
    ia, id_ = int(a * SR), int(d * SR)
    seg = np.concatenate([np.linspace(0, 1, max(ia, 1)) ** 2, np.exp(-np.linspace(0, 6, max(id_, 1)))])
    e[i0:i0 + len(seg)] = seg[: n - i0]
    return e * peak

def bandnoise(lo_fn, hi_fn, seed):
    """time-varying band-pass noise via overlapped FFT blocks"""
    r = np.random.default_rng(seed); x = r.standard_normal(n)
    out = np.zeros(n); B = 2048; hop = B // 2; win = np.hanning(B)
    f = np.fft.rfftfreq(B, 1 / SR)
    for s in range(0, n - B, hop):
        tt = (s + B / 2) / SR
        X = np.fft.rfft(x[s:s + B] * win)
        X[(f < lo_fn(tt)) | (f > hi_fn(tt))] = 0
        out[s:s + B] += np.fft.irfft(X) * win
    return out / (np.abs(out).max() + 1e-9)

mix = np.zeros(n)
# low drone with slow beating
drone = 0.5 * np.sin(2 * np.pi * 55 * t) + 0.35 * np.sin(2 * np.pi * 55.7 * t) + 0.2 * np.sin(2 * np.pi * 82.4 * t)
mix += drone * np.clip(t / 1.5, 0, 1) * 0.16 * (t < 5.3)
# wind
wind = bandnoise(lambda s: 250, lambda s: 900 + 300 * np.sin(s * 1.3), 2)
mix += wind * 0.07 * np.clip(t / 2, 0, 1)
# whoosh into the zoom (rising band)
wh = bandnoise(lambda s: 200 + 2500 * max(0, min(1, (s - 0.5) / 1.8)), lambda s: 900 + 7000 * max(0, min(1, (s - 0.5) / 1.8)), 3)
e = np.clip((t - 0.45) / 1.6, 0, 1) ** 2 * (t < 2.3) + (t >= 2.3) * np.exp(-(t - 2.3) * 14)
mix += wh * e * 0.35
# pin impact at 2.35: pitch-dropping sine + click
def hit(t0, f0, f1, dec, g):
    tt = np.clip(t - t0, 0, None); on = t >= t0
    ph = 2 * np.pi * (f1 * tt + (f0 - f1) * (1 - np.exp(-tt * 8)) / 8)
    return np.sin(ph) * np.exp(-tt * dec) * on * g
mix += hit(2.35, 140, 42, 3.2, 0.75)
mix += bandnoise(lambda s: 1500, lambda s: 9000, 4) * env(2.35, 0.002, 0.08, 0.25)
# riser into the flash, flash hit, then the "don't" boom
rs = bandnoise(lambda s: 400 + 3000 * max(0, (s - 4.4) / 0.9), lambda s: 2000 + 8000 * max(0, (s - 4.4) / 0.9), 5)
mix += rs * np.clip((t - 4.4) / 0.9, 0, 1) ** 3 * (t < 5.35) * 0.3
mix += hit(5.35, 120, 35, 2.2, 0.8)
mix += bandnoise(lambda s: 800, lambda s: 12000, 6) * env(5.35, 0.003, 0.25, 0.35)
voice, vsr = sf.read(f"{HERE}/voice.wav")
assert vsr == 24000
import json
words = json.load(open(f"{HERE}/words.json"))
mix += hit(words[14][1] + VO, 90, 30, 1.6, 0.85)
# dark tail drone after the flash
mix += (0.5 * np.sin(2 * np.pi * 41 * t) + 0.3 * np.sin(2 * np.pi * 61.5 * t)) * (t > 5.35) * 0.18
# voice (upsample 24k -> 48k), with ducking
v = np.interp(np.arange(int(len(voice) * 2)) / 2, np.arange(len(voice)), voice)
vt = np.zeros(n); i0 = int(VO * SR); vt[i0:i0 + len(v)] = v[: n - i0]
vlev = np.convolve(np.abs(vt), np.ones(4800) / 4800, "same")
duck = 1 - 0.45 * np.clip(vlev / (vlev.max() + 1e-9) * 4, 0, 1)
out = mix * duck + vt * 1.0
fade = np.clip((DUR - t) / 0.3, 0, 1); out *= fade
out /= np.abs(out).max() * 1.05
sf.write(f"{HERE}/mix.wav", np.stack([out, out], 1), SR)
print("ok")
