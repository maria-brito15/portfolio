// @vitest-environment jsdom
// T3.1 (spec 006, TD-005, design §9.1 passo 4): gerador do arquivo de conteúdo do caso a partir do
// HTML renderizado dos componentes antigos. Sem `tsx` no repositório, o gerador é um teste do vitest
// (mesmo regime do congelador da T1.1): renderiza `WhatsAppDispatcherPt/En` com
// `renderToStaticMarkup`, lê o HTML com o DOM do jsdom e monta o objeto `ContentCase` por papéis e
// blocos. Gravar o arquivo só acontece com `CASE_GEN=1`; nas demais execuções o teste CONFERE que o
// arquivo gerado (marcado no cabeçalho) é igual ao que o gerador produz hoje. Sai na T6.1.
//
// Duas diferenças declaradas em relação ao HTML antigo (design §9.1 passo 4):
//  - o `td` do termo de uma tabela de termos vira a linha `terms` (`term`), e
//  - o `<br>` vira separação de parágrafo (uma sequência de `<br>` é UM separador).
// Fora a normalização de espaço nas pontas de cada parágrafo, nenhum texto é resumido nem limpo.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { format } from 'prettier';
import { createElement, type FunctionComponent, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { LanguageProvider } from '../src/i18n/LanguageContext';
import WhatsAppDispatcherEn from '../src/pages/case-study/WhatsAppDispatcherEn';
import WhatsAppDispatcherPt from '../src/pages/case-study/WhatsAppDispatcherPt';
import { RouterProvider } from '../src/router';
import {
  makeCaseSchema,
  type CaseBlock,
  type ContentCase,
  type Flow,
  type Inline,
  type Rich,
} from '../src/content/schema/case';
import { problemsFromZod } from '../src/content/schema/errors';
import type { Lang } from '../src/types';

const ROOT = join(__dirname, '..');
const OUTPUT = 'src/content/cases/whatsapp-dispatcher.content.ts';
const GENERATED_MARK = '// GERADO por scripts/migrateCase.test.ts';

const PATHS: Record<Lang, string> = {
  pt: '/estudos-de-caso/whatsapp-dispatcher',
  en: '/en/case-studies/whatsapp-dispatcher',
};

const SOURCE: Record<Lang, string> = {
  pt: 'src/pages/case-study/WhatsAppDispatcherPt.tsx',
  en: 'src/pages/case-study/WhatsAppDispatcherEn.tsx',
};

// O papel de cada seção (design §5.1 e decisão 2 da Duda), pelo id de cada idioma.
const ROLE_BY_ID: Record<Lang, Record<string, 'context' | 'decisions' | 'outcome' | 'glossary'>> = {
  pt: {
    contexto: 'context',
    'trade-offs': 'decisions',
    producao: 'outcome',
    glossario: 'glossary',
  },
  en: {
    context: 'context',
    'trade-offs': 'decisions',
    production: 'outcome',
    glossary: 'glossary',
  },
};

// ---------------------------------------------------------------------------------------------
// Leitura do HTML de um idioma
// ---------------------------------------------------------------------------------------------

// Router sem `children` dentro do objeto de props (a regra do React pede como argumento).
const Router = RouterProvider as FunctionComponent<{ initial: string; children?: ReactNode }>;

function renderOld(lang: Lang): Element {
  const html = renderToStaticMarkup(
    createElement(
      Router,
      { initial: PATHS[lang] },
      createElement(
        LanguageProvider,
        null,
        createElement(lang === 'pt' ? WhatsAppDispatcherPt : WhatsAppDispatcherEn),
      ),
    ),
  );

  return new DOMParser()
    .parseFromString(`<!doctype html><body><div id="root">${html}</div></body>`, 'text/html')
    .getElementById('root')!;
}

const tagOf = (node: Node) => (node.nodeType === 1 ? (node as Element).tagName.toLowerCase() : '');

/** Junta strings vizinhas e tira as pontas do parágrafo; não mexe em mais nada. */
function tidy(items: Inline[]): Rich {
  const merged: Inline[] = [];

  for (const item of items) {
    const last = merged[merged.length - 1];

    if (typeof item === 'string' && typeof last === 'string')
      merged[merged.length - 1] = last + item;
    else merged.push(item);
  }

  const first = merged[0];

  if (typeof first === 'string') merged[0] = first.trimStart();

  const last = merged[merged.length - 1];

  if (typeof last === 'string') merged[merged.length - 1] = last.trimEnd();

  return merged.filter((item) => item !== '');
}

/** `strong`/`em` com um filho só guardam o filho sem lista; com vários, lista. */
const wrap = (children: Rich): Inline | Inline[] =>
  children.length === 1 ? children[0]! : children;

function inlineOf(nodes: Node[]): Inline[] {
  return nodes.flatMap((node): Inline[] => {
    if (node.nodeType === 3) return [node.nodeValue ?? ''];

    const tag = tagOf(node);
    const el = node as Element;

    if (tag === 'code') return [{ code: el.textContent ?? '' }];
    if (tag === 'strong') return [{ strong: wrap(inlineKeep(el)) }];
    if (tag === 'em') return [{ em: wrap(inlineKeep(el)) }];

    throw new Error(`marcação inesperada <${tag || node.nodeName}> dentro do texto`);
  });
}

// Dentro de `strong`/`em` não se tiram as pontas: o espaço dentro da marcação é texto.
function inlineKeep(el: Element): Rich {
  const merged: Inline[] = [];

  for (const item of inlineOf(Array.from(el.childNodes))) {
    const last = merged[merged.length - 1];

    if (typeof item === 'string' && typeof last === 'string')
      merged[merged.length - 1] = last + item;
    else merged.push(item);
  }

  return merged;
}

/** Parágrafos de um conjunto de nós: `<br>` (ou uma sequência deles) separa; vazio some. */
function paragraphsOf(nodes: Node[]): Flow {
  const paragraphs: Rich[] = [];
  let current: Node[] = [];

  const flush = () => {
    const rich = tidy(inlineOf(current));

    if (rich.length > 0) paragraphs.push(rich);
    current = [];
  };

  for (const node of nodes) {
    if (tagOf(node) === 'br') flush();
    else current.push(node);
  }
  flush();

  return paragraphs;
}

/** Um único parágrafo (sem `<br>`): erro se o elemento tiver mais de um. */
function singleRich(el: Element, what: string): Rich {
  const flow = paragraphsOf(Array.from(el.childNodes));

  if (flow.length !== 1) throw new Error(`${what}: esperado 1 parágrafo, achei ${flow.length}`);

  return flow[0]!;
}

function plainText(el: Element, what: string): string {
  if (el.children.length > 0) throw new Error(`${what}: esperado texto puro, achei marcação`);

  return (el.textContent ?? '').trim();
}

// ---------------------------------------------------------------------------------------------
// Um idioma
// ---------------------------------------------------------------------------------------------

type LangBlock =
  | { kind: 'p'; text: Rich }
  | { kind: 'h3'; text: string }
  | { kind: 'list'; items: Flow[] }
  | { kind: 'callout' | 'tech'; text: Flow }
  | { kind: 'example'; label: string; text: Flow }
  | { kind: 'terms'; headers: [string, string]; rows: { term: Rich; text: Flow }[] };

interface LangSection {
  id: string;
  title: string;
  blocks: LangBlock[];
}

interface LangCase {
  badge: string;
  title: string;
  summary: Rich;
  scope: { label: string; text: Rich }[];
  toc: Map<string, string>;
  sections: LangSection[];
  decisions: { decision: string; gain: string; cost: string }[];
}

function readTable(table: Element): LangBlock | { kind: 'decisions'; rows: LangCase['decisions'] } {
  const headers = Array.from(table.querySelectorAll('thead th')).map((th) => plainText(th, 'th'));
  const rows = Array.from(table.querySelectorAll('tbody tr')).map((tr) => Array.from(tr.children));

  if (headers.length === 3) {
    return {
      kind: 'decisions',
      rows: rows.map((cells) => ({
        decision: plainText(cells[0]!, 'decisão'),
        gain: plainText(cells[1]!, 'ganho'),
        cost: plainText(cells[2]!, 'custo'),
      })),
    };
  }

  if (headers.length !== 2) throw new Error(`tabela com ${headers.length} colunas`);

  return {
    kind: 'terms',
    headers: [headers[0]!, headers[1]!],
    rows: rows.map((cells) => ({
      term: singleRich(cells[0]!, 'termo'),
      text: paragraphsOf(Array.from(cells[1]!.childNodes)),
    })),
  };
}

function readCase(root: Element): LangCase {
  const sections: LangSection[] = [];
  const decisions: LangCase['decisions'] = [];
  let current: LangSection | null = null;

  for (const el of Array.from(root.querySelector('.case-body')!.children)) {
    const tag = tagOf(el);

    if (tag === 'h2') {
      current = { id: el.id, title: plainText(el, 'h2'), blocks: [] };
      sections.push(current);
      continue;
    }

    if (!current) throw new Error(`conteúdo antes do primeiro h2 (<${tag}>)`);

    if (tag === 'p') current.blocks.push({ kind: 'p', text: singleRich(el, 'p') });
    else if (tag === 'h3') current.blocks.push({ kind: 'h3', text: plainText(el, 'h3') });
    else if (tag === 'ul') {
      current.blocks.push({
        kind: 'list',
        items: Array.from(el.children).map((li) => paragraphsOf(Array.from(li.childNodes))),
      });
    } else if (el.classList.contains('case-callout')) {
      current.blocks.push({ kind: 'callout', text: paragraphsOf(Array.from(el.childNodes)) });
    } else if (el.classList.contains('case-tech')) {
      const [label, ...rest] = Array.from(el.childNodes);

      if (!label || !(label as Element).classList?.contains('case-tech-label')) {
        throw new Error('bloco técnico sem rótulo na frente');
      }
      current.blocks.push({ kind: 'tech', text: paragraphsOf(rest) });
    } else if (el.classList.contains('case-example')) {
      current.blocks.push({
        kind: 'example',
        label: plainText(el.querySelector('.case-example-label')!, 'rótulo do exemplo'),
        text: Array.from(el.querySelectorAll(':scope > p')).flatMap((p) =>
          paragraphsOf(Array.from(p.childNodes)),
        ),
      });
    } else if (el.classList.contains('case-table-wrap')) {
      const table = readTable(el.querySelector('table')!);

      if (table.kind === 'decisions') decisions.push(...table.rows);
      else current.blocks.push(table);
    } else {
      throw new Error(`elemento inesperado no corpo: <${tag} class="${el.className}">`);
    }
  }

  const scopeEl = root.querySelector('.case-scope')!;
  const dts = Array.from(scopeEl.querySelectorAll('dt'));
  const dds = Array.from(scopeEl.querySelectorAll('dd'));

  return {
    badge: plainText(root.querySelector('.proj-bdg')!, 'selo'),
    title: plainText(root.querySelector('h1')!, 'h1'),
    summary: singleRich(root.querySelector('.case-sub')!, 'resumo'),
    scope: dts.map((dt, index) => ({
      label: plainText(dt, 'dt'),
      text: singleRich(dds[index]!, 'dd'),
    })),
    toc: new Map(
      Array.from(root.querySelectorAll('.case-toc a')).map((a) => [
        (a.getAttribute('href') ?? '').slice(1),
        plainText(a, 'item do índice'),
      ]),
    ),
    sections,
    decisions,
  };
}

// ---------------------------------------------------------------------------------------------
// Junção PT + EN
// ---------------------------------------------------------------------------------------------

function pair<T>(pt: T, en: T) {
  return { pt, en };
}

function mergeBlock(pt: LangBlock, en: LangBlock, where: string): CaseBlock {
  if (pt.kind !== en.kind) throw new Error(`${where}: PT é "${pt.kind}" e EN é "${en.kind}"`);

  switch (pt.kind) {
    case 'p':
      return { kind: 'p', text: pair(pt.text, (en as typeof pt).text) };
    case 'h3':
      return { kind: 'h3', text: pair(pt.text, (en as typeof pt).text) };
    case 'callout':
    case 'tech':
      return { kind: pt.kind, text: pair(pt.text, (en as typeof pt).text) };
    case 'example':
      return {
        kind: 'example',
        label: pair(pt.label, (en as typeof pt).label),
        text: pair(pt.text, (en as typeof pt).text),
      };
    case 'list': {
      const enItems = (en as typeof pt).items;

      if (pt.items.length !== enItems.length)
        throw new Error(`${where}: itens de lista diferentes`);

      return { kind: 'list', items: pt.items.map((item, i) => pair(item, enItems[i]!)) };
    }
    case 'terms': {
      const enTerms = en as typeof pt;

      if (pt.rows.length !== enTerms.rows.length) throw new Error(`${where}: linhas diferentes`);

      return {
        kind: 'terms',
        headers: [pair(pt.headers[0], enTerms.headers[0]), pair(pt.headers[1], enTerms.headers[1])],
        rows: pt.rows.map((row, i) => ({
          term: pair(row.term, enTerms.rows[i]!.term),
          text: pair(row.text, enTerms.rows[i]!.text),
        })),
      };
    }
  }
}

/** O objeto `ContentCase` do caso, a partir do HTML antigo dos dois idiomas. */
export function migrate(): ContentCase {
  const pt = readCase(renderOld('pt'));
  const en = readCase(renderOld('en'));

  if (pt.sections.length !== en.sections.length) throw new Error('número de seções diferente');
  if (pt.scope.length !== en.scope.length) throw new Error('itens de escopo diferentes');
  if (pt.decisions.length !== en.decisions.length) throw new Error('decisões diferentes');

  return {
    id: 'whatsapp-dispatcher',
    route: 'whatsapp-dispatcher',
    project: 'whatsapp-dispatcher',
    badge: pair(pt.badge, en.badge),
    title: pair(pt.title, en.title),
    summary: pair(pt.summary, en.summary),
    scope: pt.scope.map((item, i) => ({
      label: pair(item.label, en.scope[i]!.label),
      text: pair(item.text, en.scope[i]!.text),
    })),
    sections: pt.sections.map((section, i) => {
      const other = en.sections[i]!;
      const role = ROLE_BY_ID.pt[section.id] ?? 'body';

      if ((ROLE_BY_ID.en[other.id] ?? 'body') !== role) {
        throw new Error(`seção ${i}: papel de "${section.id}" e de "${other.id}" não combinam`);
      }
      if (section.blocks.length !== other.blocks.length) {
        throw new Error(`seção ${i} ("${section.id}"): número de blocos diferente`);
      }

      return {
        id: pair(section.id, other.id),
        role,
        tocLabel: pair(pt.toc.get(section.id)!, en.toc.get(other.id)!),
        title: pair(section.title, other.title),
        blocks: section.blocks.map((block, j) =>
          mergeBlock(block, other.blocks[j]!, `seção ${i} ("${section.id}") bloco ${j}`),
        ),
      };
    }),
    decisions: pt.decisions.map((row, i) => ({
      decision: pair(row.decision, en.decisions[i]!.decision),
      gain: pair(row.gain, en.decisions[i]!.gain),
      cost: pair(row.cost, en.decisions[i]!.cost),
    })),
  };
}

// ---------------------------------------------------------------------------------------------
// Saída: arquivo de conteúdo
// ---------------------------------------------------------------------------------------------

const IDENT = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

function toTs(value: unknown, indent: string, commit: string): string {
  if (Array.isArray(value)) {
    if (value.length === 0) return '[]';

    const inner = `${indent}  `;

    return `[\n${value.map((item) => `${inner}${toTs(item, inner, commit)},`).join('\n')}\n${indent}]`;
  }
  if (typeof value === 'object' && value !== null) {
    const inner = `${indent}  `;
    const entries = Object.entries(value).map(([key, item]) => {
      const name = IDENT.test(key) ? key : JSON.stringify(key);
      const text = toTs(item, inner, commit);

      // Comentário de procedência por seção (design §5.2).
      if (key === 'sections' && Array.isArray(item)) {
        const body = item
          .map((section: { id: { pt: string; en: string } }) => {
            const note = `${inner}  // Migrado de ${SOURCE.pt} (#${section.id.pt}) e ${SOURCE.en} (#${section.id.en}), commit ${commit}.`;

            return `${note}\n${inner}  ${toTs(section, `${inner}  `, commit)},`;
          })
          .join('\n');

        return `${inner}${name}: [\n${body}\n${inner}]`;
      }

      return `${inner}${name}: ${text}`;
    });

    return `{\n${entries.join(',\n')},\n${indent}}`;
  }

  return JSON.stringify(value);
}

async function sourceOf(data: ContentCase, commit: string): Promise<string> {
  const header = [
    GENERATED_MARK,
    `// Procedência: texto migrado sem mudança de ${SOURCE.pt} e ${SOURCE.en}, commit ${commit}.`,
    '// Depois de gerado, este arquivo é a fonte: edite aqui, não nos componentes antigos.',
    "import type { ContentCase } from '../schema/case';",
    '',
    `export const whatsappDispatcherCase: ContentCase = ${toTs(data, '', commit)};`,
    '',
  ].join('\n');

  return format(header, { parser: 'typescript', singleQuote: true, printWidth: 100 });
}

function originCommit(): string {
  return execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: ROOT }).toString().trim();
}

