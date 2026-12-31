"use client";
import { useState, useEffect, useRef } from "react";
import { Icon } from "../Icon";
import { Action } from "../items";
import Panel from "../Panels";
import { useStudy, timeText } from "../study";
import { Navigation } from "./Navigation";
import { Sidebar } from "./Sidebar";
import { Feed } from "./Feed";
import { Composer } from "./Composer";
import { Sheet } from "./Sheet";
import { useFeed } from "./useFeed";
import s from "./community.module.css";

export default function Community() {
  const feed = useFeed(),
    study = useStudy();
  const [mode, open] = useState(-1),
    [creating, create] = useState(false),
    [more, menu] = useState(false);
  const [day, setDay] = useState(false);

  const trigger = useRef<HTMLElement | null>(null);
  const options = useRef<HTMLButtonElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  function showTool(id: number) {
    trigger.current = more
      ? options.current
      : document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    open(id);
  }
  function closeTool() {
    open(-1);
    requestAnimationFrame(() =>
      trigger.current?.focus({ preventScroll: true }),
    );
  }

  useEffect(() => {
    try {
      setDay(localStorage.getItem("after-hours:day") === "true");
    } catch {}
  }, []);
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      )
        return;
      if (document.querySelector("dialog[open]")) return;
      e.preventDefault();
      searchInput.current?.focus();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  function changeLight() {
    setDay(!day);
    try {
      localStorage.setItem("after-hours:day", String(!day));
    } catch {}
  }
  const tools = (
    <Sidebar
      posts={feed.examples}
      search={(term) => {
        menu(false);
        feed.reset(term);
      }}
    />
  );
  return (
    <div className={s.page} data-light={day}>
      <div className={s.top} role="banner">
        <div className={s.bar}>
          <a className={"brand " + s.brand} href="/">
            <Icon name="moon" />
            After Hours
          </a>
          <label className={s.search}>
            <Icon name="search" />
            <input
              ref={searchInput}
              type="search"
              value={feed.query}
              aria-label="Search community"
              placeholder="Search posts, subjects or students"
              onChange={(e) => feed.search(e.target.value)}
            />
            <kbd className={s.kbd} aria-hidden="true">
              /
            </kbd>
          </label>
          <div className={s.controls}>
            <button
              className="round"
              onClick={changeLight}
              aria-label={day ? "Night mode" : "Daylight"}
            >
              <Icon name={day ? "moon" : "sun"} />
            </button>
            <button className="primary" onClick={() => create(true)}>
              <Icon name="plus" />
              Create post
            </button>
          </div>
        </div>
      </div>
      <div className={s.grid}>
        <Navigation
          open={showTool}
          reset={() => feed.reset()}
          saved={feed.saved}
          toggle={() => feed.reset("", !feed.saved)}
        />
        <main className={s.center}>
          <div className={s.heading}>
            <h1>
              Community<em>.</em>
            </h1>
            <button
              className={s.moreButton}
              ref={options}
              aria-label="Community options"
              onClick={() => menu(true)}
            >
              <Icon name="settings" />
            </button>
          </div>
          <p className={s.subtitle}>
            Swap notes, ask questions and study together.
          </p>
          <p className={s.miniDemo}>
            Local demo · Fictional posts, private to this tab
          </p>
          {study.data.session && (
            <button className={s.timer} onClick={() => showTool(Action.Study)}>
              <Icon name="timer" />
              Study timer · {timeText(study)}
            </button>
          )}
          <Feed feed={feed} create={() => create(true)} />
        </main>
        <div className={s.right}>{tools}</div>
      </div>
      {more && (
        <Sheet title="Community options" close={() => menu(false)}>
          <div className={s.mobileTools}>
            <button
              aria-pressed={feed.saved}
              onClick={() => {
                menu(false);
                feed.reset("", !feed.saved);
              }}
            >
              <Icon name="bookmark" />
              Saved posts
            </button>
            <button
              onClick={() => {
                menu(false);
                showTool(Action.Community);
              }}
            >
              <Icon name="people" />
              Study circles
            </button>
          </div>
          {tools}
        </Sheet>
      )}
      {creating && (
        <Sheet title="Create post" close={() => create(false)}>
          <Composer
            initial={feed.category === "All" ? "Notes" : feed.category}
            publish={(draft) => {
              feed.publish(draft);
              create(false);
            }}
          />
        </Sheet>
      )}
      {mode >= 0 && (
        <Panel
          mode={mode}
          study={study}
          open={open}
          returnTo="Community"
          close={closeTool}
        >
          {null}
        </Panel>
      )}
    </div>
  );
}
