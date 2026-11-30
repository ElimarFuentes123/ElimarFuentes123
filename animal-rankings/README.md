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
8. Final encode (plain libx264, plays in Windows Media Player, phones and YouTube; no bitstream hacks):
   `ffmpeg -i build/video_silent.mp4 -i build/mix.wav -map 0:v -map 1:a -c:v libx264 -preset slow -crf 15 -profile:v high -level:v 4.1 -pix_fmt yuv420p -g 60 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 320k -ar 48000 -ac 2 -shortest -movflags +faststart build/final.mp4`
   (2026-11-30: the earlier `-c:v copy` + `h264_metadata` level rewrite gave error 0xC00D36C4 in Windows Media Player.)
