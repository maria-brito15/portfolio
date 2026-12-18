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

## Features

- Particle opening with references to nine musicals and a skip button
- Portuguese and English, each with its own addresses
- Case studies with the decisions, diagrams and limits of each project
- Project index with filters that live in the address
- Side index of the acts, marking the one on screen
- Skill graph linked to the projects, with a list version
- A shelf of what has been read, what is being read and what comes next
- Validated contact form, through EmailJS or the visitor's email program
- Daily tracking of the repositories, with text drafts that only go in when approved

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

You need Node.js 22.12 or newer.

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

| Command           | What it does                                                      |
| ----------------- | ----------------------------------------------------------------- |
| `npm run verify`  | Types, lint, formatting, tests, build and JavaScript budget       |
| `npm run e2e`     | Browser tests, accessibility and visual comparison at four widths |
| `npm run sync`    | Reads the repositories and updates numbers, dates and dead links  |
| `npm run stats`   | Updates the GitHub numbers shown in Backstage (Act III)           |
| `npm run draft`   | Claude drafts text for the projects that changed                  |
| `npm run approve` | Shows each draft, before and after, to accept or drop             |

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
- **A weight limit.** The build fails if the initial JavaScript goes over 150 KB.

## Publishing

`netlify.toml` already has the command, the folder and the headers. Connect the repository on Netlify and, once there is a domain, set `SITE_URL`.

---

Developed by [Maria Brito](https://mariabdev.netlify.app/)
