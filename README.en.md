# Duda Brito's portfolio

[Português](README.md) · **English**

The software engineering portfolio of Maria Eduarda "Duda" Brito, a student at PUC Minas. Projects are presented as on a film website: poster, rating based on public criteria, credits and case studies written as reviews.

![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![tests Playwright](https://img.shields.io/badge/tests-Playwright-2EAD33?logo=playwright&logoColor=white)

**Demo:** https://mariabdev.netlify.app

## Features

- Content in Portuguese and English, with light and dark themes
- Project catalog with filters by technology, year and type
- Case studies of selected projects
- Resume with a printable PDF version
- Courses and grades by semester, with a calculated average
- Contact form
- Personal page with films and books
- Command-based navigation, at `/terminal`

## Tech stack

| Layer | Choice |
|---|---|
| Interface | React 19 |
| Language | TypeScript, in strict mode |
| Build | Vite 6, with pre-rendered pages |
| Styles | Plain CSS with tokens |
| Content | zod, to validate data at build time |
| Tests | Vitest, Testing Library and Playwright |
| Contact | EmailJS |
| Hosting | Netlify |

## Getting started

You need Node.js 22 (see `.nvmrc`).

```bash
git clone https://github.com/maria-brito15/portfolio-react-vite.git
cd portfolio-react-vite
npm install
cp .env.example .env
npm run dev               # http://localhost:5173
```

| Command | What it does |
|---|---|
| `npm run build` | Checks types and outputs the site to `dist/` |
| `npm run preview` | Serves the build locally |
| `npm run verify` | Formatting, lint, types, tests and build, in sequence |
| `npm run prova` | Measures JavaScript size, Lighthouse and INP |

### Environment variables

Only the contact form uses variables: `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID` and `VITE_EMAILJS_PUBLIC_KEY`. Without them, the site works normally, and the form shows the email address for direct contact.

All three values are public, as EmailJS intends. Never put a secret in a `VITE_*` variable, since it ends up in the site's JavaScript.

## Project structure

```
src/
├── content/      # projects, resume, grades, films and books, with validation
├── pages/        # pages, loaded on demand
├── components/   # interface components
├── catalog/      # sorting, filters and rating calculation
├── i18n/         # interface text in PT and EN
├── styles/       # CSS by area
└── terminal/     # command interpreter
scripts/          # pre-rendering, SEO and measurements
e2e/              # Playwright tests
.ai/              # project rules and specifications
```

## Implementation decisions

- **Content is data.** Projects, experience and grades live in `src/content/`, and no component holds content text.
- **Works without JavaScript.** Every route is generated as static HTML.
- **Accessibility is a requirement.** WCAG 2.1 AA, keyboard navigation and contrast checked by tests.
- **Size budget.** Up to 100 KB of JavaScript (gzip) on first load, checked on every build.
- **Nothing made up.** Dates, grades and numbers only appear when confirmed.

The project follows Spec-Driven Development: each feature has requirements, design, tasks and verification in `.ai/sdd/specs/`. The rules are in [`AGENTS.md`](AGENTS.md), in Portuguese.

## Tests

```bash
npm test        # unit and component (Vitest)
npm run e2e     # end-to-end and accessibility (Playwright)
```

## License

No license has been chosen yet. All rights are reserved.

---

Developed by [Maria Brito](https://mariabdev.netlify.app/)
