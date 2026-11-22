import { CaseHeader } from '../components/case/CaseHeader';
import { CaseIndex } from '../components/case/CaseIndex';
import { CaseScope } from '../components/case/CaseScope';
import { CaseSection } from '../components/case/CaseSection';
import { caseByRoute } from '../content/cases';
import { equivalentPath, findPageByPath, routeById } from '../data/routes';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useLanguage } from '../i18n/LanguageContext';
import { caseText } from '../i18n/caseText';
import { Link, useRouter } from '../router';
import '../styles/case-study.css';

// Estudo de caso (spec 006, TD-009, TD-013): lê o caso da rota e só monta a página. Todo texto vem
// do dado (`src/content/cases/*.content.ts`, PT e EN) ou de `caseText` (interface). Importa o caso
// por `content/cases`, sem o registro de conteúdo nem a biblioteca de validação, para o chunk da
// rota levar só o texto e os componentes. Ordem do DOM (FR-005, leitor de tela, teclado): voltar, cabeçalho, escopo,
// índice, artigo, botões finais; em tela larga o CSS põe o índice numa coluna lateral.
export default function CaseStudy() {
  const { lang } = useLanguage();
  const { path } = useRouter();
  const route = findPageByPath(path);
  const data = route ? caseByRoute(route.id) : undefined;

  useDocumentMeta(route?.id ?? 'whatsapp-dispatcher');

  // Sem caso para o endereço (nunca acontece: o teste de consistência liga cada rota de caso a um caso).
  if (!data) return null;

  const text = caseText[lang];
  const projects = routeById('projetos');
  const contact = routeById('contato');
  const projectsPath = projects ? equivalentPath(projects, lang) : '/projetos';
  const contactPath = contact ? equivalentPath(contact, lang) : '/contato';

  return (
    <div className="case-shell">
      <Link to={projectsPath} className="case-back">
        {text.back}
      </Link>
      <CaseHeader data={data} lang={lang} />
      <CaseScope data={data} lang={lang} />
      <CaseIndex sections={data.sections} lang={lang} />
      <article className="case-body">
        {data.sections.map((section) => (
          <CaseSection
            key={section.id[lang]}
            section={section}
            decisions={data.decisions}
            lang={lang}
          />
        ))}
      </article>
      <div className="case-ctas">
        <Link to={projectsPath} className="btn-o">
          {text.back}
        </Link>{' '}
        <Link to={contactPath} className="btn">
          {text.talk}
        </Link>
      </div>
    </div>
  );
}
