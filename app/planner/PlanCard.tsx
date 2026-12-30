import { useState } from "react";
import type { Planner } from "./usePlanner";
import { stats, type Plan, type Step, type Topic } from "./schedule";
import { countdown, duration, label } from "./deadline";
import { Icon } from "../Icon";
import s from "./planner.module.css";

export function Progress({ value }: { value: number }) {
  return (
    <div
      role="progressbar"
      aria-label="Completion"
      aria-valuenow={value}
      className={s.track}
    >
      <div style={{ transform: "scaleX(" + value / 100 + ")" }} />
    </div>
  );
}

export function Schedule({
  steps,
  topics,
  toggle,
}: {
  steps: Step[];
  topics: Topic[];
  toggle?: (index: number) => void;
}) {
  const [offset, move] = useState(0);
  const start = Math.min(
    offset,
    Math.max(0, Math.floor((steps.length - 1) / 8) * 8),
  );
  const titles = new Map(topics.map((t) => [t.id, t.title]));
  return (
    <div className={s.schedule}>
      {steps.slice(start, start + 8).map((step, j) => {
        const index = start + j;
        const title = titles.get(step.topic) || "Untitled topic";
        return (
          <div key={index}>
            {(!j ||
              step.date.slice(0, 7) !== steps[index - 1].date.slice(0, 7)) && (
              <strong>
                {new Date(step.date + "T12:00").toLocaleDateString("en-US", {
                  month: "long",
                  year: "numeric",
                })}
              </strong>
            )}
            <label className={s.line}>
              {toggle && (
                <input
                  aria-label={title + " · " + step.date}
                  type="checkbox"
                  checked={step.done}
                  onChange={() => toggle(index)}
                />
              )}
              <span className={s.grow}>
                {title}
                <small>{label(step.date)}</small>
              </span>
              <span>{duration(step.minutes)}</span>
            </label>
          </div>
        );
      })}
      {steps.length > 8 && (
        <div className={s.line}>
          <button
            type="button"
            disabled={!start}
            onClick={() => move(start - 8)}
          >
            Previous
          </button>
          <small>
            {start + 1}–{Math.min(start + 8, steps.length)} of {steps.length}
          </small>
          <button
            type="button"
            disabled={start + 8 >= steps.length}
            onClick={() => move(start + 8)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
export function Due({ plan, now }: { plan: Plan; now: number }) {
  const left = stats(plan).left;
  return (
    <span className={left && plan.due <= now ? s.warn : s.accent}>
      {countdown(plan.due, now, !left)}
    </span>
  );
}
export function PlanCard({
  plan,
  store,
  edit,
  today,
}: {
  plan: Plan;
  store: Planner;
  edit: () => void;
  today: string;
}) {
  const { percent, count, left } = stats(plan);
  const due = plan.steps.filter((t) => t.date === today && !t.done);
  return (
    <article className={s.card}>
      <div className={s.wrap}>
        <small>{plan.subject}</small>
        <Due plan={plan} now={store.now} />
      </div>
      <h2>{plan.name}</h2>
      <p>
        Due{" "}
        {new Date(plan.due).toLocaleString("en-US", {
          dateStyle: "medium",
          timeStyle: "short",
        })}{" "}
        · local time
      </p>
      <div className={s.wrap}>
        <strong>{percent}%</strong>
        <small>
          {count}/{plan.topics.length} topics · {duration(left)} left
        </small>
      </div>
      <Progress value={percent} />
      {due.length > 0 && (
        <p>
          Today ·{" "}
          {due
            .map((t) => plan.topics.find((x) => x.id === t.topic)?.title)
            .join(", ")}
        </p>
      )}
      <details>
        <summary>Milestones · {plan.steps.length} blocks</summary>
        <Schedule
          steps={plan.steps}
          topics={plan.topics}
          toggle={(i) => store.toggle(plan.id, i)}
        />
      </details>
      <div className={s.line}>
        <button onClick={edit}>
          <Icon name="edit" /> Edit plan
        </button>
        <button
          onClick={() => {
            if (confirm("Delete this plan and all its study blocks?"))
              store.remove(plan.id);
          }}
        >
          Delete plan
        </button>
      </div>
    </article>
  );
}
