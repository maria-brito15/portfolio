# Requirements and specification audit: portfolio

2026-12-17 · Prompt 03 · Assessment only. You asked for no spec process, so this report does not propose one; it checks what the site promises against what it does, and lists the decisions only you can make.

## Product and scope summary

A bilingual portfolio for recruiters and clients, framed as a musical. Core jobs: (1) a recruiter decides in minutes whether to interview (Acts I, III, VIII, contact); (2) an engineer checks depth (case studies, skill graph with proof, GitHub numbers); (3) a local business sees the site-building offer (Services). Main flows: home → acts → contact; home → project → case study → back; projects index with filters; language switch.

## Specification sources

| Source                                                                                | Kind                                         | Status                              |
| ------------------------------------------------------------------------------------- | -------------------------------------------- | ----------------------------------- |
| `README.md` / `README.en.md` "Funcionalidades" and "Decisões"                         | Product promises                             | Current, one drift (daily tracking) |
| `src/content/*` comments (e.g. `hire.ts:6` "A number already shown, with its source") | Content rules                                | Current                             |
| `TODO(duda)` markers (4)                                                              | Open decisions                               | Open                                |
| `e2e/*.spec.ts` test names                                                            | De facto acceptance criteria                 | Current; strong                     |
| `parked/README.md`                                                                    | Deferred scope                               | Current                             |
| The original brief                                                                    | Mentioned (`home.ts:163` "was in the brief") | Not in the repository               |

## Traceability matrix

| ID  | Behaviour                                                             | Source                   | Implementation                                       | Tests                                                     | Status                                                                                                    |
| --- | --------------------------------------------------------------------- | ------------------------ | ---------------------------------------------------- | --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| R1  | Particle overture referencing nine musicals, with skip                | README                   | `sections/hero/*`, `canvas/gpgpu/tableaux.ts`        | `hero.spec.ts`                                            | aligned                                                                                                   |
| R2  | PT and EN with their own addresses                                    | README                   | `lib/i18n.ts`, `_redirects`, prerender               | `language.spec.ts`                                        | aligned                                                                                                   |
| R3  | Case studies with decisions, diagrams, limits                         | README                   | `content/cases.ts`, `diagrams.ts`, `sections/case/*` | `projects.spec.ts`                                        | aligned                                                                                                   |
| R4  | Projects index with filters kept in the URL                           | README                   | `pages/Projects.tsx`                                 | `projects.spec.ts` "filters combine, live in the address" | aligned                                                                                                   |
| R5  | Side index of acts and what is on screen                              | README                   | `components/nav/ActIndex.tsx`                        | `acts.spec.ts`                                            | aligned                                                                                                   |
| R6  | Skill graph linked to projects, with a list version                   | README                   | `SkillGraph.tsx`, `content/skills.ts`                | `acts.test.ts`, `acts.spec.ts`                            | aligned (rebuilt this session; data now evidence-based)                                                   |
| R7  | Bookshelf: read, reading, next                                        | README                   | `Reading.tsx`, `content/books.ts`                    | `acts.spec.ts` "a book opens its synopsis"                | aligned                                                                                                   |
| R8  | Contact with validation, EmailJS or mail app                          | README                   | `contactForm.ts`                                     | `acts.test.ts`                                            | aligned                                                                                                   |
| R9  | Daily repository tracking, drafts only enter with approval            | README                   | `sync.mjs`, `draft.mjs`, `approve.mjs`               | none                                                      | **partial**: no schedule makes it daily                                                                   |
| R10 | Content without JavaScript, both languages                            | README "Decisões"        | `prerender.mjs`                                      | `audit.spec.ts` (untracked)                               | aligned                                                                                                   |
| R11 | Nothing invented: every number has a source; gaps become `TODO(duda)` | README                   | `facts.json` via sync; `github.json` via stats       | `acts.test.ts` (skills proof)                             | aligned, with one gap: Manifesto stats `23` CI jobs and `254` tests are typed by hand (`home.ts:167-173`) |
| R12 | Build fails over 150 KB initial JS                                    | README                   | `scripts/budget.mjs`                                 | `verify`                                                  | aligned (149.2 KB)                                                                                        |
| R13 | Three render modes; static never downloads three.js                   | README                   | `renderMode.ts`, `Layout.tsx:25`                     | `hero.spec.ts` "no canvas, no pin, no three.js"           | aligned                                                                                                   |
| R14 | Leading roles = projects in active development                        | Your request, 2026-12-17 | `Work.tsx` filters `active`; copy in `home.ts`       | none                                                      | aligned (this session)                                                                                    |
| R15 | Act VIII reasons advance with the scroll and are visibly clickable    | Your request             | `Hire.tsx`                                           | `acts.spec.ts` click test                                 | aligned (this session)                                                                                    |
| R16 | Act II transition on every device                                     | Your request             | `Pipeline.tsx`, `acts.css`                           | reduced-motion test only                                  | aligned; no e2e for the narrow pinned layout                                                              |
| R17 | Résumé PDF download                                                   | `profile.ts:7`           | button hidden until file exists                      | none                                                      | missing (waits for file)                                                                                  |

## Ambiguities and contradictions

- **"Diariamente" (daily) tracking** vs. a manual command: either schedule it or change the README word.
- **Hand-typed numbers** (`23` CI jobs, `254` tests) contradict "every number has a source" in spirit: they are not re-counted by `sync`. If Juno changes, the site goes stale silently.
- **Juno's "254 API tests"** appears in Act I and Act VIII; it should come from one constant.
- **"Leading roles"** were defined by the `active` flag only; now stated in the copy. Whether a project leaves the leading roles when development pauses is a decision (below).

## Missing requirements

- **Operability:** where the site lives (domain), who can deploy, how to roll back (no doc).
- **Performance on low-end devices:** the budget covers first-load JS only; there is no target for GPU/battery use during scroll.
- **Content freshness:** how old `github.json` may get before the site shows it (it prints the date, which is honest).
- **Accessibility target:** axe passes in tests; no stated WCAG level.

## Acceptance-criteria quality

The e2e test names are good, observable criteria ("the back button returns to the place left behind, however many projects later"). Weak spots: visual comparison depends on machine-local baselines, so "looks the same" is not checkable on another computer; there is no criterion for the pinned acts on phones.

## Decisions that need you

1. Domain and the final public address.
2. Should repository tracking be scheduled, and where (laptop timer or a cloud job)?
3. Should hand-typed numbers (`23`, `254`) be counted by `sync` like the others?
4. When does a project stop being a "leading role"?
5. The four `TODO(duda)` items.

## Smallest next steps (no spec documents)

- Turn each decision above into a one-line change in `content/` or the README.
- Move the hand-typed Juno numbers into `facts.json` and count them in `sync.mjs`.
- Add one e2e test for the pinned Act II on the mobile project.
