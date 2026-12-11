// Páginas carregadas sob demanda: a home (o painel) é o que quase todo visitante vê
// primeiro; as demais, com seus textos longos (estudo de caso, currículo, notas), o
// terminal e o Game Center, só são baixadas quando abertas. Nos testes este módulo é trocado por imports diretos
// (src/test/setup.ts), para as rotas renderizarem de forma síncrona.
import { lazy, type ComponentType } from 'react';
import { provaEnabled } from '../data/routes';

export const Services = lazy(() => import('./Services'));
export const CaseStudy = lazy(() => import('./CaseStudy'));
export const Resume = lazy(() => import('./Resume'));
export const Academics = lazy(() => import('./Academics'));
export const Contact = lazy(() => import('./Contact'));
export const Projects = lazy(() => import('./Projects'));
export const ProjectDetail = lazy(() => import('./ProjectDetail'));
export const GithubPage = lazy(() => import('./GithubPage'));
export const About = lazy(() => import('./About'));
// /agora e /setup (016 v2, D-113): saíram do chunk de entrada para abrir espaço no orçamento de 100 KB.
export const Now = lazy(() => import('./InfoPages').then((m) => ({ default: m.Now })));
export const Uses = lazy(() => import('./InfoPages').then((m) => ({ default: m.Uses })));
export const TerminalPage = lazy(() => import('./TerminalPage'));
// Lançador do terminal na 404 (TD-010): chunk próprio e minúsculo; o terminal é outro chunk,
// baixado só no foco, no ponteiro ou no clique do botão.
export const NotFoundTerminal = lazy(() => import('../terminal/NotFoundTerminal'));
// Prateleira de pôsteres da home (spec 014): sob demanda para o código do catálogo não entrar no
// 1º acesso das outras páginas (orçamento de 100 KB, 002 TD-025). O pré-render espera a prateleira
// e a home pré-carrega o chunk (scripts/prerender.ts), então o HTML já traz os pôsteres.
export const FeaturedShelf = lazy(() => import('../components/dashboard/FeaturedProjects'));
// Números e atividade da home (spec 004): o mesmo chunk da prateleira.
export const HomeNumbers = lazy(() =>
  import('../components/dashboard/FeaturedProjects').then((m) => ({ default: m.HomeNumbers })),
);
export const RecentActivity = lazy(() =>
  import('../components/dashboard/FeaturedProjects').then((m) => ({ default: m.RecentActivity })),
);
export const PersonalHub = lazy(() => import('./personal/PersonalHub'));
export const PersonalBooks = lazy(() => import('./personal/Books'));
export const PersonalFilms = lazy(() => import('./personal/Films'));
export const PersonalMusic = lazy(() => import('./personal/Music'));
export const PersonalTheater = lazy(() => import('./personal/Theater'));

// Só o build de prova tem a página de prova (`__PROVA__`); nos outros o `import()` some do pacote
// (a constante vira `false` no build) e a rota nem existe na tabela.
export const Prova: ComponentType = provaEnabled ? lazy(() => import('./Prova')) : () => null;
