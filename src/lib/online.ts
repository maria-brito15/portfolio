import facts from '../content/facts.json';
import { t } from './i18n';

const down: string[] = facts.down;
const updated: Record<string, string | undefined> = facts.updated;

/** The address, unless the daily check found the site down. */
export const online = (url: string | undefined) => (url && down.includes(url) ? undefined : url);

/** Date of the last commit on the main branch, kept by `npm run sync`. */
export function lastChange(project: string) {
  const date = updated[project];
  if (!date) return undefined;
  const format = (locale: string) =>
    new Date(date).toLocaleDateString(locale, { dateStyle: 'medium', timeZone: 'UTC' });
  return t({ pt: format('pt-BR'), en: format('en-GB') });
}
