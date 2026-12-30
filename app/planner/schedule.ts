import { localDay, type Task } from "../study";
import { deadline, ordinal, shift, validDate } from "./deadline";
export type Topic = {
  id: string;
  title: string;
  minutes: number | null;
  pin: string;
};
export type Draft = {
  id: string;
  name: string;
  subject: string;
  start: string;
  end: string;
  time: string;
  daily: number;
  days: number[];
  topics: Topic[];
};
export type Step = {
  topic: string;
  date: string;
  minutes: number;
  done: boolean;
  completedAt?: number;
};
export type Plan = Draft & { steps: Step[]; due: number };
export const estimate = (t: Topic) => t.minutes ?? 25;
export function stats(p: Plan) {
  const pending = p.steps.filter((s) => !s.done);
  const left = pending.reduce((a, b) => a + b.minutes, 0);
  const total = p.steps.reduce((a, b) => a + b.minutes, 0);
  const incomplete = new Set(pending.map((s) => s.topic));
  return {
    left,
    count: p.topics.length - incomplete.size,
    percent: left
      ? Math.min(99, Math.round((100 * (total - left)) / total))
      : 100,
  };
}
// Today projects plan steps into its checklist. Read only the two source lists.
export function commitments(
  plans: Plan[],
  tasks: Task[],
  today: string,
  exclude?: string,
) {
  const totals = new Map<string, number>();
  function reserve(date: string, minutes: number) {
    totals.set(date, (totals.get(date) ?? 0) + minutes);
  }
  for (const task of tasks)
    if (!task.unestimated) reserve(task.date ?? today, task.minutes);
  for (const plan of plans)
    if (plan.id !== exclude)
      for (const step of plan.steps) reserve(step.date, step.minutes);
  return totals;
}
export type Availability = {
  budget: number;
  booked: ReadonlyMap<string, number>;
};
export function schedule(
  d: Draft,
  now: number,
  { budget, booked }: Availability,
  prior?: Plan,
): { steps: Step[]; warning?: string } {
  const fail = (warning: string) => ({ steps: [], warning });
  const due = deadline(d.end, d.time);
  if (
    !validDate(d.start) ||
    !validDate(d.end) ||
    d.start > d.end ||
    !Number.isFinite(due)
  )
    return fail("Choose a valid date range.");
  if (d.time && new Date(due).toTimeString().slice(0, 5) !== d.time)
    return fail("Choose a local time that exists on this date.");
  if (!d.days.length) return fail("Choose at least one study day.");
  if (!Number.isInteger(d.daily) || d.daily < 1 || d.daily > 1440)
    return fail("Choose between 1 and 1,440 minutes per day.");
  if (
    !d.topics.length ||
    d.topics.some((t) => !Number.isInteger(estimate(t)) || estimate(t) < 1)
  )
    return fail("Enter a positive number of minutes for each estimate.");
  // Keep saved allocations on cosmetic edits, even after a deadline.
  if (
    prior &&
    ["daily", "start", "end", "time", "days"].every(
      (k) =>
        JSON.stringify(d[k as keyof Draft]) ===
        JSON.stringify(prior[k as keyof Draft]),
    ) &&
    d.topics.length === prior.topics.length &&
    d.topics.every((t, i) => {
      const old = prior.topics[i];
      return (
        old.id === t.id && old.pin === t.pin && estimate(t) === estimate(old)
      );
    })
  ) {
    const own = commitments([prior], [], localDay(now));
    for (const [date, minutes] of own) {
      const free = Math.max(0, budget - (booked.get(date) ?? 0));
      if (minutes > free && prior.steps.some((s) => s.date === date && !s.done))
        return fail(
          `${date} has ${free} min available for this plan and ${minutes} min scheduled. Change a date or daily limit to reschedule, or raise the shared budget.`,
        );
    }
    return { steps: prior.steps };
  }
  const today = localDay(now);
  if (due <= now)
    return fail("The deadline has passed. Choose a later day or time.");
  const first = d.start > today ? d.start : today;
  // Weekday arithmetic avoids scanning every date of a multi-year goal.
  const weekday = ((ordinal(first) % 7) + 11) % 7;
  const offsets = Array.from({ length: 7 }, (_, i) => i).filter((i) =>
    d.days.includes((weekday + i) % 7),
  );
  const span = ordinal(d.end) - ordinal(first) + 1;
  const count =
    Math.floor(span / 7) * offsets.length +
    offsets.filter((o) => o < span % 7).length;
  if (!count)
    return fail(
      "No selected study days fit. Add a weekday or extend the deadline.",
    );
  const dateAt = (i: number) =>
    shift(
      first,
      Math.floor(i / offsets.length) * 7 + offsets[i % offsets.length],
    );
  const steps: Step[] = [];
  const used = new Map<string, number>();
  const reserved = new Map<string, number>();
  const capacity = (date: string) => {
    const from = Math.max(now, Date.parse(date + "T00:00"));
    const until = Math.min(due, deadline(date, ""));
    return Math.max(
      0,
      Math.min(
        Math.min(d.daily, budget - (booked.get(date) ?? 0)) -
          (used.get(date) || 0),
        Math.floor((until + 1 - from) / 60000) - (reserved.get(date) || 0),
      ),
    );
  };
  function add(step: Step) {
    steps.push(step);
    if (!step.done)
      reserved.set(step.date, (reserved.get(step.date) || 0) + step.minutes);
    used.set(step.date, (used.get(step.date) || 0) + step.minutes);
  }
  const completed = prior?.steps.filter((s) => s.done) ?? [];
  for (const step of completed)
    if (d.topics.some((t) => t.id === step.topic)) add(step);
  const auto: { topic: string; minutes: number }[] = [];
  for (const t of d.topics) {
    let left = estimate(t);
    for (const step of completed) if (step.topic === t.id) left -= step.minutes;
    if (left < 0)
      return fail("An estimate cannot be shorter than its completed work.");
    if (!left) continue;
    if (!t.pin) {
      auto.push({ topic: t.id, minutes: left });
      continue;
    }
    if (
      t.pin < first ||
      t.pin > d.end ||
      !d.days.includes(new Date(t.pin + "T12:00").getDay())
    )
      return fail(
        `The fixed date ${t.pin} is outside your available study days. Change or clear the date, or adjust the deadline and weekdays.`,
      );
    if (capacity(t.pin) < left)
      return fail(
        `${t.pin} has ${capacity(t.pin)} min available. This fixed topic needs ${left} min. Change or clear its date, or increase availability.`,
      );
    add({ topic: t.id, date: t.pin, minutes: left, done: false });
  }
  // Space independent blocks when there is room. Otherwise pack in order,
  // splitting at the actual capacity of each date, after fixed work.
  const limit = Math.min(d.daily, budget);
  const pieces = auto.reduce((n, t) => n + Math.ceil(t.minutes / limit), 0);
  let allocated = 0;
  const needed = auto.reduce((n, t) => n + t.minutes, 0);
  let cursor = 0;
  const spacedIndex = (i: number) =>
    pieces <= 1 ? 0 : Math.round((i * (count - 1)) / (pieces - 1));
  let sparse = pieces <= count;
  // Check real capacity before committing to a spaced layout.
  for (let i = 0; sparse && i < pieces; i++)
    sparse = capacity(dateAt(spacedIndex(i))) === limit;
  for (const t of auto) {
    let left = t.minutes;
    while (left > 0) {
      if (cursor >= count)
        return fail(
          `Only ${allocated} of ${needed} automatic minutes fit. Extend the deadline, increase the daily limit or shared budget, or move other work.`,
        );
      const index = sparse ? spacedIndex(cursor) : cursor;
      const date = dateAt(index),
        free = capacity(date),
        minutes = Math.min(left, free);
      if (minutes) add({ topic: t.topic, minutes, date, done: false });
      allocated += minutes;
      left -= minutes;
      if (sparse || minutes === free) cursor++;
    }
  }
  return { steps: steps.sort((a, b) => a.date.localeCompare(b.date)) };
}
