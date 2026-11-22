// Spec 006, T4.2: cada tipo de bloco, na ordem, sem `<br>` e sem ramo por idioma.
import { render, screen, within } from '@testing-library/react';
import type { CaseBlock } from '../../content/schema/case';
import { CaseBlocks } from './CaseBlocks';

const loc = <T,>(pt: T, en: T = pt) => ({ pt, en });

// Blocos de TESTE (texto inventado só aqui, nunca conteúdo da Duda).
const blocks: CaseBlock[] = [
  {
    kind: 'p',
    text: loc(['Parágrafo ', { strong: 'forte' }], ['Paragraph ', { strong: 'strong' }]),
  },
  { kind: 'h3', text: loc('Subtítulo', 'Subheading') },
  {
    kind: 'list',
    items: [
      loc([[{ strong: 'Título.' }], ['Corpo do item.']], [[{ strong: 'Title.' }, ' Item body.']]),
      loc([['Segundo item']], [['Second item']]),
    ],
  },
  { kind: 'callout', text: loc([['Aviso']], [['Notice']]) },
  { kind: 'tech', text: loc([['Técnico ', { code: 'x' }]], [['Technical ', { code: 'x' }]]) },
  {
    kind: 'example',
    label: loc('Exemplo de teste', 'Test example'),
    text: loc([['Caso']], [['Case']]),
  },
];

describe('CaseBlocks (T4.2)', () => {
  it('renderiza cada tipo na ordem do dado, em PT', () => {
    const { container } = render(<CaseBlocks title="Seção" blocks={blocks} lang="pt" />);

    expect(Array.from(container.children).map((el) => el.tagName.toLowerCase())).toEqual([
      'p',
      'h3',
      'ul',
      'div',
      'div',
      'div',
    ]);
    expect(screen.getByRole('heading', { level: 3, name: 'Subtítulo' })).toBeInTheDocument();
    expect(container.querySelector('p strong')).toHaveTextContent('forte');
  });

  it('o mesmo dado em EN usa a folha en e o mesmo desenho', () => {
    // A lista fica de fora: o item de lista do PT tem 2 parágrafos e o do EN, 1 (dado, não código).
    const same = blocks.filter((block) => block.kind !== 'list');
    const pt = render(<CaseBlocks title="Seção" blocks={same} lang="pt" />).container;
    const en = render(<CaseBlocks title="Seção" blocks={same} lang="en" />).container;
    const shape = (root: HTMLElement) =>
      Array.from(root.querySelectorAll('*')).map((el) => el.tagName + '.' + el.className);

    expect(shape(en)).toEqual(shape(pt));
    expect(within(en).getByRole('heading', { level: 3, name: 'Subheading' })).toBeInTheDocument();
  });

  it('item de lista: cada parágrafo do Flow é um <p> dentro do <li>; o EN pode ter um só', () => {
    const { container } = render(<CaseBlocks title="Seção" blocks={blocks} lang="pt" />);
    const items = container.querySelectorAll('li');

    expect(items).toHaveLength(2);
    expect(items[0]!.querySelectorAll(':scope > p')).toHaveLength(2);
    expect(items[0]!.querySelector('p strong')).toHaveTextContent('Título.');

    const en = render(<CaseBlocks title="Seção" blocks={blocks} lang="en" />).container;

    expect(en.querySelectorAll('li')[0]!.querySelectorAll(':scope > p')).toHaveLength(1);
  });

  it('callout é um div role="note" (sem landmark); tech traz o rótulo da interface', () => {
    const { container } = render(<CaseBlocks title="Seção" blocks={blocks} lang="pt" />);
    const note = screen.getByRole('note');

    expect(note.tagName).toBe('DIV');
    expect(note).toHaveClass('case-callout');
    expect(container.querySelector('aside')).toBeNull();

    const tech = container.querySelector('.case-tech')!;

    expect(tech.querySelector('.case-tech-label')).toHaveTextContent('Em termos técnicos');
    expect(tech.querySelector('code')).toHaveTextContent('x');

    const en = render(<CaseBlocks title="Seção" blocks={blocks} lang="en" />).container;

    expect(en.querySelector('.case-tech-label')).toHaveTextContent('In technical terms');
  });

  it('example traz o rótulo do dado e o texto; nenhum bloco usa <br>', () => {
    const { container } = render(<CaseBlocks title="Seção" blocks={blocks} lang="pt" />);
    const example = container.querySelector('.case-example')!;

    expect(example.querySelector('.case-example-label')).toHaveTextContent('Exemplo de teste');
    expect(example.querySelector('p')).toHaveTextContent('Caso');
    expect(container.querySelector('br')).toBeNull();
  });
});
