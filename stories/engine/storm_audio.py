"""Disaster-thriller score + SFX (all synthesized) -> build/music.wav, build/sfx.wav
Reads build/timings.json and script.json ("calm": line indexes with the warm flashback bed).
Line sfx cues: [[kind, fraction_of_line]]
kinds: alert, hit, thunder, gust, rattle, flicker, tick, heartbeat, phone, crash, pop, whoosh, riser
Music: low pulse + ticking ostinato that builds; flashback lines get a soft warm pad.
Ambience: storm rain + wind under everything (lighter in flashbacks)."""
import json, wave
import numpy as np
from scipy.signal import butter, sosfilt

SR = 44100
T = json.load(open("build/timings.json")); S = json.load(open("script.json"))
dur = T["duration"]; n = int(SR * dur); t = np.arange(n) / SR
rnd = np.random.default_rng(7)
lines = T["lines"]; calm = set(S.get("calm", []))

def lp(x, fc): return sosfilt(butter(2, fc, "low", fs=SR, output="sos"), x)
def hp(x, fc): return sosfilt(butter(2, fc, "high", fs=SR, output="sos"), x)
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def norm(x): return x / (np.abs(x).max() + 1e-9)
def smooth(x, sec): k = max(1, int(sec * SR)); return np.convolve(x, np.ones(k) / k, mode="same")

# section masks
calmM = np.zeros(n)
for i in calm:
    if i < len(lines):
        a = int(max(0, lines[i]["start"] - 0.1) * SR); b = int(min(dur, lines[i]["end"] + 0.35) * SR); calmM[a:b] = 1
calmM = smooth(calmM, 0.4)
build = np.clip(t / dur, 0, 1) ** 1.3  # tension rises over the episode
end0 = lines[-5]["start"] if len(lines) > 5 else dur  # the choice section
choice = smooth((t > end0).astype(float), 0.3)

# ---------------- music ----------------
bpm = 96; beat = 60 / bpm
pulse = np.zeros(n)
# sub pulse on every beat (D1), 8th-note ticking pluck (D4/A4 alternating)
k = 0; tb = 0.0
while tb < dur:
    a = int(tb * SR); ln = int(0.45 * SR); tt = np.arange(min(ln, n - a)) / SR
    if len(tt):
        if k % 2 == 0: pulse[a:a + len(tt)] += np.sin(2 * np.pi * hz(38) * tt) * np.exp(-tt * 7) * 1.0
        f = hz(74 if (k // 2) % 4 < 3 else 81)
        pulse[a:a + len(tt)] += (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * 2 * f * tt)) * np.exp(-tt * 28) * 0.22
    tb += beat / 2; k += 1
drone = sum(g * np.sin(2 * np.pi * hz(m) * t + m) for m, g in ((38, 1.0), (45, 0.5), (50, 0.3), (53, 0.22)))
drone = lp(drone * (0.7 + 0.3 * np.sin(2 * np.pi * 0.06 * t)), 380)
# rising string-like swell in the last third
sw = sum(np.sin(2 * np.pi * hz(m) * t * (1 + 0.002 * np.sin(2 * np.pi * 5 * t))) for m in (62, 65, 69))
sw = lp(sw, 1800) * np.clip((t - dur * 0.55) / (dur * 0.35), 0, 1) ** 2
# warm pad for flashbacks (F major add9)
pad = sum(np.sin(2 * np.pi * hz(m) * t) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.25 * t + m)) for m in (53, 57, 60, 67))
pad = lp(pad, 1200)
tension = (1 - calmM) * (1 - 0.65 * choice)
mus = norm(drone) * 0.5 * (0.5 + 0.5 * build) * tension + norm(pulse) * 0.55 * (0.35 + 0.65 * build) * tension \
    + norm(sw) * 0.3 * (1 - calmM) + norm(pad) * 0.35 * calmM + norm(drone) * 0.4 * choice
L = mus.copy(); R = np.roll(mus, 400)

# storm ambience: rain + wind (lighter in the calm flashback)
rain = bp(rnd.standard_normal(n), 900, 9000) * 0.6 + lp(rnd.standard_normal(n), 300) * 0.5
drops = (rnd.random(n) > 0.999) * rnd.standard_normal(n) * 4
rain = norm(rain + bp(drops, 2000, 8000))
gustEnv = 0.45 + 0.55 * smooth(np.clip(np.sin(2 * np.pi * 0.09 * t) + 0.4 * np.sin(2 * np.pi * 0.23 * t + 1), 0, None), 0.8)
wind = norm(bp(rnd.standard_normal(n), 180, 900)) * gustEnv
howl = norm(sum(np.sin(2 * np.pi * (520 + 90 * np.sin(2 * np.pi * 0.11 * t + j)) * t + j) for j in range(3)) * rnd.standard_normal(n) * 0.2 + bp(rnd.standard_normal(n), 400, 700)) * gustEnv
amb = (rain * 0.5 + wind * 0.5 + howl * 0.12) * (0.55 + 0.45 * build) * (1 - 0.8 * calmM) * np.minimum(1, t / 0.8)
L += amb * 0.55; R += np.roll(amb, 900) * 0.55
pk = max(np.abs(L).max(), np.abs(R).max()) + 1e-9
music = (L / pk * 0.9, R / pk * 0.9)

# ---------------- sound effects ----------------
L = np.zeros(n); R = np.zeros(n)
def add(sig, t0, g=1.0, pan=0.0):
    s = int(t0 * SR)
    if s >= n: return
    a, b = max(0, -s), min(len(sig), n - s)
    if a >= b: return
    L[s + a:s + b] += sig[a:b] * g * (1 - max(0, pan)); R[s + a:s + b] += sig[a:b] * g * (1 + min(0, pan))
