import {
  activitiesByYear,
  semesterAverage,
  semestersDesc,
  summarizeSemester,
  terseActivityPeriod,
  contentActivitiesByYear,
} from './academics';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { academics } from '../data/academics';
import { academics as contentAcademics } from '../content/academics.content';
import { projects as contentProjects } from '../content/projects.content';
import { experienceGroups as contentGroups } from '../content/experiences.content';
import { projects } from '../data/projects';
import { experienceGroups } from '../data/experiences';

describe('summarizeSemester', () => {
  it('soma a carga horária e calcula a média só das notas lançadas', () => {
    const result = summarizeSemester([
      { hours: 80, grade: 90 },
      { hours: 60, grade: 81 },
      { hours: 40, grade: null },
    ]);

    expect(result).toEqual({ done: 140, total: 180, average: 85.5 });
  });

  it('sem notas, a média é nula', () => {
    expect(summarizeSemester([{ hours: 60, grade: null }])).toEqual({
      done: 0,
      total: 60,
      average: null,
    });
  });
});

describe('activitiesByYear', () => {
  const years = activitiesByYear(academics, { projects, experienceGroups }, 'pt');

  it('lista os anos do mais recente ao mais antigo', () => {
    expect(years.map((y) => y.year)).toEqual([2026, 2025]);
  });
  it('ordena cada ano do mais recente ao mais antigo, sem mês por último', () => {
    expect(years[0].rows.map((r) => r.period)).toEqual([
      '02/2026',
      '01/2026',
      '01/2026',
      '2º semestre de 2026 – em andamento',
    ]);
    expect(years[1].rows.map((r) => r.period)).toEqual([
      '02/2025',
      '02/2025',
      '01/2025',
      '01/2025',
    ]);
  });
  it('cada item fica no ano em que a data diz que ele pertence', () => {
    for (const y of years) for (const r of y.rows) expect(r.date.year).toBe(y.year);
  });
});

describe('contentActivitiesByYear (conteúdo da 003)', () => {
  const sources = { projects: contentProjects, experienceGroups: contentGroups };

  it('dá as mesmas linhas, na mesma ordem, que a versão sobre os dados antigos', () => {
    for (const lang of ['pt', 'en'] as const) {
      const novo = contentActivitiesByYear(contentAcademics, sources, lang);
      const antigo = activitiesByYear(academics, { projects, experienceGroups }, lang);

      expect(novo.map((y) => y.year)).toEqual(antigo.map((y) => y.year));
      for (const [i, y] of novo.entries()) {
        const pick = (r: { key: string; period: string; title: string; kind: string }) =>
          `${r.key}|${r.period}|${r.title}|${r.kind}`;

        // Spec 011 (2026-12-10): o WebTech mudou de propósito (período e papel do currículo atual);
        // a equivalência com o dado antigo vale para o resto.
        const same = (r: { key: string }) => r.key !== 'webtech';

        expect(y.rows.filter(same).map(pick)).toEqual(antigo[i].rows.filter(same).map(pick));
      }
    }
  });
  it('descarta referência inexistente', () => {
    const rows = contentActivitiesByYear(
      { years: [{ year: 2026, items: [{ kind: 'project', id: 'nao-existe' }] }] },
      sources,
      'pt',
    );

    expect(rows).toEqual([{ year: 2026, rows: [] }]);
  });
});

describe('terseActivityPeriod', () => {
  it('período curto (data ou rótulo por extenso) passa direto', () => {
    expect(terseActivityPeriod({ date: { year: 2026, month: 2 }, period: '02/2026' })).toBe(
      '02/2026',
    );
    expect(terseActivityPeriod({ date: { year: 2026, month: 10 }, period: 'out/2026' })).toBe(
      'out/2026',
    );
  });
  it('período longo (texto livre, ex. "em andamento") vira só a data: não cabe nas colunas estreitas do terminal', () => {
    const row = {
      date: { year: 2026 },
      period: '2º semestre de 2026 – em andamento',
    };

    expect(terseActivityPeriod(row)).toBe('2026');
  });
});

