# Architecture review: portfolio

2026-12-17 · Prompt 04 · Audit only.

## Current architecture

A **static, pre-rendered single-page app**. Vite builds a React 19 app; `scripts/prerender.mjs` then serves the build, opens every route in Chromium, and saves the rendered HTML per route and language. Visitors get readable HTML first; `main.tsx` swaps it for the live React tree in one step once the router is ready. Runtime pieces:

- **Router and pages:** React Router 7 with lazy routes, `basename` `/` or `/en` decided from the URL at load (`lib/i18n.ts:7-9`).
- **Stage:** one persistent `@react-three/fiber` canvas that is never unmounted; scenes read shared mutable state (`canvas/heroState.ts`, `canvas/acts.ts`) written by DOM components.
- **Motion:** GSAP + ScrollTrigger + Lenis (wheel only), all behind `prefers-reduced-motion` media queries.
- **Content:** TypeScript modules in `src/content`, plus two generated JSON files (`facts.json` by `sync`, `github.json` by `stats`).
- **External services:** EmailJS (browser, optional); GitHub (build-time scripts only); Claude CLI (local `draft` only).

## Component diagram

```mermaid
flowchart LR
  subgraph Build["Build (Netlify or laptop)"]
    V[vite build] --> P[prerender.mjs<br/>Chromium]
    P --> D[(dist: 20 HTML pages,<br/>sitemap, robots)]
  end
  subgraph Local["Local maintenance scripts"]
    S[sync.mjs] -->|gh api| GH[(GitHub)]
    ST[stats.mjs] -->|gh api graphql| GH
    S --> F[facts.json]
    ST --> J[github.json]
    DR[draft.mjs] -->|claude CLI, no tools| C[(Claude)]
    DR --> DF[drafts/*.json]
    A[approve.mjs] -->|human accepts| CT[src/content/*.ts]
  end
  F --> V
  J --> V
  CT --> V
  subgraph Browser
    H[pre-rendered HTML] --> M[main.tsx]
    M --> R[Router + Layout]
    R --> PG[Pages and Acts]
    R --> STG[Stage: WebGL canvas]
    PG -- heroState / act store --> STG
    PG --> E[EmailJS]:::ext
  end
  D --> H
  classDef ext stroke-dasharray: 4 4
```

## Workflow traces

**First visit to `/`:** Netlify serves `index.html` (pre-rendered hero and acts, splash) → `main.tsx` sets render mode (`detectMode`: reduced motion, WebGL2 float targets, save-data, cores) → imports Nav (so the bar does not blink) → `RouterProvider` renders; the pre-rendered acts stay underneath (`served.acts`, `pages/Home.tsx:21`) until the live acts mount → Stage lazy-loads three.js (not in static mode) → `Warm` compiles shaders before the frame loop starts.

**Contact:** `ContactForm` validates with zod/mini on every keystroke, shows errors after blur/submit, saves a draft in `sessionStorage`, then `send()` uses EmailJS if its three variables exist, else opens a `mailto:`.

**Keeping content true:** `sync` → `facts.json` + `sync-report.md` → `draft` (Claude suggests, evidence must be quoted from the README or commits) → `approve` writes accepted sentences into `src/content/*.ts` → commit → build.

## Scorecard

| Dimension              | Score           | Why                                                                                                                       |
| ---------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Cohesion               | Good            | Folders match concerns (canvas, motion, content, sections); one file per act                                              |
| Coupling               | Fair            | DOM → canvas coupling via shared mutable objects (`hero`, `act`) is fast but implicit; any component can write any field  |
| Separation of concerns | Good            | All text lives in `content/`; components hold no copy                                                                     |
| Data ownership         | Good, improving | Numbers come from generated JSON; Juno's `254` and `23` are still hand-typed in two places                                |
| Resilience             | Fair            | Degrades GPU work on slow frames, static fallback, mail-app fallback; no WebGL context-loss handling; no CI before deploy |
| Testability            | Fair            | Pure helpers tested; most behaviour only in e2e; visual baselines machine-local                                           |
| Observability          | Poor            | No error reporting, no analytics, no Web Vitals in production                                                             |
| Evolvability           | Good            | New act = content + component + `Acts.tsx` line + `acts.ts` entry; budget is the main constraint                          |

## Findings

| ID  | Severity | Finding                                      | Evidence                                               | Recommendation                                                                        |
| --- | -------- | -------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------- |
| A1  | High     | Production runs the last pushed version only | `dudabrito.netlify.app` lacks the working-tree changes | Commit, push, let Netlify rebuild                                                     |
| A2  | High     | Nothing gates production                     | No `.github/`; Netlify runs `build` only               | CI with `npm run verify`; consider `verify` as the Netlify command                    |
| A3  | High     | Build depends on Chromium at deploy time     | `netlify.toml:3`, `prerender.mjs:6`                    | Works today (site builds); if it breaks, fallback: pre-render in CI and deploy `dist` |
| A4  | Medium   | Render loop always on                        | `Stage.tsx:69` `frameloop={warm ? 'always' : 'never'}` | Demand-driven frames or pause when the stage is hidden or idle                        |
| A5  | Medium   | Implicit shared state between DOM and canvas | `canvas/heroState.ts`, `canvas/acts.ts`                | Keep, but document the fields and who writes them                                     |
| A6  | Medium   | First-load budget exhausted                  | `budget.mjs`: 149.2/150 KB                             | See performance report                                                                |
| A7  | Low      | Render mode decided once                     | `main.tsx:10`; Lenis checks once                       | Listen to `(prefers-reduced-motion)` changes and switch to static                     |
| A8  | Low      | Content not validated at build               | only contact form uses zod                             | Zod schemas for `content/*` in a unit test                                            |

## Decisions worth preserving

- Pre-rendering every route: content without JavaScript, real 404s, correct metadata.
- One persistent canvas with three render modes, and a static mode that never downloads three.js.
- Language by path with translated slugs and redirects for the other language's words.
- Repository tracking that **never rewrites text by itself**: Claude only suggests, with quoted evidence, and a person approves.
- The JavaScript budget in `verify`.

## Roadmap

| When  | Change                                                | Benefit                        | Effort | Risk            | Prerequisite         |
| ----- | ----------------------------------------------------- | ------------------------------ | ------ | --------------- | -------------------- |
| Now   | Commit and push (A1)                                  | Live site current              | S      | Low             | Commit               |
| Now   | CI with `verify` (A2)                                 | Regressions blocked            | S      | Low             | —                    |
| Next  | Observe the Netlify Chromium build (A3)               | Reliable deploys               | S      | Medium          | Deploy               |
| Next  | Pause the render loop when nothing moves (A4)         | Battery, heat, smoother scroll | M      | Medium (visual) | Baseline measurement |
| Later | Content schemas (A8), reduced-motion live switch (A7) | Safety                         | S–M    | Low             | —                    |

## Decisions to record (as short notes, not specs)

Pre-rendering with Chromium; one persistent canvas; three render modes; path-based language; the 150 KB budget; human-approved content updates. These decisions exist (README "Decisões"); recording the reasons in one place would help.

## Open questions

Target devices for the full WebGL mode; whether analytics are wanted; the final domain.
