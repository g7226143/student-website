"use client";
import { useEffect, useState, useRef } from "react";
import { Icon, featureIcons } from "../Icon";
import Panel from "../Panels";
import { Action, dock, items } from "../items";
import { useStudy, timeText, localDay } from "../study";
import { usePlanner } from "./usePlanner";
import { PlanCard, Due } from "./PlanCard";
import { PlanEditor } from "./PlanEditor";
import { daily, Today, TaskEditor } from "./Today";
import { Budget } from "./Budget";
import { commitments, stats, type Plan } from "./schedule";
import { duration, label } from "./deadline";
import c from "../community/community.module.css";
import s from "./planner.module.css";

export default function PlannerPage() {
  const study = useStudy(),
    store = usePlanner();
  const [light, theme] = useState(false),
    [plans, view] = useState(false),
    [selection, select] = useState("");
  const [editor, edit] = useState<Plan | null | undefined>(),
    [task, change] = useState<number>(),
    [mode, open] = useState(-1);
  const source = useRef<HTMLElement | null>(null);
  useEffect(() => {
    try {
      theme(localStorage.getItem("after-hours:day") === "true");
    } catch {}
  }, []);
  function show(id: number) {
    source.current = document.activeElement as HTMLElement;
    open(id);
  }
  const today = localDay(store.now),
    date = selection || today;
  const day = daily(study, store, date);
  const active = store.plans
    .filter((p) => stats(p).left)
    .sort((a, b) => a.due - b.due);
  const choose = (d: string) => select(d === today ? "" : d);
  const focus = () => show(Action.Study);
  const local = study.local && store.local;
  if (!store.now || !study.loaded) return <div className={c.page} />;
  return (
    <div className={c.page + " " + s.root} data-light={light}>
      <div className={c.top} role="banner">
        <div className={c.bar + " " + s.bar}>
          <a className={"brand " + c.brand} href="/">
            <Icon name="moon" />
            After Hours
          </a>
          <div className={c.controls}>
            <button
              className="round"
              aria-label={light ? "Night mode" : "Daylight"}
              onClick={() => {
                theme(!light);
                try {
                  localStorage.setItem("after-hours:day", String(!light));
                } catch {}
              }}
            >
              <Icon name={light ? "moon" : "sun"} />
            </button>
            <button
              className="primary"
              onClick={() => (plans ? edit(null) : change(-1))}
            >
              <Icon name="plus" />
              {plans ? "New plan" : "Add task"}
            </button>
          </div>
        </div>
      </div>
      <div className={c.grid}>
        <div className={c.rail}>
          <div className={c.nav} role="navigation" aria-label="Study shortcuts">
            <a href="/">
              <Icon name="home" />
              <span>Study room</span>
            </a>
            {dock.map((id) => {
              const content = (
                <>
                  <Icon name={featureIcons[id]} />
                  <span>{items[id]}</span>
                </>
              );
              return id === Action.Community || id === Action.Growth ? (
                <a
                  key={id}
                  href={id === Action.Community ? "/community" : "/growth"}
                >
                  {content}
                </a>
              ) : (
                <button
                  key={id}
                  aria-current={id === Action.Planner ? "page" : undefined}
                  onClick={() => {
                    if (id === Action.Planner) {
                      view(false);
                      choose(today);
                      window.scrollTo(0, 0);
                    } else show(id);
                  }}
                >
                  {content}
                </button>
              );
            })}
          </div>
        </div>
        <main className={c.center + " " + s.work}>
          <div className={c.heading}>
            <h1>
              Study planner<em>.</em>
            </h1>
          </div>
          <p className={s.privacy}>
            {local
              ? "Local demo · Saved only in this browser on this device."
              : "Storage unavailable · Some edits will be lost on reload."}
          </p>
          {study.data.session && (
            <button className={c.timer} onClick={focus}>
              <Icon name="timer" />
              Study timer · {timeText(study)}
            </button>
          )}
          <div className={s.wrap}>
            <div className={s.tabs}>
              <button
                aria-pressed={!plans}
                onClick={() => {
                  view(false);
                  choose(today);
                }}
              >
                <Icon name="calendar" /> Today
              </button>
              <button aria-pressed={plans} onClick={() => view(true)}>
                <Icon name="book" /> Custom plans
              </button>
            </div>
            <Budget
              store={store}
              tasks={study.data.tasks}
              today={today}
              selected={plans ? undefined : date}
              visit={(d) => {
                view(false);
                choose(d);
              }}
            />
          </div>
          {plans ? (
            <>
              {!store.plans.length && (
                <div className={s.card}>
                  <h2>What would you like to learn?</h2>
                  <p>
                    Choose a deadline and a daily pace. Preview your study
                    blocks before saving.
                  </p>
                  <button onClick={() => edit(null)}>
                    Create your first plan
                  </button>
                </div>
              )}
              {store.plans.map((p) => (
                <PlanCard
                  key={p.id}
                  plan={p}
                  today={today}
                  store={store}
                  edit={() => edit(p)}
                />
              ))}
            </>
          ) : (
            <Today
              {...{ date, today, choose, day, store, study, focus }}
              edit={change}
            />
          )}
        </main>
        <aside className={s.side}>
          <div className={s.card}>
            <div className={s.line}>
              <Icon name="timer" />
              <h2>{date === today ? "Today" : label(date)}</h2>
            </div>
            <div className={s.big}>{duration(day.minutes)}</div>
            <p>
              {day.list.length - day.done} blocks left · {day.done} complete
            </p>
            <button onClick={focus}>
              {study.data.session ? "Return to timer" : "Open Study"}
              <Icon name="arrow" />
            </button>
          </div>
          <div className={s.card}>
            <div className={s.line}>
              <Icon name="calendar" />
              <h2>Deadlines</h2>
            </div>
            {!active.length && (
              <p>
                No open goals. Create a plan to see your next deadline here.
              </p>
            )}
            {active.slice(0, 4).map((p) => (
              <div key={p.id} className={s.deadline}>
                <strong>{p.name}</strong>
                <small>
                  <Due plan={p} now={store.now} />
                </small>
              </div>
            ))}
            <button
              onClick={() => {
                view(true);
                if (!active.length) edit(null);
                window.scrollTo(0, 0);
              }}
            >
              {active.length ? "View plans" : "Create plan"}
              <Icon name="arrow" />
            </button>
          </div>
        </aside>
      </div>
      {editor !== undefined && (
        <PlanEditor
          availability={{
            budget: store.budget,
            booked: commitments(
              store.plans,
              study.data.tasks,
              today,
              editor?.id,
            ),
          }}
          plan={editor ?? undefined}
          today={today}
          now={store.now}
          save={(p) => {
            store.save(p);
            edit(undefined);
          }}
          close={() => edit(undefined)}
        />
      )}
      {task !== undefined && (
        <TaskEditor
          index={task}
          {...{ study, date, choose }}
          close={() => change(undefined)}
        />
      )}
      {mode >= 0 && (
        <Panel
          mode={mode}
          returnTo="Planner"
          study={study}
          open={open}
          close={() => {
            open(-1);
            requestAnimationFrame(() =>
              source.current?.focus({ preventScroll: true }),
            );
          }}
        >
          {null}
        </Panel>
      )}
    </div>
  );
}
