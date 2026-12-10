import { render, screen, waitFor, within } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { contact } from '../content/contact.content';
import { LanguageProvider } from '../i18n/LanguageContext';
import { ui } from '../i18n/ui';
import { RouterProvider } from '../router';
import { renderApp } from '../test/helpers';
import { ContactView } from './Contact';

const EMOJI = /\p{Extended_Pictographic}/u;

// O `useDocumentMeta` carrega o módulo de SEO sob demanda: espera-se o título para o teste não terminar
// antes do import.
async function openPage(path: string) {
  const view = renderApp(path);

  await waitFor(() => expect(document.title).not.toBe(''));

  return view;
}

describe.each([
  ['pt', '/contato'],
  ['en', '/en/contact'],
] as const)('contato, canais (%s)', (lang, path) => {
  const c = ui[lang].contact;

  it('tem um h1, a frase de abertura e a nota de resposta', async () => {
    await openPage(path);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1, name: c.title })).toBeInTheDocument();
    expect(screen.getByText(c.intro)).toBeInTheDocument();
    expect(screen.getByText(c.replyNote)).toBeInTheDocument();
  });

  it('mostra os três canais com os endereços do conteúdo', async () => {
    await openPage(path);

    const region = screen.getByRole('region', { name: c.channelsTitle });
    const links = within(region).getAllByRole('link');

    expect(links.map((a) => a.getAttribute('href'))).toEqual([
      contact.email,
      contact.github,
      contact.linkedin,
    ]);
    expect(links[0]).toHaveTextContent(c.channelEmail);
    expect(links[1]).toHaveTextContent(c.channelGithub);
    expect(links[2]).toHaveTextContent(c.channelLinkedin);
    expect(contact.email).toMatch(/^mailto:[^?]+$/);
  });

  it('GitHub e LinkedIn abrem com rel noopener noreferrer; o e-mail é mailto: simples', async () => {
    await openPage(path);

    const region = screen.getByRole('region', { name: c.channelsTitle });
    const [mail, github, linkedin] = within(region).getAllByRole('link');

    expect(mail).not.toHaveAttribute('target');
    expect(mail).not.toHaveAttribute('rel');
    [github, linkedin].forEach((a) => {
      expect(a).toHaveAttribute('rel', 'noopener noreferrer');
      expect(a).toHaveAttribute('target', '_blank');
    });
  });

  it('não mostra o e-mail de serviços (Q-002) nem emoji', async () => {
    const { container } = await openPage(path);
    const servicesAddress = contact.servicesEmail.replace('mailto:', '');

    expect(container.innerHTML).not.toContain(servicesAddress);
    expect(container.querySelector(`a[href="${contact.servicesEmail}"]`)).toBeNull();
    expect(container.textContent ?? '').not.toMatch(EMOJI);
  });
});

describe('contato, ContactView', () => {
  it('renderiza com o contato recebido por parâmetro (sem ler o real)', () => {
    window.history.replaceState(null, '', '/contato');

    render(
      <RouterProvider>
        <LanguageProvider>
          <ContactView
            content={{
              ...contact,
              email: 'mailto:fixture@exemplo.com',
              github: 'https://github.com/fixture',
              linkedin: 'https://linkedin.com/in/fixture',
            }}
          />
        </LanguageProvider>
      </RouterProvider>,
    );

    // o canal de e-mail e o aviso sem JavaScript do formulário (T2.6) usam o mesmo endereço
    expect(
      within(document.getElementById('canais')!).getByRole('link', {
        name: /fixture@exemplo\.com/,
      }),
    ).toHaveAttribute('href', 'mailto:fixture@exemplo.com');
    expect(screen.getByText('github.com/fixture')).toBeInTheDocument();
    expect(screen.getByText('linkedin.com/in/fixture')).toBeInTheDocument();
  });
});

describe('contato, arquivos', () => {
  it('a página e os canais não leem servicesEmail', () => {
    ['src/pages/Contact.tsx', 'src/components/ContactChannels.tsx'].forEach((file) => {
      expect(readFileSync(file, 'utf8')).not.toMatch(/servicesEmail/);
    });
  });

  it('ContactChannels não usa emoji no código', () => {
    expect(readFileSync('src/components/ContactChannels.tsx', 'utf8')).not.toMatch(EMOJI);
  });

  it('os textos novos existem nos dois idiomas, com as mesmas chaves', () => {
    expect(Object.keys(ui.en.contact).sort()).toEqual(Object.keys(ui.pt.contact).sort());
    Object.values(ui.en.contact).forEach((v) => expect(v.length).toBeGreaterThan(0));
  });
});
