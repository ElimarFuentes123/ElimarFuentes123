# Free horror narrator voices (FOLKLORE AT 3AM)

Made with Kokoro-82M (hexgrad/Kokoro-82M, Apache-2.0 license): free for commercial use and YouTube monetization,
no permission or credit needed. Not a copy of any real person's voice.

| File | Kokoro voice | Speed | Style |
|---|---|---|---|
| horror_voice_A_onyx.mp3 | am_onyx (American) | 0.82 | deepest, slow, calm |
| horror_voice_B_fenrir.mp3 | am_fenrir (American) | 0.84 | rougher, more tense |
| horror_voice_C_george.mp3 | bm_george (British) | 0.86 | classic storyteller |

Post-processing: pitch down 7%, bass boost at 110 Hz, light room echo, loudness -16 LUFS.
To use in an episode: script.json "tts": {"engine": "kokoro", "voice": "am_onyx", "speed": 0.82}
(then apply the same ffmpeg filter: asetrate=24000*0.93,aresample=44100,atempo=1.04,bass=g=4:f=110,aecho=0.8:0.5:60:0.18).
