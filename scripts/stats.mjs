// Reads the public picture GitHub keeps of the account and saves it for the site: npm run stats
// Read-only. Nothing is estimated: every number is one GitHub reports, or a count of its own data.
// The site only reads the saved file, so visitors never call GitHub and no token reaches them.
import { execFile } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { promisify } from 'node:util';

const run = promisify(execFile);
const ME = 'maria-brito15';
const OUT = 'src/content/github.json';

const graphql = async (query, variables = {}) => {
  const args = ['api', 'graphql', '-f', `query=${query}`];
  for (const [key, value] of Object.entries(variables)) args.push('-F', `${key}=${value}`);
  const { stdout } = await run('gh', args, { maxBuffer: 64e6 });
  const { data, errors } = JSON.parse(stdout);
  if (errors?.length) throw new Error(errors.map((e) => e.message).join('; '));
  return data;
};

const { user } = await graphql(
  `
    query ($login: String!) {
      user(login: $login) {
        createdAt
        repositories(ownerAffiliations: OWNER, isFork: false, first: 100) {
          totalCount
          nodes {
            languages(first: 12) {
              edges {
                size
                node {
                  name
                  color
                }
              }
            }
          }
        }
        contributionsCollection {
          contributionYears
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
              }
            }
          }
        }
      }
    }
  `,
  { login: ME },
);

// Every year since the account began, added up.
const years = user.contributionsCollection.contributionYears;
const totals = { contributions: 0, commits: 0, pullRequests: 0, reviews: 0, issues: 0 };
const repos = new Set();
for (const year of years) {
  const { user: y } = await graphql(
    `
      query ($login: String!, $from: DateTime!, $to: DateTime!) {
        user(login: $login) {
          contributionsCollection(from: $from, to: $to) {
            contributionCalendar {
              totalContributions
            }
            totalCommitContributions
            totalPullRequestContributions
            totalPullRequestReviewContributions
            totalIssueContributions
            commitContributionsByRepository(maxRepositories: 100) {
              repository {
                nameWithOwner
              }
            }
            pullRequestContributionsByRepository(maxRepositories: 100) {
              repository {
                nameWithOwner
              }
            }
          }
        }
      }
    `,
    { login: ME, from: `${year}-01-01T00:00:00Z`, to: `${year}-12-31T23:59:59Z` },
  );
  const c = y.contributionsCollection;
  totals.contributions += c.contributionCalendar.totalContributions;
  totals.commits += c.totalCommitContributions;
  totals.pullRequests += c.totalPullRequestContributions;
  totals.reviews += c.totalPullRequestReviewContributions;
  totals.issues += c.totalIssueContributions;
  for (const { repository } of [
    ...c.commitContributionsByRepository,
    ...c.pullRequestContributionsByRepository,
  ])
    repos.add(repository.nameWithOwner);
}

// The last twelve months, month by month. The calendar starts mid-month a year ago: that sliver
// is left out so every bar is a whole month (the current one still filling up).
const days = user.contributionsCollection.contributionCalendar.weeks.flatMap(
  ({ contributionDays }) => contributionDays,
);
const byMonth = new Map();
for (const { date, contributionCount } of days)
  byMonth.set(date.slice(0, 7), (byMonth.get(date.slice(0, 7)) ?? 0) + contributionCount);
const months = [...byMonth].slice(-12).map(([month, count]) => ({ month, count }));

// What the repositories of the account are written in, by size of code.
const bytes = new Map();
for (const { languages } of user.repositories.nodes)
  for (const { size, node } of languages.edges) {
    const entry = bytes.get(node.name) ?? { name: node.name, color: node.color, size: 0 };
    entry.size += size;
    bytes.set(node.name, entry);
  }
const all = [...bytes.values()].sort((a, b) => b.size - a.size);
const sum = all.reduce((total, { size }) => total + size, 0) || 1;
const top = all.slice(0, 6).map(({ name, color, size }) => ({
  name,
  color: color ?? '#EDE8DF',
  share: Math.round((size / sum) * 1000) / 10,
}));
const rest = Math.round((100 - top.reduce((total, { share }) => total + share, 0)) * 10) / 10;

const stats = {
  checked: new Date().toLocaleDateString('sv'), // today here, as YYYY-MM-DD
  /** The moment it was read, shown on the site as the last update */
  at: new Date().toISOString(),
  since: user.createdAt.slice(0, 10),
  year: {
    contributions: user.contributionsCollection.contributionCalendar.totalContributions,
    months,
  },
  total: { ...totals, repositories: repos.size },
  ownRepositories: user.repositories.totalCount,
  languages: rest > 0.05 ? [...top, { name: 'Other', color: '#5A5A5F', share: rest }] : top,
};
writeFileSync(OUT, `${JSON.stringify(stats, null, 2)}\n`);
console.log(
  `${OUT}: ${stats.year.contributions} contributions this year, ${totals.commits} commits since ${stats.since}, ${repos.size} repositories`,
);
