// Os oito comandos do terminal (009, TD-002, TD-006, TD-007). Puro, sem DOM, sem rede.
// A saída é uma lista de blocos, função do idioma; o conteúdo vem só de `sources.ts` e o texto
// de interface vem só de `ui.terminal`. Renomeado para `commands.ts` na T3.1.
import { ui } from '../i18n/ui';
import type { Lang } from '../types';
import { COMMAND_IDS, COMMAND_NAMES, type Block, type Command, type CommandId } from './blocks';
import { closest, fold } from './match';
import {
  academicSummary,
  contactChannels,
  menuRoutes,
  pageHref,
  profileLine,
  projectLines,
  resumeSummary,
} from './sources';

// `output` é pura e pode ser chamada de novo ao trocar de idioma; `navigate` só vale para `home`.
export type RunResult = { output: (lang: Lang) => Block[] } | { navigate: string };

const text = (lang: Lang) => ui[lang].terminal;

function pageLink(routeId: string, lang: Lang): Block {
  const href = pageHref(routeId, lang);

  return { kind: 'link', label: href, href };
}

function help(lang: Lang): Block[] {
  const { descriptions } = text(lang);

  return [
    {
      kind: 'rows',
      rows: COMMAND_IDS.map((id) => ({ key: COMMAND_NAMES[id][lang], value: descriptions[id] })),
    },
  ];
}

function ls(lang: Lang): Block[] {
  return [
    {
      kind: 'rows',
      rows: menuRoutes(lang).map((route) => ({
        key: route.label,
        value: route.desc ?? route.href,
        href: route.href,
      })),
    },
  ];
}

function whoami(lang: Lang): Block[] {
  return [{ kind: 'line', text: profileLine(lang) }, pageLink('curriculo', lang)];
}

function projects(lang: Lang): Block[] {
  return [
    { kind: 'rows', rows: projectLines(lang).map((p) => ({ key: p.date, value: p.name })) },
    { kind: 'line', text: text(lang).detailsPrefix, tone: 'dim' },
    pageLink('projetos', lang),
  ];
}

function resume(lang: Lang): Block[] {
  const t = text(lang);
  const summary = resumeSummary(lang);
  const rows = [
    ...(summary.currentProgram
      ? [{ key: t.currentProgramLabel, value: summary.currentProgram }]
      : []),
    { key: t.skillAreasLabel, value: String(summary.skillAreaCount) },
  ];

  return [
    ...(summary.about ? [{ kind: 'line', text: summary.about } as Block] : []),
    { kind: 'rows', rows },
    pageLink('curriculo', lang),
  ];
}

function academics(lang: Lang): Block[] {
  const t = text(lang);

  return [
    {
      kind: 'rows',
      rows: academicSummary(lang).map((p) => ({
        key: p.expected ? `${p.period} (${t.expectedMark})` : p.period,
        value: `${p.degree} · ${p.institution}`,
      })),
    },
    pageLink('academico', lang),
  ];
}

function contact(lang: Lang): Block[] {
  return [
    {
      kind: 'rows',
      rows: contactChannels().map((c) => ({ key: c.key, value: c.value, href: c.href })),
    },
    { kind: 'link', label: text(lang).contactFormLabel, href: pageHref('contato', lang) },
  ];
}

export const commands: Command[] = [
  { id: 'ajuda', names: COMMAND_NAMES.ajuda, run: help },
  { id: 'ls', names: COMMAND_NAMES.ls, run: ls },
  { id: 'whoami', names: COMMAND_NAMES.whoami, routeId: 'curriculo', run: whoami },
  { id: 'projetos', names: COMMAND_NAMES.projetos, routeId: 'projetos', run: projects },
  { id: 'curriculo', names: COMMAND_NAMES.curriculo, routeId: 'curriculo', run: resume },
  { id: 'academico', names: COMMAND_NAMES.academico, routeId: 'academico', run: academics },
  { id: 'contato', names: COMMAND_NAMES.contato, routeId: 'contato', run: contact },
  {
    id: 'home',
    names: COMMAND_NAMES.home,
    run: (lang) => ({ navigate: pageHref('home', lang) }),
  },
];

function find(token: string): Command | undefined {
  const key = fold(token);

  return commands.find((c) => fold(c.names.pt) === key || fold(c.names.en) === key);
}

function usageOutput(id: CommandId): (lang: Lang) => Block[] {
  return (lang) => [
    { kind: 'line', text: text(lang).usage(COMMAND_NAMES[id][lang]), tone: 'err' },
    { kind: 'line', text: text(lang).helpHint, tone: 'dim' },
  ];
}

function unknownOutput(token: string): (lang: Lang) => Block[] {
  const near = closest(token);

  return (lang) => [
    { kind: 'line', text: text(lang).notFound(token), tone: 'err' },
    ...(near
      ? [{ kind: 'line', text: text(lang).didYouMean(COMMAND_NAMES[near][lang]) } as Block]
      : []),
  ];
}

// Interpreta uma digitação. Vazio devolve `null` (nada é registrado nem anunciado). Só o primeiro
// token vale como comando; qualquer argumento extra é erro de uso. Sem apelidos.
export function runCommand(input: string, lang: Lang): RunResult | null {
  const tokens = input.trim().split(/\s+/).filter(Boolean);
  const [first, ...args] = tokens;

  if (first === undefined) return null;

  const command = find(first);

  if (!command) return { output: unknownOutput(first) };
  if (args.length > 0) return { output: usageOutput(command.id) };

  const result = command.run(lang);

  if ('navigate' in result) return result;

  return {
    output: (l) => {
      const out = command.run(l);

      return Array.isArray(out) ? out : [];
    },
  };
}