describe('semestersDesc', () => {
  it('ordena os semestres do mais recente ao mais antigo', () => {
    expect(semestersDesc(academics.semesters).map((s) => s.id)).toEqual([
      '2026-2',
      '2026-1',
      '2025-2',
      '2025-1',
    ]);
  });
});

describe('semesterAverage', () => {
  // Spec 017: semestre concluído sem disciplinas informadas (02/2026) não tem média.
  const closed = contentAcademics.semesters.filter((s) => !s.inProgress && s.courses.length > 0);
  // Expectativa calculada por fora da função, em ponto flutuante, sobre as notas reais.
  const expected = (grades: number[]) =>
    Math.round((grades.reduce((a, g) => a + g, 0) / grades.length) * 10) / 10;

  it('média de cada semestre concluído = soma das notas ÷ quantidade, calculada sobre o conteúdo', () => {
    expect(closed.length).toBeGreaterThan(0);
    for (const s of closed) {
      const grades = s.courses.map((c) => c.grade).filter((g): g is number => g !== undefined);

      expect(semesterAverage(s.courses)).toBe(expected(grades));
    }
  });
  it('bate com os valores do mockup (82,0; 85,4; 71,8) para 2025-1, 2025-2 e 2026-1', () => {
    const byId = (id: string) =>
      semesterAverage(contentAcademics.semesters.find((s) => s.id === id)!.courses);

    expect([byId('2025-1'), byId('2025-2'), byId('2026-1')]).toEqual([82, 85.4, 71.8]);
  });
  it('.x5 arredonda para cima', () => {
    expect(semesterAverage([{ grade: 85 }, { grade: 86 }])).toBe(85.5);
    // 1/8 = 0,125 -> 0,1 ; 1+2 = 1,5 ; 1/4 = 0,25 -> 0,3
    expect(
      semesterAverage([
        { grade: 1 },
        { grade: 0 },
        { grade: 0 },
        { grade: 0 },
        { grade: 0 },
        { grade: 0 },
        { grade: 0 },
        { grade: 0 },
      ]),
    ).toBe(0.1);
    expect(semesterAverage([{ grade: 1 }, { grade: 2 }])).toBe(1.5);
    expect(semesterAverage([{ grade: 0 }, { grade: 1 }, { grade: 0 }, { grade: 0 }])).toBe(0.3);
  });
  it('sem nota é null, nunca 0', () => {
    expect(semesterAverage([])).toBeNull();
    expect(semesterAverage([{ grade: null }, { grade: null }])).toBeNull();
    expect(
      semesterAverage(contentAcademics.semesters.find((s) => s.inProgress)!.courses),
    ).toBeNull();
  });
  it('disciplina sem nota fica fora da média', () => {
    expect(semesterAverage([{ grade: 90 }, { grade: null }, { grade: 80 }])).toBe(85);
  });
  it('coincide com a média do terminal (summarizeSemester): uma verdade só', () => {
    for (const s of academics.semesters) {
      expect(semesterAverage(s.courses)).toBe(summarizeSemester(s.courses).average);
    }
  });
});

describe('varredura do conteúdo da 003 (Q-D3, FR-004)', () => {
  it('toda grade é inteiro de 0 a 100', () => {
    const grades = contentAcademics.semesters.flatMap((s) => s.courses.map((c) => c.grade));

    for (const g of grades) {
      if (g === undefined) continue;
      expect(Number.isInteger(g)).toBe(true);
      expect(g).toBeGreaterThanOrEqual(0);
      expect(g).toBeLessThanOrEqual(100);
    }
  });
  it('nenhum campo average ou media existe em arquivo de conteúdo', () => {
    const dir = join(process.cwd(), 'src', 'content');
    const files = readdirSync(dir).filter((f) => f.endsWith('.content.ts'));

    expect(files.length).toBeGreaterThan(0);
    for (const f of files) {
      expect(readFileSync(join(dir, f), 'utf8')).not.toMatch(/\b(average|media)\s*:/);
    }
  });
});
