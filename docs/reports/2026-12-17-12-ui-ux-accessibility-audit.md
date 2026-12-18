# UI/UX and accessibility audit: portfolio

2026-12-17 · Prompt 12 · Read-only for this report. Evidence: source code, local screenshots taken this session at 320×568, 375×812, 740×360, 820×1180, 1280×800 and 1440×900 (normal and reduced motion), and the e2e accessibility checks in the repository (not re-run here). No screen-reader session was run.

## Executive summary

The experience is distinctive and mostly well built for access: skip link, focus moved on route change, real headings, reduced motion respected everywhere, a static mode without WebGL, an accessible table twin for the skill graph, labelled forms with errors announced. This session fixed the main discoverability problems (Act VIII reasons looked like plain text; the Act II transition only ran on wide screens; the skill graph overlapped on mid-size screens). The remaining issues are about **long pinned scrolls on phones**, **hover-first patterns**, and **contrast of small monospace labels**, which need measurement.

## Users and journeys

| Journey                                                               | Status                                                                                |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Recruiter: home → Act III leading roles → Act VIII reasons → contact  | Works; reasons now advance with the scroll and show "tap to jump"                     |
| Engineer: home → case study → code, diagrams → back to the same place | Works; return position is tested in e2e                                               |
| Business owner: Services act → contact                                | Works                                                                                 |
| Language switch from any page                                         | Works; keeps the page via translated slugs                                            |
| Keyboard-only through the home page                                   | Expected to work (e2e "Tab moves through the acts"); not checked by hand this session |

## Findings

| ID  | Severity | WCAG (if relevant)         | Location                                                                        | Evidence                                                                                | Impact                                                                                               | Recommendation                                                                  |
| --- | -------- | -------------------------- | ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| U1  | Medium   | —                          | Acts II, VIII on phones                                                         | Pinned scroll lengths: Act II 560vh, Act VIII about 6 × 70svh + 100svh                  | Long scroll before reaching contact on a phone; can feel stuck                                       | Keep the act index visible as an escape; consider shorter pins below 400px wide |
| U2  | Medium   | 1.4.3 contrast (to verify) | Small mono captions (`.backstage__months` numbers, `.graph__proof`, hint lines) | Muted grey on near-black in screenshots                                                 | Hard to read for low vision                                                                          | Measure with axe or a contrast checker; raise to ≥ 4.5:1                        |
| U3  | Medium   | 2.5.x pointer              | Skill graph                                                                     | Hover lights a chip; tap pins                                                           | On touch, the first tap pins and the hint says "tap"; fine. On hybrid laptops hover and tap conflict | Verify on a touch laptop                                                        |
| U4  | Low      | 2.4.11 focus not obscured  | Fixed nav and back-to-top button                                                | This session moved content away from the button in Acts II and VIII and the graph proof | Other pinned layouts could still sit under it                                                        | Check each act's bottom-right corner at 375 px                                  |
| U5  | Low      | 1.3.1                      | Backstage chart                                                                 | Each bar has an sr-only "Month Year: count" label, chart in a `figure`                  | Good; peak is shown by colour and by its label                                                       | Keep                                                                            |
| U6  | Low      | —                          | Act VIII                                                                        | Numbered items, "+" that turns into "−", progress line under the open item              | Was "nothing looks clickable"; now explicit                                                          | Watch real users; the hint text is the main cue                                 |
| U7  | Low      | 2.3.3                      | Whole site                                                                      | All movement behind `prefers-reduced-motion: no-preference`; static mode skips WebGL    | Good                                                                                                 | Add a visible "reduce motion" toggle only if people ask                         |
| U8  | Info     | —                          | Contact                                                                         | Fallback opens the mail app ("Abrindo seu e-mail…")                                     | Visitors without a mail app see nothing happen                                                       | Show the address to copy next to the message                                    |
| U9  | Info     | —                          | Overture                                                                        | Skip button and "Pular para o conteúdo" link                                            | Good                                                                                                 | Keep                                                                            |

## Accessibility summary

Strengths: one `h1` per page (all 20 pre-rendered pages checked), `lang` set per page, landmarks, skip link, route-change focus, `aria-expanded`/`aria-controls` on disclosures (Act VIII, books, folds), `role="status"` for filters and copy toasts, `inert` on the pre-rendered still copy, table alternative for the graph. Unknown until checked: colour contrast of muted text, screen-reader reading order inside pinned acts, zoom to 200% with pinned layouts.

## Responsive summary (from this session's screenshots)

No horizontal scroll at any tested size. Act II pins and changes scene at every size; Act VIII keeps the list and proof inside the screen down to 320×568 and in landscape phones; the skill graph has no overlapping chips at five widths.

## Prioritized recommendations

1. Contrast check of muted text (U2): small change in tokens, large benefit.
2. Show the email address with the mail-app fallback (U8).
3. Hand test: keyboard-only and a screen reader through the home page; 200% zoom.
4. Shorter pins on very small phones if testers find them long (U1).

## Verification

`npm run e2e` includes axe on each page and both projects (mobile and desktop); it was not run this session. Manual: VoiceOver/TalkBack through Acts II, III and VIII; Chrome DevTools "Rendering → Emulate prefers-reduced-motion".
