# Project continuity report: portfolio (new system)

> **Update, end of 2026-12-17:** all the work below was committed to `main` in 22 atomic commits (`9f41f33`…`0f38444`, plus this folder) and pushed, so Netlify rebuilds `dudabrito.netlify.app` from it. Findings that say "uncommitted" describe the state when the audit ran. E2E tests were still not run.

2026-12-17 · Prompt 01 (quick status and handoff snapshot) · Read-only for this report, but the working tree already holds this session's changes to Acts II, III, IV and VIII, the new Backstage section, and `scripts/stats.mjs`; they are described where they matter.

## Executive summary

The repository is a bilingual (PT/EN) personal portfolio built as a "musical": a WebGL particle overture, eight acts on the home page, a projects index, six case studies and an About page. It is a React 19 + Vite 8 single-page app whose pages are **pre-rendered to HTML after the build by a headless Chromium** (`scripts/prerender.mjs`), deployed to Netlify. Code quality gates pass locally. **The site is live at `https://dudabrito.netlify.app`** (checked 2026-12-17), built from the last pushed commit `87bd00f`; the refinements made since then are uncommitted, so the live site is one version behind. There is no CI. (The README linked the old `mariabdev.netlify.app`; fixed.)

## Repository map

```
src/
├── app/        router (React Router 7, lazy routes), Layout, route-change focus, Lenis provider
├── canvas/     the persistent <Canvas> "Stage": particles (GPGPU), lights, curtain, confetti, planes
├── components/ nav (menu, act index), transitions, cursor, small UI
├── content/    every text in pt/en, projects, case studies, skills, facts.json, github.json
├── lib/        i18n (path-based), render mode (full/lite/static), tiny store, scroller
├── motion/     GSAP setup, eases, tokens, scroll helpers
├── pages/      Home, Projects, CaseStudy, About, NotFound
└── sections/   hero, acts (Manifesto … Services), case-study parts
scripts/        prerender, budget, sync/draft/approve (repository tracking with Claude), stats, measurement tools
e2e/            Playwright specs (mobile 375×812 and desktop 1440×900 projects)
parked/sound/   a built-but-unshipped sound feature, deliberately parked
public/         fonts, images, OG cards, _redirects
```

## How to run it

| Step            | Command                                                                              | Status                                                                                                                            |
| --------------- | ------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| Install         | `npm install` then `npx playwright install chromium`                                 | Verified (already installed)                                                                                                      |
| Dev server      | `npm run dev` (port 5173)                                                            | Verified this session (port 5199)                                                                                                 |
| All local gates | `SITE_URL=https://example.test npm run verify`                                       | **Verified: pass** (types, lint, format, 20 unit tests, build, 20 pre-rendered pages, budget 149.2/150 KB)                        |
| Browser tests   | `npm run e2e`                                                                        | **Not run** (blocked in this session); 48 tests in 7 files                                                                        |
| Deploy          | Netlify: `npx playwright install chromium && npm run build`, publish `dist`, Node 24 | **Verified live**: `https://dudabrito.netlify.app` serves the committed `main` (title "Da spec ao sistema", 18-URL sitemap, HSTS) |
| Repo tracking   | `npm run sync`, `npm run draft`, `npm run approve`, `npm run stats`                  | `stats` verified; others not run                                                                                                  |

## Current implementation status

| Capability                                                                        | Status                          | Evidence                                                                              |
| --------------------------------------------------------------------------------- | ------------------------------- | ------------------------------------------------------------------------------------- |
| Particle overture with skip                                                       | implemented                     | `sections/hero/*`, `canvas/scenes/HeroParticles.tsx`, `e2e/hero.spec.ts`              |
| Three render modes (full / lite / static)                                         | implemented                     | `lib/renderMode.ts:17-47`; static mode never downloads three.js (`app/Layout.tsx:25`) |
| PT at root, EN under `/en`, translated slugs, 301s for the other language's words | implemented                     | `lib/i18n.ts`, `public/_redirects`                                                    |
| Eight acts on the home page                                                       | implemented                     | `sections/acts/Acts.tsx`                                                              |
| Act II scene changes on every screen size                                         | implemented (this session)      | `Pipeline.tsx`, compact pinned layout in `acts.css`                                   |
| Act VIII reasons that advance with the scroll                                     | implemented (this session)      | `Hire.tsx`                                                                            |
| Skill graph that fits every width, data checked against repositories              | implemented (this session)      | `SkillGraph.tsx`, `skillGraph.ts`, `content/skills.ts`                                |
| GitHub numbers ("Backstage")                                                      | implemented (this session)      | `Backstage.tsx`, `scripts/stats.mjs`, `content/github.json`                           |
| Projects index with URL filters                                                   | implemented                     | `pages/Projects.tsx`, `e2e/projects.spec.ts`                                          |
| Six case studies                                                                  | implemented                     | `content/cases.ts`, `pages/CaseStudy.tsx`                                             |
| Contact (EmailJS or mail app)                                                     | implemented                     | `sections/acts/contactForm.ts`                                                        |
| Pre-rendered HTML, sitemap, robots, hreflang, OG cards                            | implemented                     | `scripts/prerender.mjs`                                                               |
| Résumé PDF button                                                                 | missing (waits for the file)    | `content/profile.ts:7` `TODO(duda)`                                                   |
| Daily repository tracking                                                         | partial                         | `scripts/sync.mjs` exists; nothing schedules it                                       |
| Sound                                                                             | intentionally deferred          | `parked/README.md`                                                                    |
| Production deployment                                                             | implemented, one version behind | `dudabrito.netlify.app` returns 200; it lacks the uncommitted work                    |
| CI                                                                                | missing                         | no `.github/`                                                                         |

