# Lullock — The Tideglass

[![make.fun competition](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Entry rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/BangDills/lullock-20261130/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Entry reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/BangDills/lullock-20261130/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

One tideglass, three translucent veils, a small tidal garden. Turn each seam toward the crescent above, let it settle, and let the room grow darker. Two comfortable breaths close the evening. Nothing is scored, timed, lost, or saved.

Play

Serve game/ with any static HTTP server and open index.html in desktop Chrome. No install or build step, no external fonts, libraries, assets, analytics, or network connections. With Node 22.18+: `node serve.ts` and open http://localhost:8080.

Hold the left/right buttons or arrow keys to rotate the active veil. Drag around the tideglass for the same slow motion. When the seam meets the moon, click Settle this veil or focus it and press Enter. Let it drift home is an optional, gentle alignment assist; it never submits the veil for you. The outer, middle, and inner veils belong to the same puzzle.

Sound is off by default. Sound on enables an original, very quiet three-sine tone generated locally by Web Audio. Its gain fades with the light and reaches silence before the breathing cue. Less motion keeps the breathing circle still; the operating system's reduced-motion setting is respected. Follow the breath only if comfortable; this is a wind-down toy, not medical advice.

Structure

- game/tide-puzzle.js: bounded rotation, alignment, settling, darkness, and breathing state.
- game/tide-art.js: original procedural tideglass, engraved veils, and tidal garden.
- game/quiet-sound.js: optional local synthesis and gradual quietening.
- game/session.js: keyboard/pointer controls and the evening session.
- game/night.css and index.html: responsive, low-light presentation and accessible controls.
- main.ts: copies the static app and real screenshots, then writes the house dossier.
- vendor/makefun-game.ts and serve.ts: unchanged files from this competition's kit.

Hand-in

Node 22.18+ runs `MAKEFUN_OUTPUT_DIR=/path/to/empty-output node main.ts`. The grader uses /output. The output contains game/, screenshots/, and dossier.json, with no installation or network step.

MIT licensed. All app artwork and sounds are authored in this repository; no third-party game assets.

Verification

`node tests/puzzle.mjs` checks the calm puzzle and breathing transitions. `node tests/sound.mjs` checks synthesized audio gain and silence. `node tests/handin.mjs` uses a scratch directory under /work to check output determinism, caps, stale screenshot cleanup, and unsafe-output rejection. The maker's `tests/browser.py` uses Playwright and Chromium on the build worker to play the real UI and capture the four screenshots; these tools are not needed to run the app or hand-in program.
