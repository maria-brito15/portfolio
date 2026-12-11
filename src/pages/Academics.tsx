import type { Lang } from '../types';
import type { ActivityRow, ContentActivitySources } from '../utils/academics';
import DocPage, { DocSection } from '../components/DocPage';
import Card from '../components/ui/Card';
import Chip from '../components/ui/Chip';
import DataTable, { type Column } from '../components/ui/DataTable';
import { academics as realAcademics } from '../content/academics.content';
import { experienceGroups as realExperienceGroups } from '../content/experiences.content';
import { projects as realProjects } from '../content/projects.content';
import type { ContentAcademics, ContentCourse } from '../content/schema/academics';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useLanguage } from '../i18n/LanguageContext';
import { Link } from '../router';
import { contentActivitiesByYear, semesterAverage, semestersDesc } from '../utils/academics';

// Acadêmico (spec 007, T2.3, FR-004, FR-005, FR-013). Só lê o conteúdo da 003; o texto de interface vem
// de `ui.ts`. A média vem só de `semesterAverage` (função pura); ausente é "—", nunca estimado.
export const ACADEMICS_SECTION_IDS = {
  programs: 'formacao-academica',
  timeline: 'trajetoria',
  years: 'por-ano',
  courses: 'disciplinas',
} as const;

export interface AcademicsContent extends ContentActivitySources {
  academics: ContentAcademics;
}

const realContent: AcademicsContent = {
  academics: realAcademics,
  projects: realProjects,
  experienceGroups: realExperienceGroups,
};

// Uma casa decimal; vírgula em PT e ponto em EN.
const formatAverage = (value: number, lang: Lang) =>
  lang === 'pt' ? value.toFixed(1).replace('.', ',') : value.toFixed(1);

export function AcademicsView({ content }: { content: AcademicsContent }) {
  const { lang, t } = useLanguage();
  const a = t.academics;
  const { academics } = content;
  const ids = ACADEMICS_SECTION_IDS;
  const showCourses = academics.semesters.length > 0;

  const sections = [
    { id: ids.programs, title: a.sections.programs },
    { id: ids.timeline, title: a.sections.timeline },
    { id: ids.years, title: a.sections.years },
    ...(showCourses ? [{ id: ids.courses, title: a.sections.courses }] : []),
  ];

  const programName = (id: string) =>
    academics.programs.find((p) => p.id === id)?.degree[lang] ?? '';

  const activityColumns: Column<ActivityRow>[] = [
    {
      key: 'activity',
      label: a.activityCols.activity,
      render: (row) => (
        <>
          {row.to ? <Link to={row.to}>{row.title}</Link> : <strong>{row.title}</strong>}
          {row.detail && <span className="doc-muted"> · {row.detail}</span>}
        </>
      ),
    },
    {
      key: 'type',
      label: a.activityCols.type,
      size: 'l',
      render: (row) => <Chip>{(a.kinds as Record<string, string>)[row.kind]}</Chip>,
    },
    { key: 'period', label: a.activityCols.period, size: 'm', className: 'doc-date' },
  ];

  // As quatro colunas aparecem sempre; ausente é "—" (Q-001). O comportamento antigo, que escondia a
  // coluna vazia, saiu (TD-008).
  const courseColumns: Column<ContentCourse>[] = [
    { key: 'name', label: a.courseCols.name, render: (course) => course.name[lang] },
    {
      key: 'hours',
      label: a.courseCols.hours,
      size: 's',
      render: (course) => (course.hours === undefined ? a.absent : String(course.hours)),
    },
    {
      key: 'modality',
      label: a.courseCols.modality,
      render: (course) => (course.modality ? a.modality[course.modality] : a.absent),
    },
    {
      key: 'grade',
      label: a.courseCols.grade,
      size: 'm',
      className: 'ac-grade',
      // Nota como medidor de 0 a 100 (spec 014, FR-004): a barra é decorativa, o número é o texto.
      render: (course) =>
        course.grade === undefined ? (
          a.absent
        ) : (
          <span className="grade-meter">
            <span className="grade-meter__bar" aria-hidden="true">
              <span className="grade-meter__fill" style={{ width: `${course.grade}%` }} />
            </span>
            <span className="grade-meter__value">{course.grade}</span>
          </span>
        ),
    },
  ];

  const rowsByYear = contentActivitiesByYear(academics, content, lang);

  return (
    <DocPage sections={sections}>
      <header className="doc-head">
        <h1>{a.title}</h1>
        <p className="doc-muted">{a.intro}</p>
      </header>

      <DocSection id={ids.programs} index={1} title={a.sections.programs}>
        <div className="ac-programs">
          {[...academics.programs].reverse().map((p) => (
            <Card as="article" key={p.id} className="ac-program">
              <span className="doc-date">
                {p.start}–{p.end}
              </span>
              <h3>{p.degree[lang]}</h3>
              <p className="doc-muted">{p.institution}</p>
              <p>{p.expected ? a.programOngoing(p.end) : a.programDone(p.end)}</p>
            </Card>
          ))}
        </div>
      </DocSection>

      <DocSection id={ids.timeline} index={2} title={a.sections.timeline}>
        <ol className="ac-timeline">
          {academics.timeline.map((m) => (
            <li key={m.year}>
              <strong>{m.year}</strong>
              <span>{m.label[lang]}</span>
            </li>
          ))}
        </ol>
      </DocSection>

      <DocSection id={ids.years} index={3} title={a.sections.years}>
        {rowsByYear.map((y) => (
          <div className="ac-year" key={y.year}>
            <h3 className="doc-group-title">{y.year}</h3>
            <DataTable columns={activityColumns} rows={y.rows} rowKey={(row) => row.key} stack />
          </div>
        ))}
        <p>
          <Link to="/curriculo">{a.resumeLink}</Link>
        </p>
      </DocSection>

      {showCourses && (
        <DocSection id={ids.courses} index={4} title={a.sections.courses} summary={a.gradeScale}>
          {semestersDesc(academics.semesters).map((s) => {
            const average = semesterAverage(s.courses);

            return (
              <div className="ac-year" key={s.id}>
                <DataTable
                  caption={
                    <>
                      {s.label[lang]}
                      <span className="ac-program-name"> · {programName(s.program)}</span>
                      {s.inProgress && <Chip tone="live">{a.inProgress}</Chip>}
                    </>
                  }
                  regionLabel={`${s.label[lang]} · ${programName(s.program)}`}
                  columns={courseColumns}
                  rows={s.courses}
                  rowKey={(course) => course.name.pt}
                  empty={s.inProgress ? a.emptySemester : a.closedSemesterNoCourses}
                  footer={
                    s.courses.length > 0 && !s.inProgress
                      ? a.average(
                          average === null ? a.absent : formatAverage(average, lang),
                          s.courses.length,
                        )
                      : null
                  }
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

  return <AcademicsView content={realContent} />;
}
