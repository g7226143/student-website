"use client";
import { useEffect, useState, useRef } from "react";
import { Icon } from "../Icon";
import { Action } from "../items";
import Panel from "../Panels";
import { useStudy, timeText } from "../study";
import { Shortcuts } from "../study-ui/Shortcuts";
import { Sheet } from "../study-ui/Sheet";
import {
  contributions,
  library,
  labels,
  options,
  type Resource,
  type Field,
} from "./catalog";
import { Reader } from "./Reader";
import { Upload } from "./Upload";
import c from "../study-ui/shell.module.css";
import s from "./study.module.css";

const tabs = ["Study Library", "Community Resources", "Saved"];
const key = "after-hours:resources:v1";
const initial = {
  saved: [] as string[],
  revised: [] as string[],
  reported: [] as string[],
};
type Query = Partial<Record<Field | "search" | "order", string>>;
const fields = Object.keys(labels) as Field[];
function byline(item: Resource) {
  const p = item.post;
  return p
    ? p.author +
        " · " +
        new Date(p.createdAt).toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
    : "After Hours · Curated";
}
export default function StudyResources() {
  const study = useStudy();
  const [day, light] = useState(false),
    [marks, set] = useState(initial),
    [error, warn] = useState("");
  const [tab, select] = useState(0),
    [filters, filter] = useState<Query[]>([{}, {}, {}]),
    [posts, load] = useState<Resource[]>();
  const [modal, show] = useState<"timer" | "upload" | Resource>();
  useEffect(() => {
    let start = Date.now();
    try {
      light(localStorage.getItem("after-hours:day") === "true");
      const cached = JSON.parse(localStorage.getItem(key) || "null");
      if (cached) {
        for (const field of Object.keys(initial))
          if (!Array.isArray(cached[field])) throw Error();
        set(cached);
      }
    } catch {
      warn(
        "Couldn’t read saved study preferences. Changes may only last until refresh.",
      );
    }
    try {
      const demo = JSON.parse(
        sessionStorage.getItem("after-hours:community:v1") || "null",
      );
      const anchor = Number(demo?.start || sessionStorage.getItem(key));
      if (Number.isSafeInteger(anchor) && anchor > 0) start = anchor;
      sessionStorage.setItem(key, String(start));
    } catch {
      warn("Community sample dates may reset on refresh.");
    }
    load(contributions(start));
  }, []);
  function toggle(field: keyof typeof marks, id: string) {
    const list = marks[field];
    const next = {
      ...marks,
      [field]: list.includes(id) ? list.filter((v) => v !== id) : [...list, id],
    };
    set(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      warn("Browser storage unavailable. Changes are temporary.");
    }
  }
  const all = [...library, ...(posts || [])];
  const collection =
    tab === 0
      ? library
      : tab === 1
        ? posts || []
        : all.filter((item) => marks.saved.includes(item.id));
  const q = filters[tab];
  function change(update: Query) {
    filter(filters.map((old, i) => (i === tab ? update : old)));
  }
  const results = collection.filter(
    (item) =>
      fields.every((field) => !q[field] || q[field] === item[field]) &&
      [
        item.title,
        item.subject,
        item.chapter,
        item.description,
        item.post?.author,
        item.kind,
        item.preview,
      ]
        .join(" ")
        .toLowerCase()
        .includes(q.search?.trim().toLowerCase() || ""),
  );
  if (tab === 1)
    results.sort(
      (a, b) =>
        ((b.post?.createdAt || 0) - (a.post?.createdAt || 0)) *
        (q.order === "Oldest first" ? -1 : 1),
    );
  function bookmark(item: Resource) {
    return (
      <button
        className={s.save}
        aria-label={"Bookmark " + item.title}
        aria-pressed={marks.saved.includes(item.id)}
        onClick={() => toggle("saved", item.id)}
      >
        <Icon name="bookmark" />
      </button>
    );
  }
  function revise(item: Resource) {
    const revised = marks.revised.includes(item.id);
    return (
      <button
        className={s.revise}
        aria-pressed={revised}
        onClick={() => toggle("revised", item.id)}
      >
        {revised ? "✓ Revised" : "Mark revised"}
      </button>
    );
  }
  const timerButton = useRef<HTMLButtonElement>(null);
  const [expanded, expand] = useState(false);
  const close = () => {
    show(undefined);
    if (modal === "timer")
      requestAnimationFrame(() =>
        timerButton.current?.focus({ preventScroll: true }),
      );
  };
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
                } catch {
                  warn("Theme is temporary.");
                }
              }}
            >
              <Icon name={day ? "moon" : "sun"} />
            </button>
            <button
              ref={timerButton}
              className={s.timer}
              onClick={() => show("timer")}
            >
              <Icon name="timer" />
              {study.data.session ? timeText(study) : "Focus timer"}
            </button>
          </div>
        </div>
      </div>
      <div className={c.grid}>
        <div className={c.rail}>
          <Shortcuts active={Action.Study} className={c.nav} />
        </div>
        <main className={c.center + " " + s.work}>
          <div className={c.heading}>
            <h1>
              Study Resources<em>.</em>
            </h1>
          </div>
          <p>
            Local demo · Bookmarks and revision stay in this browser. Study
            resources earn no leaderboard credit.
          </p>
          {error && <p role="alert">{error}</p>}
          <div
            className={s.tabs}
            role="group"
            aria-label="Resource collections"
          >
            {tabs.map((label, i) => (
              <button
                key={label}
                aria-pressed={tab === i}
                onClick={() => select(i)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className={s.row}>
            <label className={s.search}>
              <Icon name="search" />
              <input
                type="search"
                aria-label={"Search " + tabs[tab]}
                placeholder="Search titles, subjects or chapters"
                value={q.search || ""}
                onChange={(e) => change({ ...q, search: e.target.value })}
              />
            </label>
            {tab === 1 && (
              <button className="primary" onClick={() => show("upload")}>
                <Icon name="plus" />
                Upload resource
              </button>
            )}
          </div>
          <button
            className={s.filterToggle}
            aria-controls="academic-filters"
            aria-expanded={expanded}
            onClick={() => expand(!expanded)}
          >
            {expanded ? "Hide filters" : "Academic filters"} ·{" "}
            {fields.filter((field) => q[field]).length} selected
          </button>
          <div className={s.fields} id="academic-filters" data-open={expanded}>
            {fields.map((field) => {
              const choices = options[field].length
                ? options[field]
                : Array.from(
                    new Set([
                      ...(field === "kind" ? collection : all).map(
                        (item) => item[field],
                      ),
                      ...(q[field] ? [q[field]] : []),
                    ]),
                  ).sort();
              return (
                <label key={field}>
                  {labels[field]}
                  <select
                    aria-label={labels[field]}
                    value={q[field] || ""}
                    onChange={(e) => change({ ...q, [field]: e.target.value })}
                  >
                    <option value="">All</option>
                    {choices.map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                </label>
              );
            })}
          </div>
          <div className={s.row}>
            <span role="status">
              {!posts
                ? "Loading resources…"
                : results.length +
                  " " +
                  (tab === 1 ? "student samples" : "resources")}
            </span>
            {tab === 1 && (
              <select
                aria-label="Sort resources"
                value={q.order || "Newest first"}
                onChange={(e) => change({ ...q, order: e.target.value })}
              >
                <option>Newest first</option>
                <option>Oldest first</option>
              </select>
            )}
            <button onClick={() => change({})}>Clear filters</button>
          </div>
          {posts && !results.length && (
            <div className={s.empty}>
              {tab === 2 && !collection.length ? (
                <>
                  <h2>No bookmarks yet</h2>
                  <p>
                    Use the bookmark on a library or student resource to keep it
                    here.
                  </p>
                </>
              ) : (
                <>
                  <h2>No matching resources</h2>
                  <p>
                    Try a broader search or clear the filters. The curated
                    library currently covers CBSE Class 9 Mathematics, Sequences
                    &amp; Progressions.
                  </p>
                </>
              )}
            </div>
          )}
          <div className={s.cards} key={tab}>
            {results.map((item) => (
              <article key={item.id} className={s.card}>
                <div className={s.row}>
                  <span className={s.tag}>
                    {item.post ? "Student sample · " : ""}
                    {item.kind}
                  </span>
                  {bookmark(item)}
                </div>
                <div className={s.plate}>
                  {item.post?.attachment ? (
                    <>
                      <Icon name="file" />
                      {item.post.attachment.name}
                    </>
                  ) : (
                    item.preview
                  )}
                </div>
                <h2>{item.title}</h2>
                <small>
                  {item.board} · {item.year} · {item.level} · {item.subject}
                  <br />
                  {item.chapter}
                </small>
                <p>{item.description}</p>
                <small>{byline(item)}</small>
                <div className={s.actions}>
                  <button onClick={() => show(item)}>
                    {item.post ? "Preview" : "Read"}
                    <Icon name="arrow" />
                  </button>
                  {revise(item)}
                </div>
              </article>
            ))}
          </div>
        </main>
      </div>
      {modal === "timer" ? (
        <Panel
          mode={Action.Study}
          study={study}
          returnTo="Study Resources"
          open={close}
          close={close}
        >
          {null}
        </Panel>
      ) : modal === "upload" ? (
        <Sheet title="Upload resource" close={close}>
          <Upload close={close} />
        </Sheet>
      ) : (
        modal && (
          <Sheet title={modal.title} close={close}>
            <div className={s.row}>
              {bookmark(modal)}
              {revise(modal)}
            </div>
            {modal.post ? (
              <div className={s.reader}>
                <small>Student sample · {byline(modal)}</small>
                <p>{modal.description}</p>
                <strong>{modal.post.attachment?.name || modal.chapter}</strong>
                <div className={s.excerpt}>{modal.preview}</div>
                {modal.post.attachment && (
                  <p>Sample excerpt only. No PDF is available to download.</p>
                )}
                <div className={s.row}>
                  <a href={"/community?post=" + encodeURIComponent(modal.id)}>
                    Original Community post ↗
                  </a>
                  <button
                    aria-pressed={marks.reported.includes(modal.id)}
                    onClick={() => toggle("reported", modal.id)}
                  >
                    {marks.reported.includes(modal.id)
                      ? "Undo report"
                      : "Report"}
                  </button>
                </div>
                <p role="status">
                  {marks.reported.includes(modal.id)
                    ? "Flagged locally. No report was sent."
                    : "Reports are local to this demo."}
                </p>
              </div>
            ) : (
              <Reader item={modal} />
            )}
          </Sheet>
        )
      )}
    </div>
  );
}
