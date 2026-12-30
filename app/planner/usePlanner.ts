import { useEffect, useState } from "react";
import { validDate } from "./deadline";
import type { Plan } from "./schedule";
const key = "after-hours:plans:v1";
const text = (v: unknown) => typeof v === "string";
function valid(p: Plan) {
  return (
    p &&
    text(p.id) &&
    text(p.name) &&
    text(p.subject) &&
    validDate(p.start) &&
    validDate(p.end) &&
    text(p.time) &&
    Number.isFinite(p.due) &&
    Number.isInteger(p.daily) &&
    p.daily > 0 &&
    Array.isArray(p.days) &&
    p.days.length > 0 &&
    p.days.every((d) => Number.isInteger(d) && d >= 0 && d < 7) &&
    Array.isArray(p.topics) &&
    p.topics.length > 0 &&
    p.topics.every(
      (t) =>
        t &&
        text(t.id) &&
        text(t.title) &&
        (t.minutes === null ||
          (Number.isInteger(t.minutes) && t.minutes > 0)) &&
        (!t.pin || validDate(t.pin)),
    ) &&
    Array.isArray(p.steps) &&
    p.steps.length > 0 &&
    p.steps.every(
      (s) =>
        s &&
        validDate(s.date) &&
        Number.isInteger(s.minutes) &&
        s.minutes > 0 &&
        typeof s.done === "boolean" &&
        p.topics.some((t) => t.id === s.topic),
    )
  );
}
export function readPlans(): Plan[] {
  const data = JSON.parse(localStorage.getItem(key) ?? "[]");
  if (!Array.isArray(data) || !data.every(valid))
    throw new Error("Invalid saved plans");
  return data;
}
const budgetKey = "after-hours:daily-budget:v1";
export const defaultBudget = 120;
function validBudget(n: number) {
  return Number.isInteger(n) && n >= 1 && n <= 1440;
}
export function usePlanner() {
  const [budget, changeBudget] = useState(defaultBudget);
  function saveBudget(minutes: number) {
    if (!validBudget(minutes)) return;
    changeBudget(minutes);
    try {
      localStorage.setItem(budgetKey, String(minutes));
    } catch {
      persist(false);
    }
  }
  const [plans, set] = useState<Plan[]>([]);
  const [local, persist] = useState(true);
  const [now, clock] = useState(0);
  useEffect(() => {
    try {
      const minutes = Number(localStorage.getItem(budgetKey));
      if (validBudget(minutes)) changeBudget(minutes);
      set(readPlans());
    } catch {
      persist(false);
    }
    const tick = () => clock(Date.now());
    tick();
    const timer = setInterval(tick, 15000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);
  const ready = !!now;
  useEffect(() => {
    if (local && ready)
      try {
        localStorage.setItem(key, JSON.stringify(plans));
      } catch {
        persist(false);
      }
  }, [plans, local, ready]);
  function save(plan: Plan) {
    set((list) =>
      list.some((p) => p.id === plan.id)
        ? list.map((p) => (p.id === plan.id ? plan : p))
        : [plan, ...list],
    );
  }
  function toggle(id: string, i: number) {
    const time = Date.now();
    set((list) =>
      list.map((p) =>
        p.id === id
          ? {
              ...p,
              steps: p.steps.map((s, j) =>
                i === j
                  ? {
                      ...s,
                      done: !s.done,
                      completedAt: s.done ? undefined : time,
                    }
                  : s,
              ),
            }
          : p,
      ),
    );
  }
  return {
    plans,
    budget,
    saveBudget,
    now,
    local,
    save,
    toggle,
    remove: (id: string) => set((list) => list.filter((p) => p.id !== id)),
  };
}
export type Planner = ReturnType<typeof usePlanner>;
