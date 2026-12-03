# FOLKLORE AT 3AM: Earth intro example

`earth_intro_example.mp4` (1080×1920, 8.2 s): night-side Earth spins, zooms to West Virginia, red pin drops,
"WEST VIRGINIA, USA" label and a 3:00 AM clock appear while the narrator says the rule, then a flash cut to "DON'T ANSWER."

- `voice.py`: hook lines with the cloned horror narrator (Chatterbox, ref `brand/folklore3am/voice_sample.mp3`). Needs `setuptools<81` for the watermarker.
- `render.py`: frames (numpy + PIL). Expects `../tex/earth-night.jpg`, `../tex/earth-blue-marble.jpg` (NASA, from github.com/vasturiano/three-globe example/img) and `../us-states.json` (PublicaMundi MappingAPI) next to its folder, plus `words.json` from Whisper.
- `audio.py`: drone, wind, whoosh, pin hit, flash hit, boom, voice ducking. Final export: ffmpeg loudnorm -14 LUFS.
For a new country, change `TARGET`, the label text and the highlighted region.
