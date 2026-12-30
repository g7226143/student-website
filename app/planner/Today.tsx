import { useState } from "react";
import { taskId, localDay, type Study, type Task } from "../study";
import { Sheet } from "../community/Sheet";
import c from "../community/community.module.css";
import { Icon } from "../Icon";
import { Progress } from "./PlanCard";
import { label, shift, duration } from "./deadline";
import type { Planner } from "./usePlanner";
import s from "./planner.module.css";

export function daily(study: Study, store: Planner, date: string) {
  const todayFallback = localDay(store.now);
  const tasks = study.data.tasks.flatMap((t, i) =>
    (t.date ?? todayFallback) === date
      ? [{ ...t, index: i, plan: "", goal: "" }]
      : [],
  );
  const blocks = store.plans.flatMap((p) =>
    p.steps.flatMap((b, i) =>
      b.date === date
        ? [
            {
              ...b,
              title: p.topics.find((t) => t.id === b.topic)!.title,
              subject: p.subject,
              index: i,
              plan: p.id,
              goal: p.name,
            },
          ]
        : [],
    ),
  );
  const list: (Task & { index: number; plan: string; goal: string })[] = [
    ...tasks,
    ...blocks,
  ];
  list.sort((a, b) => (a.time || "99").localeCompare(b.time || "99"));
  return {
    list,
    done: list.filter((t) => t.done).length,
    minutes: list.reduce((sum, t) => sum + (t.unestimated ? 0 : t.minutes), 0),
  };
}
export type Day = ReturnType<typeof daily>;
export function Today({
  day,
  study,
  store,
  date,
  choose,
  today,
  edit,
  focus,
}: {
  day: Day;
  study: Study;
  store: Planner;
  date: string;
  choose: (d: string) => void;
  today: string;
  edit: (i: number) => void;
  focus: () => void;
}) {
  const { list, done, minutes } = day;
  const { tasks, session } = study.data;
  const monday = shift(date, -((new Date(date + "T12:00").getDay() + 6) % 7));
  return (
    <>
      <div className={s.card}>
        <div className={s.wrap}>
          <h2>{label(date, true)}</h2>
          <div className={s.line}>
            <button
              disabled={date < "0001-01-15"}
              aria-label="Previous week"
              onClick={() => choose(shift(date, -7))}
            >
              ‹
            </button>
            <button aria-label="Return to today" onClick={() => choose(today)}>
              Today
            </button>
            <button
              disabled={date > "9999-12-17"}
              aria-label="Next week"
              onClick={() => choose(shift(date, 7))}
            >
              ›
            </button>
          </div>
        </div>
        <div className={s.week}>
          {Array.from({ length: 7 }, (_, i) => {
            const d = shift(monday, i);
            return (
              <button
                key={d}
                aria-label={label(d, true)}
                aria-pressed={date === d}
                onClick={() => choose(d)}
              >
                <small>{label(d).slice(0, 3)}</small>
                {Number(d.slice(-2))}
              </button>
            );
          })}
        </div>
        <div className={s.wrap}>
          <strong>
            {done} of {list.length} complete
          </strong>
          <small>
            {minutes ? duration(minutes) + " planned" : "No time estimated"}
          </small>
        </div>
        <Progress value={list.length ? (done / list.length) * 100 : 0} />
      </div>
      <div className={s.wrap}>
        <h2>Study blocks</h2>
        <input
          type="date"
          aria-label="View date"
          min="0001-01-08"
          max="9999-12-24"
          value={date}
          onChange={(e) => {
            if (e.target.value && e.target.validity.valid)
              choose(e.target.value);
          }}
        />
      </div>
      {!list.length && (
        <div className={s.card}>
          <h2>A clear day</h2>
          <p>Add a task or schedule a topic from Custom plans.</p>
          <button onClick={() => edit(-1)}>Add a task</button>
        </div>
      )}
      {list.map((t) => {
        const active = !t.plan && session?.task === t.index;
        return (
          <div className={s.row} key={(t.plan || "daily") + t.index}>
            <label className={s.check}>
              <input
                type="checkbox"
                checked={t.done}
                disabled={active}
                onChange={() => {
                  if (t.plan) store.toggle(t.plan, t.index);
                  else
                    study.set({
                      ...study.data,
                      tasks: tasks.map((v, j) =>
                        j === t.index
                          ? {
                              ...v,
                              done: !v.done,
                              completedAt: v.done ? undefined : Date.now(),
                            }
                          : v,
                      ),
                    });
                }}
              />
              <span>
                <strong>{t.title}</strong>
                <small>
                  {[
                    t.time,
                    t.subject,
                    t.goal,
                    t.unestimated ? null : duration(t.minutes),
                    active ? "In session" : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </small>
              </span>
            </label>
            {t.priority && t.priority !== "Normal" && (
              <small className={t.priority === "High" ? s.warn : s.accent}>
                {t.priority}
              </small>
            )}
            {!t.plan && !t.done && !session && (
              <button
                aria-label={"Start " + t.minutes + " minutes · " + t.title}
                title={"Study for " + t.minutes + " minutes"}
                onClick={() => {
                  study.start(t.index);
                  focus();
                }}
              >
                <Icon name="play" />
              </button>
            )}
            {!t.plan && !active && (
              <button
                aria-label={"Edit " + t.title}
                onClick={() => edit(t.index)}
              >
                <Icon name="edit" />
              </button>
            )}
            {t.plan && <Icon name="calendar" />}
          </div>
        );
      })}
    </>
  );
}

export function TaskEditor({
  index,
  study,
  date,
  close,
  choose,
}: {
  index: number;
  study: Study;
  date: string;
  close: () => void;
  choose: (d: string) => void;
}) {
  const { tasks, session } = study.data,
    t = tasks[index];
  const [item, set] = useState<Task>(
    t ?? {
      id: taskId(),
      title: "",
      minutes: 25,
      done: false,
      date,
      unestimated: true,
      priority: "Normal",
    },
  );
  const patch = (change: Partial<Task>) => set({ ...item, ...change });
  function remove() {
    if (!confirm("Delete this task?")) return;
    study.set({
      ...study.data,
      tasks: tasks.filter((_, i) => i !== index),
      session:
        session && session.task > index
          ? { ...session, task: session.task - 1 }
          : session,
    });
    close();
  }
  return (
    <Sheet title={t ? "Edit task" : "Add task"} close={close}>
      <form
        className={c.compose + " " + s.editor}
        onSubmit={(e) => {
          e.preventDefault();
          study.set({
            ...study.data,
            tasks: t
              ? tasks.map((v, i) => (index === i ? item : v))
              : [...tasks, item],
          });
          choose(item.date!);
          close();
        }}
      >
        <label>
          Task title
          <input
            required
            pattern=".*\S.*"
            maxLength={100}
            value={item.title}
            onChange={(e) => patch({ title: e.target.value })}
            placeholder="Review chapter four"
          />
        </label>
        <label>
          Subject
          <input
            maxLength={60}
            value={item.subject || ""}
            onChange={(e) => patch({ subject: e.target.value })}
            placeholder="Physics"
          />
        </label>
        <div className={s.pair}>
          <label>
            Date
            <input
              type="date"
              required
              min="0001-01-08"
              max="9999-12-24"
              value={item.date}
              onChange={(e) => patch({ date: e.target.value })}
            />
          </label>
          <label>
            Time
            <input
              type="time"
              value={item.time || ""}
              onChange={(e) => patch({ time: e.target.value })}
            />
          </label>
        </div>
        <div className={s.pair}>
          <label>
            Estimated minutes
            <input
              type="number"
              min="1"
              max="1440"
              placeholder="Optional"
              value={item.unestimated ? "" : item.minutes || ""}
              onChange={(e) =>
                patch({
                  unestimated: !e.target.value,
                  minutes: e.target.value ? Number(e.target.value) : 25,
                })
              }
            />
          </label>
          <label>
            Priority
            <select
              value={item.priority || "Normal"}
              onChange={(e) =>
                patch({ priority: e.target.value as Task["priority"] })
              }
            >
              {["Low", "Normal", "High"].map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
        </div>
        <p>Without an estimate, the study timer starts at 25 minutes.</p>
        <button className="primary">Save task</button>
        {t && (
          <button type="button" onClick={remove}>
            Delete task
          </button>
        )}
      </form>
    </Sheet>
  );
}
