# Portfolio · From spec to system

[Português](README.md) · **English**

Duda Brito's portfolio, staged as a musical: the opening, the acts, the cast of projects and the encore. Made entirely by AI from specifications written by a person.

![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000000?logo=threedotjs&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-0AE448?logo=gsap&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-2EAD33?logo=playwright&logoColor=white)

## Contents

- [Features](#features)
- [Technologies](#technologies)
- [Running it](#running-it)
- [Project structure](#project-structure)
- [Implementation decisions](#implementation-decisions)
- [Publishing](#publishing)
- [Licence](#licence)

## Features

- Particle opening with references to two musicals and a skip button
- Portuguese and English, each with its own addresses
- Case studies with the decisions, diagrams and limits of each project
- Project index with filters that live in the address
- Side index of the acts, marking the one on screen
- A pocket edition for upright phones (`src/sections/acts/pocket.css`): an act bar at the bottom and scenes and lists as decks swiped sideways
- Skill graph linked to the projects, with a list version
- A shelf of what has been read, what is being read and what comes next
- Validated contact form, through EmailJS or the visitor's email program
- GitHub numbers in Backstage, refreshed by `npm run stats`
- Daily repository tracking (`npm run sync` and `npm run stats`, every day at 20:00 through a systemd timer in `scripts/systemd/`; new numbers are published on their own by `scripts/publish-data.mjs`), with text drafts that only go in when approved

## Technologies

| Layer     | Choice                                             |
| --------- | -------------------------------------------------- |
| Interface | React 19 and React Router 7                        |
| Language  | TypeScript                                         |
| Build     | Vite 8, with pages saved as HTML by a browser      |
| Styles    | Tailwind CSS 4 and CSS                             |
| Motion    | GSAP, ScrollTrigger and Lenis                      |
| 3D        | three.js with React Three Fiber and custom shaders |
| Data      | Typed files in `src/content`                       |
| Tests     | Vitest, Playwright and axe                         |
| Hosting   | Netlify                                            |

## Running it

You need Node.js 24 (the version is in `.nvmrc`).

```bash
npm install
npx playwright install chromium   # used by the build and the tests
npm run dev                       # http://localhost:5173
```

### Environment variables

| Variable                                                                         | Description                                                                                                                                                        |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `SITE_URL`                                                                       | Public address. Without it, Netlify's `URL` is used. Needed for share images, hreflang, structured data and the sitemap. With `CI` set, the build fails without it |
| `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, `VITE_EMAILJS_PUBLIC_KEY` | Sending the form, optional                                                                                                                                         |

Without the EmailJS keys, the form opens the visitor's email program with the message ready.

### Scripts

| Command                   | What it does                                                      |
| ------------------------- | ----------------------------------------------------------------- |
| `npm run verify`          | Types, lint, formatting, tests, build and JavaScript budget       |
| `npm run e2e`             | Browser tests, accessibility and visual comparison at four widths |
| `npm run sync`            | Reads the repositories and updates numbers, dates and dead links  |
| `npm run stats`           | Updates the GitHub numbers shown in Backstage (Act III)           |
| `npm run draft`           | Claude drafts text for the projects that changed                  |
| `npm run approve`         | Shows each draft, before and after, to accept or drop             |
| `node scripts/resume.mjs` | Makes the résumé PDFs, in Portuguese and English                  |

## Project structure

```
src/
├── app/          # routes and layout
├── canvas/       # WebGL stage and particles
├── components/   # navigation, transitions and interface parts
├── content/      # every text, in pt and en
├── motion/       # easings, durations and animation hooks
├── pages/        # home, projects, case study, about and 404
└── sections/     # opening, acts and case study parts
scripts/          # HTML pages, images, tracking and measurements
e2e/              # browser tests
```

## Implementation decisions

- **A single canvas.** The stage is never unmounted: pages change and the light follows.
- **Three modes.** `full`, `lite` (up to 4 cores) and `static` (reduced motion, data saving or no WebGL). In `static`, three.js is not even downloaded.
- **Content without JavaScript.** Every page is saved as HTML after the build, in both languages.
- **Nothing made up.** Every number has a source, and what is missing becomes `TODO(duda)`.
- **A weight limit.** The build fails if the initial JavaScript goes over 145 KB.

## Publishing

The site lives at <https://dudabrito.netlify.app>. Netlify publishes every push to `main` on its own, using the command, folder and headers in `netlify.toml`.

- **On Netlify:** set `SITE_URL` and, for the form to really send, the three `VITE_EMAILJS_*`. In the EmailJS dashboard, let the service accept only the site's domain.
- **Before pushing:** GitHub Actions (`.github/workflows/ci.yml`) runs `npm run verify` and the browser tests. Netlify runs `verify` too and does not publish if it fails. The browser tests only run on GitHub: if they fail the site still goes out, so fix them soon.
- **To roll back:** on Netlify, under _Deploys_, pick the previous one and click _Publish deploy_. Then revert the commit, so the next build does not bring the problem back.
- **Old addresses:** `public/_redirects` sends the previous site's addresses to the new pages.

## Licence

All rights reserved. The code is public to read, not to reuse. The fonts keep their own licences, in `public/fonts`.

---

Developed by [Duda P. Brito](https://dudabrito.netlify.app/)

If this project helped you, [buy me a coffee on Ko-fi](https://ko-fi.com/dudapbrt) ☕
