# Reichman Rush Film

A 30-second, code-rendered film about recreating Reichman University in Herzliya for a browser game. Watch 22 building sections rise from a map, see the library sign move to the correct side of the façade, then follow the flags down the avenue.

[Watch the 30-second film](../../releases/latest/download/Astra-Tools-Preview.mp4) · [Sources and licenses](CREDITS.md)

![The campus model, the library comparison and the finished avenue](preview.jpg)

## Render locally

Use Node.js 24+, npm, Python 3.10–3.13, Google Chrome and FFmpeg with libx264, AAC and ffprobe. Run the commands below in Bash. The reference build used macOS on Apple silicon with hardware accelerated WebGL 2. Allow 3 GB for dependencies and render output.

```sh
npm ci
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install -r requirements.txt
npm run proofs
```

Open `build/proofs/` to inspect nine sample frames before rendering. Chrome runs headless in a fresh offline context. The renderer reads its map, photo, fonts, textures and piano samples from this checkout.

```sh
npm run render
npm run verify
```

The render command regenerates the survey, checks TypeScript, runs tests, builds the scene and mixes the soundtrack. It streams 720 frames into FFmpeg at 24 fps and checks both exports. Verification plays 15 excerpts of each export in Chrome.

| Output | Picture | Sound |
| --- | --- | --- |
| `build/Astra-Tools-Preview.mp4` | 1920 × 810 | 48 kHz stereo |
| `build/Astra-Tools.mp4` | 3840 × 1620 | 48 kHz stereo |

## Follow the build

| Time | What happens | Where to look |
| --- | --- | --- |
| 0–5 s | Project roads and building outlines onto a local grid. Zoom into library 30. | [collect.py](collect.py), [atlas.mjs](atlas.mjs) |
| 5–10 s | Position groups in Three.js and stack individual floors. | [blockout.mjs](blockout.mjs) |
| 10–15 s | Compare the first and revised models against 12 plan outlines. | [comparison.svg](evidence/comparison.svg) |
| 15–20 s | Hold the camera still while the library sign and window framing change. | [world.ts](src/world.ts), [campusCourts.ts](src/campusCourts.ts) |
| 20–25 s | Reveal the shaded scene and show the moving fabric grid. | [lens.ts](src/lens.ts), [cloth.ts](src/cloth.ts), [flags.ts](src/flags.ts) |
| 25–30 s | Check 157 points along the avenue in Chrome and pull back at dusk. | [film.mjs](film.mjs), [campus.ts](src/campus.ts) |

The film condenses several development passes with Astra in Codex. The Google Maps lookup and Computer Use comparison are illustrated. This edition uses an animated OpenStreetMap drawing instead of the satellite screenshot. No browser profile, live map request, API key or game server is needed.

The 45.8% and 78.0% figures are archived intersection-over-union measurements for those 12 outlines only. The animation interpolates between the two models. Camera paths, floor heights, distances and wind are artistic approximations.

## Change a shot

Edit the camera in [film.mjs](film.mjs) or the caption in [atlas.mjs](atlas.mjs). Render individual timestamps in seconds with the following command.

```sh
node shoot.mjs 3.9,7.9,19,24.5 1280 build/stills
```

Use [score.py](score.py) to edit the music and sound design. To remix an existing picture run `python3 score.py && bash deliver.sh`. The game and its online services are separate from this film.

## License

The original code is available under the [MIT License](LICENSE). See [credits](CREDITS.md) for data, fonts, samples and other third-party terms. This is an independent campus study.