def T_(ln): return np.arange(int(ln * SR)) / SR

def sfx(kind, t0):
    if kind == "alert":  # emergency broadcast attention tone (853 + 960 Hz), harsh, 2.6 s with pulses
        tt = T_(2.6); x = np.sin(2 * np.pi * 853 * tt) + np.sin(2 * np.pi * 960 * tt)
        gate = (np.sin(2 * np.pi * 2.2 * tt) > -0.2).astype(float); gate = np.convolve(gate, np.ones(200) / 200, "same")
        add(norm(np.tanh(x * 1.6)) * gate * np.minimum(1, (2.6 - tt) / 0.3), t0, 0.32)
    elif kind == "hit":
        tt = T_(3.0); f = 60 * np.exp(-tt * 1.5) + 30
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 1.4) + lp(rnd.standard_normal(len(tt)), 900) * np.exp(-tt * 9) * 0.8
        add(norm(x), t0, 0.85)
    elif kind == "thunder":
        tt = T_(4.5); x = lp(rnd.standard_normal(len(tt)), 260) * (np.exp(-tt * 0.9) + 0.6 * np.exp(-np.abs(tt - 0.6) * 3) + 0.4 * np.exp(-np.abs(tt - 1.4) * 2.5))
        crack = hp(rnd.standard_normal(len(tt)), 1500) * np.exp(-tt * 14) * 0.5
        add(norm(x + crack), t0, 0.9, -0.2)
    elif kind == "gust":
        tt = T_(3.2); x = bp(rnd.standard_normal(len(tt)), 250, 1800) * np.sin(np.pi * tt / 3.2) ** 2
        add(norm(x), t0, 0.5, 0.3)
    elif kind == "rattle":  # tin roofs: metallic clatter bursts
        tt = T_(3.0); x = np.zeros(len(tt))
        for j in range(26):
            s = int(rnd.uniform(0, 2.6) * SR); ln = int(0.12 * SR); u = np.arange(ln) / SR
            m = sum(np.sin(2 * np.pi * f * u) for f in rnd.uniform(400, 3200, 4)) * np.exp(-u * 30)
            x[s:s + ln] += m[:len(x) - s] * rnd.uniform(0.3, 1)
        add(norm(x + bp(rnd.standard_normal(len(tt)), 2000, 6000) * 0.15 * np.sin(np.pi * tt / 3)), t0, 0.55)
    elif kind == "flicker":  # electrical buzz + pops
        tt = T_(1.4); buzz = np.sign(np.sin(2 * np.pi * 120 * tt)) * 0.25 * ((np.sin(2 * np.pi * 9 * tt) > 0).astype(float))
        pops = hp(rnd.standard_normal(len(tt)) * (rnd.random(len(tt)) > 0.997) * 6, 1200)
        add(norm(lp(buzz, 3000) + pops), t0, 0.45)
    elif kind == "tick":
        tt = T_(0.08); add(np.sin(2 * np.pi * 2600 * tt) * np.exp(-tt * 90), t0, 0.35)
    elif kind == "heartbeat":
        for o in (0, 0.28):
            tt = T_(0.3); add(np.sin(2 * np.pi * 50 * tt) * np.exp(-tt * 18), t0 + o, 0.9 if o == 0 else 0.6)
    elif kind == "phone":
        for o in (0, 0.35, 0.7):
            tt = T_(0.22); add(np.sin(2 * np.pi * 170 * tt) * np.sign(np.sin(2 * np.pi * 30 * tt)) * 0.5, t0 + o, 0.35)
    elif kind == "crash":
        tt = T_(1.6); x = hp(rnd.standard_normal(len(tt)), 800) * np.exp(-tt * 3)
        x += sum(np.sin(2 * np.pi * f * tt) for f in (310, 470, 1130)) * np.exp(-tt * 4) * 0.4
        add(norm(x), t0, 0.6)
    elif kind == "pop":
        tt = T_(0.25); f = 300 + 900 * tt / 0.25; add(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 16), t0, 0.5)
    elif kind == "whoosh":
        ln = 0.45; tt = T_(ln); add(norm(bp(rnd.standard_normal(len(tt)), 500, 4000) * np.sin(np.pi * tt / ln) ** 2), t0 - 0.2, 0.2)
    elif kind == "riser":
        ln = 3.0; tt = T_(ln); add(norm(bp(rnd.standard_normal(len(tt)), 400, 3000) * (tt / ln) ** 2), t0 - ln, 0.3)

for ln in lines:
    d = ln["end"] - ln["start"]
    for kind, frac in ln.get("sfx", []): sfx(kind, ln["start"] + frac * d)
for i, ln in enumerate(lines):  # whoosh on each cut
    s0 = 0 if i == 0 else ln["start"] - 0.08; s1 = lines[i + 1]["start"] - 0.08 if i + 1 < len(lines) else dur
    w = ln.get("weights") or [1] * len(ln["shots"]); tot = sum(w); acc = s0
    for j in range(len(ln["shots"])):
        if acc > 0.2: sfx("whoosh", acc)
        acc += (s1 - s0) * w[j] / tot
sfx("riser", lines[-5]["start"] if len(lines) > 5 else dur - 3)

def write(path, l, r):
    st = np.clip(np.stack([l, r], 1), -1, 1)
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())
write("build/music.wav", *music)
pk = max(np.abs(L).max(), np.abs(R).max(), 1.0)
write("build/sfx.wav", L / pk, R / pk)
print("storm music + sfx written", round(dur, 1), "s")
