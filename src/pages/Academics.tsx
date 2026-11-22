import type { ContentAcademics, ContentCourse } from '../content/schema/academics';
import type { ContentExperienceGroup } from '../content/schema/experience';
import type { ContentProject } from '../content/schema/project';
import { academics } from '../content/academics.content';
import { experienceGroups } from '../content/experiences.content';
import { projects } from '../content/projects.content';
import { equivalentPath, routeById } from '../data/routes';
import DocPage, { DocSection } from '../components/DocPage';
import Card from '../components/ui/Card';
import Chip from '../components/ui/Chip';
import DataTable, { type Column } from '../components/ui/DataTable';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useLanguage } from '../i18n/LanguageContext';
import { academicsText } from '../i18n/academicsText';
import { Link } from '../router';
import { yearActivities, type YearActivity } from '../utils/academicYears';
import { semesterAverage } from '../utils/academics';

// Acadêmico (spec 007, FR-004, FR-005, TD-008, Q-D3). Lê só o conteúdo da 003. A média do semestre vem da
// função pura `semesterAverage` (nunca digitada); dado ausente (horas, modalidade, nota) mostra "—" e
// nunca é estimado; as colunas Horas, Modalidade e Nota aparecem sempre. Os ids das seções são os que o
// terminal usa como âncora.
export interface AcademicsData {
  academics: ContentAcademics;
  projects: ContentProject[];
  experienceGroups: ContentExperienceGroup[];
}

const DASH = '—';

export function AcademicsView({ data }: { data: AcademicsData }) {
  const { lang } = useLanguage();
  const text = academicsText[lang];
  const projectRoute = routeById('projeto');
  const resumeRoute = routeById('curriculo');
  const content = data.academics;
  const programName = (id: string) =>
    content.programs.find((program) => program.id === id)?.degree[lang] ?? '';
  // Semestres do mais recente ao mais antigo: o id `AAAA-N` ordena como texto.
  const semesters = [...content.semesters].sort((a, b) => b.id.localeCompare(a.id));
  const showCourses = semesters.length > 0;

  const sections = [
    { id: 'formacao-academica', title: text.sections.programs },
    { id: 'trajetoria', title: text.sections.path },
    { id: 'por-ano', title: text.sections.years },
    ...(showCourses ? [{ id: 'disciplinas', title: text.sections.courses }] : []),
  ];

  const activityColumns: Column<YearActivity>[] = [
    {
      key: 'activity',
      label: text.cols.activity,
      render: (row) => (
        <>
          {row.projectId && projectRoute ? (
            <Link to={equivalentPath(projectRoute, lang, row.projectId)}>{row.title}</Link>
          ) : (
            <strong>{row.title}</strong>
          )}
          {row.detail && <span className="doc-muted"> · {row.detail}</span>}
        </>
      ),
    },
    {
      key: 'type',
      label: text.cols.type,
      size: 'l',
      render: (row) => <Chip>{row.kind === 'project' ? text.kinds.project : row.kindLabel}</Chip>,
    },
    { key: 'period', label: text.cols.period, size: 'm', className: 'doc-date' },
  ];

  const courseColumns: Column<ContentCourse>[] = [
    { key: 'name', label: text.courseCols.name, render: (course) => course.name[lang] },
    {
      key: 'hours',
      label: text.courseCols.hours,
      size: 's',
      render: (course) => (course.hours === undefined ? DASH : String(course.hours)),
    },
    {
      key: 'modality',
      label: text.courseCols.modality,
      render: (course) => (course.modality ? text.modality[course.modality] : DASH),
    },
    {
      key: 'grade',
      label: text.courseCols.grade,
      size: 's',
      className: 'ac-grade',
      render: (course) => (course.grade === undefined ? DASH : String(course.grade)),
    },
  ];

  const averageText = (courses: ContentCourse[]) => {
    const average = semesterAverage(courses);
    const shown = average === null ? DASH : average.toFixed(1).replace('.', text.decimal);

    return text.average(shown, courses.length);
  };

  return (
    <DocPage sections={sections}>
      <header className="doc-head">
        <h1>{text.title}</h1>
        <p className="doc-muted">{text.intro}</p>
      </header>

      <DocSection id="formacao-academica" index={1} title={text.sections.programs}>
        <div className="ac-programs">
          {[...content.programs].reverse().map((program) => (
            <Card as="article" key={program.id as string} className="ac-program">
              <span className="doc-date">
                {program.start}–{program.end}
              </span>
              <h3>{program.degree[lang]}</h3>
              <p className="doc-muted">{program.institution}</p>
              <p className="ac-state">
                {program.expected ? text.ongoing(program.end) : text.studied(program.end)}
              </p>
            </Card>
          ))}
        </div>
      </DocSection>

      <DocSection id="trajetoria" index={2} title={text.sections.path}>
        <ol className="ac-timeline">
          {[...content.timeline]
            .sort((a, b) => a.year - b.year)
            .map((mark) => (
              <li key={`${mark.year}-${mark.label.pt}`}>
                <strong>{mark.year}</strong>
                <span>{mark.label[lang]}</span>
              </li>
            ))}
        </ol>
      </DocSection>

      <DocSection id="por-ano" index={3} title={text.sections.years}>
        {yearActivities(content.years, data, lang).map((year) => (
          <div className="ac-year" key={year.year}>
            <h3 className="doc-group-title">{year.year}</h3>
            <DataTable
              columns={activityColumns}
              rows={year.rows}
              rowKey={(row) => row.key}
              stack
              caption={`${text.sections.years}: ${year.year}`}
            />
          </div>
        ))}
        <p>
          <Link to={resumeRoute ? equivalentPath(resumeRoute, lang) : '/curriculo'}>
            {text.resume}
          </Link>
        </p>
      </DocSection>

      {showCourses && (
        <DocSection id="disciplinas" index={4} title={text.sections.courses}>
          <p className="doc-muted ac-scale">{text.scale}</p>
          {semesters.map((semester) => {
            const program = programName(semester.program as string);
            const empty = semester.courses.length === 0;
            let footer: string | null = null;

            if (semester.inProgress) footer = empty ? text.inProgressNote : null;
            else if (!empty) footer = averageText(semester.courses);

            return (
              <div className="ac-year" key={semester.id}>
                <h3 className="doc-group-title">
                  {semester.label[lang]}
                  <span className="ac-program-name">{program}</span>
                  {semester.inProgress && <Chip tone="live">{text.inProgress}</Chip>}
                </h3>
                <DataTable
                  columns={courseColumns}
                  rows={semester.courses}
                  rowKey={(course) => course.name.pt}
                  empty={semester.inProgress ? undefined : text.emptySemester}
                  footer={footer}
                  caption={text.captionOf(semester.label[lang], program)}
                />
              </div>
            );
          })}
        </DocSection>
      )}
    </DocPage>
  );
}

export default function Academics() {
  useDocumentMeta('academico');

  return <AcademicsView data={{ academics, projects, experienceGroups }} />;
}
