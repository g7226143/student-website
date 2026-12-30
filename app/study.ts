import { useCallback, useEffect, useState, useRef } from "react";

export function localDay(time = Date.now()) {
  const date = new Date(time);
  return new Date(time - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}
export function taskId() {
  return (
    crypto.randomUUID?.() ??
    Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-")
  );
}
export type Task = {
  id?: string;
  completedAt?: number;
  title: string;
  minutes: number;
  done: boolean;
  date?: string;
  subject?: string;
  priority?: "Low" | "Normal" | "High";
  time?: string;
  unestimated?: boolean;
};
function validTask(t: Task) {
  return (
    t &&
    typeof t.title === "string" &&
    Number.isInteger(t.minutes) &&
    t.minutes > 0 &&
    typeof t.done === "boolean" &&
    (!t.date || /^\d{4}-\d\d-\d\d$/.test(t.date)) &&
    (!t.time || typeof t.time === "string") &&
    (!t.subject || typeof t.subject === "string") &&
    (!t.priority || ["Low", "Normal", "High"].includes(t.priority))
  );
}
export type Session = { task: number; remaining: number; ends: number | null };
type Progress = {
  tasks: Task[];
  session: Session | null;
  completed: { when: number; minutes: number; sample: boolean }[];
  groups: number[];
  notes: string;
};

const initial: Progress = {
  tasks: [
    { title: "Review the laws of motion", minutes: 25, done: false },
    { title: "Practice linear equations", minutes: 15, done: false },
    { title: "Make biology flashcards", minutes: 5, done: false },
  ],
  session: null,
  completed: [],
  groups: [],
  notes: "",
};
const key = "after-hours:progress:v1";
function validProgress(p: Progress) {
  return (
    p &&
    Array.isArray(p.tasks) &&
    p.tasks.every(validTask) &&
    Array.isArray(p.groups) &&
    Array.isArray(p.completed) &&
    (!p.session || p.tasks[p.session.task])
  );
}
export function useStudy() {
  const fromStorage = useRef<Progress | null>(null);
  const [data, set] = useState(initial);
  const [local, setLocal] = useState(true);
  const [loaded, ready] = useState(false);
  const [now, clock] = useState(0);
  const [finished, message] = useState("");
  const { session, tasks } = data;
  useEffect(() => {
    try {
      const cached = localStorage.getItem(key);
      if (!cached)
        set({
          ...initial,
          tasks: initial.tasks.map((t) => ({
            ...t,
            id: taskId(),
            date: localDay(),
          })),
        });
      if (cached) {
        const p = JSON.parse(cached);
        if (validProgress(p))
          set({
            ...p,
            tasks: p.tasks.map((task: Task) => ({
              ...task,
              id: task.id || taskId(),
              date: task.date || localDay(),
            })),
          });
        else setLocal(false);
      }
    } catch {
      setLocal(false);
    }
    ready(true);
    clock(Date.now());
    // Keep an open room and Growth in step with Planner in another tab.
    function sync(event: StorageEvent) {
      if (event.key !== key || !event.newValue) return;
      try {
        const incoming: Progress = JSON.parse(event.newValue);
        if (validProgress(incoming)) {
          fromStorage.current = incoming;
          set(incoming);
          clock(Date.now());
        }
      } catch {
        /* Leave the currently loaded records intact. */
      }
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  useEffect(() => {
    if (local && loaded && data !== fromStorage.current) {
      try {
        localStorage.setItem(key, JSON.stringify(data));
      } catch {
        setLocal(false);
      }
    }
  }, [data, loaded, local]);
  const finish = useCallback((sample: boolean) => {
    const time = Date.now();
    set((prev) => {
      const s = prev.session;
      if (!s) return prev;
      const minutes = prev.tasks[s.task].minutes;
      return {
        ...prev,
        session: null,
        tasks: prev.tasks.map((t, i) =>
          i === s.task && !sample
            ? { ...t, done: true, completedAt: s.ends ?? time }
            : t,
        ),
        completed: [
          ...prev.completed,
          { when: sample ? time : (s.ends ?? time), minutes, sample },
        ],
      };
    });
    message(
      sample
        ? "Sample session finished. No targets or badges awarded."
        : "Session complete. Take a break!",
    );
  }, []);
  useEffect(() => {
    if (!session?.ends) return;
    const until = session.ends;
    function tick() {
      const time = Date.now();
      clock(time);
      if (time >= until) finish(false);
    }
    tick();
    const interval = setInterval(tick, 1000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [session, finish]);

  function start(task: number) {
    const time = Date.now();
    clock(time);
    message("");
    set((prev) => {
      if (prev.session?.ends) return prev;
      const remaining =
        prev.session?.remaining ?? prev.tasks[task].minutes * 60000;
      return { ...prev, session: { task, remaining, ends: time + remaining } };
    });
  }
  function pause() {
    if (!session?.ends) return;
    const remaining = session.ends - Date.now();
    if (remaining <= 0) finish(false);
    else set({ ...data, session: { ...session, remaining, ends: null } });
  }
  return {
    data,
    set,
    local,
    now,
    loaded,
    finished,
    start,
    pause,
    finish,
    add(title: string, minutes: number) {
      set({
        ...data,
        tasks: [
          ...tasks,
          { id: taskId(), title, minutes, done: false, date: localDay() },
        ],
      });
    },
    stop() {
      set({ ...data, session: null });
    },
  };
}

export type Study = ReturnType<typeof useStudy>;
export function timeText({ data: { session }, now }: Study) {
  if (!session) return "";
  const seconds = Math.ceil(
    Math.max(0, session.ends ? session.ends - now : session.remaining) / 1000,
  );
  return [Math.floor(seconds / 60), seconds % 60]
    .map((x) => String(x).padStart(2, "0"))
    .join(":");
}
