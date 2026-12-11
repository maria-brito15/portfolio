// Registro explícito: liga cada arquivo de conteúdo ao seu schema (design TD-002).
// Explícito (e não `import.meta.glob`) porque o `vite.config.ts` o importa direto, e lá não há glob.
// Um `*.content.ts` que existe no disco e não está aqui é problema de verificação (EC-10).
import type { ZodType } from 'zod';
import { whatsappDispatcherCase } from './cases/whatsapp-dispatcher.content';
import { books } from './books.content';
import { credits } from './credits.content';
import { academics } from './academics.content';
import { contact } from './contact.content';
import { experienceGroups } from './experiences.content';
import { films } from './films.content';
import { now } from './now.content';
import { about } from './about.content';
import { projectCatalog } from './projectCatalog.content';
import { projects } from './projects.content';
import { resume } from './resume.content';
import { rubric } from './rubric.content';
import { BooksSchema } from './schema/book';
import { CreditsSchema } from './schema/credits';
import { AcademicsSchema } from './schema/academics';
import { makeCaseSchema } from './schema/case';
import { ContactSchema } from './schema/contact';
import { ExperienceGroupsSchema } from './schema/experience';
import { FilmsSchema } from './schema/film';
import { NowSchema, UsesSchema } from './schema/now';
import { AboutSchema } from './schema/about';
import { ProjectsSchema } from './schema/project';
import { makeProjectCatalogSchema } from './schema/projectCatalog';
import { ResumeSchema } from './schema/resume';
import { RubricSchema } from './schema/rubric';
import { SkillGroupsSchema } from './schema/skills';
import { skillGroups } from './skills.content';
import { uses } from './uses.content';

export interface RegistryEntry {
  /** Caminho relativo à raiz do projeto, com `/`: `src/content/exemplo.content.ts`. */
  file: string;
  schema: ZodType;
  data: unknown;
}

export const registry: RegistryEntry[] = [
  { file: 'src/content/credits.content.ts', schema: CreditsSchema, data: credits },
  { file: 'src/content/projects.content.ts', schema: ProjectsSchema, data: projects },
  {
    file: 'src/content/experiences.content.ts',
    schema: ExperienceGroupsSchema,
    data: experienceGroups,
  },
  { file: 'src/content/academics.content.ts', schema: AcademicsSchema, data: academics },
  { file: 'src/content/skills.content.ts', schema: SkillGroupsSchema, data: skillGroups },
  { file: 'src/content/resume.content.ts', schema: ResumeSchema, data: resume },
  { file: 'src/content/contact.content.ts', schema: ContactSchema, data: contact },
  { file: 'src/content/now.content.ts', schema: NowSchema, data: now },
  { file: 'src/content/uses.content.ts', schema: UsesSchema, data: uses },
  // 016 v2, D-113: a página "Sobre mim".
  { file: 'src/content/about.content.ts', schema: AboutSchema, data: about },
  // Spec 005: a rubrica e a entrada do catálogo. A fábrica recebe os ids lidos dos outros arquivos,
  // então a regra "entre arquivos" fica no dado.
  { file: 'src/content/rubric.content.ts', schema: RubricSchema, data: rubric },
  {
    file: 'src/content/projectCatalog.content.ts',
    schema: makeProjectCatalogSchema({
      projectIds: projects.map((project) => project.id),
      criteriaIds: rubric.criteria.map((criterion) => criterion.id),
    }),
    data: projectCatalog,
  },
  // Spec 006: o estudo de caso. A fábrica recebe os ids dos projetos lidos de outro arquivo, então a
  // regra "o projeto existe" fica no dado. Um caso novo ganha uma entrada aqui (e em `routes.ts`).
  {
    file: 'src/content/cases/whatsapp-dispatcher.content.ts',
    schema: makeCaseSchema({ projectIds: projects.map((project) => project.id) }),
    data: whatsappDispatcherCase,
  },
  // Spec 008: as prateleiras de filmes e livros. A regra entre itens (slug, letterboxdUri,
  // colchetesPermitidos, marcador de exemplo) é da fábrica da prateleira.
  { file: 'src/content/films.content.ts', schema: FilmsSchema, data: films },
  { file: 'src/content/books.content.ts', schema: BooksSchema, data: books },
];
