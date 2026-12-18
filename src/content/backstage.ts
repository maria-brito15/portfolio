import type { Text } from '../lib/i18n';
import github from './github.json';

/** Act III, after the full company: the account's own numbers. Refreshed by `npm run stats`. */
export const backstage = {
  label: { pt: 'Ato III / Bastidores', en: 'Act III / Backstage' },
  title: { pt: 'Os *bastidores*, em números.', en: '*Backstage*, by the numbers.' },
  note: {
    pt: 'Contado pelo próprio GitHub. Commits em repositórios de grupo e da WebTech feitos com outro e-mail ficam de fora, então o número real é maior.',
    en: 'As GitHub itself counts it. Commits to group and WebTech repositories made under another email are left out, so the real number is higher.',
  },
  stats: [
    {
      value: github.total.commits,
      label: { pt: 'commits desde fev. 2025', en: 'commits since Feb 2025' },
    },
    {
      value: github.total.contributions,
      label: { pt: 'contribuições no GitHub', en: 'GitHub contributions' },
    },
    {
      value: github.total.repositories,
      label: { pt: 'repositórios com commits meus', en: 'repositories with my commits' },
    },
    {
      value: github.total.pullRequests,
      label: { pt: 'pull requests abertos', en: 'pull requests opened' },
    },
  ] satisfies { value: number; label: Text }[],
  months: {
    title: { pt: 'Contribuições, mês a mês', en: 'Contributions, month by month' },
    summary: {
      pt: '{n} nos últimos 12 meses',
      en: '{n} in the last 12 months',
    },
  },
  languages: {
    title: { pt: 'Do que meus repositórios são feitos', en: 'What my repositories are made of' },
    other: { pt: 'Outras', en: 'Other' },
  },
  profile: { pt: 'Ver o perfil no GitHub', en: 'See the GitHub profile' },
  checked: { pt: 'Atualizado em', en: 'Updated on' },
  github,
};
