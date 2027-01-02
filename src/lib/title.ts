import { useEffect } from 'react';
import { t } from './i18n';

const SITE = t({
  pt: 'Duda Brito · Software, gestão e IA com propósito',
  en: 'Duda Brito · Software, management and AI with purpose',
});
const ABOUT = t({
  pt: 'Maria Eduarda Brito, estudante de Engenharia de Software na PUC Minas. Software, gestão de projetos e IA a favor das pessoas e do planeta. Procuro estágio.',
  en: 'Maria Eduarda Brito, Software Engineering student at PUC Minas. Software, project management and AI in favour of people and the planet. Seeking an internship.',
});

export function useTitle(name?: string, description = ABOUT) {
  useEffect(() => {
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    document.title = name ? `${name} · Duda Brito` : SITE;
  }, [name, description]);
}
