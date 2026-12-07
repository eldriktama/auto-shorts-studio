# Integration roadmap

This document records the staged integration strategy for the three forked repositories.

## 1. OpenBone — first integration

Status: adapter implemented in `js/openBoneAdapter.js` and submitted in PR #3.

- Load `.obone` / `.obonb` documents lazily.
- Resolve separately uploaded rig images by filename.
- Render the rig on a dedicated transparent Canvas 2D surface.
- Composite that surface into the existing 720 × 1280 stage so the character is present in WebM capture.
- Keep rig scripts and rig audio disabled initially; the app retains control of narration, music and SFX.
- Keep the existing procedural character as a fallback.

Upstream: https://github.com/UXCentury/open-bone

## 2. WordAlign — second integration

Status: word-level SRT import and karaoke timestamp playback implemented in `js/wordTiming.js` and submitted in PR #4.

Target: a separate Python service/worker, not a Python runtime bundled into the static browser app.

Proposed contract:
- Request: audio file plus optional language/model configuration.
- Response: ordered tokens with `text`, `start`, `end`, optional confidence and speaker ID.
- Convert returned tokens into a normalized word-timing track.
- Use the current estimated karaoke timing when the service is unavailable.
- Enforce upload limits, timeouts and explicit user consent before sending audio to a remote service.
- Audit ASR model and weight licences independently from the repository's MIT licence.

Upstream: https://github.com/ghalymt/word-align

## 3. brainCUT — third integration

Status: optional GPU transition adapter implemented in `js/brainCutTransitionAdapter.js`; uses the `gl-transitions@1.71.0` package that brainCUT itself uses, and submitted in PR #5.

Target: selectively adapt useful timeline/effect/export concepts or isolated modules.

- Do not replace this static app with the complete SvelteKit editor.
- The first selective integration uses the MIT shader collection through WebGL; PixiJS, WebCodecs, Mediabunny and FFmpeg.wasm remain candidates for a later editor/export phase.
- Prefer reusable transition/effect logic with an explicit Canvas fallback.
- Keep the current MediaRecorder WebM export as a compatibility fallback.
- Preserve upstream and transitive dependency licence notices.

Upstream: https://github.com/swimmingbrain/braincut

## Acceptance checks for each stage

- Keep 9:16 composition and current upload workflow working.
- No regression in existing scene-planner tests.
- Run syntax checks and GitHub Actions.
- Verify a sample project in current Chrome desktop and Android Chrome before claiming device compatibility.
- Submit each stage as a separate pull request for review.
