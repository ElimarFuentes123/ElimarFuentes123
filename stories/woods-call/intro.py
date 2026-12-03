# FOLKLORE AT 3AM — Earth intro example (1080x1920, 30 fps)
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from multiprocessing import Pool

HERE = os.path.dirname(os.path.abspath(__file__))
TEX = os.path.join(HERE, "..", "..", "assets", "earth")
W, H, FPS = 1080, 1920, 30
_T = json.load(open(os.path.join(HERE, "build", "timings.json")))
DUR = _T["lines"][1]["start"] - 0.08   # intro covers line 0 only
VO = 0.0
CX, CY = W / 2, H * 0.44
FONT = "/home/user/ElimarFuentes123/assets/fonts/Anton.ttf"

night = np.asarray(Image.open(f"{TEX}/earth-night.jpg").convert("RGB"), np.float32) / 255
blue = np.asarray(Image.open(f"{TEX}/earth-blue-marble.jpg").convert("RGB"), np.float32) / 255
TEXIMG = np.clip(night * 1.7 + blue * np.array([0.05, 0.08, 0.16]), 0, 1)
TH, TW = TEXIMG.shape[:2]

words = [(w["w"], w["start"], _T["lines"][0]["end"]) for w in _T["words"] if w["line"] == 0]
words = [(w, s, (words[i + 1][1] if i + 1 < len(words) else e)) for i, (w, s, e) in enumerate(words)]
geo = json.load(open(os.path.join(TEX, "us-states.json")))
TARGET = (38.6, -80.6)  # West Virginia

rng = np.random.default_rng(3)
fog_small = rng.random((48, 27)).astype(np.float32)
FOG = np.asarray(Image.fromarray((fog_small * 255).astype(np.uint8)).resize((W * 2, H), Image.BICUBIC)
                 .filter(ImageFilter.GaussianBlur(40)), np.float32) / 255
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)
VIG = np.clip(1 - (((XX - W / 2) / (W * 0.75)) ** 2 + ((YY - H / 2) / (H * 0.62)) ** 2), 0, 1) ** 0.8
STARS = np.zeros((H, W), np.float32)
idx = rng.integers(0, H * W, 900)
STARS.flat[idx] = rng.random(900) ** 3

PIN = DUR - 0.5
def ease(x):
    x = min(max(x, 0), 1)
    return x * x * (3 - 2 * x)

def camera(t):
    """center lat, lon and globe radius in px"""
    if t < 0.25:
        k = t / 0.25
        return 22, 0 - 35 * k, 430
    k = ease((t - 0.25) / (DUR - 0.8))
    lat = 22 + (TARGET[0] - 22) * k
    lon = -35 + (TARGET[1] + 35) * k
    R = 430 * (2700 / 430) ** k
    if t > PIN:
        R *= 1 + 0.035 * (t - PIN)          # slow push after landing
    return lat, lon, R

def project(lat, lon, lat0, lon0, R):
    p, l, p0 = np.radians(lat), np.radians(lon - lon0), np.radians(lat0)
    x = np.cos(p) * np.sin(l)
    y = np.cos(p0) * np.sin(p) - np.sin(p0) * np.cos(p) * np.cos(l)
    vis = np.sin(p0) * np.sin(p) + np.cos(p0) * np.cos(p) * np.cos(l) >= 0
    return CX + x * R, CY - y * R, vis

