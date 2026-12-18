# Security audit: portfolio

2026-12-17 · Prompts 08 (security findings report) and 09 (comprehensive application security assessment), answered together because the attack surface is small. Defensive and read-only: no live system was probed; the only network calls were `npm audit` and read-only GitHub API requests for the repository's own data.

## A. Executive summary

**Posture: Reasonably Secure.** The production site is static HTML and JavaScript with no backend, no accounts, no database and no secrets in the client. The realistic risks are low: abuse of the public EmailJS form, a missing Content Security Policy, and the integrity of the local content pipeline that asks Claude for suggestions (which is well guarded). No critical or high findings.

## B. Security profile

| Area                            | Present?                                                                                    |
| ------------------------------- | ------------------------------------------------------------------------------------------- |
| Authentication, sessions, roles | No                                                                                          |
| Server code, API, database      | No (Netlify serves files)                                                                   |
| User input                      | Contact form (name, email, message) sent to EmailJS or the visitor's mail app               |
| Third parties at runtime        | EmailJS (only after the visitor submits, and only if configured)                            |
| Secrets                         | Local only: the `gh` login used by `sync`/`stats`/`draft`; EmailJS IDs are public by design |
| Supply chain                    | 14 runtime and 25 dev dependencies; `npm audit`: 0 vulnerabilities (2026-12-17)             |
| CI/CD                           | None; Netlify builds from the repository                                                    |

## C. Critical and high findings

None.

## D. Findings inventory

| ID  | Severity | Confidence | Status              | Location                                         | Evidence                                                                                                               | Preconditions                                         | Impact                                                                      | Mitigation                                                                                                                                                                                                                                                                                                                         |
| --- | -------- | ---------- | ------------------- | ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| S1  | Medium   | High       | Confirmed           | `sections/acts/contactForm.ts:34-46`             | Form sends straight to EmailJS with no honeypot, no rate limit, no length cap                                          | EmailJS configured; a bot finds the form              | Inbox spam; EmailJS monthly quota exhausted, after which real messages fail | In the EmailJS dashboard: allow only the site's domain, enable its CAPTCHA or rate limit; add a hidden honeypot field and a `maxLength` (e.g. 5,000)                                                                                                                                                                               |
| S2  | Low      | High       | Confirmed           | `netlify.toml:10-15`                             | Headers set: `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options: DENY`; no `Content-Security-Policy` | An injection bug elsewhere                            | No second line of defence against injected scripts                          | Add a CSP: `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://api.emailjs.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self' mailto:`, test with `Report-Only` first (inline JSON-LD and the splash script must be checked) |
| S3  | Low      | High       | Confirmed           | `pages/Home.tsx:21`, `sections/case/Code.tsx:38` | Two `dangerouslySetInnerHTML`                                                                                          | Attacker controls the repository or build             | HTML injection                                                              | Both inputs are trusted: the site's own pre-rendered HTML (`inert`) and Shiki output from files in the repository. Keep; note it in a comment                                                                                                                                                                                      |
| S4  | Low      | Medium     | Requires validation | `scripts/draft.mjs`                              | README text and commit subjects from GitHub are fed to Claude                                                          | A malicious README in a tracked repository            | Prompt injection producing misleading suggestions                           | Already mitigated: `--tools ''`, `--safe-mode`, strict JSON schema, evidence must be quoted word for word from the material, ids must exist, and a person approves each edit (`approve.mjs`). Keep these controls                                                                                                                  |
| S5  | Low      | High       | Confirmed           | `scripts/texts.mjs:78`                           | Approved text is written into TypeScript source                                                                        | A suggestion containing quote or backslash characters | Broken or injected code                                                     | Mitigated: whitespace collapsed, backslashes escaped, `'` replaced by `’`; plus human review and `tsc`                                                                                                                                                                                                                             |
| S6  | Info     | High       | Confirmed           | `scripts/prerender.mjs:98`                       | JSON-LD is escaped with `replaceAll('<', '\\u003c')`                                                                   | —                                                     | —                                                                           | Correct (unlike the previous portfolio's no-op escape)                                                                                                                                                                                                                                                                             |
| S7  | Info     | High       | Confirmed           | `scripts/prerender.mjs`                          | Build aborts if a page contains `localhost`                                                                            | —                                                     | —                                                                           | Good guard                                                                                                                                                                                                                                                                                                                         |
| S8  | Info     | Medium     | Confirmed           | Netlify                                          | HSTS present on the live site (added by Netlify)                                                                       | Custom domain later                                   | Downgrade on first visit                                                    | When a custom domain is added, confirm HTTPS-only and HSTS in Netlify                                                                                                                                                                                                                                                              |

## E. Domain assessment

- **Secrets and configuration:** no `.env` committed (`.gitignore` covers `.env`, `*.local`); a repository-wide scan for token patterns found none. EmailJS IDs are public keys by EmailJS's design.
- **Input validation:** zod/mini validates name, email and message length minimums (`contactForm.ts:8-12`). Encoding for `mailto:` uses `encodeURIComponent` (tested).
- **XSS:** React escapes text; the two raw-HTML sinks take trusted input (S3).
- **Clickjacking:** `X-Frame-Options: DENY`.
- **Open redirects:** `_redirects` are fixed paths only.
- **Privacy:** contact draft is kept in `sessionStorage` for the tab only (`contactForm.ts:48-67`); no analytics or cookies. The site shows your public email in the `mailto:` fallback (intended).
- **Supply chain:** lockfile present; 0 known vulnerabilities; two major versions behind (React Router 8, TypeScript 7), no security reason to upgrade now.
- **CI/CD:** none, so no workflow permissions to abuse; the Netlify build runs `npx playwright install chromium`, which downloads a browser at build time from Playwright's CDN.
- **Fonts and licences:** fonts are self-hosted; Geist and Courier Prime ship licence files; Clash Display (Fontshare) has none in `public/fonts` (licence hygiene, not security).

## F. Dependency security

`npm audit` (all dependencies): 0 vulnerabilities. `npm outdated`: patch updates for `@playwright/test` and `lenis`; majors available for `react-router` (8.x) and `typescript` (7.x).

## G. Configuration assessment

Headers good except CSP (S2). Cache: `/assets/*` immutable for a year (hashed names), fonts 30 days. 404 handling returns real 404 status.

## H. Remediation roadmap

- **P0:** none.
- **P1:** S1 (EmailJS domain restriction + honeypot + max length).
- **P2:** S2 (CSP in report-only, then enforced).
- **P3:** S8 on custom domain; comment on S3 sinks.

## I. Production readiness (security)

**Reasonably Secure** for a static portfolio.

## J. Immediate action

Restrict the EmailJS service to the production domain before announcing the site.

## K. Limitations

Live headers on `dudabrito.netlify.app` were checked with one `curl -I`: `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy` and HSTS (`max-age=31536000; includeSubDomains; preload`) are present; no CSP. EmailJS dashboard settings are not visible from the repository.

## Safe local verification

- `npm audit`
- Netlify headers cannot be reproduced locally; after deploy, check them with `curl -sI https://<site>/`.
- With CSP in `Content-Security-Policy-Report-Only`, open every page with DevTools and confirm no violations.
