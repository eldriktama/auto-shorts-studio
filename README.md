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
- One-command topic workflow: generates a hook, Indonesian editorial script, scene lines and target duration from a topic using local templates.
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

## One-command workflow

1. Enter a topic in **Topik video** and choose 60, 90 or 120 seconds.
2. Press **BUATKAN!**. The studio fills the hook and script, sets the target duration and starts a preview.
3. Edit any wording you want, then render the video.
4. For narrated export, upload the matching MP3/WAV voice-over and optionally import its WordAlign word-level SRT.

The first implementation uses deterministic local editorial templates for common psychology, technology and finance topics, plus a cautious general-education fallback. It does not call a generative AI model, browse for facts, or invent citations. Review factual statements and add sources before publishing. Browser speech synthesis is preview-only; an uploaded voice-over is still required for narrated exports.

## Gemini AI script generation

The **BUATKAN!** action first calls the same-origin `/api/generate` serverless endpoint, which sends the topic and target duration to Google's Gemini Developer API. If the endpoint is not deployed, the key is missing, a request is rate-limited, or Gemini returns an error, the browser automatically falls back to the deterministic local editorial templates.

### Configure on Vercel

1. Import this repository into Vercel and deploy it as a Node.js project. The `api/generate.js` file is detected as a serverless function.
2. In **Project Settings → Environment Variables**, add `GEMINI_API_KEY` with a key created in Google AI Studio.
3. Optionally set `GEMINI_MODEL`; the default is `gemini-3.8-flash`.
4. Open the Vercel deployment URL (the app and API then share one origin) and use **Periksa koneksi**.
5. If you prefer opening the GitHub Pages copy, paste the Vercel domain into **Alamat domain backend Vercel** in the Gemini panel. The API allows the exact GitHub Pages origin and responds to CORS preflight requests.

**Important:** There is intentionally no API-key textbox in the browser. Entering a secret into client-side HTML/JavaScript would expose it to anyone who opens the app. Add it only in the hosting provider's server-side Environment Variables.
4. Redeploy after adding or changing environment variables.

Never put the real API key in `index.html`, `js/*.js`, or any client-side setting. The key is read only by the serverless function. The endpoint accepts same-origin requests and the project's exact GitHub Pages origin, handles CORS preflight, validates topic/duration, limits requests per server instance, and does not enable Google Search grounding. Additional frontend origins can be allowlisted with the server-side `APP_ALLOWED_ORIGINS` variable (comma-separated). Hosting providers may need additional persistent rate limiting for a public production deployment.

Google's Gemini API free tier is subject to model availability and rate limits. Free-tier content may be used by Google to improve its products; review Google's current terms before sending sensitive information. If Gemini is unavailable, the local template mode continues to work.

This integration generates the hook and script only. It does not generate voice-over audio, images, factual citations, or the final video. Review factual claims and add reliable sources before publishing.

## Important audio limitation

Browser speech synthesis is for preview only and is not included reliably in exported video. For exported narration, choose **Upload VO** and provide an MP3 or WAV file.

The built-in background sound is a simple procedural tone and transition pop, not a licensed music library or a full sound-effects pack. Use audio you own or are licensed to use.

## WordAlign subtitle workflow

1. Run WordAlign on the exact voice-over audio used in the video.
2. Export its `*_word_level.srt` file.
3. Import that SRT in the Audio & Visual section.
4. Preview or render. Karaoke highlighting follows the imported timestamps; estimated timing remains the fallback.

This stage imports WordAlign output instead of bundling its Python ASR models in the browser. Audio remains on the user's device unless they separately choose to use another service.

## brainCUT transition workflow

1. Select a BrainCUT GPU transition in **Audio & Visual**.
2. Preview or render the video. The app lazily loads the MIT-licensed `gl-transitions@1.71.0` collection used by brainCUT.
3. The adapter compiles permitted shaders in WebGL and composites the result into the same 9:16 canvas used by WebM export.
4. If WebGL, shader compilation or the network is unavailable, the app falls back to the existing Canvas 2D transitions.

The integration is limited to the transition pack; the full SvelteKit NLE is not copied into this lightweight app. Only shaders explicitly marked MIT (or the package's default-MIT entries) and not requiring extra texture inputs are selectable.

## Remaining integration

- **WordAlign service automation**: a later optional local companion API could run transcription/alignment from inside the studio. It needs an explicit, secure local-origin connection; the current WordAlign GUI server is loopback-oriented and does not enable cross-origin access by default.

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
- `js/autoPackage.js` — topic-to-script local editorial templates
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
