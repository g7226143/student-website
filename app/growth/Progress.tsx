import { useState } from "react";
import { localDay, type Study } from "../study";
import { label } from "../planner/deadline";
import {
  bounds,
  consistency,
  periods,
  rate,
  summarize,
  type Period,
  type Target,
} from "./analytics";
import { Meter } from "./Badges";
import s from "./growth.module.css";
export function Progress({
  all,
  today,
  study,
}: {
  all: Target[];
  today: string;
  study: Study;
}) {
  const [period, set] = useState<Period>("This week");
  const summary = summarize(all, period, today);
  const { current, best, week } = consistency(all, today);
  const max = Math.max(1, ...week.map((d) => d.count));
  const within = bounds(period, today);
  const minutes = study.data.completed.reduce(
    (n, r) => (!r.sample && within(localDay(r.when)) ? n + r.minutes : n),
    0,
  );
  const unknown = all.filter((t) => t.done && !t.completedAt).length;
  const topics = all.filter((t) => t.kind === "topic" && within(t.scheduled));
  const finished = topics.filter((t) => t.done).length;
  return (
    <>
      <div className={s.tabs} role="group" aria-label="Personal period">
        {periods.map((k) => (
          <button key={k} aria-pressed={k === period} onClick={() => set(k)}>
            {k}
          </button>
        ))}
      </div>
      <section
        className={s.card + " " + s.overview}
        aria-label="Target progress"
      >
        <div className={s.between}>
          <h2>Scheduled targets</h2>
          <small>{period}</small>
        </div>
        <div className={s.between}>
          <div className={s.number}>
            {summary.done} <span>of {summary.planned}</span>
          </div>
          <strong className={s.percent}>
            {summary.planned ? summary.percent + "%" : "—"}
          </strong>
        </div>
        <Meter label="Scheduled targets completed" value={summary.percent} />
        <div className={s.between}>
          <p>
            {summary.planned
              ? summary.remaining + " remaining"
              : "No targets scheduled in this period."}
          </p>
          <a href="/planner">Open Planner ↗</a>
        </div>
        <div className={s.stats} aria-live="polite">
          <div>
            <strong>{summary.completed}</strong>
            <p>
              {period === "All time"
                ? "Finished overall"
                : "Finished " + period.toLowerCase()}
            </p>
          </div>
          <div>
            <strong>
              {topics.length - finished} / {finished}
            </strong>
            <p>Active / finished topics</p>
          </div>
          {minutes > 0 && (
            <div>
              <strong>{minutes}</strong>
              <p>Focus minutes</p>
            </div>
          )}
        </div>
        <p>
          Scheduled progress uses due dates. Finished targets use actual
          completion dates, including early or late work. A topic counts once,
          after its last block.
        </p>
        {unknown > 0 && (
          <p>
            {unknown} completed {unknown === 1 ? "target has" : "targets have"}{" "}
            no recorded finish date. Included in All time and scheduled status
            only.
          </p>
        )}
      </section>
      <section className={s.card}>
        <div className={s.between}>
          <h2>Last seven days</h2>
          <strong>{current}-day streak</strong>
        </div>
        <p>
          Targets finished · Best streak {best} {best === 1 ? "day" : "days"}
        </p>
        <div
          className={s.graph}
          role="group"
          aria-label="Daily targets completed in the past seven days"
        >
          {week.map((d) => (
            <div
              key={d.date}
              role="img"
              aria-label={
                label(d.date, true) + ", " + d.count + " targets completed"
              }
            >
              <b>{d.count}</b>
              <div className={s.column}>
                <span style={{ transform: "scaleY(" + d.count / max + ")" }} />
              </div>
              <small>{label(d.date).slice(0, 3)}</small>
            </div>
          ))}
        </div>
        {!week.some((d) => d.count) && (
          <p>No dated completions in the last seven days.</p>
        )}
      </section>
      <section className={s.card}>
        <h2>By subject</h2>
        <p>{period} · Completed / scheduled targets</p>
        {summary.subjects.length === 0 ? (
          <p>Subjects appear when you schedule a task or topic.</p>
        ) : (
          summary.subjects.map(([name, row]) => (
            <div key={name} className={s.subject}>
              <div className={s.between}>
                <strong>{name}</strong>
                <small>
                  {row.done} / {row.total}
                </small>
              </div>
              <Meter label={name} value={rate(row.done, row.total)} />
            </div>
          ))
        )}
      </section>
    </>
  );
}
