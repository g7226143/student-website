"use client";

import dynamic from "next/dynamic";
import {
  Component,
  memo,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  Action,
  dock,
  items,
  objectName,
  type Destination,
  type View,
} from "./items";
import { Icon, featureIcons } from "./Icon";
import { useGrowth } from "./growth/useGrowth";
import Panel from "./Panels";
import { timeText, useStudy } from "./study";

const Room = memo(dynamic(() => import("./Room"), { ssr: false }));
class RoomBoundary extends Component<{
  fail: () => void;
  children: React.ReactNode;
}> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.fail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

type Status = "checking" | "loading" | "live" | "still" | "failed";
function preference(name: string, value?: boolean) {
  try {
    const key = "after-hours:" + name;
    if (value !== undefined) localStorage.setItem(key, String(value));
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function supported(onSoftware?: () => void) {
  try {
    const test = document.createElement("canvas").getContext("webgl2");
    const info = test?.getExtension("WEBGL_debug_renderer_info");
    if (
      info &&
      /swiftshader|llvmpipe|software rasterizer/i.test(
        test?.getParameter(info.UNMASKED_RENDERER_WEBGL),
      )
    ) {
      onSoftware?.();
    }
    test?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!test;
  } catch {
    return false;
  }
}

export default function Page() {
  const [status, setStatus] = useState<Status>("checking");
  const [day, setDay] = useState(false);
  const [paused, pause] = useState(false);
  const [skip, setSkip] = useState(false);
  const [mode, setMode] = useState(-1);
  const [zooming, zoom] = useState(false);
  const [labels, showLabels] = useState(false);
  const [exploring, explore] = useState(false);
  const [seen, dismiss] = useState(false);
  const [hover, label] = useState(-1);
  const [view, setView] = useState<View | null>("desk");
  const [destination, request] = useState<Destination>({
    view: "desk",
    seq: 0,
  });
  const pins = useRef<(HTMLButtonElement | null)[]>([]);
  const dockRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const restore = useRef<HTMLElement | null>(null);
  const tooltip = useRef<HTMLSpanElement>(null);
  const study = useStudy();
  const session = study.data.session;
  const { earned } = useGrowth(study.data.tasks);
  const live = status === "live";
  const loading = status === "checking" || status === "loading";
  const panel = mode >= 0 && !zooming;
  const intro = live && !skip && !paused;
  const hero = !labels && !exploring && !zooming;
  const fail = useCallback(() => {
    setStatus("failed");
    showLabels(false);
    label(-1);
    explore(false);
  }, []);
  const start = useCallback(() => {
    setStatus("live");
    preference("visited", true);
  }, []);
  const end = useCallback(() => setSkip(true), []);
  const move = useCallback(
    (next: View | null) => {
      explore(true);
      dismiss(true);
      label(-1);
      setView(next);
      end();
    },
    [end],
  );

  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      const stop = media.matches || preference("pause") === "true";
      pause(stop);
      if (stop) end();
    };
    sync();
    media.addEventListener("change", sync);
    setDay(preference("day") === "true");
    if (preference("visited") === "true") end();
    const connection = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;
    const still = preference("still");
    if (still === "true" || (connection?.saveData && still !== "false"))
      setStatus("still");
    else
      setStatus(
        supported(() => {
          // Avoid a continuous render loop on CPU-only graphics. Play remains available.
          if (preference("pause") === null) {
            pause(true);
            end();
          }
        })
          ? "loading"
          : "failed",
      );
    return () => media.removeEventListener("change", sync);
  }, [end]);

  const close = useCallback(() => {
    zoom(false);
    setMode(-1);
    label(-1);
    requestAnimationFrame(() => {
      const target = restore.current;
      if (target?.isConnected && target.getClientRects().length)
        target.focus({ preventScroll: true });
      else dockRefs.current[Action.Planner]?.focus({ preventScroll: true });
    });
  }, []);
  useEffect(() => {
    if (panel) return;
    function key(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      if (zooming) close();
      else if (intro) end();
      else showLabels(false);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [panel, zooming, close, intro, end]);
  useEffect(() => {
    if (!zooming) return;
    if (paused || !live) {
      zoom(false);
      return;
    }
    const timer = setTimeout(() => zoom(false), 1120);
    return () => clearTimeout(timer);
  }, [zooming, paused, live]);

  const select = useCallback(
    (id: number, trigger?: HTMLElement) => {
      end();
      label(-1);
      dismiss(true);
      if (id === Action.Growth) {
        window.location.assign("/growth");
        return;
      }
      if (id === Action.Planner) {
        window.location.assign("/planner");
        return;
      }
      if (id === Action.Community) {
        window.location.assign("/community");
        return;
      }
      if (id === Action.Lamp) {
        preference("day", !day);
        setDay(!day);
        return;
      }
      if (mode < 0)
        restore.current =
          trigger ??
          dockRefs.current[id === Action.Achievements ? Action.Growth : id];
      zoom(id === Action.Achievements && live && !paused && mode < 0);
      setMode(id);
    },
    [mode, day, paused, live, end],
  );

  function aim(view: View, replay = false) {
    if (panel) close();
    setSkip(!replay);
    dismiss(true);
    label(-1);
    setView(view);
    explore(view !== "desk");
    request((prev) => ({ view, replay, seq: prev.seq + 1 }));
  }
  function toggleMotion() {
    end();
    preference("pause", !paused);
    pause(!paused);
  }
  function toggle3D() {
    showLabels(false);
    aim("desk");
    preference("still", live || loading);
    setStatus(live || loading ? "still" : supported() ? "loading" : "failed");
  }
  const light = objectName(1, day);
  const hint =
    status === "failed"
      ? "3D unavailable · Study tools are ready"
      : status === "still"
        ? "Still view · Enable 3D in room settings"
        : loading
          ? "Loading 3D room…"
          : "Tap an object or drag to look around.";
  const active = session ? Action.Study : Action.Planner;
  return (
    <main
      className={[
        day ? "day" : "night",
        hero ? "intro" : "explore",
        live ? "ready" : "poster",
        paused ? "paused" : "",
        zooming ? "zoom" : "",
      ].join(" ")}
      data-room={status}
    >
      <div
        className="scene"
        aria-hidden="true"
        style={{ cursor: hover >= 0 ? "pointer" : "grab" }}
        onPointerMove={(e) => {
          const el = tooltip.current;
          if (!el) return;
          el.style.left =
            Math.min(innerWidth - 94, Math.max(94, e.clientX)) + "px";
          el.style.top = Math.max(56, e.clientY - 19) + "px";
        }}
      >
        {(live || status === "loading") && (
          <RoomBoundary fail={fail}>
            <Room
              {...{
                day,
                mode,
                select,
                label,
                start,
                end,
                fail,
                skip,
                move,
                destination,
                pins,
                labels,
              }}
              earned={earned.length}
              reduced={paused}
              blocked={panel}
            />
          </RoomBoundary>
        )}
      </div>
      <div className="still" aria-hidden="true" />
      <div className="shade" aria-hidden="true" />
      <header>
        <button
          className="brand"
          aria-label="After Hours · Return to desk"
          onClick={() => {
            showLabels(false);
            aim("desk");
          }}
        >
          <Icon name="moon" />
          After Hours
        </button>
        <div className="tools">
          <button
            className="tool"
            onClick={() => select(Action.Lamp)}
            aria-label={light}
            title={light}
          >
            <Icon name={day ? "moon" : "sun"} />
            <span>{light}</span>
          </button>
          {(loading || live) && (
            <>
              <button
                className="tool"
                aria-pressed={labels}
                aria-label="Object labels"
                title="Object labels"
                onClick={() => {
                  showLabels(!labels);
                  end();
                  dismiss(true);
                  label(-1);
                }}
              >
                <Icon name="tag" />
                <span>Labels</span>
              </button>
              <button
                className="round"
                onClick={toggleMotion}
                aria-label={paused ? "Play room motion" : "Pause room motion"}
                title={paused ? "Play motion" : "Pause motion"}
              >
                <Icon name={paused ? "play" : "pause"} />
              </button>
            </>
          )}
          <button
            className="round"
            aria-label="Room settings"
            title="Room settings"
            onClick={(e) => select(Action.Settings, e.currentTarget)}
          >
            <Icon name="settings" />
          </button>
        </div>
      </header>
      {hero ? (
        <section className="welcome">
          <h1>
            Plan <em>{day ? "today’s" : "tonight’s"}</em>
            <br />
            study session.
          </h1>
          <p>Pick a task, start a timer and track your weekly progress.</p>
          <button
            className="primary"
            onClick={(e) => select(active, e.currentTarget)}
          >
            {session
              ? "Return to timer · " + timeText(study)
              : study.data.completed.length || study.data.tasks.length > 3
                ? "Open my plan"
                : "Try a sample plan"}
            <Icon name="arrow" />
          </button>
        </section>
      ) : (
        <h1 className="sr">After Hours study room</h1>
      )}
      {!zooming && !labels && (!seen || !live) && (
        <p className="hint">
          {live && <Icon name="drag" />}
          {live ? (
            <>
              <span className="mouse-hint">Drag to look around</span>
              <span className="touch-hint">{hint}</span>
            </>
          ) : (
            hint
          )}
        </p>
      )}
      <div className="sr" role="status">
        {live
          ? "3D room ready. Use the study shortcuts or select an object."
          : hint}{" "}
        {day ? "Daylight" : "Night mode"}. {study.finished}
      </div>
      {live && labels && (
        <div className="pins" role="group" aria-label="Room objects">
          {[
            Action.Achievements,
            Action.Lamp,
            Action.Study,
            Action.Growth,
            Action.Planner,
            Action.Community,
            Action.Study,
          ].map((id, i) => (
            <button
              key={i}
              className="pin"
              ref={(el) => {
                pins.current[i] = el;
              }}
              onClick={(e) => select(id, e.currentTarget)}
            >
              <span>{objectName(id, day)}</span>
            </button>
          ))}
        </div>
      )}
      <span
        aria-hidden="true"
        ref={tooltip}
        className="tooltip"
        hidden={hover < 0 || labels || mode >= 0}
      >
        {objectName(hover, day)}
      </span>
      {zooming && (
        <button className="skip" onClick={() => zoom(false)}>
          Open achievements <Icon name="arrow" />
        </button>
      )}
      {intro && (
        <button className="skip" onClick={end}>
          Skip intro <Icon name="arrow" />
        </button>
      )}
      {session && !zooming && (
        <button
          className="active-timer"
          onClick={(e) => select(Action.Study, e.currentTarget)}
        >
          <Icon name="timer" />
          {timeText(study)} {session.ends ? "left" : "paused"}
        </button>
      )}
      <footer>
        {(live || loading) && (
          <div className="views" role="group" aria-label="Camera view">
            <button aria-pressed={view === "desk"} onClick={() => aim("desk")}>
              {view !== "desk" && <Icon name="arrow" />} Desk
            </button>
            <button
              aria-pressed={view === "shelf"}
              onClick={() => aim("shelf")}
            >
              Shelf {view !== "shelf" && <Icon name="arrow" />}
            </button>
          </div>
        )}
        <nav aria-label="Study shortcuts">
          {dock.map((id) => (
            <button
              key={id}
              ref={(el) => {
                dockRefs.current[id] = el;
              }}
              onClick={(e) =>
                id === Action.Study
                  ? window.location.assign("/study")
                  : select(id, e.currentTarget)
              }
            >
              <Icon name={featureIcons[id]} />
              {items[id]}
              {id === Action.Study && session && <i />}
            </button>
          ))}
        </nav>
      </footer>
      {panel && (
        <Panel {...{ mode, close, study }} open={select}>
          <div className="settings">
            <p>
              {live
                ? "Drag to look around. Select a book to study, the laptop for achievements or the lamp to change the light."
                : hint}
            </p>
            <button onClick={toggle3D}>
              <Icon name="settings" />
              {live || loading
                ? "Use still background"
                : status === "failed"
                  ? "Retry 3D room"
                  : "Enable 3D room"}
            </button>
            {live && (
              <>
                <button onClick={() => aim("desk")}>
                  <Icon name="rotate" />
                  Return to desk
                </button>
                <button onClick={() => aim("shelf")}>
                  <Icon name="trophy" />
                  View shelf
                </button>
                {!paused && (
                  <button onClick={() => aim("desk", true)}>
                    <Icon name="play" />
                    Replay room entrance
                  </button>
                )}
              </>
            )}
            <button onClick={() => select(Action.Achievements)}>
              <Icon name="trophy" />
              View achievements
            </button>
          </div>
        </Panel>
      )}
    </main>
  );
}
