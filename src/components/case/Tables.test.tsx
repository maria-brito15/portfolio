// Spec 006, T4.3 (V-03, NFR-003): as duas tabelas do caso são tabelas de verdade, legíveis por leitor
// de tela, e rolam DENTRO de uma região focável com nome.
import { render, screen, within } from '@testing-library/react';
import { cases } from '../../content/cases';
import type { CaseBlock } from '../../content/schema/case';
import { CaseBlocks } from './CaseBlocks';
import { DecisionsTable } from './DecisionsTable';

const kase = cases[0]!;
const decisionsSection = kase.sections.find((section) => section.role === 'decisions')!;
const glossary = kase.sections.find((section) => section.role === 'glossary')!;

describe('DecisionsTable (T4.3, V-03)', () => {
  it.each(['pt', 'en'] as const)(
    '%s: cabeçalhos Decisão/Ganho/Custo aceito, 4 linhas de 3 células e legenda',
    (lang) => {
      const title = decisionsSection.title[lang];

      render(<DecisionsTable decisions={kase.decisions} caption={title} lang={lang} />);

      const headers =
        lang === 'pt'
          ? ['Decisão', 'Ganho', 'Custo aceito']
          : ['Decision', 'Gain', 'Cost accepted'];
      const table = screen.getByRole('table', { name: title });

      expect(
        within(table)
          .getAllByRole('columnheader')
          .map((h) => h.textContent),
      ).toEqual(headers);

      const body = within(table).getAllByRole('row').slice(1);

      expect(body).toHaveLength(4);
      for (const [index, row] of body.entries()) {
        // 1 cabeçalho de linha (a decisão) + 2 células (ganho e custo)
        expect(within(row).getAllByRole('rowheader')).toHaveLength(1);
        expect(within(row).getAllByRole('cell')).toHaveLength(2);
        expect(row.textContent).toContain(kase.decisions[index]!.cost[lang]);
      }
      expect(table.querySelector('caption')).toHaveTextContent(title);
    },
  );

  it('nenhuma célula vazia: ganho e custo sempre visíveis', () => {
    const { container } = render(
      <DecisionsTable decisions={kase.decisions} caption="Decisões" lang="pt" />,
    );

    for (const cell of container.querySelectorAll('td, th')) {
      expect((cell.textContent ?? '').trim()).not.toBe('');
    }
  });

  it('a tabela fica numa região focável com nome (axe scrollable-region-focusable)', () => {
    render(<DecisionsTable decisions={kase.decisions} caption="Trade-offs" lang="pt" />);

    const region = screen.getByRole('region', { name: 'Trade-offs (tabela)' });

    expect(region).toHaveAttribute('tabindex', '0');
    expect(region).toHaveClass('case-table-wrap');
    expect(within(region).getByRole('table')).toBeInTheDocument();
  });
});

describe('tabela de termos (T4.3)', () => {
  const terms = glossary.blocks.find((block) => block.kind === 'terms') as Extract<
    CaseBlock,
    { kind: 'terms' }
  >;

  it('termo como rowheader, definição como célula, cabeçalhos de coluna do dado', () => {
    render(<CaseBlocks title={glossary.title.pt} blocks={[terms]} lang="pt" />);

    const table = screen.getByRole('table', { name: glossary.title.pt });

    expect(
      within(table)
        .getAllByRole('columnheader')
        .map((h) => h.textContent),
    ).toEqual([terms.headers[0].pt, terms.headers[1].pt]);
    expect(within(table).getAllByRole('rowheader')).toHaveLength(terms.rows.length);
    expect(within(table).getAllByRole('cell')).toHaveLength(terms.rows.length);
    // O termo é marcação (strong) dentro do cabeçalho de linha.
    expect(within(table).getAllByRole('rowheader')[0]!.querySelector('strong')).not.toBeNull();
  });

  it('o glossário do PT traz "Exemplo:" em outro parágrafo da mesma célula', () => {
    render(<CaseBlocks title={glossary.title.pt} blocks={[terms]} lang="pt" />);

    const cell = screen.getAllByRole('cell').find((c) => c.querySelectorAll('p').length === 2)!;

    expect(cell.querySelectorAll('p')[1]!.querySelector('strong')).toHaveTextContent('Exemplo:');
  });

  it('região focável com nome também na tabela de termos', () => {
    render(<CaseBlocks title="Glossário" blocks={[terms]} lang="en" />);

    const region = screen.getByRole('region', { name: 'Glossário (table)' });

    expect(region).toHaveAttribute('tabindex', '0');
  });
});
