// Conteúdo real do catálogo (spec 005, T3.1 e T3.2): rubrica e entradas.
import { validateAll } from '../../scripts/contentValidator';
import { join } from 'node:path';
import { problemLine } from './schema/errors';
import { projectCatalog } from './projectCatalog.content';
import { projects } from './projects.content';
import { registry } from './registry';
import { rubric } from './rubric.content';

const deepStrings = (value: unknown): string[] =>
  typeof value === 'string'
    ? [value]
    : typeof value === 'object' && value !== null
      ? Object.values(value).flatMap(deepStrings)
      : [];

describe('rubrica real', () => {
  it('tem 4 critérios, com estes ids, PT e EN completos', () => {
    expect(rubric.criteria.map((c) => c.id)).toEqual([
      'code-clarity',
      'tests-verification',
      'a11y-performance',
      'real-use-impact',
    ]);
    for (const c of rubric.criteria) {
      expect(c.label.pt).not.toBe('');
      expect(c.label.en).not.toBe('');
    }
  });

  it('a regra tem {n} nos dois idiomas', () => {
    expect(rubric.rule.pt).toContain('{n}');
    expect(rubric.rule.en).toContain('{n}');
  });

  it('nenhuma descrição foi inventada: só a Duda escreve', () => {
    expect(rubric.criteria.some((c) => c.description !== undefined)).toBe(false);
  });
});

describe('entradas reais do catálogo', () => {
  it('uma por projeto, na ordem do conteúdo; ids publicados guardados (TD-004)', () => {
    expect(projectCatalog.map((e) => e.id)).toEqual(projects.map((p) => p.id));
    expect(projects.map((p) => p.id)).toEqual([
      'planoriza',
      'ecoshop',
      'portfolio',
      'whatsapp-dispatcher',
      'shorturl',
      'file-name-standardizer',
      // spec 011 (currículo de 2026-12-10)
      'juno',
      'sammy',
      'financeapp',
      'tutoria',
      'reciclaki',
      'expense-receipt',
      // spec 017 (projetos acadêmicos de 2026-12-11)
      'jogo-da-memoria',
      'gerenciamento-de-pessoas',
      'conta-bancaria',
      'chatapp',
    ]);
  });

  it('nenhum scores (ela ainda não avaliou) e nenhum campo vazio', () => {
    for (const entry of projectCatalog) {
      expect(entry).not.toHaveProperty('scores');
      expect(deepStrings(entry).filter((s) => s.trim() === '')).toEqual([]);
    }
  });

  it('o registro valida tudo sem problema', () => {
    const problems = validateAll(registry, {
      publicDir: join(process.cwd(), 'public'),
      contentDir: join(process.cwd(), 'src', 'content'),
    });

    expect(problems.map(problemLine)).toEqual([]);
  });
});
