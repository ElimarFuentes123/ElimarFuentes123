import json, subprocess, sys, os, whisper, difflib, re
os.makedirs("vo", exist_ok=True)
S = json.load(open("script.json"))
m = whisper.load_model("small.en")
norm = lambda s: re.sub(r"[^a-z0-9 ]", "", s.lower().replace("gta 6","gta six"))
out = {}
only=set(sys.argv[1:])
for ln in S["lines"]:
    if only and ln["id"] not in only: continue
    best = None
    for take, (ls, ns) in enumerate([(0.88,0.667),(0.9,0.5),(0.86,0.8)]):
        f = f"vo/{ln['id']}_t{take}.wav"
        subprocess.run(["piper","-m","/home/user/voices/en_US-ryan-high.onnx","--length_scale",str(ls),"--noise_scale",str(ns),"-f",f],
                       input=ln["text"].replace("GTA 6","GTA six").replace("Bigfoot","Big Foot").replace("In GTA","Inside GTA").encode(), check=True, capture_output=True)
        r = m.transcribe(f, language="en", fp16=False)
        score = difflib.SequenceMatcher(None, norm(r["text"]), norm(ln["text"].replace("GTA 6","GTA six"))).ratio()
        if not best or score > best[0]: best = (score, f, r["text"])
    os.replace(best[1], f"vo/{ln['id']}.wav")
    out[ln["id"]] = {"score": round(best[0],3), "heard": best[2]}
    print(ln["id"], out[ln["id"]], flush=True)
for f in os.listdir("vo"):
    pass
for f in os.listdir("vo"):
    if "_t" in f: os.remove("vo/"+f)
