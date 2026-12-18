# Release readiness review: portfolio

> **Update, end of 2026-12-17:** all the work below was committed to `main` in 22 atomic commits (`9f41f33`…`0f38444`, plus this folder) and pushed, so Netlify rebuilds `dudabrito.netlify.app` from it. Findings that say "uncommitted" describe the state when the audit ran. E2E tests were still not run.

2026-12-17 · Prompt 17 · Read-only. Nothing was committed, pushed or deployed.

## Decision

**NO-GO for pushing the new version today**, for reasons that take hours, not weeks. The site already runs at `https://dudabrito.netlify.app` from the last pushed commit; the new work needs e2e and a commit first.

## Blocking items

| #   | Blocker                                  | Evidence                                                                                          | Done when                                                 |
| --- | ---------------------------------------- | ------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| B1  | Work is not committed (resolved: pushed) | 56 modified + 9 new files                                                                         | `git status` clean, pushed to `origin/main`               |
| B2  | E2E not run after this session's changes | Specs and visual baselines need updating (`.graph__chip` count, act renumbering, Act VIII markup) | `npm run e2e` passes on both projects                     |
| B3  | Live site behind the working tree        | `/projects` → 404 live; title is the old "Da spec ao sistema"                                     | After the push, `/projects` → 301 and Backstage is on `/` |

## Should fix before announcing

| #   | Item                                                              | Why                                                                                    |
| --- | ----------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| S1  | Redirects for the old site's addresses                            | Shared links and search results to `/curriculo`, `/contato` etc. would 404 (report 13) |
| S2  | EmailJS restricted to the production domain, honeypot, max length | Spam and quota (report 08-09)                                                          |
| S3  | Read the draft manifesto and pipeline copy                        | Marked "first draft in your voice" (`home.ts:151`)                                     |
| S4  | README link, GitHub description and homepage field                | Currently stale                                                                        |

## Can wait

CI, CSP, performance plan items, résumé PDF (the button stays hidden until the file exists), content schemas.

## Gate results (2026-12-17)

| Gate                              | Result                                                                    |
| --------------------------------- | ------------------------------------------------------------------------- |
| Types, lint, format               | Pass                                                                      |
| Unit tests                        | Pass (20)                                                                 |
| Build + prerender                 | Pass (20 pages)                                                           |
| JS budget                         | Pass (149.2 / 150 KB)                                                     |
| `npm audit`                       | 0 vulnerabilities                                                         |
| E2E, axe, visual                  | Not run                                                                   |
| Production (current live version) | `/` 200, sitemap 18 URLs, 404s correct, security headers and HSTS present |

## Release steps

1. Run `npm run e2e`; review new screenshots; update baselines where the change is intended.
2. Commit (suggested: one commit for the earlier work, one for this session's), push `main`.
3. In Netlify (already linked): check build command `npx playwright install chromium && npm run build`, publish `dist`, Node 24; set `SITE_URL` and the three `VITE_EMAILJS_*` variables.
4. Deploy; watch the build log for the Chromium install and `prerendered 20 pages`.
5. Smoke test: each sitemap URL → 200; `/nao-existe` → 404 page in Portuguese; `/en/nope` → English 404; `/projects` → 301 to `/projetos`; contact form sends; overture plays; reduced motion shows the static hero; `curl -sI /` shows the security headers.
6. Search Console: verify, submit sitemap.

## Rollback

Netlify keeps every deploy: "Deploys → pick the previous one → Publish deploy". Because the build runs from `main`, also revert the commit so the next build does not bring the problem back.

## Monitoring after release

No error reporting or analytics exist. Minimum: Netlify's deploy notifications, Search Console coverage, and a look at the site on a real phone in the first week.
