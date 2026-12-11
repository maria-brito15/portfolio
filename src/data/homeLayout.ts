// Composição da home: só dado. Quais blocos, em que ordem e quais chamados. Os blocos leem os
// dados que já existem (projetos, GitHub, rotas); nada aqui é fato novo sobre a Duda, só texto
// de interface. É a composição padrão que vale para todo visitante (DQ-007: `quick`,
// `projects` e `github`).
import type { Localized } from '../types';

const L = (pt: string, en: string): Localized => ({ pt, en });

export type HomeBlockId = 'quick' | 'projects' | 'numbers' | 'activity' | 'github';

export interface HomeBlock {
  id: HomeBlockId;
  // Blocos `half` vizinhos dividem a mesma linha.
  half?: boolean;
  title?: Localized;
  lead?: Localized;
  // Só para `projects`: ids de projeto, na ordem; sem a lista, valem os projetos com selo.
  projects?: string[];
}

export interface HomeAction {
  route: string;
  anchor?: string;
  label: Localized;
}

export interface HomeLayout {
  primary: HomeAction;
  secondary: HomeAction[];
  blocks: HomeBlock[];
}

export const HOME: HomeLayout = {
  // Spec 004, TD-001: chamadas para projetos, currículo e contato; o terminal fica em /terminal.
  primary: { route: 'projetos', label: L('Ver projetos', 'See projects') },
  secondary: [
    { route: 'curriculo', label: L('Currículo', 'Resume') },
    { route: 'contato', label: L('Contato', 'Contact') },
    // 016 v2, D-113: a página "Sobre mim".
    { route: 'sobre-mim', label: L('Sobre mim', 'About me') },
  ],
  // Spec 004, TD-002 e TD-004: os quatro primeiros "Projetos em destaque" do currículo (um teste
  // confere), depois números, atividade, atalhos e GitHub.
  blocks: [
    { id: 'projects', projects: ['juno', 'sammy', 'ecoshop', 'financeapp'] },
    { id: 'numbers' },
    // Spec 016, D-005: atividade e acesso rápido dividem a linha em tela larga.
    { id: 'activity', half: true },
    { id: 'quick', half: true },
    { id: 'github' },
  ],
};
