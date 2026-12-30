import { localDay, type Task } from "../study";
import type { Plan, Step } from "../planner/schedule";
import { ordinal, shift, validDate } from "../planner/deadline";

export type Target = {
  id: string;
  kind: "task" | "topic";
  subject: string;
  scheduled: string;
  done: boolean;
  completedAt?: number;
};
export const periods = [
  "Today",
  "This week",
  "This month",
  "All time",
] as const;
export type Period = (typeof periods)[number];
function timestamp(value?: number) {
  return value &&
    Number.isFinite(value) &&
    value > 0 &&
    value < 8640000000000000
    ? value
    : undefined;
}
export function targets(tasks: Task[], plans: Plan[]): Target[] {
  const result = new Map<string, Target>();
  tasks.forEach((task, i) => {
    const id = "task/" + (task.id ?? i);
    result.set(id, {
      id,
      kind: "task",
      subject: task.subject?.trim() || "General",
      scheduled: task.date ?? "",
      done: task.done,
      completedAt: task.done ? timestamp(task.completedAt) : undefined,
    });
  });
  for (const plan of plans) {
    const groups = new Map<string, Step[]>();
    for (const step of plan.steps) {
      const group = groups.get(step.topic) ?? [];
      group.push(step);
      groups.set(step.topic, group);
    }
    for (const topic of plan.topics) {
      const blocks = groups.get(topic.id);
      if (!blocks?.length) continue;
      const id = "topic/" + plan.id + "/" + topic.id;
      const done = blocks.every((b) => b.done);
      // Legacy blocks predate timestamp tracking. If the final block is
      // checked now, its real event dates the topic, never the older blocks.
      const completedAt = done
        ? blocks.reduce(
            (max, b) => Math.max(max, timestamp(b.completedAt) ?? 0),
            0,
          ) || undefined
        : undefined;
      result.set(id, {
        id,
        kind: "topic",
        subject: plan.subject,
        scheduled: blocks.reduce(
          (last, b) => (b.date > last ? b.date : last),
          "",
        ),
        done,
        completedAt,
      });
    }
  }
  return [...result.values()];
}
export function bounds(period: Period, today: string) {
  const start =
    period === "This week"
      ? shift(today, -(((ordinal(today) % 7) + 10) % 7))
      : period === "This month"
        ? today.slice(0, 7) + "-01"
        : today;
  const end = period === "This week" ? shift(start, 6) : today;
  return (day: string) =>
    period === "All time" ||
    (period === "This month"
      ? day.slice(0, 7) === start.slice(0, 7)
      : day >= start && day <= end);
}
export const rate = (done: number, total: number) =>
  total ? Math.round((done * 100) / total) : 0;
export function summarize(all: Target[], period: Period, today: string) {
  const within = bounds(period, today);
  const scheduled = all.filter((t) => within(t.scheduled));
  const completed = all.filter(
    (t) =>
      t.done &&
      (period === "All time" ||
        (!!t.completedAt && within(localDay(t.completedAt)))),
  );
  const remaining = scheduled.filter((t) => !t.done);
  // The rate covers the scheduled cohort. Completions outside that cohort
  // appear separately so early or late finishes can't push it above 100%.
  const subjects = new Map<string, { total: number; done: number }>();
  for (const t of scheduled) {
    const row = subjects.get(t.subject) ?? { total: 0, done: 0 };
    row.total++;
    if (t.done) row.done++;
    subjects.set(t.subject, row);
  }
  const done = scheduled.length - remaining.length;
  return {
    planned: scheduled.length,
    done,
    remaining: remaining.length,
    completed: completed.length,
    percent: rate(done, scheduled.length),
    subjects: [...subjects],
  };
}
export function consistency(all: Target[], today: string) {
  const dates = new Map<string, number>();
  for (const t of all)
    if (t.done && t.completedAt) {
      const date = localDay(t.completedAt);
      if (validDate(date) && date <= today)
        dates.set(date, (dates.get(date) ?? 0) + 1);
    }
  let last = "",
    run = 0,
    best = 0;
  for (const date of [...dates.keys()].sort()) {
    run = last && shift(last, 1) === date ? run + 1 : 1;
    best = Math.max(best, run);
    last = date;
  }
  return {
    best,
    current: last >= shift(today, -1) ? run : 0,
    week: Array.from({ length: 7 }, (_, i) => {
      const date = shift(today, i - 6);
      return { date, count: dates.get(date) ?? 0 };
    }),
  };
}
