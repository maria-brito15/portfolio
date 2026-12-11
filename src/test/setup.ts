import * as matchers from '@testing-library/jest-dom/matchers';
import { cleanup, configure } from '@testing-library/react';

expect.extend(matchers);

// Diálogos carregam por import() sob demanda; com a máquina ocupada o
// padrão de 1 s das consultas assíncronas (findBy, waitFor) não basta.
configure({ asyncUtilTimeout: 5000 });

// Páginas carregadas sob demanda no app (React.lazy) entram direto nos testes.
vi.mock('../pages/lazyPages', async () => ({
  Services: (await import('../pages/Services')).default,
  CaseStudy: (await import('../pages/CaseStudy')).default,
  Resume: (await import('../pages/Resume')).default,
  Academics: (await import('../pages/Academics')).default,
  Contact: (await import('../pages/Contact')).default,
  Projects: (await import('../pages/Projects')).default,
  ProjectDetail: (await import('../pages/ProjectDetail')).default,
  GithubPage: (await import('../pages/GithubPage')).default,
  About: (await import('../pages/About')).default,
  Now: (await import('../pages/InfoPages')).Now,
  Uses: (await import('../pages/InfoPages')).Uses,
  NotFoundTerminal: (await import('../terminal/NotFoundTerminal')).default,
  TerminalPage: (await import('../pages/TerminalPage')).default,
  FeaturedShelf: (await import('../components/dashboard/FeaturedProjects')).default,
  HomeNumbers: (await import('../components/dashboard/FeaturedProjects')).HomeNumbers,
  RecentActivity: (await import('../components/dashboard/FeaturedProjects')).RecentActivity,
  PersonalHub: (await import('../pages/personal/PersonalHub')).default,
  PersonalBooks: (await import('../pages/personal/Books')).default,
  PersonalFilms: (await import('../pages/personal/Films')).default,
  PersonalMusic: (await import('../pages/personal/Music')).default,
  PersonalTheater: (await import('../pages/personal/Theater')).default,
  Prova: (await import('../pages/Prova')).default,
}));

// O boot da primeira visita fica desligado nos testes (quem os testa limpa a marca).
beforeEach(() => {
  localStorage.setItem('portfolio-booted', '1');
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  document.documentElement.setAttribute('data-theme', 'dark');
  document.body.style.overflow = '';
  window.history.replaceState(null, '', '/');
});

// Nenhum teste vai à rede: o GitHub responde como indisponível, salvo mock próprio.
beforeEach(() => {
  sessionStorage.clear();
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
});

// jsdom não implementa estas APIs.
window.scrollTo = () => {};
Element.prototype.scrollIntoView = () => {};
