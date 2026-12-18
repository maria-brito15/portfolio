# Software design principles assessment: portfolio

2026-12-17 · Prompt 06 · Read-only. Judged as what it is: a front-end-only, content-heavy, animation-heavy site maintained by one person.

## A. Executive summary

The codebase uses the right solutions for its requirements. It favours small modules, data separated from presentation, explicit degradation paths and honest comments. The main principle tensions are **DRY** (numbers and media queries written twice), **single responsibility at file level** (one 2,134-line stylesheet), and **implicit shared state** between the DOM and the canvas, which is a deliberate performance trade-off.

## B. Project context

React 19 SPA, pre-rendered; WebGL stage; GSAP motion; no backend; content in TypeScript; local scripts that read GitHub and ask Claude for suggestions.

## C. Principles matrix

| Principle               | Assessment              | Evidence                                                                                                     |
| ----------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------ |
| Single responsibility   | Good in TS, weak in CSS | One component per act; `acts.css` holds all of them                                                          |
| Open/closed             | Good                    | New act or project = data + component; no switch statements to edit                                          |
| Dependency direction    | Good                    | `content` imports nothing from components; components import content                                         |
| DRY                     | Fair                    | `254` three times; media queries in CSS and TS; count-up twice                                               |
| KISS / YAGNI            | Good                    | Tiny store (`lib/store.ts`, 24 lines) instead of a state library; no router abstractions                     |
| Separation of concerns  | Good                    | Text, motion tokens, render mode, canvas, pages are separate                                                 |
| Immutability / state    | Fair                    | React state is local; canvas state is mutable by design (`heroState`, `act`)                                 |
| Error handling          | Fair                    | Contact errors handled; storage failures swallowed on purpose; no WebGL context-loss path                    |
| Security by design      | Good                    | No secrets in client; Claude runs without tools; evidence check before suggestions                           |
| Performance by design   | Good, with one gap      | Lazy routes, static mode, shader warm-up, budget; render loop always on                                      |
| Testability             | Fair                    | Pure helpers extracted (`renderMode.pickMode`, `skillGraph.wire`); most behaviour only testable in a browser |
| Accessibility by design | Good                    | Skip link, focus on route change, reduced motion everywhere, graph has a table twin                          |

## D. Prioritized findings

| ID  | Principle                    | Severity | Confidence | Location                                    | Problem                               | Impact                                      | Direction                                         | Benefit     | Trade-off                |
| --- | ---------------------------- | -------- | ---------- | ------------------------------------------- | ------------------------------------- | ------------------------------------------- | ------------------------------------------------- | ----------- | ------------------------ |
| P1  | DRY / single source of truth | Medium   | High       | `home.ts:171`, `hire.ts:55`, `cases.ts:100` | Same fact typed three times           | Stale claims                                | One value in `facts.json`                         | Accuracy    | None                     |
| P2  | DRY                          | Medium   | High       | `stagecraft.ts` vs `acts.css`               | Two copies of each breakpoint         | Pinned layout without its timeline          | Single definition                                 | Correctness | Small build or test step |
| P3  | SRP (files)                  | Medium   | High       | `acts.css`                                  | One file for eight acts               | Slow edits, cascade surprises               | Stylesheet per act                                | Locality    | Cascade order needs care |
| P4  | Explicit state               | Low      | High       | `canvas/heroState.ts`, `canvas/acts.ts`     | Any component can write any field     | Hard to reason about who changed the lights | Document writers per field                        | Clarity     | None                     |
| P5  | Fail-safe                    | Medium   | Medium     | `canvas/Stage.tsx`                          | No context-loss path                  | Black stage after GPU reset                 | On `webglcontextlost`, `renderMode.set('static')` | Robustness  | Small                    |
| P6  | Efficiency                   | Medium   | High       | `Stage.tsx:69`                              | Frames rendered while nothing changes | Battery and heat                            | Demand frames or pause off-screen                 | Efficiency  | Visual tuning            |
| P7  | Validation at boundaries     | Low      | High       | `content/*`                                 | Typed but not validated               | Bad data reaches the page                   | Schemas in tests                                  | Safety      | Some boilerplate         |

## E. Positive practices

- The human-in-the-loop content pipeline: suggestions need quoted evidence, edits need approval (`draft.mjs`, `approve.mjs`).
- Graceful degradation as a first-class design (`renderMode`, `PerformanceMonitor` steps, mail-app fallback).
- Behaviour-named tests and comments that explain constraints.
- The skill graph's claims are now testable: a unit test fails if any skill has no project behind it.

## F. Conflicts and trade-offs

- **Performance vs. explicit state:** mutable shared objects avoid React re-renders 60 times a second. Keep, document.
- **DRY vs. locality:** CSS media queries cannot import TS constants without a build step; a comparison test is the cheaper fix.
- **Richness vs. budget:** every new act competes for 0.8 KB of first-load JS; acts are already in a lazy chunk, so most new work should live there.

## G. Roadmap

- **Now:** P1, P5.
- **Next:** P2 (test), P6 (measure first).
- **Later:** P3, P4, P7.

## H. Do not refactor

GPGPU particle code; the HTML-to-React hand-over in `main.tsx`; the prerender script.

## I. Quality gates

CI running `verify`; a unit test comparing breakpoints; a unit test validating content; e2e on desktop in CI.

## J. Open questions

Which devices must get the full WebGL mode; whether production error reporting is wanted.
