"""Builds build/base.mp4 (1080x1920, 30 fps, silent) from edit.json + build/timings.json,
and build/timeline.json for the Remotion overlay.
Usage (from the episode folder): python3 ../build_base.py [total_seconds]"""
import json, subprocess, sys, os
FPS, W, H = 30, 1080, 1920
E = json.load(open("edit.json")); T = json.load(open("build/timings.json"))
total = float(sys.argv[1]) if len(sys.argv) > 1 else T["total"]
L = T["lines"]
shots = []
for s in E["shots"]:
    st = 0.0 if s["at"] == 0 and not s.get("offset") else L[s["at"]]["start"] + s.get("offset", 0)
    shots.append(dict(s, start=round(st * FPS) / FPS))
for i, s in enumerate(shots):
    s["end"] = shots[i + 1]["start"] if i + 1 < len(shots) else total
os.makedirs("build/shots", exist_ok=True)

def vf_for(src, speed=1.0, freeze=False):
    crop = f"crop={src['crop']}," if src.get("crop") else ""
    crop += f"{src['pre']}," if src.get("pre") else ""
    sharp = "unsharp=5:5:0.6:5:5:0.0"
    if src.get("fit") == "fitw":
        return (f"[0:v]{crop}setsar=1,split[a][b];"
                f"[a]scale={W}:{H}:force_original_aspect_ratio=increase:flags=lanczos,crop={W}:{H},boxblur=40:2,eq=brightness=-0.12:saturation=1.2[bg];"
                f"[b]scale={W}:-2:flags=lanczos,{sharp}[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2-60,format=yuv420p[v]")
    return (f"[0:v]{crop}setsar=1,scale={W}:{H}:force_original_aspect_ratio=increase:flags=lanczos,crop={W}:{H},{sharp},format=yuv420p[v]")

parts = []
for i, s in enumerate(shots):
    src = E["sources"][s["src"]]; dur = s["end"] - s["start"]; out = f"build/shots/{i:02d}.mp4"
    speed = s.get("speed", 1.0)
    if s.get("freeze"):
        inp = ["-ss", str(s["from"]), "-i", src["file"]]
        vf = vf_for(src).replace("[0:v]", "[0:v]trim=end_frame=1,loop=loop=-1:size=1,setpts=N/30/TB,")
    else:
        need = dur * speed
        inp = ["-ss", str(s["from"]), "-i", src["file"]]
        pre = f"[0:v]fps={FPS},setpts=(PTS-STARTPTS)/{speed},"
        if speed != 1.0: pre = f"[0:v]setpts=(PTS-STARTPTS)/{speed},minterpolate=fps={FPS}:mi_mode=blend,"
        pre += f"tpad=stop_mode=clone:stop_duration={dur + 1},"
        vf = vf_for(src).replace("[0:v]", pre)
    cmd = ["ffmpeg", "-loglevel", "error", "-y", *inp, "-filter_complex", vf, "-map", "[v]", "-t", f"{dur:.4f}",
           "-r", str(FPS), "-c:v", "libx264", "-preset", "medium", "-crf", "10", "-an", out]
    subprocess.run(cmd, check=True)
    parts.append(out)
with open("build/shots/list.txt", "w") as f:
    for p in parts: f.write(f"file '{os.path.basename(p)}'\n")
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", "build/shots/list.txt",
                "-c:v", "libx264", "-preset", "slow", "-crf", "12", "-r", str(FPS), "-pix_fmt", "yuv420p", "build/base.mp4"], check=True)
S = json.load(open("script.json"))
json.dump({"fps": FPS, "total": total, "title": S["title"], "topic": S["topic"], "ranks": S["ranks"], "tierLabel": S.get("tierLabel", "TIER"), "titleTop": S.get("titleTop"), "accent": S.get("accent", "#ffc924"), "emojis": S.get("emojis", {}), "hookSticker": S.get("hookSticker"), "shakeWords": S.get("shakeWords", ["louder", "hostage", "heist"]),
           "lines": L, "words": T["words"], "extraSfx": [dict(e, at=round(L[e["line"]]["start"] + e.get("offset", 0), 3)) if "line" in e else e for e in E.get("extraSfx", [])],
           "shots": [{k: s.get(k) for k in ("src", "start", "end", "intro", "meme", "speed", "freeze")} for s in shots]},
          open("build/timeline.json", "w"), indent=1)
d = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", "build/base.mp4"], capture_output=True, text=True).stdout
print("base.mp4", d.strip(), "s,", len(shots), "shots")
