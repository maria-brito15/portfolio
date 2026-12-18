import facts from '../content/facts.json';
import github from '../content/github.json';
import { lang } from './i18n';

/** When the site last read the repositories and GitHub: the later of the two daily checks. */
export const lastUpdate = [facts.at, github.at].sort().at(-1) ?? '';

/** "18 de dezembro de 2026 às 09:03", in Belo Horizonte time wherever it is read. */
export const updatedOn = (iso: string) =>
  new Intl.DateTimeFormat(lang === 'pt' ? 'pt-BR' : 'en', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: 'America/Sao_Paulo',
  }).format(new Date(iso));
