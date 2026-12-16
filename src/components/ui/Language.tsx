import { useLocation } from 'react-router';
import { inOtherLanguage, lang } from '../../lib/i18n';

/** The same page in the other language, named in that language. */
export function Language() {
  const { pathname, search } = useLocation();
  const code = lang === 'pt' ? 'en' : 'pt-BR';
  return (
    <a href={inOtherLanguage(pathname) + search} hrefLang={code} lang={code} className="language">
      {lang === 'pt' ? 'English' : 'Português'}
    </a>
  );
}