def globe(lat0, lon0, R):
    x = (XX - CX) / R
    y = -(YY - CY) / R
    rho = np.sqrt(x * x + y * y)
    inside = rho < 1
    c = np.arcsin(np.clip(rho, 0, 1))
    p0 = np.radians(lat0)
    rs = np.where(rho == 0, 1e-9, rho)
    lat = np.arcsin(np.clip(np.cos(c) * np.sin(p0) + y * np.sin(c) * np.cos(p0) / rs, -1, 1))
    lon = np.radians(lon0) + np.arctan2(x * np.sin(c), rs * np.cos(c) * np.cos(p0) - y * np.sin(c) * np.sin(p0))
    u = ((lon / (2 * np.pi) + 0.5) % 1) * (TW - 1)
    v = (0.5 - lat / np.pi) * (TH - 1)
    u0, v0 = np.floor(u).astype(int), np.floor(v).astype(int)
    du, dv = (u - u0)[..., None], (v - v0)[..., None]
    u1, v1 = np.minimum(u0 + 1, TW - 1), np.minimum(v0 + 1, TH - 1)
    col = (TEXIMG[v0, u0] * (1 - du) * (1 - dv) + TEXIMG[v0, u1] * du * (1 - dv)
           + TEXIMG[v1, u0] * (1 - du) * dv + TEXIMG[v1, u1] * du * dv)
    z = np.sqrt(np.clip(1 - rho * rho, 0, 1))
    col = col * (0.25 + 0.75 * z ** 0.6)[..., None]
    img = np.where(inside[..., None], col, 0)
    # atmosphere rim
    glow = np.exp(-np.clip(rho - 1, 0, None) * R / 28) * (rho >= 0.97)
    glow *= np.clip((rho - 0.9) / 0.1, 0, 1)
    img += glow[..., None] * np.array([0.12, 0.28, 0.75]) * 0.9
    # stars outside the globe
    img += (STARS * (~inside))[..., None] * 0.8
    return img

def polys(lat0, lon0, R):
    out = []
    for f in geo["features"]:
        g = f["geometry"]
        rings = g["coordinates"] if g["type"] == "Polygon" else [r for poly in g["coordinates"] for r in poly]
        wv = f["properties"]["name"] == "West Virginia"
        for ring in rings[:1] if g["type"] == "Polygon" else rings:
            a = np.array(ring)
            px, py, vis = project(a[:, 1], a[:, 0], lat0, lon0, R)
            if vis.all():
                out.append((wv, list(zip(px, py))))
    return out

def font(sz):
    return ImageFont.truetype(FONT, sz)

def text_center(d, xy, s, f, fill, stroke=8, sfill=(0, 0, 0)):
    d.text(xy, s, font=f, fill=fill, anchor="mm", stroke_width=stroke, stroke_fill=sfill)

def clock_icon(d, cx, cy, r, a):
    d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(255, 255, 255, a), width=5)
    d.line([cx, cy, cx, cy - r * 0.62], fill=(255, 255, 255, a), width=5)
    d.line([cx, cy, cx + r * 0.5, cy], fill=(255, 255, 255, a), width=5)

CHUNKS = [list(range(len(words)))]
KEY = {"Appalachian": (255, 214, 64), "Mountains": (255, 214, 64)}

