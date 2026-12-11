// Equivalência do terminal com as páginas (009, V-06, FR-006, TD-008): os dados vêm do mesmo conteúdo,
// todo link é rota da tabela ou canal do conteúdo, e só `sources.ts` importa conteúdo.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { academics } from '../content/academics.content';
import { contact } from '../content/contact.content';
import { projects } from '../content/projects.content';
import { resume } from '../content/resume.content';
import { pathInLang, routeById, routes } from '../data/routes';
import { ui } from '../i18n/ui';
import { LANGS, type Lang } from '../types';
import {
  academicSummary,
  contactChannels,
  menuRoutes,
  pageHref,
  profileLine,
  projectLines,
  resumeSummary,
} from './sources';

const LANG_LIST: readonly Lang[] = LANGS;

describe('sources.ts: equivalência com o conteúdo (V-06)', () => {
  it.each(LANG_LIST)('projetos (%s): mesmos nomes e mesma contagem do conteúdo', (lang) => {
    const lines = projectLines(lang);

    expect(lines).toHaveLength(projects.length);
    expect(lines.map((l) => l.name).sort()).toEqual(projects.map((p) => p.name[lang]).sort());
    expect(new Set(lines.map((l) => l.id))).toEqual(new Set(projects.map((p) => p.id)));
  });

  it('projetos: ano sem mês mostra só o ano; mês confirmado mostra mês e ano; nunca presume mês', () => {
    for (const lang of LANG_LIST) {
      for (const line of projectLines(lang)) {
        const project = projects.find((p) => p.id === line.id)!;

        // Spec 017: sem data mostra o texto de "sem data", nunca um ano.
        if (!project.start) {
          expect(line.date).toBe(ui[lang].terminal.undated);
        } else if (project.start.month === undefined) {
          expect(line.date).toBe(String(project.start.year));
        } else {
          expect(line.date).toMatch(new RegExp(`^[a-z]{3}/${project.start.year}$`));
        }
      }
    }
  });

  it('projetos: o ano mais recente vem primeiro', () => {
    const years = projectLines('pt').map((l) => Number(l.date.slice(-4)));

    expect(years).toEqual([...years].sort((a, b) => b - a));
  });

  it.each(LANG_LIST)('perfil (%s): nome do conteúdo e cargo no idioma', (lang) => {
    expect(profileLine(lang)).toBe(`${resume.name} · ${resume.headline[lang]}`);
  });

  it.each(LANG_LIST)('currículo (%s): primeira frase do sobre, curso atual e contagem', (lang) => {
    const summary = resumeSummary(lang);
    const first = resume.summary[0]![lang];

    expect(summary.about.length).toBeGreaterThan(0);
    expect(first.startsWith(summary.about)).toBe(true);
    expect(summary.about.endsWith('.')).toBe(true);
    expect(summary.skillAreaCount).toBe(resume.skillAreas.length);

    const inProgress = academics.semesters.find((s) => s.inProgress === true);
    const program = academics.programs.find((p) => p.id === inProgress?.program);

    expect(summary.currentProgram).toBe(program?.degree[lang]);
  });

  it.each(LANG_LIST)('acadêmico (%s): só campos que existem no conteúdo', (lang) => {
    const summary = academicSummary(lang);

    expect(summary).toHaveLength(academics.programs.length);

    for (const item of summary) {
      const program = academics.programs.find((p) => p.degree[lang] === item.degree)!;

      expect(program).toBeDefined();
      expect(item.institution).toBe(program.institution);
      expect(item.period).toBe(`${program.start}–${program.end}`);
      expect(item.expected).toBe(program.expected === true);
      // Nenhum campo fora do conteúdo (carga horária, modalidade, nota) chega ao resumo.
      expect(Object.keys(item).sort()).toEqual(
        ['current', 'degree', 'expected', 'institution', 'period'].sort(),
      );
    }

    expect(summary.filter((s) => s.current)).toHaveLength(1);
  });

  it('contato: e-mail, GitHub e LinkedIn do conteúdo, todos com https ou mailto', () => {
    const channels = contactChannels();

    expect(channels.map((c) => c.href)).toEqual([contact.email, contact.github, contact.linkedin]);
    expect(channels.map((c) => c.key)).toEqual(['E-mail', 'GitHub', 'LinkedIn']);
    expect(channels[0]!.value).toBe(contact.email.replace('mailto:', ''));

    for (const c of channels) expect(c.href).toMatch(/^(mailto:|https:\/\/)/);
  });
});

describe('sources.ts: rotas da tabela (V-06)', () => {
  it.each(LANG_LIST)('ls (%s): rotas com menu: true, por order, com href da tabela', (lang) => {
    const expected = routes
      .filter((r) => r.menu === true)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    const items = menuRoutes(lang);

    expect(items.map((i) => i.id)).toEqual(expected.map((r) => r.id));

    for (const item of items) {
      const route = routeById(item.id)!;

      expect(item.href).toBe(pathInLang(route.path, lang));
      expect(item.label).toBe(route.label[lang]);
      expect(item.desc).toBe(route.desc?.[lang]);
    }
  });

  it.each(LANG_LIST)('pageHref (%s): rota existente vale pathInLang; inexistente lança', (lang) => {
    for (const id of ['projetos', 'curriculo', 'academico', 'contato', 'home']) {
      expect(pageHref(id, lang)).toBe(pathInLang(routeById(id)!.path, lang));
    }

    expect(() => pageHref('trilhas', lang)).toThrow(/inexistente/);
  });

  it('o terminal nunca entra no ls (fora do menu)', () => {
    expect(menuRoutes('pt').map((i) => i.id)).not.toContain('terminal');
  });
});

function terminalProductionFiles(): { name: string; source: string }[] {
  const dir = join(process.cwd(), 'src', 'terminal');

  return readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isFile() && /\.tsx?$/.test(e.name))
    .filter((e) => !/\.test\.tsx?$/.test(e.name) && e.name !== 'sources.ts')
    .map((e) => ({ name: e.name, source: readFileSync(join(dir, e.name), 'utf8') }));
}

describe('varredura: só sources.ts lê o conteúdo (TD-008)', () => {
  it('nenhum arquivo de src/terminal/*.ts(x) (fora de sources.ts e testes) importa src/content', () => {
    const files = terminalProductionFiles();

    expect(files.length).toBeGreaterThan(5);

    const offenders = files
      .filter((f) =>
        /from\s*['"][^'"]*\/content\//.test(f.source.replace(/import type[^;]*;/g, '')),
      )
      .map((f) => f.name);

    expect(offenders).toEqual([]);
  });

  it('nenhum texto de conteúdo literal fora de sources.ts', () => {
    const literals = [
      resume.name,
      contact.email,
      contact.github,
      contact.linkedin,
      ...projects.flatMap((p) => [p.name.pt, p.name.en]),
      ...academics.programs.flatMap((p) => [p.degree.pt, p.degree.en, p.institution]),
      resume.headline.pt,
      resume.headline.en,
    ];

    for (const file of terminalProductionFiles()) {
      for (const text of literals) {
        // "Planoriza" e afins só valem como conteúdo; nomes curtos e comuns a comandos ficam de fora.
        if (text.length < 8) continue;

        expect(file.source.includes(text), `${file.name} contém "${text}"`).toBe(false);
      }
    }
  });

  it('caso negativo: a varredura acusa um import de conteúdo', () => {
    const source = "import { resume } from '../content/resume.content';";

    expect(/from\s*['"][^'"]*\/content\//.test(source)).toBe(true);
  });
});
