import type { Text } from '../lib/i18n';

/** The running order of the home page, for the side index and the menu. `id` is the section's. */
export const acts: { id: string; name: Text }[] = [
  { id: 'manifesto', name: { pt: 'Manifesto', en: 'Manifesto' } },
  { id: 'how', name: { pt: 'Como eu construo', en: 'How I build' } },
  { id: 'work', name: { pt: 'Trabalhos', en: 'Work' } },
  { id: 'skills', name: { pt: 'Competências', en: 'Capabilities' } },
  { id: 'webtech', name: { pt: 'WebTech Network', en: 'WebTech Network' } },
  { id: 'experience', name: { pt: 'Trajetória', en: 'Experience' } },
  { id: 'reading', name: { pt: 'Estudos', en: 'Studies' } },
  { id: 'hire', name: { pt: 'Por que me contratar', en: 'Why hire me' } },
  { id: 'contact', name: { pt: 'Contato', en: 'Contact' } },
  { id: 'services', name: { pt: 'Sites para negócios', en: 'Sites for businesses' } },
];
export const actsLabel: Text = { pt: 'Atos desta página', en: 'Acts on this page' };