def frame(i):
    t = i / FPS
    lat0, lon0, R = camera(t)
    img = globe(lat0, lon0, R)
    # fog + vignette + grain
    off = int(t * 60) % W
    fog = FOG[:, off:off + W]
    fogamt = 0.10 + 0.15 * ease((t - PIN + 0.5) / 1.0)
    img = img * (1 - fogamt * fog[..., None]) + fogamt * fog[..., None] * np.array([0.16, 0.20, 0.28])
    img *= (0.35 + 0.65 * VIG)[..., None]
    img *= np.array([0.92, 0.98, 1.08])            # cold grade
    img += (np.random.default_rng(i).standard_normal((H, W)) * 0.018)[..., None]
    base = Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8)).convert("RGBA")

    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    # state borders fade in during the zoom
    ba = ease((t - (PIN - 1.0)) / 0.8)
    if ba > 0:
        pulse = 0.75 + 0.25 * math.sin(t * 6)
        for wv, pts in polys(lat0, lon0, R):
            if wv:
                d.polygon(pts, fill=(255, 40, 40, int(70 * ba * pulse)))
            else:
                d.line(pts + pts[:1], fill=(170, 200, 255, int(70 * ba)), width=2)
        for wv, pts in polys(lat0, lon0, R):
            if wv:
                d.line(pts + pts[:1], fill=(255, 60, 60, int(255 * ba)), width=6)
    glowlayer = ov.filter(ImageFilter.GaussianBlur(10))
    base = Image.alpha_composite(base, glowlayer)
    base = Image.alpha_composite(base, ov)

    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    px, py, _ = project(np.array([TARGET[0]]), np.array([TARGET[1]]), lat0, lon0, R)
    px, py = float(px[0]), float(py[0])
    # pin drop at 2.1 -> 2.35
    if t >= PIN - 0.2:
        k = min((t - PIN + 0.2) / 0.2, 1)
        drop = (1 - k) ** 2 * -500
        sq = 1 + (0.25 * math.sin(min((t - PIN) / 0.25, 1) * math.pi) if t > PIN else 0)
        tipx, tipy = px, py + drop
        r = 34
        hy = tipy - 95 / sq
        d.polygon([(tipx, tipy), (tipx - r * 0.85 * sq, hy + r * 0.5), (tipx + r * 0.85 * sq, hy + r * 0.5)], fill=(230, 30, 40, 255))
        d.ellipse([tipx - r * sq, hy - r, tipx + r * sq, hy + r], fill=(230, 30, 40, 255))
        d.ellipse([tipx - 12, hy - 12, tipx + 12, hy + 12], fill=(255, 255, 255, 255))
        if t > PIN:
            for ph in (0, 0.6):
                q = ((t - PIN + ph) % 1.2) / 1.2
                rr = 20 + q * 140
                d.ellipse([px - rr, py - rr * 0.45, px + rr, py + rr * 0.45], outline=(255, 60, 60, int(220 * (1 - q))), width=4)
    # location label
    la = ease((t - PIN) / 0.3)
    if la > 0:
        y0 = py + 70 + (1 - la) * 40
        f1, f2 = font(74), font(38)
        box = [W / 2 - 330, y0, W / 2 + 330, y0 + 165]
        d.rounded_rectangle(box, 24, fill=(8, 10, 18, int(200 * la)), outline=(255, 60, 60, int(255 * la)), width=4)
        text_center(d, (W / 2, y0 + 62), "WEST VIRGINIA, USA", f1, (255, 255, 255, int(255 * la)), 0)
        text_center(d, (W / 2, y0 + 128), "APPALACHIAN MOUNTAINS", f2, (255, 80, 80, int(255 * la)), 0)
    # 3:00 AM clock badge
    ca = ease((t - PIN - 0.1) / 0.2)
    if ca > 0:
        flick = 1
        a = int(255 * ca * flick)
        clock_icon(d, W / 2 - 115, 255, 30, a)
        d.text((W / 2 - 70, 255), "3:00 AM", font=font(72), fill=(255, 255, 255, a), anchor="lm")
        d.text((W / 2, 335), "FOLKLORE AT 3AM", font=font(34), fill=(200, 210, 255, int(170 * ca)), anchor="mm")
    # captions (word by word)
    if True:
        for ch in CHUNKS:
            s, e = words[ch[0]][1] + VO, 99
            if s - 0.05 <= t < e:
                f = font(96)
                lines = [ch[:2], ch[2:]]
                for li, ln in enumerate([l for l in lines if l]):
                    txt = " ".join(words[j][0].upper() for j in ln)
                    wdt = d.textlength(txt, font=f) + 20 * (len(ln) - 1)
                    x = W / 2 - wdt / 2
                    yy = 1380 + li * 118
                    for j in ln:
                        wd = words[j][0]
                        on = t >= words[j][1] + VO - 0.03
                        if on:
                            pop = 1 + 0.18 * max(0, 1 - (t - words[j][1] - VO) / 0.12)
                            col = KEY.get(wd, (255, 255, 255))
                            ff = font(int(96 * pop))
                            ww = d.textlength(wd.upper(), font=f)
                            d.text((x + ww / 2, yy), wd.upper(), font=ff, fill=col + (255,), anchor="mm", stroke_width=9, stroke_fill=(0, 0, 0))
                        x += d.textlength(wd.upper(), font=f) + 20
    base = Image.alpha_composite(base, ov)

    base.convert("RGB").save(f"{HERE}/build/intro/{i:05d}.jpg", quality=96)
    return i

if __name__ == "__main__":
    os.makedirs(f"{HERE}/build/intro", exist_ok=True)
    n = int(np.ceil(DUR * FPS))
    only = [int(a) for a in sys.argv[1:]]
    with Pool(os.cpu_count()) as p:
        for _ in p.imap_unordered(frame, only or range(n)):
            pass
    print("frames", len(only) or n)
