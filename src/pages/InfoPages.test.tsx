import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../test/helpers';
import { directories, findPageByPath } from '../data/routes';
import { routeStatus } from '../data/routeStatus';
import { now } from '../data/now';
import { uses } from '../data/uses';
import { now as contentNow } from '../content/now.content';
import { uses as contentUses } from '../content/uses.content';
import { readFileSync } from 'node:fs';
import { commandInventory, findCommand } from '../terminal/commands';

const input = () => screen.getByRole('textbox', { name: 'Linha de comando do terminal' });
const log = () => document.querySelector<HTMLElement>('.term-log')!;

beforeEach(() => sessionStorage.clear());

describe('rotas /agora e /setup (CE-06, CE-07)', () => {
  it('existem só em routes.ts, com apelidos em inglês e em construção enquanto vazias', () => {
    expect(findPageByPath('/agora')?.id).toBe('agora');
    expect(findPageByPath('/en/now')?.id).toBe('agora');
    expect(findPageByPath('/setup')?.id).toBe('setup');
    expect(findPageByPath('/en/uses')?.id).toBe('setup');
    expect(routeStatus('agora').draft).toBe(now.items.length === 0);
    expect(routeStatus('setup').draft).toBe(uses.groups.length === 0);
    expect(directories.map((d) => d.name)).toEqual(expect.arrayContaining(['agora', 'setup']));
  });

  it('/agora tem só o que a Duda informou; /setup segue vazio (nada inventado)', () => {
    expect(now.updated).toBe('2026-11-11');
    expect(now.items).toHaveLength(1);
    expect(now.items[0].text.pt).toContain('Specification-Driven Development');
    expect(uses).toEqual({ updated: null, groups: [] });
  });

  it('os comandos existem nos dois idiomas, ligados à rota, e aparecem na ajuda', () => {
    for (const [pt, en, route] of [
      ['agora', 'now', 'agora'],
      ['setup', 'uses', 'setup'],
    ]) {
      expect(findCommand(pt)).toBe(findCommand(en));
      expect(commandInventory().find((c) => c.id === pt)).toMatchObject({
        route,
        hidden: false,
      });
    }
  });
});

describe('/setup em construção', () => {
  it('mostra título, aviso de construção e noindex', async () => {
    renderApp('/setup');
    expect(screen.getByRole('heading', { level: 1, name: 'Setup' })).toBeInTheDocument();
    expect(screen.getByText('Em construção.')).toBeInTheDocument();
    // O módulo de SEO é carregado sob demanda (useDocumentMeta).
    await waitFor(() => expect(document.title).toContain('Duda Brito'));
    expect(document.querySelector('meta[name="robots"]')).toHaveAttribute(
      'content',
      expect.stringContaining('noindex'),
    );
  });

  it('o endereço em inglês abre a mesma página, no idioma do endereço', () => {
    renderApp('/en/uses');
    expect(screen.getByRole('heading', { level: 1, name: 'Setup' })).toBeInTheDocument();
    expect(screen.getByText('Under construction.')).toBeInTheDocument();
  });

  it('o terminal mostra o aviso e o par "ver no terminal / abrir página própria"', async () => {
    const user = userEvent.setup();

    renderApp();
    await user.type(input(), 'setup{Enter}');
    expect(within(log()).getByText('Em construção.')).toBeInTheDocument();
    expect(within(log()).getByRole('button', { name: /abrir página própria/ })).toBeInTheDocument();
  });
});

describe('/agora com conteúdo (CE-06)', () => {
  it('mostra o foco informado, a data e é indexável (sem aviso, sem noindex)', () => {
    renderApp('/agora');
    expect(screen.getByRole('heading', { level: 1, name: 'Agora' })).toBeInTheDocument();
    expect(screen.getByText('Foco')).toBeInTheDocument();
    expect(screen.getByText(/Specification-Driven Development \(SDD\)/)).toBeInTheDocument();
    expect(screen.getByText(/atualizado em 2026-11-11/)).toBeInTheDocument();
    expect(screen.queryByText('Em construção.')).toBeNull();
    expect(document.querySelector('meta[name="robots"]')).toHaveAttribute(
      'content',
      expect.stringContaining('index, follow'),
    );
  });

  it('o endereço /en/now abre a mesma página, no idioma do endereço', () => {
    renderApp('/en/now');
    expect(screen.getByRole('heading', { level: 1, name: 'Now' })).toBeInTheDocument();
    expect(screen.getByText('Focus')).toBeInTheDocument();
    expect(screen.getByText(/updated on 2026-11-11/)).toBeInTheDocument();
  });

  it('o terminal mostra o mesmo conteúdo com o par de ações', async () => {
    const user = userEvent.setup();

    renderApp();
    await user.type(input(), 'agora{Enter}');
    expect(within(log()).getByText('Foco')).toBeInTheDocument();
    expect(within(log()).getByRole('button', { name: /abrir página própria/ })).toBeInTheDocument();
  });
});

describe('ls e cd', () => {
  it('ls lista as duas páginas e cd abre', async () => {
    const user = userEvent.setup();

    renderApp();
    await user.type(input(), 'ls{Enter}');
    expect(within(log()).getByRole('link', { name: 'agora' })).toHaveAttribute('href', '/agora');
    expect(within(log()).getByRole('link', { name: 'setup' })).toHaveAttribute('href', '/setup');
  });
});

describe('páginas lendo o conteúdo da 003 (spec 007, FR-015, T2.7)', () => {
  // Remover na 009: some junto com data/now.ts e data/uses.ts, que só o terminal ainda lê.
  it('o conteúdo novo é igual ao de data/now.ts e data/uses.ts (equivalência descartável)', () => {
    expect(contentNow.updated).toBe(now.updated);
    expect(contentNow.items).toEqual(now.items);
    expect(contentUses.groups).toEqual(uses.groups);
  });

  it('as páginas não importam mais data/now nem data/uses', () => {
    const source = readFileSync('src/pages/InfoPages.tsx', 'utf8');

    expect(source).not.toMatch(/data\/(now|uses)/);
    expect(source).not.toContain('InfoBodies');
  });

  it('/agora mostra o item e a data nos dois idiomas, com um único h1', () => {
    const pt = renderApp('/agora');

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByText(contentNow.items[0].label.pt)).toBeInTheDocument();
    expect(screen.getByText(contentNow.items[0].text.pt)).toBeInTheDocument();
    expect(screen.getByText(`atualizado em ${contentNow.updated}`)).toBeInTheDocument();
    pt.unmount();

    renderApp('/en/now');
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByText(contentNow.items[0].text.en)).toBeInTheDocument();
    expect(screen.getByText(`updated on ${contentNow.updated}`)).toBeInTheDocument();
  });

  it('/setup vazio mostra o aviso e nenhuma lista, um único h1', () => {
    renderApp('/setup');
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByText('Em construção.')).toBeInTheDocument();
    expect(document.querySelector('.info-page dl')).toBeNull();
    expect(document.querySelector('.info-page ul')).toBeNull();
  });
});
