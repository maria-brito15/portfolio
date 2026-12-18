# Documentation handoff: portfolio

> **Update, end of 2026-12-17:** all the work below was committed to `main` in 22 atomic commits (`9f41f33`…`0f38444`, plus this folder) and pushed, so Netlify rebuilds `dudabrito.netlify.app` from it. Findings that say "uncommitted" describe the state when the audit ran. E2E tests were still not run.

2026-12-17 · Prompt 16 · Everything a new maintainer (or you, months from now) needs on one page. Facts checked against the repository on this date.

## What it is

A bilingual (Portuguese at `/`, English at `/en`) portfolio for Maria Eduarda (Duda) Brito, staged as a musical: a particle overture, eight acts on the home page, a projects index, six case studies and an About page. React 19, Vite 8, React Router 7, three.js through React Three Fiber, GSAP with ScrollTrigger, Lenis, Tailwind 4. Every page is pre-rendered to HTML by Chromium after the build. Hosted on Netlify at `https://dudabrito.netlify.app`.

## Run it

```bash
nvm use                      # Node 24
npm install
npx playwright install chromium
npm run dev                  # http://localhost:5173
SITE_URL=https://example.test npm run verify   # everything except e2e
npm run e2e                  # browser tests, axe, visual (mobile + desktop)
```

## Environment variables (names only)

| Name                                                                             | Where | Needed for                                                             |
| -------------------------------------------------------------------------------- | ----- | ---------------------------------------------------------------------- |
| `SITE_URL` (or Netlify's `URL`)                                                  | build | Canonical URLs, sitemap, OG images; required when `CI` is set          |
| `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, `VITE_EMAILJS_PUBLIC_KEY` | build | Contact form sends through EmailJS; without them it opens the mail app |
| `gh` CLI login                                                                   | local | `sync`, `stats`, `draft` read GitHub                                   |
| `claude` CLI                                                                     | local | `draft`                                                                |

## Where things live

| You want to change…                           | Edit                                                                                            |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Any sentence                                  | `src/content/*.ts` (`{ pt, en }` pairs)                                                         |
| A project or its case study                   | `src/content/projects.ts`, `cases.ts`, `diagrams.ts`, then the cover image and `public/og` card |
| Skills and which project proves each          | `src/content/skills.ts` (`skillProjects`); a unit test fails if a skill has no project          |
| GitHub numbers in Act III Backstage           | Run `npm run stats` (writes `src/content/github.json`)                                          |
| Repository facts (dates, numbers, dead links) | Run `npm run sync` (writes `facts.json` and `sync-report.md`)                                   |
| An act's look                                 | `src/sections/acts/acts.css` (one file; media queries must match `src/motion/stagecraft.ts`)    |
| Redirects and 404s                            | `public/_redirects`                                                                             |
| Headers and caching                           | `netlify.toml`                                                                                  |
| JS budget                                     | `scripts/budget.mjs` (150 KB gzip initial)                                                      |

## Acts on the home page

In page order: I Manifesto and Focus · II How I build (pipeline) · III Work (leading roles: projects in active development), Repertoire (ensemble) and Backstage (GitHub numbers) · IV Skills (graph and list) · V WebTech Network · VI Experience · VII Studies (bookshelf) · VIII The audition (reasons to hire) · Encore · Finale (contact) · Services · Footer. The side index (`src/content/acts.ts`) lists the main acts by section `id`, in page order; Repertoire and Backstage belong to Act III and are not listed.

## Content pipeline

`npm run sync` → `npm run draft` (Claude suggests text, quoting evidence from the README or commits; runs with no tools) → `npm run approve` (you accept or drop each edit) → commit. Nothing reaches the site without your approval.

## Known state and risks

- Netlify builds the live site from `main`.
- All work committed and pushed on this date.
- No CI; Netlify only builds.
- JS budget 149.2 of 150 KB.
- Four `TODO(duda)`: résumé PDF, WebTech project name, manifesto draft copy, "years coding".
- Old site's addresses have no redirects (list in report 13).

## Decisions not to undo without a reason

Pre-rendering with Chromium; one persistent canvas; static mode that never loads three.js; language in the path; the 150 KB budget; human approval of generated text; parked sound.

## Reports

All audits from 2026-12-17 are in `docs/reports/`; the plan of action is `2026-12-17-plan-of-action.md`.
