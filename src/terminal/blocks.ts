// Modelo de dados do terminal (009, TD-002, TD-006): saída como blocos tipados,
// função do idioma, sem JSX. Só tipos e a tabela de nomes dos oito comandos.
import type { Lang, Localized } from '../types';

export type Block =
  | { kind: 'line'; text: string; tone?: 'dim' | 'ok' | 'err' }
  | { kind: 'rows'; rows: { key: string; value: string; href?: string }[] }
  | { kind: 'link'; label: string; href: string };

export type Entry = { id: number; input: string; output: (lang: Lang) => Block[] };

export const COMMAND_IDS = [
  'ajuda',
  'ls',
  'whoami',
  'projetos',
  'curriculo',
  'academico',
  'contato',
  'home',
] as const;

export type CommandId = (typeof COMMAND_IDS)[number];

// Id de uma rota da tabela única (`src/data/routes.ts`); a tabela os tipa como `string`.
export type RouteId = string;

export type CommandResult = Block[] | { navigate: string };

export type Command = {
  id: CommandId;
  names: Localized;
  routeId?: RouteId;
  run: (lang: Lang) => CommandResult;
};

// Nomes dos oito comandos (FR-005) em cada idioma. É interface, não conteúdo.
export const COMMAND_NAMES: Record<CommandId, Localized> = {
  ajuda: { pt: 'ajuda', en: 'help' },
  ls: { pt: 'ls', en: 'ls' },
  whoami: { pt: 'whoami', en: 'whoami' },
  projetos: { pt: 'projetos', en: 'projects' },
  curriculo: { pt: 'curriculo', en: 'resume' },
  academico: { pt: 'academico', en: 'academics' },
  contato: { pt: 'contato', en: 'contact' },
  home: { pt: 'home', en: 'home' },
};
