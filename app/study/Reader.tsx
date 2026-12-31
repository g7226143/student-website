import type { Resource } from "./catalog";
import s from "./study.module.css";

export function Reader({ item }: { item: Resource }) {
  const lesson = item.lesson;
  if (!lesson) return null;
  const sections = {
    notes: (
      <>
        <h3>Worked examples</h3>
        {lesson.topics.map((topic) => (
          <div key={topic.title}>
            <h4>{topic.title}</h4>
            <p>{topic.note}</p>
            <p className={s.example}>{topic.example}</p>
          </div>
        ))}
      </>
    ),
    formulas: (
      <>
        <h3>Formula recap</h3>
        <p>
          Use n = 1 for the first term a. The difference is d and the ratio is
          r.
        </p>
        {lesson.topics.map((t) => (
          <div key={t.title}>
            {t.title}
            <div className={s.math}>{t.formula}</div>
          </div>
        ))}
      </>
    ),
    summary: (
      <>
        <h3>Chapter summary</h3>
        <p>{lesson.summary}</p>
      </>
    ),
    practice: (
      <>
        <h3>Practice</h3>
        {lesson.questions.map(([question, ...steps], i) => (
          <div key={question}>
            <strong>
              {i + 1}. {question}
            </strong>
            <details>
              <summary>Reveal answer</summary>
              <ol>
                {steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </details>
          </div>
        ))}
      </>
    ),
  };
  const first = item.id as keyof typeof sections;
  return (
    <div className={s.reader}>
      <p>
        {item.chapter} · {item.level} · {item.subject}
      </p>
      <div className={s.outline}>
        {lesson.topics.map((t, i) => (
          <span key={t.title}>
            0{i + 1} &nbsp; {t.title}
          </span>
        ))}
      </div>
      {sections[first]}
      {Object.entries(sections)
        .filter(([key]) => key !== first)
        .map(([key, content]) => (
          <details key={key}>
            <summary>
              {
                (
                  {
                    notes: "Notes & examples",
                    formulas: "Formula recap",
                    summary: "Chapter summary",
                    practice: "Practice questions",
                  } as Record<string, string>
                )[key]
              }
            </summary>
            <div className={s.reader}>{content}</div>
          </details>
        ))}
      <p>
        Original After Hours material aligned with the{" "}
        <a href={lesson.syllabus} target="_blank" rel="noreferrer">
          CBSE Class IX Mathematics syllabus, 2026–27 · Unit II ↗
        </a>
      </p>
    </div>
  );
}