## Git and workspace state

- Repository: `maria-brito15/portfolio` (private; the old name `portfolio-react-vite` redirects to it). Local checkout: `my-repos/portfolio-spec-system`, branch `main`, equal to `origin/main` at `87bd00f`.
- History: `4d9ceef` (2026-12-16) replaced the previous portfolio; eight commits rebuilt it.
- **Working tree (when audited): 56 tracked files modified and 9 new files, uncommitted; since committed in 22 atomic commits (`9f41f33`…`0f38444`, plus this folder).** About 44 of them predate this session (act index, WebTech act, hero, contact form, `e2e/audit.spec.ts`, `src/canvas/warm.ts`, `src/lib/actOnScreen.ts`, icons). Preserve them.
- The old checkout `my-repos/portfolio` (4 unpushed commits on the _old_ system, diverged from `origin/main`) has been moved to the Trash. Empty the Trash only if nothing in it is needed; its commits exist nowhere else.

## Architecture at a glance

Browser loads pre-rendered HTML (readable at once) → `main.tsx` picks a render mode, waits for the router, then replaces the HTML with the live React tree in one step → `Layout` mounts Nav, the persistent WebGL `Stage` (unless static), the page, and the custom cursor → GSAP ScrollTrigger and Lenis drive the acts; a small external store (`heroState`, `act`) lets the DOM steer the canvas lights. Content is TypeScript modules. Build: Vite → `prerender.mjs` opens every route in Chromium and saves HTML, sitemap and robots.

## Quality baseline

| Check                           | Status (2026-12-17)                                           |
| ------------------------------- | ------------------------------------------------------------- |
| `tsc --noEmit`                  | pass                                                          |
| ESLint `--max-warnings 0`       | pass                                                          |
| Prettier                        | pass                                                          |
| Vitest                          | pass, 20 tests in 4 files                                     |
| Build + prerender               | pass, 20 pages                                                |
| JS budget (150 KB gzip initial) | pass, **149.2 KB**: 0.8 KB headroom                           |
| Playwright + axe + visual       | not run here; visual baselines are machine-local (gitignored) |
| `npm audit`                     | 0 vulnerabilities                                             |
| CI                              | none                                                          |

## Risks and blockers

| #   | Risk                                                                                             | Impact                                   | Likelihood                   |
| --- | ------------------------------------------------------------------------------------------------ | ---------------------------------------- | ---------------------------- |
| 1   | Live site lags the working tree (no `/projects` → `/projetos` redirect, old title, no Backstage) | Medium: visitors see an older version    | Certain until pushed         |
| 2   | Resolved: work committed and pushed                                                              | —                                        | —                            |
| 4   | Netlify build depends on downloading and running Chromium                                        | Medium: deploy may fail                  | Low: current deploys succeed |
| 5   | No CI; Netlify does not run tests or the budget                                                  | Medium                                   | High over time               |
| 6   | Budget has 0.8 KB headroom                                                                       | Low–medium: next feature fails the build | High                         |
| 7   | Previous site's URLs (`/curriculo`, `/contato`, …) have no redirects                             | Medium for search and shared links       | Certain at launch            |

## Documentation drift

- GitHub repository description still reads "Meu antigo portfólio … com visual de site de cinema, feito com React, Vite" (stale wording: it calls itself old and describes the cinema theme).
- `README.md` "Como executar": "Node.js 22.12 ou mais novo", while `.nvmrc` and `netlify.toml` pin 24 (compatible, but two answers).
- README footer links to `https://mariabdev.netlify.app/`, which returned "Not Found"; fixed to `https://dudabrito.netlify.app/` on 2026-12-17.
- README says the site follows repositories "diariamente" (daily); nothing schedules `npm run sync`.

## Recommended next actions

1. Done: committed in atomic commits and pushed.
2. Let Netlify deploy the pushed `main`, then run the smoke checks in the release report.
3. Add old-route redirects to `public/_redirects`.
4. Add CI running `npm run verify` (and e2e when practical).
5. Decide what to trim before adding anything else to the first-load JS.

## Open questions

- Was the Netlify site deleted, renamed, or never linked to the new repository?
- Will `dudabrito.netlify.app` stay the address, or will a domain follow?
- Should `npm run sync` run on a schedule (local cron or a scheduled job)?

## Handoff capsule

- **Purpose:** bilingual portfolio "musical" for Maria Eduarda (Duda) Brito.
- **State:** `main` pushed with 22 atomic commits (`9f41f33`…`0f38444`, plus this folder); live at `dudabrito.netlify.app`, rebuilt by Netlify from `main`.
- **Paths:** `src/content/*` (all text), `src/sections/acts/*`, `src/canvas/Stage.tsx`, `scripts/prerender.mjs`, `netlify.toml`, `public/_redirects`.
- **Commands:** `npm run dev`, `SITE_URL=… npm run verify`, `npm run e2e`, `npm run stats`.
- **Active risks:** e2e not run after the latest changes, no CI, 0.8 KB budget headroom.
- **Next safe action:** run `npm run e2e` and check the rebuilt live site.
