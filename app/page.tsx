"use client";
import dynamic from "next/dynamic";
import { useState, useEffect, useRef } from "react";
const Room = dynamic(() => import("./Room"), { ssr: false });
import { items } from "./items";
const details = [
  "",
  "",
  "Your textbooks and saved notes will appear here.",
  "Your milestones and study streaks will appear here.",
  "Your weekly schedule and upcoming study sessions will appear here.",
];
export default function Page() {
  const [mode, set] = useState(-1),
    [day, toggle] = useState(false),
    [hover, label] = useState(""),
    [ready, start] = useState(false),
    [skip, end] = useState(false),
    [reduced, reduce] = useState(false),
    [fallback, fail] = useState(false),
    [open, show] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  function select(i: number) {
    end(true);
    label("");
    if (i === 1) toggle((d) => !d);
    else set(i);
  }
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => reduce(media.matches);
    sync();
    media.addEventListener("change", sync);
    if (!document.createElement("canvas").getContext("webgl2")) fail(true);
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        set(-1);
        end(true);
      }
    };
    window.addEventListener("keydown", key);
    return () => {
      media.removeEventListener("change", sync);
      window.removeEventListener("keydown", key);
    };
  }, []);
  useEffect(() => {
    show(false);
    if (mode < 0) return;
    const t = setTimeout(
      () => show(true),
      mode === 0 && !reduced && !fallback ? 1150 : 0,
    );
    return () => clearTimeout(t);
  }, [mode, reduced, fallback]);
  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);
  return (
    <main className={day ? "day" : ""}>
      {!fallback && (
        <Room
          {...{ day, select, label, mode, reduced, skip, start, end, fail }}
        />
      )}
      {!ready && !fallback && (
        <div className="loading">Entering study room…</div>
      )}
      {ready && !skip && !reduced && (
        <button className="skip" onClick={() => end(true)}>
          Skip intro ↵
        </button>
      )}
      {hover && mode < 0 && <output>{hover}</output>}
      <nav className={fallback ? "fallback" : ""} aria-label="Room controls">
        {fallback && <p>Study room · 3D unavailable on this device</p>}
        {items.map((s, i) => (
          <button key={s} onClick={() => select(i)}>
            {i === 1 ? (day ? "Night mode" : "Daylight") : s}
          </button>
        ))}
      </nav>
      {open && mode >= 0 && (
        <dialog ref={dialog} onCancel={() => set(-1)}>
          <small>
            {mode === 0 ? "DEMO PROFILE   /   03 UNLOCKED" : "COMING SOON"}
          </small>
          <h1>{items[mode]}</h1>
          {mode === 0 ? (
            [
              "First light|Completed a sunrise study session",
              "In the zone|Focused for 60 minutes",
              "On a roll|Studied for seven days straight",
            ].map((s, i) => (
              <article key={s}>
                <b>{["☀", "◷", "✧"][i]}</b>
                <div>
                  {s.split("|")[0]}
                  <p>{s.split("|")[1]}</p>
                </div>
              </article>
            ))
          ) : (
            <p>{details[mode]}</p>
          )}
          <button onClick={() => set(-1)}>← Back to room</button>
        </dialog>
      )}
    </main>
  );
}
