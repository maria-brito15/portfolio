// Leitura dos estudos de caso (spec 006, TD-009, design §5.3). Fica fora do registro de propósito:
// importa o arquivo do caso direto e nunca o `registry` nem o `zod`, para o chunk da página do caso
// levar só o texto e os componentes (TD-013). O registro valida o mesmo arquivo na suíte e no build.
// A página do projeto NÃO usa este módulo: o link dela vem do campo `caseStudy` do projeto (003).
import type { ContentCase } from './schema/case';
import { whatsappDispatcherCase } from './cases/whatsapp-dispatcher.content';

/** Todos os casos, na ordem em que foram escritos. Um caso novo entra aqui, no registro e em `routes.ts`. */
export const cases: readonly ContentCase[] = [whatsappDispatcherCase];

/** O caso de uma rota (`id` de `routes.ts`), ou `undefined`. */
export function caseByRoute(routeId: string): ContentCase | undefined {
  return cases.find((entry) => entry.route === routeId);
}

/** O caso de um projeto, ou `undefined` quando o projeto não tem caso (FR-006: é válido). */
export function caseByProject(projectId: string): ContentCase | undefined {
  return cases.find((entry) => entry.project === projectId);
}

/** O mínimo que a verificação precisa de um projeto, de uma rota e de um caso. */
export interface ConsistencyInput {
  cases: readonly Pick<ContentCase, 'id' | 'route' | 'project'>[];
  projects: readonly { id: string; caseStudy?: string }[];
  routes: readonly { id: string; path: string }[];
}

// Caminho (em PT) sob o qual vivem os estudos de caso: toda rota nele precisa de um caso.
export const CASE_PATH_PREFIX = '/estudos-de-caso/';

/**
 * Verificação entre arquivos (TD-009, V-08): o caso, o projeto e a rota contam a mesma história.
 * Devolve uma frase por problema (vazio = consistente). Pura: recebe os dados, não os lê.
 */
export function caseConsistencyProblems({ cases, projects, routes }: ConsistencyInput): string[] {
  const problems: string[] = [];
  const projectById = new Map(projects.map((project) => [project.id, project]));
  const routeById = new Map(routes.map((route) => [route.id, route]));
  const seenId = new Map<string, number>();
  const seenRoute = new Map<string, number>();

  cases.forEach((entry, index) => {
    const label = `caso "${entry.id}"`;

    for (const [kind, value, seen] of [
      ['id', entry.id, seenId],
      ['route', entry.route, seenRoute],
    ] as const) {
      const first = seen.get(value);

      if (first !== undefined) {
        problems.push(`${label}: ${kind} "${value}" repetido (já usado pelo caso ${first})`);
      } else {
        seen.set(value, index);
      }
    }

    const project = projectById.get(entry.project);
    const route = routeById.get(entry.route);

    if (!project) problems.push(`${label}: o projeto "${entry.project}" não existe`);
    if (!route) {
      problems.push(`${label}: a rota "${entry.route}" não existe em src/data/routes.ts`);

      return;
    }

    // O projeto pode não ter o campo (FR-006); se tiver, aponta para o endereço deste caso.
    if (project?.caseStudy !== undefined && project.caseStudy !== route.path) {
      problems.push(
        `${label}: o projeto "${project.id}" aponta para "${project.caseStudy}", mas o caso vive em "${route.path}"`,
      );
    }
  });

  const caseRoutes = new Set(cases.map((entry) => entry.route));

  for (const route of routes) {
    if (route.path.startsWith(CASE_PATH_PREFIX) && !caseRoutes.has(route.id)) {
      problems.push(`a rota "${route.id}" (${route.path}) é de estudo de caso e não tem caso`);
    }
  }

  // Todo projeto que aponta para um caso precisa de um caso naquele endereço, e o dele.
  for (const project of projects) {
    if (project.caseStudy === undefined) continue;

    const target = routes.find((route) => route.path === project.caseStudy);
    const owner = target && cases.find((entry) => entry.route === target.id);

    if (!owner) {
      problems.push(
        `o projeto "${project.id}" aponta para "${project.caseStudy}", que não tem caso`,
      );
    } else if (owner.project !== project.id) {
      problems.push(
        `o projeto "${project.id}" aponta para o caso "${owner.id}", que pertence ao projeto "${owner.project}"`,
      );
    }
  }

  return problems;
}

/**
 * Âncoras (`href="#x"`) que não apontam para nenhuma seção do caso no idioma (V-05, tabela
 * "Validação": âncora para seção inexistente é erro de verificação). O índice da página sai das
 * seções, então só uma âncora escrita à mão (ou de outro idioma) pode falhar aqui.
 */
export function missingAnchors(
  entry: Pick<ContentCase, 'sections'>,
  lang: 'pt' | 'en',
  hrefs: readonly string[],
): string[] {
  const ids = new Set(entry.sections.map((section) => section.id[lang]));

  return hrefs.filter((href) => !ids.has(href.replace(/^#/, '')));
}
