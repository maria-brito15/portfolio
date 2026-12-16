import { useEffect } from 'react';
import { t } from './i18n';

const SITE = t({
  pt: 'Duda Brito · Da spec ao sistema',
  en: 'Duda Brito · From spec to system',
});
const ABOUT = t({
  pt: 'Maria Eduarda Brito, estudante de Engenharia de Software na PUC Minas. Arquitetura de software, sistemas full-stack e engenharia com IA guiada por especificação.',
  en: 'Maria Eduarda Brito, Software Engineering student at PUC Minas. Software architecture, full-stack systems and AI-augmented, spec-driven engineering.',
});

export function useTitle(name?: string, description = ABOUT) {
  useEffect(() => {
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    document.title = name ? `${name} · Duda Brito` : SITE;
  }, [name, description]);
}
