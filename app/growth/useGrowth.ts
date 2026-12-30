import { useState, useEffect, useMemo } from "react";
import { readPlans } from "../planner/usePlanner";
import type { Plan } from "../planner/schedule";
import { localDay, type Task } from "../study";
import { targets } from "./analytics";
import { achievements } from "./achievements";
export function useGrowth(tasks: Task[]) {
  const [plans, set] = useState<Plan[]>([]);
  const [ready, loaded] = useState(false);
  const [error, failed] = useState(false);
  useEffect(() => {
    function refresh() {
      try {
        set(readPlans());
        failed(false);
      } catch {
        failed(true);
      }
      loaded(true);
    }
    refresh();
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, []);
  const all = useMemo(() => targets(tasks, plans), [tasks, plans]);
  const today = localDay();
  const badges = useMemo(() => achievements(all, today), [all, today]);
  return { ready, error, all, badges, earned: badges.filter((b) => b.earned) };
}
