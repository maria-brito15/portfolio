// Shows each draft, before and after, and puts only the accepted ones on the site.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline/promises';
import { literal, textsOf } from './texts.mjs';

const STATE = 'scripts/sync-state.json';
const PENDING = 'drafts/pending.json';
const read = (file) => JSON.parse(readFileSync(file, 'utf8'));
const save = (file, data) => writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
const bold = (text) => `\x1b[1m${text}\x1b[0m`;
const dim = (text) => `\x1b[2m${text}\x1b[0m`;

function apply(project, edits) {
  const texts = new Map(textsOf(project).map((text) => [text.id, text]));
  if (edits.some(({ id, before }) => texts.get(id)?.text !== before))
    return 'the text changed since';
  const originals = new Map();
  // From the end of the file backwards, so earlier positions stay right.
  const spots = edits
    .map(({ id, after }) => ({ ...texts.get(id), after }))
    .sort((a, b) => b.start - a.start);
  for (const { file, start, end, after } of spots) {
    const source = readFileSync(file, 'utf8');
    if (!originals.has(file)) originals.set(file, source);
    writeFileSync(file, source.slice(0, start) + literal(after) + source.slice(end));
  }
  try {
    execFileSync('npx', ['prettier', '--write', ...originals.keys()], { stdio: 'ignore' });
    execFileSync('npx', ['tsc', '--noEmit'], { stdio: 'ignore' });
    return null;
  } catch {
    for (const [file, source] of originals) writeFileSync(file, source);
    return 'the site would not build with it';
  }
}

const drafts = existsSync('drafts')
  ? readdirSync('drafts').filter((file) => file.endsWith('.json') && file !== 'pending.json')
  : [];
if (!drafts.length) {
  console.log('No drafts waiting. `npm run sync && npm run draft` looks for new ones.');
  process.exit();
}
const lines = createInterface({ input: process.stdin, output: process.stdout });
const answers = lines[Symbol.asyncIterator]();
const ask = async () => {
  process.stdout.write(`${bold('Use it?')} y = yes, n = no, q = stop for now: `);
  for (;;) {
    const { value, done } = await answers.next();
    const answer = done ? 'q' : value.trim().toLowerCase();
    if (['y', 'n', 'q'].includes(answer)) return answer;
    process.stdout.write('y, n or q: ');
  }
};
let used = 0;
let stopped = false;
for (const name of drafts) {
  const file = `drafts/${name}`;
  const project = read(file);
  console.log(`\n${bold(project.name)}${project.changes.length ? '' : ': the text still holds.'}`);
  while (project.changes.length && !stopped) {
    const [{ why, evidence, edits }] = project.changes;
    console.log(`\n${why}\n${dim(`From the repository: “${evidence}”`)}`);
    for (const { before, after } of edits) console.log(`\n  ${dim(`- ${before}`)}\n  + ${after}`);
    console.log();
    const answer = await ask();
    if (answer === 'q') {
      stopped = true;
      break;
    }
    if (answer === 'y') {
      const problem = apply(project, edits);
      if (problem) console.log(`Not used: ${problem}.`);
      else used++;
    }
    project.changes.shift();
    save(file, project);
  }
  if (stopped) break;
  const state = read(STATE);
  state.reviewed[project.repo] = project.head;
  save(STATE, state);
  rmSync(file);
  if (existsSync(PENDING))
    save(
      PENDING,
      read(PENDING).filter((item) => item.name !== project.name),
    );
}
lines.close();
console.log(`\n${used} used.${stopped ? ' The rest is waiting for you.' : ' All reviewed.'}`);
