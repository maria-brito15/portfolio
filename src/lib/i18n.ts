export interface Text {
  pt: string;
  en: string;
}

/** Portuguese lives at the root, English under /en. Switching loads the page again. */
export const lang: keyof Text =
  typeof window !== 'undefined' && /^\/en(\/|$)/.test(window.location.pathname) ? 'en' : 'pt';
export const base = lang === 'en' ? '/en' : '/';
export const t = (text: Text) => text[lang];

/** Links in the page carry the language prefix; the router works without it. */
export const toRoute = (href: string) =>
  lang === 'en' ? href.replace(/^\/en(?=\/|$)/, '') || '/' : href;
export const toHref = (route: string) =>
  lang === 'en' ? `/en${route === '/' ? '' : route}` : route;

const slugs = {
  pt: { projects: '/projetos', about: '/sobre' },
  en: { projects: '/projects', about: '/about' },
};
export const routes = slugs[lang];
const other = slugs[lang === 'pt' ? 'en' : 'pt'];
/** The other language's addresses, which redirect here. */
export const aliases = other;

/** Full address of the same page in the other language. */
export function inOtherLanguage(route: string) {
  let path = route;
  for (const key of ['projects', 'about'] as const)
    if (path === routes[key] || path.startsWith(`${routes[key]}/`))
      path = other[key] + path.slice(routes[key].length);
  if (lang === 'en') return path;
  return path === '/' ? '/en' : `/en${path}`;
}
