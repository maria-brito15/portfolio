import { readFileSync } from 'node:fs';
import { screen, within } from '@testing-library/react';
import { contact } from '../content/contact.content';
import { contactText } from '../i18n/contactText';
import { metaSettled, renderApp as renderRoute } from '../test/helpers';

// Só as páginas inteiras carregam o módulo do <head> (ver `metaSettled`).
let usedApp = false;
const renderApp = (path: string) => {
  usedApp = true;

  return renderRoute(path);
};

afterEach(async () => {
  if (usedApp) await metaSettled();
  usedApp = false;
});

const emailAddress = contact.email.replace('mailto:', '');

describe('contato: canais (spec 007, T2.4, FR-007)', () => {
  it.each([
    ['/contato', 'pt'],
    ['/en/contact', 'en'],
  ] as const)('%s: três canais com os endereços do conteúdo, um só <h1>', (path, lang) => {
    renderApp(path);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);

    const channels = screen.getByRole('list', { name: contactText[lang].channelsTitle });
    const links = within(channels).getAllByRole('link');

    expect(links.map((a) => a.getAttribute('href'))).toEqual([
      contact.email,
      contact.linkedin,
      contact.github,
    ]);
    expect(links[0]).toHaveTextContent(emailAddress);
  });

  it('o e-mail é mailto: simples, sem parâmetros (001, L-003)', () => {
    renderApp('/contato');

    const email = screen.getByRole('link', { name: new RegExp(emailAddress) });

    expect(email.getAttribute('href')).toBe(contact.email);
    expect(email.getAttribute('href')).not.toMatch(/[?&](subject|body)=/);
  });

  it('LinkedIn e GitHub abrem fora com rel="noopener noreferrer"; o e-mail não', () => {
    renderApp('/contato');

    const channels = screen.getByRole('list', { name: 'Canais diretos' });
    const [mail, linkedin, github] = within(channels).getAllByRole('link');

    expect(linkedin).toHaveAttribute('rel', 'noopener noreferrer');
    expect(github).toHaveAttribute('rel', 'noopener noreferrer');
    expect(linkedin).toHaveAttribute('target', '_blank');
    expect(mail).not.toHaveAttribute('target');
  });

  it('não mostra o e-mail de serviços (Q-002) nem emoji nos canais', () => {
    renderApp('/contato');
    expect(document.body.innerHTML).not.toContain(contact.servicesEmail.replace('mailto:', ''));

    const channels = screen.getByRole('list', { name: 'Canais diretos' });

    expect(channels.textContent).not.toMatch(/\p{Extended_Pictographic}/u);
  });

  it('título, frase de abertura e nota de resposta vêm do texto de interface, em PT e EN', () => {
    renderApp('/contato');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Vamos conversar?');
    expect(screen.getByText(contactText.pt.intro)).toBeInTheDocument();
    expect(screen.getByText('Respondo por e-mail.')).toBeInTheDocument();
  });

  it('em inglês', () => {
    renderApp('/en/contact');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent("Let's talk?");
    expect(screen.getByText(contactText.en.intro)).toBeInTheDocument();
    expect(screen.getByText('I reply by email.')).toBeInTheDocument();
  });

  it('a frase de abertura é a que o site já mostrava (migrada sem alteração)', () => {
    const old = readFileSync('src/data/portfolio.tsx', 'utf8');

    expect(old).toContain(contactText.pt.intro);
    expect(old).toContain(contactText.en.intro);
  });
});