// ---------------------------------------------------------------------------------------------
// Testes
// ---------------------------------------------------------------------------------------------

describe('gerador do caso (T3.1)', () => {
  const data = migrate();
  const at = <T>(items: readonly T[], index: number): T => items[index]!;

  it('a saída, nos dois idiomas, passa no schema do caso', () => {
    const result = makeCaseSchema({ projectIds: ['whatsapp-dispatcher'] }).safeParse(data);

    expect(result.success ? [] : problemsFromZod(OUTPUT, result.error).slice(0, 5)).toEqual([]);
  });

  it('tem a forma do caso antigo: 14 seções, 4 decisões, 3 itens de escopo', () => {
    expect(data.sections).toHaveLength(14);
    expect(data.decisions).toHaveLength(4);
    expect(data.scope).toHaveLength(3);
  });

  // Trecho 1, conferido à mão contra WhatsAppDispatcherPt.tsx (linhas 114 a 135): um parágrafo com
  // `strong > em` e `code`. O rótulo "Em termos técnicos" é interface e não entra no dado.
  it('trecho 1: parágrafo com strong > em e code (bloco técnico da seção de contexto)', () => {
    const tech = at(at(data.sections, 0).blocks, 3);

    expect(tech.kind).toBe('tech');
    if (tech.kind !== 'tech') return;

    expect(tech.text.pt).toEqual([
      [
        'O planejamento seguiu um plano de nove fases inspirado em ',
        { strong: { em: 'Domain-Driven Design*' } },
        ' estratégico e tático: ',
        { strong: { em: 'event storming*' } },
        ' e definição de ',
        { strong: { em: 'bounded context*' } },
        ' antes de qualquer código, seguidos de modelagem de entidades, definição de contratos entre camadas (',
        { code: 'ports' },
        ' e ',
        { code: 'adapters' },
        ', no espírito de ',
        { strong: { em: 'arquitetura hexagonal*' } },
        '), e só então implementação de infraestrutura. O corte de escopo ocorreu no ponto em que domínio, schema de dados (Prisma/PostgreSQL) e contratos de porta já estavam desenhados e majoritariamente implementados, antes de fechar a integração externa com a API do WhatsApp.',
      ],
    ]);
    expect(tech.text.en[0]![0]).toBe(
      'Planning followed a nine-phase plan inspired by strategic and tactical ',
    );
    expect(tech.text.en[0]![1]).toEqual({ strong: { em: 'Domain-Driven Design*' } });
  });

  // Trecho 2, conferido contra WhatsAppDispatcherPt.tsx (linhas 761 a 770) e a versão EN: item de
  // lista com título e corpo. No PT o `<br>` separa dois parágrafos; no EN tudo vem seguido.
  it('trecho 2: item de lista com título e corpo (PT em dois parágrafos, EN em um)', () => {
    const production = data.sections.find((s) => s.role === 'outcome')!;
    const list = production.blocks.find((b) => b.kind === 'list')!;

    if (list.kind !== 'list') throw new Error('esperado lista');

    const first = at(list.items, 0);

    expect(first.pt).toEqual([
      [{ strong: 'Independência total entre os três processos.' }],
      [
        'Hoje o organizador, o remetente e o corretor rodam juntos, de propósito, dentro do mesmo projeto, evitando complexidade ainda desnecessária. Em produção, cada processo escalaria conforme sua própria demanda: se o volume de campanhas aumentar muito, é possível rodar mais cópias do remetente sem precisar duplicar o organizador ou o corretor junto, algo parecido com uma cozinha que aumenta o número de cozinheiros na hora de finalizar pratos sem precisar contratar mais gente para receber pedidos.',
      ],
    ]);
    expect(first.en).toHaveLength(1);
    expect(first.en[0]![0]).toEqual({ strong: 'Full independence between the three processes.' });
    expect(first.en[0]![1]).toMatch(
      /^ The organizer, sender, and reconciler currently run together/,
    );
  });

  // Trecho 3, conferido contra WhatsAppDispatcherPt.tsx (linhas 797 a 806, "Separation of concerns")
  // e a versão EN: linha de glossário. O PT põe "Exemplo:" em outro parágrafo; o EN, na mesma frase.
  it('trecho 3: linha de glossário (PT com "Exemplo:" em outro parágrafo)', () => {
    const glossary = data.sections.find((s) => s.role === 'glossary')!;
    const terms = glossary.blocks.find((b) => b.kind === 'terms')!;

    if (terms.kind !== 'terms') throw new Error('esperado tabela de termos');

    const row = terms.rows.find(
      (r) => JSON.stringify(r.term.pt) === JSON.stringify([{ strong: 'Separation of concerns' }]),
    )!;

    expect(row.text.pt).toEqual([
      [
        'Princípio de design que distribui responsabilidades distintas entre partes diferentes do sistema, reduzindo acoplamento e facilitando manutenção e testes.',
      ],
      [
        { strong: 'Exemplo:' },
        ' numa cozinha profissional, quem corta os ingredientes não é a mesma pessoa que finaliza o prato no fogo; cada estação tem uma responsabilidade clara, e um problema numa estação não trava as outras.',
      ],
    ]);
    expect(row.text.en).toHaveLength(1);
    expect(JSON.stringify(row.text.en[0])).toContain('Example:');
  });

  it('as 4 decisões trazem ganho e custo, em texto puro, nos dois idiomas', () => {
    const first = at(data.decisions, 0);

    expect(first.decision.pt).toBe('Separar o sistema em camadas');
    expect(first.cost.en).toBe('More parts and more organization than a simple system would need');
    expect(data.sections.find((s) => s.role === 'decisions')!.blocks.map((b) => b.kind)).toEqual([
      'p',
    ]);
  });

  // Regime do congelador (T1.1): grava só com CASE_GEN=1; nas demais execuções confere.
  it('grava o arquivo de conteúdo com CASE_GEN=1; senão confere o que já foi gerado', async () => {
    const file = join(ROOT, OUTPUT);
    const fresh = await sourceOf(data, originCommit());

    if (process.env.CASE_GEN === '1' || !existsSync(file)) {
      writeFileSync(file, fresh, 'utf8');

      return;
    }

    const saved = readFileSync(file, 'utf8');

    // Arquivo ainda provisório (T2.3): não é saída do gerador, nada a conferir.
    if (!saved.startsWith(GENERATED_MARK)) return;

    // O commit do cabeçalho muda a cada geração; o resto precisa ser igual, caractere a caractere.
    const strip = (text: string) => text.replaceAll(/commit [0-9a-f]{7,}/g, 'commit X');

    expect(strip(saved.replaceAll('\r\n', '\n'))).toBe(strip(fresh));
  });
});
