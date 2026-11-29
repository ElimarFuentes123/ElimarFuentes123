# Critter Ranks — animal ranking Shorts

Pipeline (run from an episode folder, e.g. `ep01-betray/`):
1. `script.json` — narration lines (`*word*` = emphasis: yellow caption, punch-in zoom, emoji pop) and the ranks.
2. Clips: TikTok links → `yt-dlp -f "bv*+ba/b" -S res,br -o build/clips/<hook|r5..r1>.%(ext)s <url>`; memes → `build/memes/`.
3. `python3 ../tts.py` — Piper "Ryan" voice (models in `/home/user/voices`), 3 takes per line, Whisper picks the clearest.
4. `edit.json` — which part of each clip plays on which line (crop, slow-mo, freeze), plus extra SFX.
5. `python3 ../build_base.py <seconds>` — cut + crop + upscale the footage → `build/base.mp4`, `build/timeline.json`.
6. `python3 ../audio.py` — clean voice + original synth music + SFX → `build/mix.wav` (-14 LUFS).
7. Render graphics (title, rank list, #N slams, captions, stamps, end card):
   `npx remotion render animal-rankings/remotion/index.ts Ranking <ep>/build/video_silent.mp4 --public-dir=<ep>/build --props=<ep>/build/timeline.json --codec=h264 --crf=14 --image-format=png --x264-preset=slow`
   (copy `assets/fonts/LuckiestGuy.woff2` and `LilitaOne.woff2` into `<ep>/build` first)
8. Mux: `ffmpeg -i video_silent.mp4 -i mix.wav -c:v copy -bsf:v h264_metadata=level=4.2:colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1 -c:a aac -b:a 320k -movflags +faststart final.mp4`
