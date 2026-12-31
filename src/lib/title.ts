import { useEffect } from 'react';
import { t } from './i18n';

const SITE = t({
  pt: 'Duda Brito · Software, gestão e IA com propósito',
  en: 'Duda Brito · Software, management and AI for good',
});
const ABOUT = t({
  pt: 'Maria Eduarda Brito, estudante de Engenharia de Software na PUC Minas. Gestão de projetos, sistemas full-stack e IA a favor das pessoas e do meio ambiente.',
  en: 'Maria Eduarda Brito, Software Engineering student at PUC Minas. Project management, full-stack systems and AI in favour of people and the environment.',
});

export function useTitle(name?: string, description = ABOUT) {
  useEffect(() => {
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    document.title = name ? `${name} · Duda Brito` : SITE;
  }, [name, description]);
}
