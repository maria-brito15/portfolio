import { render, screen, within } from '@testing-library/react';
import { plainText } from '../content/rich';
import userEvent from '@testing-library/user-event';
import { academics } from '../content/academics.content';
import { contact } from '../content/contact.content';
import { experienceGroups } from '../content/experiences.content';
import { pick, skillName } from '../content/pick';
import { projects } from '../content/projects.content';
import { resume } from '../content/resume.content';
import { skillGroups } from '../content/skills.content';
import { LanguageProvider } from '../i18n/LanguageContext';
import { RouterProvider } from '../router';
import { renderApp } from '../test/helpers';
import { ResumeView, RESUME_SECTION_IDS, type ResumeContent } from './Resume';

const real: ResumeContent = { resume, contact, projects, experienceGroups, skillGroups, academics };

const SECTIONS = {
  pt: [
    'Sobre mim',
    'Projetos em destaque',
    'Experiências',
    'Competências técnicas',
    'Formação e idiomas',
    'Reconhecimentos',
  ],
  en: [
    'About me',
    'Selected projects',
    'Experience',
    'Technical skills',
    'Education and languages',
    'Awards',
  ],
} as const;

const ORDER = [
  'sobre',
  'projetos-em-destaque',
  'experiencias',
  'competencias',
  'formacao',
  'reconhecimentos',
];

function renderFixture(content: ResumeContent, path = '/curriculo') {
  window.history.replaceState(null, '', path);

  return render(
    <RouterProvider>
      <LanguageProvider>
        <ResumeView content={content} />
      </LanguageProvider>
    </RouterProvider>,
  );
}

describe.each([
  ['pt', '/curriculo'],
  ['en', '/en/resume'],
] as const)('currículo (%s)', (lang, path) => {
  it('tem as seis seções, cada uma ligada ao seu título, na ordem do design', () => {
    renderApp(path);

    const regions = SECTIONS[lang].map((name) => screen.getByRole('region', { name }));

    expect(regions.map((r) => r.id)).toEqual(ORDER);
    regions.forEach((region, i) => {
      const heading = within(region).getByRole('heading', { level: 2 });

      expect(region).toHaveAttribute('aria-labelledby', heading.id);
      expect(heading).toHaveTextContent(SECTIONS[lang][i]);
    });
  });

  it('mostra o texto do conteúdo: sobre, projetos, experiência, formação, idiomas e reconhecimento', () => {
    renderApp(path);

    const about = document.getElementById('sobre')!;

    resume.summary.forEach((p) => {
      expect(within(about).getByText(pick(p, lang))).toBeInTheDocument();
    });

    const featured = document.getElementById('projetos-em-destaque')!;

    resume.featuredProjects.forEach((f) => {
      expect(featured).toHaveTextContent(pick(f.subtitle, lang));
      f.points.forEach((point) => expect(featured).toHaveTextContent(plainText(pick(point, lang))));
    });

    const xp = document.getElementById('experiencias')!;
    const first = experienceGroups.find((g) => g.id !== 'awards')!.items[0];

    expect(within(xp).getByText(pick(first.role, lang))).toBeInTheDocument();
    // o texto completo está sempre no DOM, mesmo recolhido
    expect(within(xp).getByText(pick(first.description, lang))).toBeInTheDocument();

    const edu = document.getElementById('formacao')!;

    expect(within(edu).getByText(pick(academics.programs[0].degree, lang))).toBeInTheDocument();
    expect(within(edu).getByText(pick(resume.languages, lang))).toBeInTheDocument();

    const awards = document.getElementById('reconhecimentos')!;

    resume.featuredProjects
      .filter((f) => f.award)
      .forEach((f) => expect(awards).toHaveTextContent(pick(f.award!, lang)));
    expect(within(awards).getAllByRole('heading', { level: 3 })).toHaveLength(
      resume.featuredProjects.filter((f) => f.award).length,
    );
  });

  it('tem um único h1 com o nome e o cabeçalho com e-mail, GitHub e LinkedIn', () => {
    renderApp(path);

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(resume.name);
    expect(
      screen.getByRole('link', { name: contact.email.replace('mailto:', '') }),
    ).toHaveAttribute('href', contact.email);
    expect(screen.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', contact.github);
    expect(screen.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute(
      'href',
      contact.linkedin,
    );
  });

  it('renderiza a foto do conteúdo com alt, largura e altura', () => {
    renderApp(path);

    const img = within(document.getElementById('sobre')!).getByRole('img');

    expect(img).toHaveAttribute('alt', pick(contact.photo.alt, lang));
    expect(img).toHaveAttribute('width', String(contact.photo.width));
    expect(img).toHaveAttribute('height', String(contact.photo.height));
  });
});

describe('currículo: ids, foto ausente, competência e impressão', () => {
  it('os ids das seções são os fixos que a T3.1 usa nos redirecionamentos', () => {
    expect(Object.values(RESUME_SECTION_IDS)).toEqual(ORDER);
  });

  it('sem foto, o "sobre" não tem <img>', () => {
    renderFixture({ ...real, contact: { ...contact, photo: undefined } });
    expect(within(document.getElementById('sobre')!).queryByRole('img')).toBeNull();
    expect(document.querySelector('img')).toBeNull();
  });

  it('sem reconhecimento, a seção e o item do índice não existem', () => {
    renderFixture({
      ...real,
      resume: {
        ...resume,
        featuredProjects: resume.featuredProjects.map((f) => ({ ...f, award: undefined })),
      },
    });
    expect(document.getElementById('reconhecimentos')).toBeNull();
    expect(screen.queryByRole('link', { name: /Reconhecimentos/ })).toBeNull();
  });

  it('competência sem ano mostra só o nome; com ano mostra o ano e a fonte', () => {
    renderApp('/curriculo');

    const skills = document.getElementById('competencias')!;
    const without = skillGroups.flatMap((g) => g.items).find((s) => s.since === undefined)!;
    const withYear = skillGroups.flatMap((g) => g.items).find((s) => s.since !== undefined)!;

    const name = skillName(without, 'pt');

    expect(without).toBeDefined();
    expect(within(skills).getByText(name).closest('li')!.textContent).toBe(name);
    expect(within(skills).getByText(skillName(withYear, 'pt')).closest('li')).toHaveTextContent(
      `desde ${withYear.since} (${pick(withYear.source!, 'pt')})`,
    );
  });

  it('spec 017: nome de competência bilíngue aparece no idioma da página, nunca o do outro', () => {
    const bilingual = skillGroups.flatMap((g) => g.items).filter((s) => typeof s.name !== 'string');

    expect(bilingual.length).toBeGreaterThan(0);

    for (const lang of ['pt', 'en'] as const) {
      const { unmount } = renderApp(lang === 'pt' ? '/curriculo' : '/en/resume');
      const skills = document.getElementById('competencias')!;
      const other = lang === 'pt' ? 'en' : 'pt';

      for (const skill of bilingual) {
        expect(within(skills).getByText(skillName(skill, lang))).toBeInTheDocument();
        expect(within(skills).queryByText(skillName(skill, other))).toBeNull();
      }
      unmount();
    }
  });

  it('o botão de imprimir chama window.print', async () => {
    const user = userEvent.setup();
    const print = vi.spyOn(window, 'print').mockImplementation(() => {});

    renderApp('/curriculo');
    await user.click(screen.getByRole('button', { name: 'Imprimir / salvar em PDF' }));
    expect(print).toHaveBeenCalledTimes(1);
    expect(screen.getByText(/Salvar como PDF/)).toBeInTheDocument();
    print.mockRestore();
  });
});
