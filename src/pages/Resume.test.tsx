import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { vi } from 'vitest';
import { academics } from '../content/academics.content';
import { sectionsOf } from '../data/sections';
import { contact } from '../content/contact.content';
import { experienceGroups } from '../content/experiences.content';
import { projects } from '../content/projects.content';
import { resume } from '../content/resume.content';
import { skillGroups } from '../content/skills.content';
import { LanguageProvider } from '../i18n/LanguageContext';
import { RouterProvider } from '../router';
import { metaSettled, renderApp as renderRoute } from '../test/helpers';
import { RESUME_SECTION_IDS, ResumeView, type ResumeData } from './Resume';

const REAL: ResumeData = {
  resume,
  contact,
  projects,
  experienceGroups,
  skillGroups,
  programs: academics.programs,
};

function Providers({ children }: { children: ReactNode }) {
  return (
    <RouterProvider>
      <LanguageProvider>{children}</LanguageProvider>
    </RouterProvider>
  );
}

function renderView(data: ResumeData, path = '/curriculo') {
  window.history.replaceState(null, '', path);

  return render(<ResumeView data={data} />, { wrapper: Providers });
}

const SECTION_TITLES = {
  pt: {
    sobre: 'Sobre mim',
    'projetos-em-destaque': 'Projetos em destaque',
    experiencias: 'Experiências',
    competencias: 'Competências técnicas',
    formacao: 'Formação e idiomas',
    reconhecimentos: 'Reconhecimentos',
  },
  en: {
    sobre: 'About me',
    'projetos-em-destaque': 'Featured projects',
    experiencias: 'Experience',
    competencias: 'Technical skills',
    formacao: 'Education and languages',
    reconhecimentos: 'Recognitions',
  },
} as const;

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

