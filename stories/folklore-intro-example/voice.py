import sys, torch, numpy as np, soundfile as sf
import whisper
from chatterbox.tts import ChatterboxTTS
ref, out = sys.argv[1], sys.argv[2]
m = ChatterboxTTS.from_pretrained(device="cpu")
lines = ["In the Appalachian Mountains, if you hear someone call your name from the woods...",
         "don't answer."]
parts=[]
for i,t in enumerate(lines):
    torch.manual_seed(7+i)
    w = m.generate(t, audio_prompt_path=ref, exaggeration=0.45, cfg_weight=0.4, temperature=0.7)
    a = w.squeeze().cpu().numpy()
    parts.append(a); parts.append(np.zeros(int(m.sr*0.35)))
    sf.write(out.replace('.wav',f'_{i}.wav'), a, m.sr)
sf.write(out, np.concatenate(parts[:-1]), m.sr)
print("done", m.sr)
