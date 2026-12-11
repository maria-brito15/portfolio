import { catalogProjects } from '../catalog/projectView';
import { resume } from '../content/resume.content';
import { HOME } from './homeLayout';
import { homeNumbers, recentActivity } from './homeData';

// Spec 004: destaques iguais ao currículo, números calculados, atividade na ordem do catálogo.
describe('home (spec 004)', () => {
  it('os quatro destaques são os quatro primeiros "Projetos em destaque" do currículo (TD-002)', () => {
    const block = HOME.blocks.find((b) => b.id === 'projects');

    expect(block?.projects).toEqual(resume.featuredProjects.slice(0, 4).map((f) => f.project));
    for (const id of block!.projects!)
      expect(
        catalogProjects().some((p) => p.id === id),
        id,
      ).toBe(true);
  });

  it('números: contam o conteúdo e omitem o que é zero (FR-007, FR-008)', () => {
    const projects = catalogProjects();
    const numbers = homeNumbers(projects, 0, 0);

    expect(numbers).toEqual([
      { id: 'projects', value: projects.length },
      { id: 'cases', value: projects.filter((p) => p.caseStudy).length },
    ]);
    expect(homeNumbers(projects, 3, 1).map((n) => n.id)).toEqual([
      'projects',
      'cases',
      'films',
      'books',
    ]);
    expect(homeNumbers([], 0, 0)).toEqual([]);
  });

  it('atividade: até 5, do ano mais recente ao mais antigo, com a marca de ordem (FR-009)', () => {
    const items = recentActivity(catalogProjects());

    // Spec 017: sem data conta como o mais antigo (vai por último).
    const year = (i: number) => items[i]!.project.start?.year ?? -Infinity;

    expect(items.length).toBeLessThanOrEqual(5);
    for (let i = 1; i < items.length; i += 1) expect(year(i - 1)).toBeGreaterThanOrEqual(year(i));
    expect(items.every((i) => (i.kind === 'case') === Boolean(i.project.caseStudy))).toBe(true);
    expect(recentActivity(catalogProjects(), 2)).toHaveLength(2);
  });
});
