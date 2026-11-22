import {
  activitiesByYear,
  semesterAverage,
  semestersDesc,
  summarizeSemester,
  terseActivityPeriod,
  yearProgress,
} from './academics';
import { academics } from '../data/academics';
import { academics as content } from '../content/academics.content';
import { registry } from '../content/registry';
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

describe('yearProgress', () => {
  it('fica entre 0 e 100 e cresce com o tempo', () => {
    expect(yearProgress(2025, 2029, new Date(2024, 5, 1))).toBe(0);
    expect(yearProgress(2025, 2029, new Date(2031, 0, 1))).toBe(100);
    expect(yearProgress(2025, 2029, new Date(2027, 6, 2))).toBe(50);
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

describe('semesterAverage (spec 007, T1.3, TD-008)', () => {
  it('soma das notas lançadas ÷ quantidade, a uma casa', () => {
    expect(semesterAverage([{ grade: 80 }, { grade: 85 }])).toBe(82.5);
    expect(semesterAverage([{ grade: 90 }, { grade: 81 }, { grade: 84 }])).toBe(85);
  });

  it('.x5 arredonda para cima, sem erro de ponto flutuante', () => {
    // 1 + 2 + 2 = 5 / 3 = 1,666… -> 1,7; 4 notas somando 341 = 85,25 -> 85,3; 2 notas somando 1 = 0,5 -> 0,5
    expect(semesterAverage([{ grade: 1 }, { grade: 2 }, { grade: 2 }])).toBe(1.7);
    expect(semesterAverage([{ grade: 85 }, { grade: 85 }, { grade: 85 }, { grade: 86 }])).toBe(
      85.3,
    );
    expect(semesterAverage([{ grade: 0 }, { grade: 1 }])).toBe(0.5);
    expect(semesterAverage([{ grade: 100 }, { grade: 99 }, { grade: 99 }, { grade: 99 }])).toBe(
      99.3,
    );
    expect(semesterAverage([{ grade: 70 }, { grade: 71 }, { grade: 71 }, { grade: 71 }])).toBe(
      70.8,
    );
  });

  it('sem nota lançada é null, nunca 0; disciplina sem nota fica fora da média', () => {
    expect(semesterAverage([])).toBeNull();
    expect(semesterAverage([{}, { grade: undefined }, { grade: null }])).toBeNull();
    expect(semesterAverage([{ grade: 80 }, {}, { grade: 90 }])).toBe(85);
    expect(semesterAverage([{ grade: 0 }])).toBe(0);
  });

  it('sobre as notas reais do conteúdo: cada média é a calculada de forma independente (não digitada)', () => {
    for (const semester of content.semesters) {
      const grades = semester.courses.flatMap((c) => (c.grade === undefined ? [] : [c.grade]));
      const average = semesterAverage(semester.courses);

      if (grades.length === 0) {
        expect(average, semester.id).toBeNull();
        continue;
      }

      const exact = grades.reduce((a, b) => a + b, 0) / grades.length;

      expect(Math.abs((average as number) - exact), semester.id).toBeLessThanOrEqual(0.05);
    }
  });

  it('os três semestres concluídos dão 82,0; 85,4 e 71,8 (os valores do mockup) e o atual não tem média', () => {
    const byId = Object.fromEntries(
      content.semesters.map((s) => [s.id, semesterAverage(s.courses)]),
    );

    expect(byId).toEqual({ '2025-1': 82, '2025-2': 85.4, '2026-1': 71.8, '2026-2': null });
  });

  it('coincide com a média antiga do terminal (summarizeSemester): uma só verdade', () => {
    for (const semester of content.semesters) {
      const old = summarizeSemester(
        semester.courses.map((c) => ({ hours: c.hours, grade: c.grade ?? null })),
      );

      expect(semesterAverage(semester.courses), semester.id).toBe(old.average);
    }
  });
});

describe('varredura do conteúdo: notas e médias (Q-D3, FR-004)', () => {
  it('toda nota é inteiro de 0 a 100', () => {
    const grades = content.semesters.flatMap((s) =>
      s.courses.flatMap((c) => (c.grade === undefined ? [] : [c.grade])),
    );

    expect(grades.length).toBeGreaterThan(0);
    for (const grade of grades) {
      expect(Number.isInteger(grade)).toBe(true);
      expect(grade).toBeGreaterThanOrEqual(0);
      expect(grade).toBeLessThanOrEqual(100);
    }
  });

  it('nenhum campo average ou media existe em conteúdo nenhum', () => {
    const found: string[] = [];
    const walk = (value: unknown, path: string) => {
      if (Array.isArray(value)) value.forEach((v, i) => walk(v, path + '[' + i + ']'));
      else if (value && typeof value === 'object') {
        for (const [key, inner] of Object.entries(value)) {
          if (/^(average|avg|media|média)$/i.test(key)) found.push(path + '.' + key);
          walk(inner, path + '.' + key);
        }
      }
    };

    for (const entry of registry) walk(entry.data, entry.file);
    expect(found).toEqual([]);
  });
});
