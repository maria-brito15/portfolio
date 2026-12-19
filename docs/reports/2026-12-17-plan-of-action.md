# Plan of action: portfolio

Written 2026-12-17, updated 2026-12-19 against the code, GitHub Actions and the live site. The reports in this folder describe the site as it was on 2026-12-17; this file says what is still open. **(you)** marks what only Duda can do.

## Which prompts have a report

| Prompt                  | Report                                                         |
| ----------------------- | -------------------------------------------------------------- |
| 01 to 06                | Done, one report each                                          |
| 08 and 09 (security)    | Done, one shared report                                        |
| 10 and 11 (performance) | Done, one shared report                                        |
| 12 to 17                | Done, one report each                                          |
| 07 Database and API     | Not done: the site has no database or API                      |
| 18 Tech stack migration | Not done: no migration is planned                              |
| 00 Execute fully        | Not an audit: it is a way of working, so it produces no report |

## Open: step 1, the contact form and the texts

| #   | Step                                                                                                                                         | Report        | Done when                                      |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------------- | ---------------------------------------------- |
| 1   | **(you)** Create the EmailJS service, set the three `VITE_EMAILJS_*` variables in Netlify, allow only `dudabrito.netlify.app`, then redeploy | 08-09, 17     | A test message sent from the live site arrives |
| 2   | **(you)** Read the draft manifesto and pipeline texts (`src/content/home.ts:152`)                                                            | 02, 17        | The `TODO(duda)` is gone                       |
| 3   | **(you)** Résumé PDF in Portuguese and English (`src/content/profile.ts:7`)                                                                  | 02, 03        | The button shows and opens each file           |
| 4   | **(you)** What Rabisco taught you (`src/content/cases.ts:421`)                                                                               | after reports | The section shows                              |
| 5   | **(you)** Can the WebTech project be named? (`src/content/webtech.ts:19`)                                                                    | 02            | Name added, or the `TODO(duda)` removed        |
| 6   | **(you)** "Years coding": give a start date or drop it (`src/content/home.ts:164`)                                                           | 02            | The `TODO(duda)` is gone                       |

Today the live form does not send anything: without those variables it opens the visitor's mail app.

## Open: step 2, being found and staying safe

| #   | Step                                                                                                                   | Report | Done when                            |
| --- | ---------------------------------------------------------------------------------------------------------------------- | ------ | ------------------------------------ |
| 7   | **(you)** Verify the site in Google Search Console and Bing, submit `sitemap.xml`                                      | 13     | The sitemap is accepted              |
| 8   | **(you)** Keyboard only, screen reader, 200% zoom and a real phone, through the home page; check muted text by eye too | 12     | Problems written down, or none found |

## Already done

- Everything committed and pushed; README address, deploy notes, licence text and GitHub description (01, 02, 13, 15, 16, 17).
- GitHub Actions runs `verify`, the browser tests and axe on each push; the latest run passed (14).
- Tests for Act II, Act VIII and Backstage (14).
- Redirects for the old site's addresses, sampled on the live site (13).
- Form honeypot, length limits, and the email address shown when no mail app opens (08-09, 12).
- Content-Security-Policy enforced; all 22 pages opened with no violation, and a browser test keeps it so (08-09).
- Netlify runs `verify` before publishing, so types, lint, unit tests or the budget can stop a publish. The browser tests still run only on GitHub and do not stop it (04, 14).
- Page titles of 60 characters or fewer, with a test (13).
- Tests for the media queries, the content and the scripts that write content (04, 05, 06, 14).
- Reduced motion switched on during a visit stops the stage, the cursor and the smooth scroll (04, 10-11).
- One shared count-up; `acts.css` split into one sheet per act, with identical built CSS (05, 06).
- Calmer WebGL loop on quiet pages and a static page when the GPU context is lost (10-11).
- First-load JavaScript from 149.2 to 139.6 KB, with the limit lowered to 145 KB (10-11).
- Juno's numbers in one place, `facts.json` (03, 05, 06).
- Daily timer for `sync` and `stats` (03, 15).
- Phone edition of the acts, which answers the long scrolling on phones (12).

## Not planned

Specs or spec tooling; framework or 3D-engine changes; rewriting the particle system; a backend. Analytics and error reporting only if wanted.
