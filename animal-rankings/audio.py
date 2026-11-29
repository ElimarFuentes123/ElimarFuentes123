"""Audio for an episode: cleaned narration + original synthesized music bed + synced SFX
-> build/mix.wav (48 kHz stereo, -14 LUFS). All music/SFX are generated here (no copyright).
Usage (from the episode folder): python3 ../audio.py"""
import json, subprocess, re
import numpy as np
import soundfile as sf

SR = 48000
T = json.load(open("build/timeline.json"))
N = int(T["total"] * SR)
rng = np.random.default_rng(7)
EMOJI_WORDS = {"betray", "did", "mailman", "nugget", "own", "forgot", "stranger", "snitch", "turkey", "louder",
               "hands", "heist", "planning", "hostage"}
EMOJI_WORDS |= set(T.get("emojis", {}).keys())

def tt(d): return np.arange(int(d * SR)) / SR
def env(n, a=0.005, r=0.2):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / r)
def place(buf, x, at, gain=1.0):
    i = int(at * SR)
    if i >= len(buf) or i + len(x) <= 0: return
    j = min(len(buf), i + len(x)); buf[max(0, i):j] += gain * x[max(0, -i): j - i]

# ---------------- SFX ----------------
def whoosh(d=0.35):
    n = int(d * SR); x = rng.standard_normal(n)
    f = np.linspace(400, 5000, n); ph = np.cumsum(f) / SR
    x = np.convolve(x, np.ones(6) / 6, "same") * (0.5 + 0.5 * np.sin(2 * np.pi * ph * 0.02))
    return x * np.sin(np.pi * np.linspace(0, 1, n)) ** 2 * 0.5
def boom(d=0.9):
    t = tt(d); f = 110 * np.exp(-t / 0.08) + 45
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.002, 0.35) * 1.0
def pop():
    t = tt(0.09); f = 900 + 1400 * np.exp(-t / 0.015)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.001, 0.03) * 0.6
def thud():
    t = tt(0.35); x = np.sin(2 * np.pi * (70 + 60 * np.exp(-t / 0.03)) * t) * env(len(t), 0.001, 0.09)
    nz = rng.standard_normal(len(t)) * env(len(t), 0.001, 0.02) * 0.4
    return (x + nz) * 0.9
def ding():
    t = tt(1.0)
    return sum(np.sin(2 * np.pi * f * t) * a for f, a in [(1318, 1), (2637, .35), (3951, .15)]) * env(len(t), 0.002, 0.25) * 0.35
def clatter():
    out = np.zeros(int(0.9 * SR))
    for k in range(7):
        t = tt(0.25); f = rng.uniform(1800, 4200)
        hit = (np.sin(2 * np.pi * f * t) + 0.6 * np.sin(2 * np.pi * f * 1.47 * t)) * env(len(t), 0.001, 0.05)
        place(out, hit * rng.uniform(.3, .7), k * rng.uniform(0.05, 0.12))
    return out * 0.6
def riser(d=0.6):
    t = tt(d); f = 200 + 1800 * (t / d) ** 2
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * (t / d) ** 2 * 0.18

sfx = np.zeros(N)
shots = T["shots"]
for s in shots:
    if s.get("intro"):
        place(sfx, whoosh(), s["start"] - 0.2, 0.9); place(sfx, boom(), s["start"], 0.9); place(sfx, pop(), s["start"] + 0.12, 0.8)
    if s.get("meme"):
        place(sfx, boom(), s["start"], 1.0); place(sfx, whoosh(0.25), s["start"] - 0.12, 0.6)
segs = []
for l in T["lines"]:
    if l["seg"] not in segs: segs.append(l["seg"])
for seg in T["ranks"]:
    last = [l for l in T["lines"] if l["seg"] == seg][-1]
    place(sfx, thud(), last["start"] + 0.25, 1.0)
for w in T["words"]:
    k = re.sub(r"[^a-z]", "", w["w"].lower())
    if w["emph"] and k in EMOJI_WORDS: place(sfx, pop(), w["start"], 0.55)
    if w["emph"] and k == "heist": place(sfx, ding(), w["start"] + 0.05, 0.9)
