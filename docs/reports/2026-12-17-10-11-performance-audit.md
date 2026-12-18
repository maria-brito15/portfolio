# Performance audit and optimization plan: portfolio

2026-12-17 · Prompts 10 (audit) and 11 (behaviour-preserving optimization). Prompt 11 has an approval gate: **nothing below has been implemented**; the plan waits for your approval. No load tests; no production measurements yet (the live site at `dudabrito.netlify.app` runs the previous version).

## Context and scope

Static, pre-rendered pages; a persistent WebGL stage (three.js via React Three Fiber) with GPGPU particles and bloom; GSAP scroll animations; Lenis smooth wheel scrolling. Critical journeys: first visit to `/` (overture → acts), scrolling the home page, opening a case study, phones.

## Baseline (measured 2026-12-17, local build)

| Metric                                    | Value                                                        | Source           |
| ----------------------------------------- | ------------------------------------------------------------ | ---------------- |
| Initial JS (before the WebGL chunk), gzip | **149.2 KB of a 150 KB budget**                              | `npm run budget` |
| Main bundle `index-*.js`                  | 396 KB raw, 131 KB gzip                                      | `vite build`     |
| WebGL chunk `Stage-*.js`                  | 1,094 KB raw, 298 KB gzip, lazy; never loaded in static mode | `vite build`     |
| Pre-rendered pages                        | 20                                                           | `prerender.mjs`  |
| Fonts                                     | 9 files, 168 KB total; 2 preloaded                           | `public/fonts`   |
| Largest images                            | `duda-dots.webp` 173 KB; `duda-dots-560.webp` 92 KB (lazy)   | `public/images`  |
| Field data (LCP, INP, CLS)                | **Unknown**: no production site, no RUM                      | —                |

## Performance-sensitive workflows

1. First paint of `/` (HTML first, then hand-over to React, then three.js).
2. Continuous scrolling with pinned acts (II, III, VIII) while the stage renders.
3. Phones and low-core devices (lite mode).

## Findings

| ID  | Impact | Confidence | Kind           | Location                          | Evidence                                                                        | Scenario                                                                                                                    | Improvement                                                                  |
| --- | ------ | ---------- | -------------- | --------------------------------- | ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| F1  | High   | High       | Code indicator | `canvas/Stage.tsx:69`             | `frameloop={warm ? 'always' : 'never'}`: 60 frames a second for the whole visit | Reading the About page or a case study: `StageLights` still draws a full-screen shader every frame, plus bloom in full mode | GPU, battery and heat on laptops and phones; competes with scroll smoothness | Render on demand (`frameloop="demand"` + `invalidate()` from the scenes that animate), or stop the loop when the stage is fully dark/hidden |
| F2  | Medium | High       | Measured       | `scripts/budget.mjs`              | 149.2/150 KB                                                                    | Any new feature in the first chunk fails the build                                                                          | Blocks work                                                                  | Move what is not needed for the first screen out of `index-*.js` (see plan P1-2)                                                            |
| F3  | Medium | Medium     | Code indicator | `canvas/Stage.tsx`                | No `webglcontextlost` handling                                                  | Phone backgrounds the tab, GPU resets                                                                                       | Black stage until reload                                                     | Switch to static mode on context loss                                                                                                       |
| F4  | Medium | Medium     | Hypothesis     | `canvas/scenes/HeroParticles.tsx` | 65k particles (16k lite) simulated per frame while the hero is in view          | Mid-range Android                                                                                                           | Dropped frames during the overture                                           | Already mitigated by `PerformanceMonitor` steps; confirm with a trace on a real phone                                                       |
| F5  | Low    | High       | Code indicator | `main.tsx`, `LenisProvider.tsx`   | Render mode and Lenis decided once                                              | Visitor turns on reduced motion mid-visit                                                                                   | Animations continue                                                          | Listen to the media query                                                                                                                   |
| F6  | Low    | Medium     | Hypothesis     | `sections/acts/Acts.tsx`          | All acts in one chunk "so triggers are created in page order"                   | Slow networks                                                                                                               | Acts appear later                                                            | Acceptable; pre-rendered acts stay visible meanwhile (`served.acts`)                                                                        |
| F7  | Low    | High       | Measured       | `public/images/duda-dots.webp`    | 173 KB                                                                          | Where it is used at full size                                                                                               | Bytes                                                                        | Check usage; serve the 560 px version where that is enough                                                                                  |
| F8  | Info   | High       | Measured       | Netlify build                     | `npx playwright install chromium` on every build                                | Deploy time                                                                                                                 | Slower deploys                                                               | Netlify build cache, or pre-render in CI                                                                                                    |

## Opportunities by area

- **Frontend:** F1, F3, F5, F7.
- **Build:** F2, F8.
- **Network:** fonts are self-hosted and preloaded selectively; hashed assets cached for a year. Nothing urgent.
- **Backend/database:** not applicable.

## Optimization plan (awaiting approval)

| Priority | Item                                      | Impact | Effort | Risk            | Prerequisite                                                       | Validation metric                                          |
| -------- | ----------------------------------------- | ------ | ------ | --------------- | ------------------------------------------------------------------ | ---------------------------------------------------------- |
| P1-1     | F1: pause or demand-drive the render loop | High   | M      | Medium (visual) | Baseline GPU time and a 10 s scroll trace                          | GPU busy time on `/sobre` ≈ 0; same frames on the overture |
| P1-2     | F2: buy back ≥ 5 KB of first-load JS      | Medium | M      | Low             | `vite-bundle-visualizer` or `--sourcemap` analysis of `index-*.js` | `npm run budget` ≤ 145 KB                                  |
| P2-1     | F3: context-loss fallback                 | Medium | S      | Low             | —                                                                  | `loseContext()` in DevTools → static mode, no black screen |
| P2-2     | F5: live reduced-motion switch            | Low    | S      | Low             | —                                                                  | Toggling OS setting stops motion without reload            |
| P3-1     | F7: right-size images                     | Low    | S      | Low             | Usage audit                                                        | Bytes per page                                             |
| P3-2     | F8: cache Chromium in Netlify builds      | Low    | S      | Low             | —                                                                  | Build time                                                 |

## Behaviour-preservation checklist

For each change: the overture looks the same (visual comparison at 4 widths); reduced motion still shows no movement; static mode still never downloads three.js (`hero.spec.ts`); pinned acts still advance (`acts.spec.ts`); axe still passes; no new console errors; budget passes.

## Measurement plan

1. Baseline: `npm run build && npm run preview`; Chrome DevTools Performance, 10 s recording each for overture, scrolling the acts, idle on `/sobre`; note GPU and main-thread busy time and dropped frames.
2. Lighthouse (mobile) on `/`, `/projetos`, one case study, three runs each, median.
3. After each change, repeat the same steps; keep the numbers in this report's table.
4. After deploy: real phone checks, plus Search Console Core Web Vitals once traffic exists.

## Do not do

- Replace React or three.js; rewrite the particle system; drop the animations to win a score.
- Add a service worker or client caching layer: the site is static and already cached well.
- Inline critical CSS: the HTML is pre-rendered and CSS is small next to the WebGL chunk.

## Approval gate

Reply with the item IDs to implement (for example "P1-1, P2-1"). Each will be done with a before/after measurement and the checklist above.
