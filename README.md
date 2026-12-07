# Auto Shorts Studio

Browser-based vertical video maker for short-form storytelling. Runs as a static site; no server or build step is required.

## Current capabilities

- 720 × 1280 (9:16) canvas composition with four visual themes.
- Built-in procedural 2D cartoon character with articulated arms/legs, body bounce, blinking eyes, and animated mouth; optional uploaded character images can be used as scene artwork (uploaded images are not automatically rigged).
- Automatic scene timing, topic callouts, and camera-style visual pacing.
- Per-word karaoke-style captions, highlighted progressively using estimated word timing across each scene. Timing is approximate because this browser-only version does not perform speech recognition/forced alignment.
- Cinematic scene transitions using cross-dissolve, motion zoom, and a brief blur blend.
- Script presets for technology, psychology, and finance.
- Preview with Indonesian browser speech synthesis when the device has an Indonesian voice installed.
- Optional uploaded MP3/WAV voice-over. Uploaded audio is mixed into the exported recording.
- Procedural background tone and WebM export using Canvas Capture + MediaRecorder.
- Responsive interface intended for modern desktop and Android Chrome.

## Important audio limitation

Browser speech synthesis is not exposed as a reliable audio track to Canvas/MediaRecorder. Therefore, automatic browser TTS is for preview only and is **not included in exported video**. For a video with narration, choose **Upload VO** and provide a recorded/generated MP3 or WAV file.

The built-in background sound is a simple procedural tone, not a licensed music library or a full sound-effects pack. Use audio you own or are licensed to use for production.

## Run locally

No npm install is required. Serve the folder with any static web server (ES modules may not work from `file://`).

```bash
python -m http.server 8080
```

Open `http://localhost:8080`, upload character images, enter one scene per line, preview, and render.

## Deploy to GitHub Pages

1. Open **Settings → Pages**.
2. Select **Deploy from a branch**.
3. Select `main` and `/(root)`, then save.
4. Wait for the Pages deployment and open the published URL.

## Export compatibility

The export format is WebM. Browser/device support varies. If recording is unavailable, update the browser and retry in Chrome. Long videos, very large images, and low-memory phones may fail; use fewer/smaller images and shorter scripts.

## Project structure

- `index.html` — application interface
- `style.css` — responsive styling
- `js/autoDirector.js` — script-to-scene planning
- `js/characterAnimator.js` — procedural articulated 2D character rig
- `js/main.js` — preview, audio routing, canvas rendering, and export
- `tests/autoDirector.test.js` — scene-planner tests

## Development checks

```bash
npm test
npm run check
```

## Privacy and licensing

Files are processed locally in the browser and are not uploaded by this application. This repository does not bundle third-party images, music, fonts, or proprietary assets. Confirm the rights to any media you add. A repository license must be selected by the owner before others can safely reuse or redistribute the project.
