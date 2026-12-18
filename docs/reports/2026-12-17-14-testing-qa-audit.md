# Testing and quality assurance audit: portfolio

2026-12-17 · Prompt 14 · Read-only for this report. Unit tests and the full `verify` were run; Playwright e2e was **not** run in this session (blocked by the session's command rules), so the e2e state below comes from reading the specs.

## Summary

Testing is strong for a portfolio: 20 unit tests and 48 browser tests whose names read as behaviour ("the back button returns to the place left behind, however many projects later"), axe on every page in two viewports, a no-JavaScript check, and visual comparison. The weaknesses are **operational**: nothing runs the tests automatically, visual baselines live only on one laptop, and the newest behaviour (pinned Act II on phones, Act VIII scroll progress, Backstage) has little or no e2e coverage.

## Inventory

| Layer               | Tool                                                                    | Files                                                                                                    | Count                   | Last run                      |
| ------------------- | ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ----------------------- | ----------------------------- |
| Unit                | Vitest                                                                  | `lib/lib.test.ts`, `motion/bezier.test.ts`, `canvas/gpgpu/targets.test.ts`, `sections/acts/acts.test.ts` | 20                      | 2026-12-17: pass              |
| Types, lint, format | tsc, ESLint (0 warnings), Prettier                                      | —                                                                                                        | —                       | 2026-12-17: pass              |
| Build gates         | prerender (no `localhost`), budget (150 KB)                             | `scripts/`                                                                                               | —                       | 2026-12-17: pass, 149.2 KB    |
| E2E                 | Playwright, projects `mobile` (375×812, touch) and `desktop` (1440×900) | 7 specs                                                                                                  | 48                      | not run this session          |
| Accessibility       | `@axe-core/playwright`                                                  | `pages`, `hero`, `acts`, `audit` specs                                                                   | 4+ checks × 2 viewports | not run                       |
| Visual              | `toHaveScreenshot`, four widths                                         | `visual.spec.ts`                                                                                         | 1 (looped)              | not run; baselines gitignored |
| No JavaScript       | `audit.spec.ts` (untracked)                                             | 1 file                                                                                                   | 7                       | not run                       |

## Coverage of critical behaviour

| Behaviour                                                        | Covered by                                      |
| ---------------------------------------------------------------- | ----------------------------------------------- |
| Overture plays, skips, rebuilds, replays only if interrupted     | `hero.spec.ts`                                  |
| Static mode loads no three.js                                    | `hero.spec.ts`                                  |
| Language routing and redirects                                   | `language.spec.ts`, `pages.spec.ts`             |
| Projects filters in the URL, back returns to place               | `projects.spec.ts`                              |
| Contact validation, draft survives navigation, sending announced | `acts.spec.ts`, `audit.spec.ts`, `acts.test.ts` |
| Act VIII each reason shows its proof (click)                     | `acts.spec.ts`                                  |
| Skill graph data: every skill has proof; relations               | `acts.test.ts` (rewritten this session)         |
| Skill graph ↔ list switch, chip count 68                         | `acts.spec.ts` (updated this session)           |

## Gaps

| ID  | Risk   | Gap                                                 | Suggested test                                                                                                                                                   |
| --- | ------ | --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| G1  | High   | No CI: tests only run when someone remembers        | GitHub Actions: `npm ci`, `npx playwright install --with-deps chromium`, `SITE_URL=https://example.test npm run verify`, then `npm run e2e -- --project=desktop` |
| G2  | Medium | Pinned Act II on the mobile project is untested     | On `mobile`: scroll through `.pipe` and assert the active scene index rises                                                                                      |
| G3  | Medium | Act VIII scroll-driven reasons untested             | Scroll to 50% of `.hire__track`, assert a middle `li[data-on]`                                                                                                   |
| G4  | Medium | Backstage untested                                  | Values equal `github.json`; 12 bars; the sr-only labels exist                                                                                                    |
| G5  | Medium | Visual baselines are local only                     | Commit baselines generated in CI's Linux image, or accept visual checks as local-only and say so in the README                                                   |
| G6  | Low    | Media query pairs in CSS and TS can drift           | Unit test reading `acts.css` and comparing with `stagecraft.ts`                                                                                                  |
| G7  | Low    | Content not validated                               | Zod schemas over `content/*` in a unit test                                                                                                                      |
| G8  | Low    | `scripts/` untested (sync, texts, approve)          | Unit tests for `texts.mjs` `literal` and the evidence filter in `draft.mjs`                                                                                      |
| G9  | Low    | Hand-typed numbers can disagree (`254` three times) | Test that the three values match                                                                                                                                 |

## Changes made this session that need e2e confirmation

Act II on every screen size, Act VIII scroll progress and tap-to-jump, act renumbering, the new skill graph layout (`.graph__chip` count 68), the Backstage section, the visual mask now covering only `.hero__top`. The visual baselines will need updating after these changes (`npx playwright test visual --update-snapshots`), after you review the new screenshots.

## Recommended order

1. Run `npm run e2e` locally and update the specs or baselines where this session's changes require it.
2. Add CI (G1).
3. Add G2–G4.
4. Later: G6–G9.
