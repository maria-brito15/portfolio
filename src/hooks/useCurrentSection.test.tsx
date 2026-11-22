// Spec 006, T4.5 (V-06, EC-06, EC-07): o destaque do índice segue o hash, só ao escolher uma seção.
import { act, render, screen } from '@testing-library/react';
import { CaseIndex } from '../components/case/CaseIndex';
import { cases } from '../content/cases';
import type { Lang } from '../types';

const kase = cases[0]!;

function go(hash: string) {
  act(() => {
    window.history.pushState(null, '', `/${hash}`);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
}

const current = () =>
  screen.queryAllByRole('link').filter((a) => a.getAttribute('aria-current') === 'location');

function index(lang: Lang) {
  return render(<CaseIndex sections={kase.sections} lang={lang} />);
}

describe('useCurrentSection e destaque do índice (T4.5)', () => {
  it('sem hash, nada é destacado', () => {
    index('pt');
    expect(current()).toHaveLength(0);
  });

  it('o hash inicial destaca a âncora certa (lido ao montar)', () => {
    window.history.replaceState(null, '', '/#linguagem');
    index('pt');

    expect(current()).toHaveLength(1);
    expect(current()[0]).toHaveTextContent('Linguagem do Domínio');
    expect(current()[0]).toHaveAttribute('href', '#linguagem');
  });

  it('`hashchange` muda a âncora destacada, sempre uma só', () => {
    index('pt');
    go('#problema');
    expect(current().map((a) => a.textContent)).toEqual(['O Problema Real']);

    go('#glossario');
    expect(current().map((a) => a.textContent)).toEqual(['Glossário']);
  });

  it('#xyz não destaca nada e não dá erro (EC-06)', () => {
    index('pt');
    go('#problema');
    go('#xyz');

    expect(current()).toHaveLength(0);
  });

  it('`#contexto` em EN não destaca: âncora de outro idioma (EC-07)', () => {
    window.history.replaceState(null, '', '/en/case-studies/whatsapp-dispatcher#contexto');
    index('en');
    expect(current()).toHaveLength(0);

    go('#context');
    expect(current().map((a) => a.textContent)).toEqual(['Context and Scope']);
  });

  it('hash malformado (#%) e hash que parece marcação não quebram nem destacam', () => {
    index('pt');
    go('#%');
    expect(current()).toHaveLength(0);

    go('#<img src=x onerror=alert(1)>');
    expect(current()).toHaveLength(0);
    expect(document.querySelector('img')).toBeNull();
  });

  it('o destaque é semântico (aria-current), não só cor, e some ao limpar o hash', () => {
    index('pt');
    go('#camadas');
    expect(screen.getByRole('link', { current: 'location' })).toHaveTextContent(
      'Separação em Camadas',
    );

    go('');
    expect(current()).toHaveLength(0);
  });
});
