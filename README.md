# VESPERGLASS

[![make.fun](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/wwwaang3/makefun-stealth-vesperglass/rank.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/wwwaang3/makefun-stealth-vesperglass/reward.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200)

A moonlit Venetian Murano glassworks & floating canal palazzo 3D isometric stealth heist game, built cleanly from scratch with zero external dependencies for the [make.fun Best Stealth Game competition](https://make.fun/bounty/best-stealth-game-20261216-1200).

## Play Locally

```bash
node serve.ts
```

Open `http://localhost:8080` in desktop Chrome.

## Features

- **8 Handcrafted Palazzo Wings (`Wing I` – `Wing VIII`)**: Progress through moonlit Venetian ateliers, bell towers, kiln foundries, and mirror vaults suspended over shimmering canal water.
- **Exact Raycast Vision Cones**: Watchmen project crisp 2D-raycast vision cones physically sliced and blocked by limestone masonry, Murano stained-glass screens, and billowing steam clouds.
- **Tactical Stealth Toolkit**:
  - **Move / Crouch**: `WASD` or Arrow keys; `Shift` / `C` to crouch behind carved limestone & stained-glass cover (`HIDDEN · COVER`).
  - **`[1]` / `Space` / Click — Glass Marble Decoy**: Toss an acoustic lure that clinks on marble floors and draws nearby watchmen (`LURED`).
  - **`[2]` / `E` — Snuff Wall Sconce / Chime Bell**: Extinguish warm wall sconces to plunge corridors into safe indigo shadow and bait guards into `RELIGHT`, or ring the Campanile bell for an acoustic `BELL MASK`.
  - **`[3]` / `Q` — Steam Vent Valve**: Unleash pressurized steam clouds that physically sever guard sightlines.
  - **`1`–`8` / `R` / `M`**: Select wing, retry wing, or toggle Web Audio foley.
- **Recoverable Suspicion & Acoustic Awareness**: Continuous `0–100%` suspicion meter (`QUIET -> WARY ? -> ALERTED ↓`) with cooling in cover, `LAST SEEN` ghost projection, and concentric footstep ripples radiating from guards behind walls.

## Dossier Build

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Built for [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200).
