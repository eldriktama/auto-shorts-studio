# Auto Shorts Studio

Browser-based vertical video maker for short-form storytelling. Runs as a static site; no application server or build step is required.

## Current capabilities

- 720 × 1280 (9:16) canvas composition with four visual themes.
- Procedural 2D cartoon fallback with articulated arms/legs, body bounce, blinking eyes and animated mouth.
- Optional OpenBone skeletal character playback using the MIT-licensed `@openbone/player` and `@openbone/core` browser packages (loaded lazily from esm.sh).
- OpenBone support for `.obone` and `.obonb` rigs, including separately uploaded image assets when the rig references external files.
- Automatic scene timing, topic callouts and camera-style visual pacing.
- Per-word karaoke-style captions with estimated timing, plus import of WordAlign word-level SRT cues for audio-timestamped highlighting.
- Cinematic scene transitions using cross-dissolve, motion zoom and brief blur.
- Script presets for technology, psychology and finance.
- Indonesian browser speech synthesis preview when an Indonesian voice is installed.
- Optional uploaded MP3/WAV voice-over mixed into exported video.
- Optional GPU transitions from the gl-transitions collection used by brainCUT, with a 2D crossfade fallback when WebGL or the network is unavailable.\n- Procedural background tone and WebM export using Canvas Capture + MediaRecorder.
- Responsive interface intended for modern desktop and Android Chrome.

## OpenBone character workflow

1. Open the app over HTTPS or a local web server (not `file://`).
2. Choose an OpenBone `.obone` or `.obonb` file.
3. If the rig references external images, select those image files too. File names must match the asset paths stored in the rig.
4. Wait for the OpenBone status to report that the rig is ready.
5. Preview or render. The rig is composited into the same 9:16 canvas, so it is included in WebM capture.
6. Reload the page to return to the built-in character fallback.

The OpenBone player is loaded only when a rig is selected. An internet connection is required for this optional feature. Rig scripts and rig audio are disabled in this first integration for predictable playback; the main app retains control of narration, music and SFX.

## Important audio limitation

Browser speech synthesis is for preview only and is not included reliably in exported video. For exported narration, choose **Upload VO** and provide an MP3 or WAV file.

The built-in background sound is a simple procedural tone and transition pop, not a licensed music library or a full sound-effects pack. Use audio you own or are licensed to use.

## Planned integrations

- **WordAlign**: connect its Python forced-alignment pipeline as an optional service returning word-level timestamps. Current browser-only karaoke timing remains the fallback. Model weights and ASR dependencies need separate licence and deployment review.
- **brainCUT**: evaluate selected timeline, transition and audio-rendering modules after checking their dependencies and browser support. The full SvelteKit editor is not being copied wholesale.

## Run locally

No npm install is required for the static app.

```bash
python -m http.server 8080
```

Open `http://localhost:8080`.

## Deploy to GitHub Pages

1. Open **Settings → Pages**.
2. Select **Deploy from a branch**.
3. Select `main` and `/(root)`, then save.

## Export compatibility

The export format is WebM. Browser/device support varies. Use current Chrome on Android or desktop. Long videos, large images and low-memory phones may fail; use fewer/smaller images and shorter scripts.

## Project structure

- `index.html` — application interface
- `js/autoDirector.js` — script-to-scene planning
- `js/characterAnimator.js` — procedural fallback character
- `js/openBoneAdapter.js` — optional OpenBone runtime adapter
- `js/main.js` — preview, audio routing, canvas rendering and export
- `tests/autoDirector.test.js` — scene-planner tests
- `docs/INTEGRATION-ROADMAP.md` — WordAlign and brainCUT integration strategy

## Development checks

```bash
npm test
npm run check
```

## Licensing and media

OpenBone is MIT licensed. Its example art and audio have separate credits; this integration does not bundle those example assets. Third-party packages are loaded from their published distributions. Confirm the licence of any character art, music, sound, font or model you add.
