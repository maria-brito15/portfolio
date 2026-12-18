# Documentation standards audit: portfolio

2026-12-17 · Prompt 15 · Read-only, except that this session added one row for `npm run stats` to each README.

## Inventory

| Document                                 | Audience                               | State                                                                                            |
| ---------------------------------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `README.md` (PT) and `README.en.md` (EN) | Visitors to the repository, future you | Good: features, commands, structure, decisions, how to add a project; mirrored in both languages |
| `parked/README.md`                       | Future you                             | Good: why sound is parked and how to bring it back                                               |
| Code comments                            | Maintainers                            | Very good: explain constraints and reasons                                                       |
| `docs/reports/`                          | You                                    | New this session (these reports)                                                                 |
| Licence                                  | Others                                 | Missing for the code; fonts partly licensed (Clash Display has no licence file)                  |
| Deploy or operations notes               | Future you                             | Missing                                                                                          |
| GitHub repository description            | Everyone                               | Stale ("Meu antigo portfólio … cinema")                                                          |

## Findings

| ID  | Severity | Finding                                                                            | Fix                                                                                                                                    |
| --- | -------- | ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | Medium   | README claims daily tracking; nothing schedules it                                 | Schedule it, or write "run `npm run sync`"                                                                                             |
| D2  | Medium   | No deploy notes: Netlify settings, `SITE_URL`, EmailJS variables, how to roll back | Short "Publicar" / "Deploying" section in both READMEs                                                                                 |
| D3  | Low      | Node version: README "22.12 ou mais novo", `.nvmrc` 24                             | Say "Node 24 (`.nvmrc`)"                                                                                                               |
| D4  | Low      | README footer links `mariabdev.netlify.app`, which returns "Not Found"             | Fixed 2026-12-17 (both READMEs)                                                                                                        |
| D5  | Low      | The two READMEs can drift: one row was missing until this session's edit           | Keep a checklist line: "change both READMEs"                                                                                           |
| D6  | Low      | No licence statement                                                               | Add `LICENSE` or "All rights reserved" in the README; add the Clash Display licence (Fontshare) to `public/fonts`                      |
| D7  | Low      | Environment variable names not listed in one place                                 | List `SITE_URL` (or Netlify's `URL`), `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, `VITE_EMAILJS_PUBLIC_KEY`, without values |
| D8  | Info     | GitHub description and homepage field stale                                        | Update after deploy                                                                                                                    |

## Standards worth keeping

Bilingual docs; commands in one table; a "Decisões" section explaining choices; comments that state why. Keep documents short: this repository does not need specs, ADR folders or runbooks beyond a deploy section.
