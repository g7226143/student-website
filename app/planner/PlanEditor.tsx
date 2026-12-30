import { useState } from "react";
import { Sheet } from "../community/Sheet";
import c from "../community/community.module.css";
import s from "./planner.module.css";
import { deadline, shift, duration } from "./deadline";
import {
  schedule,
  type Availability,
  type Draft,
  type Topic,
  type Plan,
} from "./schedule";
import { Schedule } from "./PlanCard";
import { Icon } from "../Icon";
const uid = () =>
  crypto.randomUUID?.() ??
  Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-");
const topic = (): Topic => ({ id: uid(), title: "", minutes: null, pin: "" });
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export function PlanEditor({
  plan,
  availability,
  today,
  now,
  close,
  save,
}: {
  plan?: Plan;
  availability: Availability;
  today: string;
  now: number;
  close: () => void;
  save: (p: Plan) => void;
}) {
  const [d, set] = useState<Draft>(
    () =>
      plan ?? {
        id: uid(),
        name: "",
        subject: "",
        start: today,
        end: shift(today, 6),
        time: "",
        daily: 60,
        days: [1, 2, 3, 4, 5, 6, 0],
        topics: [topic()],
      },
  );
  const patch = (change: Partial<Draft>) =>
    set((old) => ({ ...old, ...change }));
  function update(id: string, change: Partial<Topic>) {
    patch({
      topics: d.topics.map((t) => (t.id === id ? { ...t, ...change } : t)),
    });
  }
  function move(index: number, delta: number) {
    const topics = [...d.topics];
    topics.splice(index + delta, 0, ...topics.splice(index, 1));
    patch({ topics });
  }
  const [checkedAt, check] = useState(0);
  const { steps, warning } = schedule(
    d,
    Math.max(checkedAt, now),
    availability,
    plan,
  );
  return (
    <Sheet title={plan ? "Edit plan" : "New plan"} close={close}>
      <form
        className={c.compose + " " + s.editor}
        onSubmit={(e) => {
          e.preventDefault();
          if (warning) return;
          const time = Date.now();
          const latest = schedule(d, time, availability, plan);
          if (latest.warning) {
            check(time);
            return;
          }
          save({ ...d, steps: latest.steps, due: deadline(d.end, d.time) });
        }}
      >
        <div className={s.pair}>
          <label>
            Goal name
            <input
              required
              maxLength={100}
              pattern=".*\S.*"
              placeholder="Finish mechanics"
              value={d.name}
              onChange={(e) => patch({ name: e.target.value })}
            />
          </label>
          <label>
            Subject or exam
            <input
              required
              maxLength={60}
              pattern=".*\S.*"
              placeholder="JEE Physics"
              value={d.subject}
              onChange={(e) => patch({ subject: e.target.value })}
            />
          </label>
        </div>
        <div className={s.pair}>
          {(["start", "end"] as const).map((k) => (
            <label key={k}>
              {k === "start" ? "Start date" : "Deadline"}
              <input
                type="date"
                required
                max="9999-12-31"
                value={d[k]}
                onChange={(e) => patch({ [k]: e.target.value })}
              />
            </label>
          ))}
        </div>
        <div className={s.pair}>
          <label>
            Minutes per day
            <input
              required
              type="number"
              min={1}
              max={1440}
              value={d.daily || ""}
              onChange={(e) => patch({ daily: Number(e.target.value) })}
            />
          </label>
          <label>
            Deadline time (optional)
            <input
              type="time"
              value={d.time}
              onChange={(e) => patch({ time: e.target.value })}
            />
          </label>
        </div>
        <p>
          Minutes per day limits this plan. All goals and estimated tasks share{" "}
          {availability.budget} minutes per day. Change the shared budget from
          Planner.
        </p>
        <p>Local time. Leave the time blank for the end of the deadline day.</p>
        <div role="group" aria-label="Study days" className={s.days}>
          {days.map((name, i) => {
            const n = (i + 1) % 7,
              active = d.days.includes(n);
            return (
              <button
                type="button"
                key={name}
                aria-pressed={active}
                onClick={() =>
                  patch({
                    days: active
                      ? d.days.filter((v) => v !== n)
                      : [...d.days, n],
                  })
                }
              >
                {name}
              </button>
            );
          })}
        </div>
        <strong>Topics & milestones</strong>
        <p>
          Allow 25 minutes by default. Pick a fixed date for a topic or leave it
          blank for automatic scheduling. Changes to timing or order reschedule
          unfinished work.
        </p>
        {d.topics.map((t, i) => (
          <div className={s.topic} key={t.id}>
            <label>
              Topic {i + 1}
              <input
                required
                maxLength={120}
                pattern=".*\S.*"
                placeholder="e.g. Laws of motion"
                value={t.title}
                onChange={(e) => update(t.id, { title: e.target.value })}
              />
            </label>
            <div className={s.pair}>
              <label>
                Minutes
                <input
                  type="number"
                  placeholder="25"
                  min={1}
                  max={525600}
                  value={t.minutes ?? ""}
                  onChange={(e) =>
                    update(t.id, {
                      minutes: e.target.value ? Number(e.target.value) : null,
                    })
                  }
                />
              </label>
              <label>
                Fixed date
                <input
                  type="date"
                  value={t.pin}
                  onChange={(e) => update(t.id, { pin: e.target.value })}
                />
              </label>
            </div>
            {d.topics.length > 1 && (
              <div className={s.line}>
                <button type="button" disabled={!i} onClick={() => move(i, -1)}>
                  ↑ Up
                </button>
                <button
                  type="button"
                  disabled={i === d.topics.length - 1}
                  onClick={() => move(i, 1)}
                >
                  ↓ Down
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (
                      !plan?.steps.some(
                        (step) => step.topic === t.id && step.done,
                      ) ||
                      confirm("Remove this topic and its completed work?")
                    )
                      patch({ topics: d.topics.filter((v) => v !== t) });
                  }}
                >
                  Remove
                </button>
              </div>
            )}
          </div>
        ))}
        <button
          type="button"
          onClick={() => patch({ topics: [...d.topics, topic()] })}
        >
          <Icon name="plus" /> Add topic
        </button>
        <strong>Schedule preview</strong>
        {warning ? (
          <p role="alert" className={s.warn}>
            {warning}
          </p>
        ) : (
          <>
            <p>
              {steps.length} blocks ·{" "}
              {duration(steps.reduce((n, t) => n + t.minutes, 0))} planned
            </p>
            <Schedule steps={steps} topics={d.topics} />
          </>
        )}
        <button className="primary" disabled={!!warning}>
          Save plan
        </button>
      </form>
    </Sheet>
  );
}