place(sfx, pop(), 0.25, 0.7)                                         # hook sticker
outro = next(l["start"] for l in T["lines"] if l["seg"] == "outro")
place(sfx, riser(), outro - 0.6, 1.0); place(sfx, ding(), outro, 0.8)
for ev in T.get("extraSfx", []):
    place(sfx, {"clatter": clatter, "ding": ding, "thud": thud, "boom": boom}[ev["type"]](), ev["at"], ev.get("gain", 1.0))

# ---------------- music: sneaky pizzicato bed (original) ----------------
BPM = 104; beat = 60 / BPM
def pluck(freq, d=0.22, bright=0.5):
    n = int(d * SR); p = max(2, int(SR / freq)); buf = rng.uniform(-1, 1, p); out = np.empty(n)
    for i in range(n):
        out[i] = buf[i % p]; buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * 0.996
    return out * env(n, 0.002, d * 0.5)
def nfreq(m): return 440 * 2 ** ((m - 69) / 12)
music = np.zeros(N)
bars = int(T["total"] / (4 * beat)) + 2
bass_pat = [45, 45, 48, 47]                  # A2 A2 C3 B2 roots per bar
mel = [57, 60, 64, 63, 64, 60, 57, None, 59, 62, 65, 64, 65, 62, 59, None]   # sneaky chromatic line (8ths)
r1 = next((s["start"] for s in shots if s.get("intro") == "r1"), None)
cache = {}
def pl(m, d, b):
    k = (m, d, b)
    if k not in cache: cache[k] = pluck(nfreq(m), d, b)
    return cache[k]
for b in range(bars):
    t0 = b * 4 * beat
    if t0 > outro + 1.5: break
    drop = r1 is not None and r1 - 0.05 <= t0 < r1 + 4 * beat      # one bar of silence for the #1 reveal
    if drop: continue
    root = bass_pat[b % 4]
    for q in (0, 2, 2.5):
        place(music, pl(root, 0.3, 0.5) * 1.1, t0 + q * beat)
    for e in range(8):
        m = mel[(b % 2) * 8 + e]
        if m is not None: place(music, pl(m + (0 if b % 4 < 2 else 2), 0.16, 0.5) * 0.55, t0 + e * beat / 2)
    for e in range(8):                                               # hi-hat ticks
        x = rng.standard_normal(int(0.03 * SR)); x = np.diff(x, prepend=0) * env(len(x), 0.001, 0.008)
        place(music, x * (0.18 if e % 2 else 0.08), t0 + e * beat / 2)
    for q in (0, 2):                                                 # soft kick
        k = np.sin(2 * np.pi * np.cumsum(60 + 90 * np.exp(-tt(0.25) / 0.03)) / SR) * env(int(0.25 * SR), 0.001, 0.08)
        place(music, k * 0.7, t0 + q * beat)
music /= np.abs(music).max() + 1e-9
sfx /= max(1.0, np.abs(sfx).max())

sf.write("build/music.wav", music.astype(np.float32), SR)
sf.write("build/sfx.wav", sfx.astype(np.float32), SR)
# narration clean-up -> 48 kHz, then duck music under it and master to -14 LUFS / -1 dBTP
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", "build/narration_raw.wav", "-af",
                "highpass=f=80,equalizer=f=250:t=q:w=1:g=-2,equalizer=f=3500:t=q:w=1.2:g=3,"
                "acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=4,aresample=48000",
                "-ac", "1", "-t", str(T["total"]), "build/narration.wav"], check=True)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", "build/narration.wav", "-i", "build/music.wav", "-i", "build/sfx.wav",
                "-filter_complex",
                "[0:a]apad,atrim=0:%s,asplit[v][sc];[1:a]volume=0.20[m];[m][sc]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=300[md];"
                "[2:a]volume=0.55[s];[v][md][s]amix=inputs=3:normalize=0,pan=stereo|c0=c0|c1=c0,"
                "loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000" % T["total"],
                "-ar", "48000", "build/mix.wav"], check=True)
print("mix.wav done")
