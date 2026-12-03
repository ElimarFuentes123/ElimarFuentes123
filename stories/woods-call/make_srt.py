"""English captions (SRT) from build/timings.json: one subtitle per script sentence chunk (max ~42 chars)."""
import json, re
T = json.load(open("build/timings.json")); S = json.load(open("script.json"))
def ts(x): h, r = divmod(x, 3600); m, s = divmod(r, 60); return f"{int(h):02d}:{int(m):02d}:{int(s):02d},{int(round((s % 1) * 1000)):03d}"
subs = []
for i, ln in enumerate(S["lines"]):
    ws = [w for w in T["words"] if w["line"] == i]
    toks = ln["text"].replace("*", "").split()
    cur, start = [], None
    for k, (tok, w) in enumerate(zip(toks, ws)):
        if start is None: start = w["start"]
        cur.append(tok)
        txt = " ".join(cur)
        end_here = k == len(toks) - 1 or len(txt) > 34 or re.search(r"[.?!,]$", tok) and len(txt) > 14
        if end_here:
            end = ws[k + 1]["start"] if k + 1 < len(ws) else T["lines"][i]["end"] + 0.2
            text = txt if not ln.get("voicefx") else f"<i>{txt}</i>"
            subs.append((start, end, text)); cur, start = [], None
with open("captions_en.srt", "w") as f:
    for n, (a, b, t) in enumerate(subs, 1): f.write(f"{n}\n{ts(a)} --> {ts(b)}\n{t}\n\n")
print(len(subs), "subtitles")