describe('currículo: seis seções, "sobre" e foto (spec 007, T2.2)', () => {
  it.each(['pt', 'en'] as const)(
    'mostra as seis seções com o texto do conteúdo, cada uma ligada ao seu título (%s)',
    (lang) => {
      renderApp(lang === 'pt' ? '/curriculo' : '/en/resume');

      for (const [id, title] of Object.entries(SECTION_TITLES[lang])) {
        const section = document.getElementById(id)!;

        expect(section, id).not.toBeNull();
        expect(section.tagName).toBe('SECTION');
        expect(section).toHaveAttribute('aria-labelledby', `${id}-title`);
        expect(within(section).getByRole('heading', { level: 2, name: title })).toHaveAttribute(
          'id',
          `${id}-title`,
        );
      }

      // Texto do conteúdo (não do componente).
      expect(screen.getByRole('heading', { level: 1, name: resume.name })).toBeInTheDocument();
      expect(screen.getByText(resume.headline[lang])).toBeInTheDocument();
      expect(
        within(document.getElementById('sobre')!).getByText(resume.summary[0]![lang].slice(0, 40), {
          exact: false,
        }),
      ).toBeInTheDocument();
    },
  );

  it('os ids das seções são os fixos que os redirecionamentos 301 usam', () => {
    expect(RESUME_SECTION_IDS).toEqual({
      about: 'sobre',
      projects: 'projetos-em-destaque',
      experience: 'experiencias',
      skills: 'competencias',
      education: 'formacao',
      awards: 'reconhecimentos',
    });
  });

  it('o índice lateral lista as seis seções, na ordem, com os mesmos ids', () => {
    renderApp('/curriculo');

    const toc = screen.getByRole('complementary', { name: 'Seções desta página' });

    expect(
      within(toc)
        .getAllByRole('link')
        .map((a) => a.getAttribute('href')),
    ).toEqual([
      '#sobre',
      '#projetos-em-destaque',
      '#experiencias',
      '#competencias',
      '#formacao',
      '#reconhecimentos',
    ]);
  });

  it('toda âncora que o terminal usa para abrir o currículo existe na página (ajuste mínimo da T2.2)', () => {
    renderApp('/curriculo');

    const anchors = sectionsOf('curriculo').map((section) => section.anchor);

    expect(anchors.length).toBeGreaterThan(0);
    for (const anchor of anchors) expect(document.getElementById(anchor), anchor).not.toBeNull();
  });

  it('um só <h1>', () => {
    renderApp('/curriculo');
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it('o conteúdo real mostra a foto do "sobre" com alt, largura e altura', () => {
    renderApp('/curriculo');

    const photo = within(document.getElementById('sobre')!).getByRole('img');

    expect(photo).toHaveAttribute('alt', contact.photo.alt.pt);
    expect(photo).toHaveAttribute('width', String(contact.photo.width));
    expect(photo).toHaveAttribute('height', String(contact.photo.height));
    expect(photo).toHaveAttribute('src', contact.photo.path);
  });

  it('o alt da foto vem no idioma da página', () => {
    renderApp('/en/resume');
    expect(
      within(document.getElementById('sobre')!).getByRole('img', {
        name: contact.photo.alt.en,
      }),
    ).toBeInTheDocument();
  });

  it('fixture sem foto: nenhum <img> no "sobre" e nenhum espaço reservado', () => {
    const withoutPhoto = {
      email: contact.email,
      github: contact.github,
      linkedin: contact.linkedin,
    };

    renderView({ ...REAL, contact: withoutPhoto });

    const about = document.getElementById('sobre')!;

    expect(within(about).queryByRole('img')).toBeNull();
    expect(about.querySelector('.doc-photo')).toBeNull();
    expect(about.querySelector('.has-photo')).toBeNull();
  });

  it('competência sem ano mostra só o nome; com ano mostra o tempo e a origem', () => {
    renderView({
      ...REAL,
      skillGroups: [
        {
          id: 'g',
          title: { pt: 'Grupo', en: 'Group' },
          items: [
            { name: 'Sem-ano' },
            { name: 'Com-ano', since: 2020, source: { pt: 'Projeto X', en: 'Project X' } },
          ],
        },
      ],
    });

    const skills = document.getElementById('competencias')!;
    const bare = within(skills).getByText('Sem-ano').parentElement!;
    const dated = within(skills).getByText('Com-ano').parentElement!;

    expect(bare.querySelector('.sk-time')).toBeNull();
    expect(bare.textContent).toBe('Sem-ano');
    expect(dated.querySelector('.sk-time')).not.toBeNull();
    expect(dated.textContent).toMatch(/\+ anos?/);
    expect(dated.textContent).toContain('desde 2020 (Projeto X)');
  });

  it('competência do conteúdo real sem ano mostra só o nome (equivale ao conteúdo)', () => {
    renderApp('/curriculo');

    const skills = document.getElementById('competencias')!;

    for (const group of skillGroups)
      for (const skill of group.items) {
        const row = within(skills).getByText(skill.name, { selector: 'span' }).parentElement!;

        expect(row.querySelector('.sk-time') !== null, skill.name).toBe(skill.since !== undefined);
      }
  });

  it('reconhecimentos vêm de featuredProjects[].award; sem nenhum, a seção some do corpo e do índice', () => {
    renderApp('/curriculo');

    const awards = document.getElementById('reconhecimentos')!;
    const wanted = resume.featuredProjects.filter((p) => p.award).map((p) => p.award!.pt);

    expect(
      within(awards)
        .getAllByRole('heading', { level: 3 })
        .map((h) => h.textContent),
    ).toEqual(wanted);
  });

  it('fixture sem reconhecimento: a seção não aparece', () => {
    renderView({
      ...REAL,
      resume: {
        ...resume,
        featuredProjects: resume.featuredProjects.map((p) => ({
          project: p.project,
          subtitle: p.subtitle,
          points: p.points,
        })),
      },
    });
    expect(document.getElementById('reconhecimentos')).toBeNull();
    expect(within(screen.getByRole('complementary')).queryByText('Reconhecimentos')).toBeNull();
  });

  it('formação vem de academics.programs e idiomas de resume.languages', () => {
    renderApp('/curriculo');

    const education = document.getElementById('formacao')!;

    for (const program of academics.programs)
      expect(within(education).getByText(program.degree.pt)).toBeInTheDocument();
    expect(within(education).getByText(resume.languages.pt, { exact: false })).toBeInTheDocument();
  });

  it('o botão de imprimir chama window.print', async () => {
    const user = userEvent.setup();
    const print = vi.spyOn(window, 'print').mockImplementation(() => {});

    renderApp('/curriculo');
    await user.click(screen.getByRole('button', { name: /Imprimir/ }));
    expect(print).toHaveBeenCalledTimes(1);
    print.mockRestore();
  });

  it('descrição longa de experiência usa o recolher/expandir', () => {
    renderApp('/curriculo');

    const experience = document.getElementById('experiencias')!;

    expect(
      within(experience).getAllByRole('button', { name: 'Mostrar mais' }).length,
    ).toBeGreaterThan(0);
  });

  it('não lê o e-mail de serviços', () => {
    renderApp('/curriculo');
    expect(document.body.innerHTML).not.toContain(contact.servicesEmail.replace('mailto:', ''));
  });
});
