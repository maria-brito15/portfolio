# Plan of action: portfolio

2026-12-17 · Built from the reports in this folder. No specs: each step is a concrete change with a "done when". Steps marked **(you)** need a decision or a file only you have; everything else can be done in a session on request.

## Where things stand

The redesigned site is built and passes every local gate (types, lint, format, 20 unit tests, build, 20 pre-rendered pages, JS budget 149.2/150 KB, 0 vulnerable dependencies). It is live at `https://dudabrito.netlify.app`, but that is the last pushed version: the newer work has now been committed in atomic commits and pushed (Netlify rebuilds from `main`); nothing is **protected by CI** yet. This session added: Act II transition on every device, clearer "leading roles = active development" copy in Act III, scroll-driven and visibly clickable reasons in Act VIII, act renumbering, a skill graph rebuilt from all 182 repositories' code, and Backstage with GitHub numbers.

## Phase 1: get it safe and online (this week)

| #   | Step                                                                                                   | Report | Done when                                                                   |
| --- | ------------------------------------------------------------------------------------------------------ | ------ | --------------------------------------------------------------------------- |
| 1   | Run `npm run e2e`; review the new screenshots; update specs and baselines where the change is intended | 14, 17 | E2E passes on mobile and desktop                                            |
| 2   | Done: committed in atomic commits and pushed to `main`                                                 | 01, 02 | `git status` clean, `origin/main` up to date                                |
| 3   | README link fixed to `dudabrito.netlify.app` (done 2026-12-17)                                         | 13, 15 | Link opens the site                                                         |
| 4   | Let Netlify build the pushed `main`; check that the three `VITE_EMAILJS_*` variables are set there     | 17     | Build log shows `prerendered 20 pages`; `/projects` → 301; Backstage on `/` |
| 5   | Smoke test the live site (list in report 17)                                                           | 17     | Every check passes                                                          |
| 6   | Add 301s for the old site's addresses to `public/_redirects`                                           | 13     | Each old path returns 301 to its new page                                   |
| 7   | Restrict EmailJS to the production domain; add a honeypot field and a 5,000-character limit            | 08-09  | A test message arrives; a bot-filled honeypot is dropped                    |

## Phase 2: content only you can supply (this week, in parallel)

| #   | Step                                                                                          | Done when                             |
| --- | --------------------------------------------------------------------------------------------- | ------------------------------------- |
| 8   | **(you)** Read the draft manifesto and pipeline copy (`src/content/home.ts`)                  | The `TODO(duda)` there is gone        |
| 9   | **(you)** Résumé PDFs in Portuguese and English into `public/`, then the path in `profile.ts` | The button shows and opens each file  |
| 10  | **(you)** Can the WebTech project be named?                                                   | `TODO(duda)` in `webtech.ts` resolved |
| 11  | **(you)** "Years coding": give the start date or drop it                                      | `TODO(duda)` in `home.ts` resolved    |
| 12  | Update the GitHub repository description, homepage field and the README site link             | No mention of "antigo" or "cinema"    |

## Phase 3: keep it from breaking (next two weeks)

| #   | Step                                                                                                        | Report    | Done when                                     |
| --- | ----------------------------------------------------------------------------------------------------------- | --------- | --------------------------------------------- |
| 13  | CI: GitHub Actions running `SITE_URL=https://example.test npm run verify`, then e2e on desktop              | 02, 14    | A failing test blocks the push showing green  |
| 14  | E2E for the pinned Act II on mobile, Act VIII scroll progress, Backstage values                             | 14        | Three new tests pass                          |
| 15  | Move Juno's `254` tests and `23` CI jobs into `facts.json` (counted by `sync`)                              | 03, 05    | One source; a unit test checks all uses match |
| 16  | **(you)** Schedule `npm run sync` and `npm run stats` (weekly timer), or change "diariamente" in the README | 03, 15    | README matches what happens                   |
| 17  | Deploy section in both READMEs (variables by name, Netlify settings, rollback)                              | 15        | A new person can deploy from the README       |
| 18  | Licence: code licence or "all rights reserved"; Clash Display licence file                                  | 08-09, 15 | Files present                                 |

## Phase 4: performance and robustness (after launch; needs your approval)

The performance report has an approval gate. Proposed order, each with before/after measurements:

| #   | Step                                                                                  | Report   | Done when                                        |
| --- | ------------------------------------------------------------------------------------- | -------- | ------------------------------------------------ |
| 19  | Stop drawing WebGL frames when nothing on the stage moves (About, case studies, idle) | 10-11 F1 | GPU near idle on `/sobre`; overture unchanged    |
| 20  | Switch to static mode when the WebGL context is lost                                  | 10-11 F3 | `loseContext()` gives the static hero, not black |
| 21  | Buy back at least 5 KB of first-load JS                                               | 10-11 F2 | `npm run budget` ≤ 145 KB                        |
| 22  | Content-Security-Policy, report-only first                                            | 08-09 S2 | No violations on any page, then enforced         |
| 23  | Muted-text contrast ≥ 4.5:1; show the email with the mail-app fallback                | 12       | axe and a manual contrast check pass             |

## Later (only if wanted)

Split `acts.css` per act; a shared `useCountUp`; one source for media queries; content schemas; live reduced-motion switch; shorter pins on very small phones; analytics or error reporting.

## Not planned

Specs or spec tooling; framework or 3D-engine changes; rewriting the particle system; a backend.

## Next step

Step 1: run the browser tests (`npm run e2e`), then step 5: smoke test the rebuilt live site.
