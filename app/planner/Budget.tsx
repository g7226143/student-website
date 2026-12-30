import { useState } from "react";
import type { Task } from "../study";
import { Sheet } from "../community/Sheet";
import c from "../community/community.module.css";
import s from "./planner.module.css";
import { defaultBudget, type Planner } from "./usePlanner";
import { commitments } from "./schedule";

export function Budget({
  store,
  tasks,
  today,
  selected,
  visit,
}: {
  store: Planner;
  tasks: Task[];
  today: string;
  selected?: string;
  visit: (date: string) => void;
}) {
  const [editing, edit] = useState(false);
  const { budget, plans } = store;
  const dates = Array.from(commitments(plans, tasks, today))
    .filter(
      ([date, total]) => total > budget && (!selected || selected === date),
    )
    .sort(([a], [b]) => a.localeCompare(b));
  const [index, setIndex] = useState(0);
  const current = Math.min(index, dates.length - 1);
  const entry = dates[current];
  return (
    <>
      <button onClick={() => edit(true)}>Daily budget · {budget} min</button>
      {entry && (
        <div className={s.wrap} style={{ width: "100%" }}>
          <span className={s.warn} role="status">
            {entry[0]} · {entry[1] - budget} min over budget ({entry[1]} of{" "}
            {budget} min). Move work or raise the budget.
          </span>
          {!selected && (
            <div className={s.line}>
              <button onClick={() => visit(entry[0])}>View day</button>
              {dates.length > 1 && (
                <button onClick={() => setIndex((current + 1) % dates.length)}>
                  Next conflict · {current + 1}/{dates.length}
                </button>
              )}
            </div>
          )}
        </div>
      )}
      {editing && (
        <Sheet title="Daily study budget" close={() => edit(false)}>
          <form
            className={c.compose + " " + s.editor}
            onSubmit={(e) => {
              e.preventDefault();
              store.saveBudget(
                Number(new FormData(e.currentTarget).get("budget")),
              );
              setIndex(0);
              edit(false);
            }}
          >
            <label>
              Shared minutes per day
              <input
                type="number"
                name="budget"
                min={1}
                max={1440}
                required
                defaultValue={budget}
              />
            </label>
            <p>
              The default is {defaultBudget} minutes each day. Every goal shares
              this time with estimated daily tasks. Completed work still counts
              on its scheduled date. Tasks without estimates use no budget.
            </p>
            <p>
              Each plan also has its own daily limit. Lowering your budget flags
              crowded days and leaves your schedule in place.
            </p>
            <button className="primary">Save budget</button>
          </form>
        </Sheet>
      )}
    </>
  );
}
