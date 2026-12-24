// Keeps the site true to the repositories. Reads GitHub, never writes to it.
//   npm run sync           checks everything, updates src/content/facts.json, writes sync-report.md
//   npm run sync -- --done marks the changes in the report as reviewed
// What a repository can prove (numbers, dates, dead links) is updated by itself. Text is never
// rewritten here: the report names the page to read again, `npm run draft` suggests new words, and
// `npm run approve` is where a person decides.
import { execFile, execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { promisify } from 'node:util';
import { repertoire } from '../src/content/repertoire.ts';

const run = promisify(execFile);
const ME = 'maria-brito15';
const QUIET_DAYS = 45;
const files = {
  facts: 'src/content/facts.json',
  state: 'scripts/sync-state.json',
  report: 'sync-report.md',
};
const load = (file, empty) => (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : empty);
const save = (file, data) => writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
const done = process.argv.includes('--done');

/** Private projects have no link on the site, so their repositories are named here. */
const unlisted = {
  Sammy: `${ME}/framework-sammy`,
  Reciclaki: 'ICEI-PUC-Minas-PPLES-TI/plf-es-2026-2-ti2-7587100-reciclaki',
  'Inventory Manager': `${ME}/InventoryManager`,
  XAVi: 'DisciplinasProgramacao/progmod-tp-26-2-tp-26-2-xavi-group-3',
  'WhatsApp Dispatcher': `${ME}/whatsapp-dispatcher`,
};
/** Numbers shown on the site, and how to count each one again. */
const counts = {
  ecoshopDecisions: [
    'EcoShop',
    (paths) => paths.filter((p) => /\/adr\/(?!0000)\d{4}-.*\.md$/.test(p)),
  ],
  sammyAgents: [
    'Sammy',
    (paths) => paths.filter((p) => /^\.claude\/agents\/(?!sammy\.md)[^/]+\.md$/.test(p)),
  ],
  sammySkills: [
    'Sammy',
    (paths) => paths.filter((p) => /^\.claude\/skills\/[^/]+\/SKILL\.md$/.test(p)),
  ],
};
/** Shown on the site but not countable from file names: run Juno's test suites and type them in. */
const byHand = ['junoApiTests', 'junoEngineTests'];
/** Repositories of yours that are deliberately not on the site. */
const ignored = new Set(load('scripts/sync-ignore.json', []));

const gh = async (path, ...args) => {
  const { stdout } = await run('gh', ['api', path, ...args], { maxBuffer: 64e6 });
  return JSON.parse(stdout);
};
const missing = (error) => /HTTP 404/.test(error.stderr ?? '');

try {
  execFileSync('gh', ['api', 'rate_limit'], { stdio: 'ignore' });
} catch {
  console.error('GitHub cannot be reached, or `gh` is signed out. Nothing was changed.');
  process.exit(1);
}

const facts = load(files.facts, { checked: '', values: {}, updated: {}, down: [] });
const state = load(files.state, { reviewed: {}, failing: {} });
const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
const updated = [];
const review = [];
const problems = [];
const untracked = [];
const trees = {};
/** What `npm run draft` writes new text for. */
const pending = [];

const pieces = repertoire.flatMap((group) => group.pieces);
const repoOf = ({ name, repo }) => unlisted[name] ?? repo?.replace('https://github.com/', '');
const pageOf = ({ caseId }) => (caseId ? `/projetos/${caseId}` : '/projetos');

async function check(piece) {
  const repo = repoOf(piece);
  if (!repo) return untracked.push(piece.name);
  let info;
  try {
    info = await gh(`repos/${repo}`);
  } catch (error) {
    problems.push(
      missing(error)
        ? `**${piece.name}**: the repository is gone or no longer visible to you (\`${repo}\`).`
        : `**${piece.name}**: could not be read this time.`,
    );
    return;
  }
  if (piece.repo && info.private)
    problems.push(`**${piece.name}** links to its code, but the repository is private now.`);
  const [head] = await gh(`repos/${repo}/commits?per_page=1`);
  const date = head.commit.committer.date.slice(0, 10);
  if (piece.caseId) {
    if (facts.updated[piece.name] && facts.updated[piece.name] !== date)
      updated.push(`**${piece.name}**: last change is now ${date}.`);
    facts.updated[piece.name] = date;
  }
  const idle = Math.floor((Date.now() - Date.parse(head.commit.committer.date)) / 864e5);
  if (piece.active && idle > QUIET_DAYS)
    review.push(
      `**${piece.name}** says "In active development", but its main branch has been quiet for ${idle} days.`,
    );
  if (!piece.active && piece.caseId && state.reviewed[repo] && state.reviewed[repo] !== head.sha)
    review.push(`**${piece.name}** is moving again. Should it say "In active development"?`);

  if (Object.values(counts).some(([name]) => name === piece.name)) {
    const tree = await gh(`repos/${repo}/git/trees/${head.sha}?recursive=1`);
    if (!tree.truncated) trees[piece.name] = tree.tree.map(({ path }) => path);
  }

  // The first run takes today's site as reviewed; after that only `--done` moves the mark.
  const since = state.reviewed[repo];
  if (!since || done) {
    state.reviewed[repo] = head.sha;
    return;
  }
  if (since === head.sha) return;
  try {
    const { commits, files: changed = [] } = await gh(
      `repos/${repo}/compare/${since}...${head.sha}`,
    );
    const subjects = commits
      .filter(({ parents }) => parents.length < 2)
      .map(({ commit }) => commit.message.split('\n')[0]);
    const readme = changed.some(({ filename }) => /^readme(\.\w+)*$/i.test(filename));
    if (!readme && !piece.caseId) return;
    pending.push({
      name: piece.name,
      caseId: piece.caseId,
      repo,
      head: head.sha,
      subjects: subjects.slice(-60),
    });
    review.push(
      [
        `**${piece.name}** → read \`${pageOf(piece)}\` again${readme ? ' (its README changed)' : ''}:`,
        ...subjects.slice(-12).map((subject) => `  - ${subject}`),
        ...(subjects.length > 12 ? [`  - and ${subjects.length - 12} earlier`] : []),
      ].join('\n'),
    );
  } catch {
    review.push(`**${piece.name}** → read \`${pageOf(piece)}\` again: its history was rewritten.`);
  }
}

// A few at a time: polite to GitHub, and still done in seconds.
const queue = [...pieces];
await Promise.all(
  Array.from({ length: 6 }, async () => {
    for (let piece = queue.shift(); piece; piece = queue.shift()) {
      const { name } = piece;
      await check(piece).catch((error) =>
        problems.push(`**${name}**: ${String(error.message).split('\n')[0]}`),
      );
    }
  }),
);

const setValue = (key, value, name) => {
  const before = facts.values[key];
  if (before === value) return;
  // A sudden collapse is a moved folder far more often than lost work.
  if (before && value < before / 2) {
    problems.push(
      `**${name}**: \`${key}\` went from ${before} to ${value}. The site keeps ${before}.`,
    );
    return;
  }
  facts.values[key] = value;
  if (before) updated.push(`**${name}**: \`${key}\` went from ${before} to ${value}.`);
};
for (const [key, [name, pick]] of Object.entries(counts))
  if (trees[name]) setValue(key, pick(trees[name]).length, name);
try {
  const people = await gh(`repos/${unlisted.Reciclaki}/contributors?per_page=100`);
  const mine = people.find(({ login }) => login === ME);
  if (mine) setValue('reciclakiCommits', mine.contributions, 'Reciclaki');
} catch {
  problems.push('**Reciclaki**: your commits could not be counted this time.');
}

// A live link disappears from the site after two failed days, and returns once it answers.
for (const { name, live } of pieces) {
  if (!live) continue;
  let ok = false;
  for (let attempt = 0; attempt < 2 && !ok; attempt++)
    ok = await fetch(live, { signal: AbortSignal.timeout(20_000) }).then(
      (response) => response.ok,
      () => false,
    );
  const since = ok ? undefined : (state.failing[live] ?? today);
  state.failing[live] = since;
  const hide = !ok && since < today;
  const hidden = facts.down.includes(live);
  if (!ok)
    problems.push(`**${name}**: ${live} does not open${hide ? ', so its link is hidden' : ''}.`);
  if (hide && !hidden) facts.down.push(live);
  if (ok && hidden) {
    facts.down = facts.down.filter((url) => url !== live);
    updated.push(`**${name}** is back online, and so is its link.`);
  }
}

// Work that is not on the site yet.
const listed = new Set(
  pieces
    .map(repoOf)
    .filter(Boolean)
    .map((repo) => repo.toLowerCase()),
);
const own = await gh('user/repos?affiliation=owner&per_page=100', '--paginate', '--slurp');
const fresh = own
  .flat()
  .filter(
    ({ fork, full_name, name }) =>
      !fork && !listed.has(full_name.toLowerCase()) && !ignored.has(name),
  );
for (const { name, description } of fresh)
  review.push(
    `**New repository** \`${name}\`: ${description ?? 'no description'}. Add it, or ignore it?`,
  );

facts.checked = today;
facts.at = new Date().toISOString();
save(files.facts, facts);
save(files.state, state);
mkdirSync('drafts', { recursive: true });
save('drafts/pending.json', pending);

const list = (title, items, empty) =>
  `## ${title}\n\n${items.length ? items.map((item) => `- ${item}`).join('\n') : empty}\n`;
writeFileSync(
  files.report,
  [
    `# Repositories checked on ${today}\n`,
    list('Updated on the site', updated, 'Nothing changed.'),
    list('Needs your eyes', review, 'Nothing to review.'),
    list('Problems', problems, 'None.'),
    `## Not tracked\n\n${untracked.join(', ') || 'None'}: no repository I can read.\n`,
    `## Typed by hand\n\n${byHand.map((key) => `\`${key}\`: ${facts.values[key]}`).join(', ')}. Still true?\n`,
    'When you have reviewed the texts: `npm run sync -- --done`\n',
  ].join('\n'),
);
const summary = `${updated.length} updated, ${review.length} to review, ${problems.length} problems`;
console.log(`${summary}. See ${files.report}`);
if (process.argv.includes('--notify') && updated.length + review.length + problems.length > 0)
  execFile('notify-send', ['Portfolio sync', `${summary}. Open sync-report.md`], () => undefined);
