// Publishes the numbers `sync` and `stats` just read, and nothing else (run by the daily timer).
// Only facts.json and github.json are committed, never text: drafts still wait for `npm run approve`.
// It steps aside rather than publish anything a person has not pushed: another branch, commits not
// yet on GitHub, or GitHub ahead of this copy.
import { execFile, execFileSync } from 'node:child_process';

const FILES = ['src/content/facts.json', 'src/content/github.json'];
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const notify = (text) => {
  if (process.argv.includes('--notify'))
    execFile('notify-send', ['Portfolio sync', text], () => undefined);
};
const skip = (why) => {
  console.log(`Not published: ${why}`);
  notify(`Numbers not published: ${why}`);
  process.exit(0);
};

if (!git('status', '--porcelain', '--', ...FILES)) {
  console.log('Nothing new to publish.');
  process.exit(0);
}
if (git('branch', '--show-current') !== 'main') skip('this copy is not on main');
git('fetch', '--quiet', 'origin', 'main');
if (git('rev-parse', 'HEAD') !== git('rev-parse', 'origin/main'))
  skip('this copy and GitHub differ (unpushed commits, or GitHub is ahead)');

const day = new Date().toLocaleDateString('sv');
// `--only` commits these two files as they are, leaving anything else staged or edited alone.
git(
  'commit',
  '--quiet',
  '--only',
  '-m',
  `chore(dados): números do GitHub em ${day}`,
  '--',
  ...FILES,
);
git('push', '--quiet', 'origin', 'HEAD:main');
console.log(`Published the numbers of ${day}.`);
