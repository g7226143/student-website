"use client";
import { useEffect, useState, useRef } from "react";
import { Action, dock, items } from "../items";
import { Icon, featureIcons } from "../Icon";
import Panel from "../Panels";
import { localDay, useStudy, timeText } from "../study";
import { useGrowth } from "./useGrowth";
import { Progress } from "./Progress";
import { Badges } from "./Badges";
import { Leaderboard } from "./Leaderboard";
import c from "../community/community.module.css";
import s from "./growth.module.css";

export default function Growth() {
  const study = useStudy(),
    growth = useGrowth(study.data.tasks);
  const [day, light] = useState(false),
    [today, setToday] = useState(""),
    [modal, show] = useState(false);
  const trigger = useRef<HTMLElement | null>(null);
  const ready = study.loaded && growth.ready && !!today;
  function focus() {
    trigger.current = document.activeElement as HTMLElement;
    show(true);
  }
  useEffect(() => {
    try {
      light(localStorage.getItem("after-hours:day") === "true");
    } catch {}
    const tick = () => setToday(localDay());
    tick();
    const timer = setInterval(tick, 30000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);
  useEffect(() => {
    if (ready && location.hash === "#achievements") {
      const section = document.getElementById("achievements");
      section?.focus({ preventScroll: true });
      section?.scrollIntoView();
    }
  }, [ready]);
  return (
    <div className={c.page + " " + s.root} data-light={day}>
      <div className={c.top} role="banner">
        <div className={c.bar + " " + s.bar}>
          <a href="/" className={"brand " + c.brand}>
            <Icon name="moon" />
            After Hours
          </a>
          <div className={c.controls}>
            <button
              className="round"
              aria-label={day ? "Night mode" : "Daylight"}
              onClick={() => {
                light(!day);
                try {
                  localStorage.setItem("after-hours:day", String(!day));
                } catch {}
              }}
            >
              <Icon name={day ? "moon" : "sun"} />
            </button>
            <a href="#achievements" className={s.jump}>
              <Icon name="trophy" />
              Achievements
            </a>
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
              if (id === Action.Study)
                return (
                  <button key={id} onClick={focus}>
                    {content}
                  </button>
                );
              return (
                <a
                  key={id}
                  aria-current={id === Action.Growth ? "page" : undefined}
                  href={
                    id === Action.Planner
                      ? "/planner"
                      : id === Action.Community
                        ? "/community"
                        : "#progress"
                  }
                >
                  {content}
                </a>
              );
            })}
          </div>
        </div>
        <main id="progress" className={c.center + " " + s.work}>
          <div className={c.heading}>
            <h1>
              Growth<em>.</em>
            </h1>
          </div>
          <p>Private to this browser · Targets and milestones</p>
          {(!study.local || growth.error) && (
            <p role="alert">
              Some saved records are unavailable. Totals may be incomplete.
            </p>
          )}
          {study.data.session && (
            <button className={c.timer} onClick={focus}>
              <Icon name="timer" />
              Study timer · {timeText(study)}
            </button>
          )}
          {ready && (
            <>
              <Progress all={growth.all} study={study} today={today} />
              <Badges badges={growth.badges} />
            </>
          )}
        </main>
        <Leaderboard />
      </div>
      {modal && (
        <Panel
          mode={Action.Study}
          study={study}
          returnTo="Growth"
          open={() => show(false)}
          close={() => {
            show(false);
            requestAnimationFrame(() =>
              trigger.current?.focus({ preventScroll: true }),
            );
          }}
        >
          {null}
        </Panel>
      )}
    </div>
  );
}
