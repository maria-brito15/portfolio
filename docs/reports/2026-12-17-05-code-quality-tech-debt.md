# Code quality and technical debt report: portfolio

2026-12-17 · Prompt 05 · Read-only for this report. Includes code written in this session, judged by the same standard.

## Maintainability overview

The code is small (about 12,900 lines of TS/TSX/GLSL/CSS in `src`, plus 2,000 in `scripts`), strictly typed, lint-clean and consistent. Comments explain intent and trade-offs rather than repeating code. The debt is concentrated in three places: **one very large stylesheet**, **numbers typed by hand in several files**, and **media queries that must be kept identical in CSS and TypeScript**. There is almost no dead code (`parked/` is deliberate and out of the build).

## Findings

| ID  | Severity | Confidence | Location                                              | Example                                                                              | Why it matters                                                                               | Direction                                                                     |
| --- | -------- | ---------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Q1  | Medium   | High       | `src/sections/acts/acts.css` (2,134 lines)            | Every act, both layouts, all breakpoints in one file                                 | Hard to find rules; edits to one act risk another; three blocks must mirror JS media queries | One stylesheet per act, imported by its component                             |
| Q2  | Medium   | High       | `content/home.ts:171`, `hire.ts:55`, `cases.ts:100`   | `254` written three times                                                            | One update misses the others; contradicts "every number has a source"                        | One constant in `facts.json`, counted by `sync`                               |
| Q3  | Medium   | High       | `motion/stagecraft.ts:10-16`, `acts.css:1708,1900`    | "Must match" comments                                                                | Silent drift: a layout pins but the timeline does not run                                    | Generate both from one source, or a unit test that reads the CSS and compares |
| Q4  | Low      | High       | `Manifesto.tsx:39-56`, `Backstage.tsx` (this session) | The same count-up animation twice                                                    | Duplicated behaviour                                                                         | Extract `useCountUp(selector)`                                                |
| Q5  | Low      | Medium     | `Hire.tsx` `choose()` (this session)                  | `setTimeout(…, 1500)` clears the "heading to" flag                                   | Timer-based guard; a very slow scroll could flash intermediate reasons                       | Clear on Lenis `scrollTo` `onComplete` instead                                |
| Q6  | Low      | High       | `canvas/Stage.tsx:19-22`                              | Global console filter for a three.js warning                                         | Hides one known message; could hide others if the text changes                               | Keep; revisit when R3F drops `THREE.Clock`                                    |
| Q7  | Low      | High       | `lib/served.ts`                                       | Module-level mutable object shared by boot and pages                                 | Implicit coupling, but documented and tiny                                                   | Keep                                                                          |
| Q8  | Low      | Medium     | `motion/loadedScrollTrigger.ts:5`                     | `as unknown as` to reach GSAP internals                                              | Breaks on a GSAP internal change                                                             | Keep, with a test that fails loudly                                           |
| Q9  | Low      | High       | `content/*.ts`                                        | No runtime schema                                                                    | A malformed entry only shows up visually                                                     | Zod schemas checked in a unit test                                            |
| Q10 | Info     | High       | `scripts/stats.mjs` (this session)                    | Streak and busiest-day code was written, then dropped when the chart moved to months | Checked: no leftovers remain                                                                 | None                                                                          |

## Debt register

| Type                | Items                                                                                |
| ------------------- | ------------------------------------------------------------------------------------ |
| defect              | none open (fixed this session: duplicate act numbers, unsupported skills)            |
| risk                | Q3 media-query drift; Q8 GSAP internals; budget headroom 0.8 KB                      |
| duplication         | Q2 hand-typed numbers; Q4 count-up                                                   |
| obsolete code       | none in the repo (`d3-force` removed this session; the old checkout is in the Trash) |
| design friction     | Q1 stylesheet size; DOM-to-canvas shared state                                       |
| documentation drift | README Node version and "daily" tracking; GitHub repo description                    |

## Working well (preserve)

- `content/` holds every sentence in both languages; components hold none.
- Comments that state _why_ (`Layout.tsx:32`, `useRouteChange.ts:14,23`).
- `scripts/draft.mjs`: model output is filtered by quoted evidence before a human sees it.
- Strict TypeScript, ESLint with zero warnings, Prettier, and a JS budget in one `verify` command.
- Tests named as behaviour sentences.

## Refactoring roadmap

| Step                                 | Files                                                      | Risk                   | Verify                                       |
| ------------------------------------ | ---------------------------------------------------------- | ---------------------- | -------------------------------------------- |
| 1. Move Juno numbers to `facts.json` | `home.ts`, `hire.ts`, `cases.ts`, `facts.json`, `sync.mjs` | Low                    | Unit test that all three read the same value |
| 2. `useCountUp`                      | `Manifesto.tsx`, `Backstage.tsx`, new hook                 | Low                    | e2e "stats count up to the real numbers"     |
| 3. Split `acts.css` by act           | `acts.css` → `sections/acts/*.css`                         | Medium (cascade order) | Visual comparison before/after at 4 widths   |
| 4. Media queries from one source     | `stagecraft.ts`, CSS                                       | Medium                 | Unit test comparing strings                  |
| 5. Content schemas                   | `content/*.ts`, a test                                     | Low                    | `npm test`                                   |

## Do not refactor

- `canvas/scenes/HeroParticles.tsx` and the GPGPU code: large but cohesive, performance-tuned, and covered by e2e; a rewrite risks the overture.
- `scripts/prerender.mjs`: works, and its edge cases (splash, 404 files, `localhost` guard) are deliberate.
- `main.tsx` hand-over from HTML to React: subtle timing that the e2e test `87bd00f` already had to fix once.

## Quality gates that fit

Already present: types, lint, format, unit tests, build, budget. Add: CI running `verify` (cost: one workflow file, about 1–2 minutes per push); `npm run e2e` in CI on the desktop project only (cost: Chromium in CI, about 3–5 minutes). Not recommended: complexity linters (noise for a one-person project).
