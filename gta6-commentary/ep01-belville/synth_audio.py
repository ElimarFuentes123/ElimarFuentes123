"""Original SFX + synthwave music bed, generated from scratch (no samples)."""
import numpy as np, wave, os, sys
SR = 48000
out = sys.argv[1]; os.makedirs(out + "/sfx", exist_ok=True)
rng = np.random.default_rng(7)
def save(name, x, st=False):
    x = np.asarray(x, dtype=np.float64)
    if not st: x = np.stack([x, x], 1)
    x = x / (np.abs(x).max() + 1e-9) * 0.89
    with wave.open(f"{out}/{name}.wav", "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())
def t(d): return np.arange(int(d * SR)) / SR
def lp(x, a):  # one-pole lowpass, a in (0,1) or per-sample array
    y = np.empty_like(x); s = 0.0; a = np.broadcast_to(a, x.shape)
    for i in range(len(x)): s += a[i] * (x[i] - s); y[i] = s
    return y
def env(n, att, rel):
    e = np.ones(n); a = int(att * SR); r = int(rel * SR)
    e[:a] = np.linspace(0, 1, a); e[-r:] *= np.linspace(1, 0, r) ** 2; return e
# whoosh: noise with sweeping lowpass
T = t(0.7); n = rng.standard_normal(len(T)); sw = np.sin(np.pi * T / 0.7)
save("sfx/whoosh", lp(n, 0.02 + 0.25 * sw) * sw ** 2)
# shutter: two clicks
T = t(0.35); x = np.zeros(len(T))
for st in (0.0, 0.09):
    i = int(st * SR); k = int(0.025 * SR); x[i:i + k] += rng.standard_normal(k) * np.exp(-np.arange(k) / (0.004 * SR))
save("sfx/shutter", lp(x, 0.5))
# boom: pitch-dropping sine + noise thump
T = t(2.0); f = 70 * np.exp(-T * 1.5) + 32
x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-T * 2.2) + 0.4 * lp(rng.standard_normal(len(T)), 0.05) * np.exp(-T * 10)
save("sfx/boom", np.tanh(2 * x))
# riser: rising tone + noise swell
T = t(2.8); f = 120 * 2 ** (T * 1.4)
x = 0.5 * np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.5 * lp(rng.standard_normal(len(T)), 0.03 + 0.3 * T / 2.8)
save("sfx/riser", x * (T / 2.8) ** 2)
# glitch: stuttered square bursts
T = t(0.6); x = np.sign(np.sin(2 * np.pi * 180 * T)) * 0.5 + 0.5 * rng.standard_normal(len(T))
gate = (np.floor(T * 28) % 3 != 1).astype(float)
save("sfx/glitch", lp(x * gate, 0.4) * env(len(T), 0.005, 0.1))
# pop
T = t(0.15); f = 900 * np.exp(-T * 18) + 300
save("sfx/pop", np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-T * 30))
# --- music bed: 100 BPM synthwave, Am F C G, mysterious ---
bpm = 100; beat = 60 / bpm; bars = 20; L = bars * 4 * beat
N = int(L * SR); T = np.arange(N) / SR; L_ = np.zeros(N); R_ = np.zeros(N)
def note(m): return 440 * 2 ** ((m - 69) / 12)
prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]  # Am F C G
roots = [45, 41, 36, 43]
def saw(f, tt): return 2 * ((tt * f) % 1) - 1
for b in range(bars):
    ch = prog[b % 4]; t0 = b * 4 * beat; i0 = int(t0 * SR); n = int(4 * beat * SR)
    tt = np.arange(n) / SR; e = env(n, 0.4, 0.6)
    pad = sum(saw(note(m), tt) + saw(note(m) * 1.004, tt) for m in ch) / 6
    pad = lp(pad, 0.035) * e * 0.35
    L_[i0:i0 + n] += pad; R_[i0:i0 + n] += np.roll(pad, 240)
    for k in range(8):  # eighth-note bass
        j = i0 + int(k * beat / 2 * SR); m = int(beat / 2 * SR * 0.9); tb = np.arange(m) / SR
        bs = lp(saw(note(roots[b % 4]), tb), 0.06) * np.exp(-tb * 4) * 0.45
        L_[j:j + m] += bs; R_[j:j + m] += bs
    if b >= 2:  # soft kick + hat after intro
        for k in range(4):
            j = i0 + int(k * beat * SR); m = int(0.25 * SR); tk = np.arange(m) / SR
            kick = np.sin(2 * np.pi * np.cumsum(50 + 90 * np.exp(-tk * 30)) / SR) * np.exp(-tk * 12) * 0.6
            L_[j:j + m] += kick; R_[j:j + m] += kick
            h = i0 + int((k + 0.5) * beat * SR); hm = int(0.04 * SR)
            hat = rng.standard_normal(hm) * np.exp(-np.arange(hm) / (0.008 * SR)) * 0.08
            hat = hat - lp(hat, 0.3); L_[h:h + hm] += hat * 0.7; R_[h:h + hm] += hat
    # arp sparkle every other bar
    if b % 2 == 1:
        for k in range(8):
            m_ = ch[k % 3] + 12; j = i0 + int(k * beat / 2 * SR); m = int(0.2 * SR); ta = np.arange(m) / SR
            a = np.sin(2 * np.pi * note(m_) * ta) * np.exp(-ta * 9) * 0.12
            L_[j:j + m] += a * (0.6 + 0.4 * (k % 2)); R_[j:j + m] += a * (1 - 0.4 * (k % 2))
mix = np.stack([L_, R_], 1); mix = np.tanh(mix * 1.2)
fade = int(2 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
save("music", mix, st=True)
print("ok", L)
