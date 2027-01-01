# The opening scene

- `voice/` the lines (synthetic voices, made with Chatterbox) and `voices.json`, how long and how loud each one is.
- `cue.py` decides when everything happens, from the length of the lines: `python cue.py voice/voices.json` writes `cue.json` (sound) and `cue-game.json` (picture).
- `mix.py` plays the score and the effects, all made from scratch in code, and mixes in the voices: `python mix.py cue.json OUT --voice DIR` with the lines as wav. Needs numpy, scipy, soundfile, numba and ffmpeg. Copy `music.mp3` and `sounds.mp3` to `../music/opener-music.mp3` and `opener-sounds.mp3`.
- The picture is `src/opener.js` (the scene), `src/cast.js` (Roxy, Buck, the van) and `src/night.js` (night, the burst, Reggie's woozy eyes). Then `python3 build.py`.
