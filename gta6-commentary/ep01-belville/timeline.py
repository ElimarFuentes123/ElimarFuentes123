import json, whisper, wave, re
S = json.load(open("script.json")); m = whisper.load_model("small.en")
GAP, t = 0.22, 0.12; lines = []
for ln in S["lines"]:
    f = f"vo/{ln['id']}.wav"
    with wave.open(f) as w: dur = w.getnframes() / w.getframerate()
    r = m.transcribe(f, language="en", fp16=False, word_timestamps=True)
    heard = [w for s in r["segments"] for w in s["words"]]
    script_words = ln["text"].split()
    # map script words onto whisper timings (same count -> 1:1, else spread proportionally)
    if len(heard) == len(script_words):
        words = [{"w": sw, "s": t + h["start"], "e": t + h["end"]} for sw, h in zip(script_words, heard)]
    else:
        tot = sum(len(w) for w in script_words); acc = 0; words = []
        st, en = heard[0]["start"], heard[-1]["end"]
        for sw in script_words:
            s = st + (en - st) * acc / tot; acc += len(sw); words.append({"w": sw, "s": t + s, "e": t + st + (en - st) * acc / tot})
        print("proportional:", ln["id"], len(heard), len(script_words))
    lines.append({"id": ln["id"], "start": t, "dur": dur, "words": words}); t += dur + GAP
json.dump({"total": t + 0.6, "lines": lines}, open("timeline.json", "w"), indent=1)
print("total", round(t + 0.6, 2)); [print(l["id"], round(l["start"], 2), round(l["dur"], 2)) for l in lines]
