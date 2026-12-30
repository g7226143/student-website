import { Action } from "./items";
import { useEffect, useRef, useState } from "react";
import { Icon, featureIcons } from "./Icon";
import { items } from "./items";
import { localDay, timeText, type Study } from "./study";

type Props = { study: Study; open: (id: number) => void };
function Focus({ study, open }: Props) {
  const { data, set, start, pause, stop, finish, finished } = study;
  const { session, tasks } = data;
  const next = tasks.findIndex(
    (t) => !t.done && (!t.date || t.date <= localDay()),
  );
  const [confirm, ask] = useState(false);
  return (
    <>
      {session ? (
        <div className="focus">
          <h3>{tasks[session.task].title}</h3>
          <div role="timer" className="timer">
            {timeText(study)}
          </div>
          <div className="line center">
            <button
              className="primary"
              onClick={() => (session.ends ? pause() : start(session.task))}
            >
              <Icon name={session.ends ? "pause" : "play"} />
              {session.ends ? "Pause timer" : "Resume timer"}
            </button>
            <button onClick={() => ask(true)}>End</button>
          </div>
          {confirm && (
            <div className="notice">
              <p>End this session without logging it?</p>
              <div className="line center">
                <button
                  onClick={() => {
                    stop();
                    ask(false);
                  }}
                >
                  End session
                </button>
                <button onClick={() => ask(false)}>Keep timer</button>
              </div>
            </div>
          )}
          <button
            className="quiet"
            onClick={() => {
              finish(true);
              open(Action.Growth);
            }}
          >
            Preview completion <Icon name="arrow" />
          </button>
        </div>
      ) : (
        <>
          {finished && (
            <div className="notice">
              <p>{finished}</p>
              <button onClick={() => open(Action.Growth)}>
                See your growth <Icon name="arrow" />
              </button>
            </div>
          )}
          {next >= 0 ? (
            <div className="group">
              <span className="micro">Up next</span>
              <h3>{tasks[next].title}</h3>
              <button className="primary" onClick={() => start(next)}>
                <Icon name="play" />
                Start {tasks[next].minutes} minutes
              </button>
            </div>
          ) : (
            <p>Your plan is complete. Add a task whenever you’re ready.</p>
          )}
          <button
            className="fill"
            onClick={() => window.location.assign("/planner")}
          >
            {next < 0 ? "Add a task" : "Choose another task"}
            <Icon name="arrow" />
          </button>
        </>
      )}
      <label className="notelabel" htmlFor="notes">
        Study notes
      </label>
      <textarea
        id="notes"
        value={data.notes}
        maxLength={4000}
        rows={3}
        placeholder="Summarize an idea or save a question…"
        onChange={(e) => set({ ...data, notes: e.target.value })}
      />
      <details>
        <summary>Study resources</summary>
        <h3>Active recall</h3>
        <p>
          Close your book. Write three things you remember, then check your
          notes for gaps.
        </p>
        <h3>Practice problems</h3>
        <p>
          Try one without hints. Mark the step where you got stuck and solve it
          again after a break.
        </p>
      </details>
    </>
  );
}
function Growth({ study, open, awards }: Props & { awards: boolean }) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  const week = study.data.completed.filter((c) => c.when >= start.getTime());
  const count = week.length;
  const samples = week.filter((c) => c.sample).length;
  const minutes = week.reduce((sum, c) => sum + (c.sample ? 0 : c.minutes), 0);
  const badges = (
    <div className="badges">
      <h3>Sample achievements</h3>
      {[
        ["First light", "Completed a sunrise study session"],
        ["In the zone", "Focused for 60 minutes"],
        ["On a roll", "Studied for seven days straight"],
      ].map(([title, subtitle], i) => (
        <div key={title} className="badge">
          <span className="medal">
            <Icon name={i === 0 ? "sun" : i === 1 ? "timer" : "trophy"} />
          </span>
          <div>
            <h3>{title}</h3>
            <p>{subtitle}</p>
          </div>
        </div>
      ))}
    </div>
  );
  return (
    <>
      {awards && badges}
      <div className="group weekly">
        <span className="micro">This week · Goal of 5 sessions</span>
        <strong>
          {count} {count === 1 ? "session" : "sessions"}
        </strong>
        <div className="bars">
          {[1, 2, 3, 4, 5].map((i) => (
            <i key={i} className={i <= count ? "lit" : ""} />
          ))}
        </div>
        <p>
          {minutes} focus minutes
          {samples > 0 &&
            " · " +
              samples +
              " sample " +
              (samples === 1 ? "session" : "sessions")}
        </p>
      </div>
      <button
        className="primary fill"
        onClick={() =>
          study.data.session
            ? open(Action.Study)
            : window.location.assign("/planner")
        }
      >
        {study.data.session
          ? "Return to timer"
          : count
            ? "Plan another session"
            : "Plan your first session"}{" "}
        <Icon name="arrow" />
      </button>
      {!awards && badges}
    </>
  );
}
function Community({ study }: Props) {
  const { data, set } = study;
  return (
    <>
      <p className="lead">
        Explore sample study circles. Joining here is a private preview. Nothing
        is shared.
      </p>
      {[
        [
          "Physics lab",
          "12 students",
          "Compare solutions to three questions about momentum.",
        ],
        [
          "The math table",
          "8 students",
          "Work through a set of linear equations together.",
        ],
        [
          "Quiet library",
          "24 students",
          "Set a goal, then study independently for 25 minutes.",
        ],
      ].map(([name, size, topic], i) => {
        const joined = data.groups.includes(i);
        return (
          <div key={name} className="group">
            <span className="micro">{size}</span>
            <h3>{name}</h3>
            <p>{topic}</p>
            <button
              aria-pressed={joined}
              aria-label={(joined ? "Leave " : "Join ") + name + " preview"}
              onClick={() =>
                set({
                  ...data,
                  groups: joined
                    ? data.groups.filter((n) => n !== i)
                    : [...data.groups, i],
                })
              }
            >
              <Icon name={joined ? "check" : "plus"} />
              {joined ? "Joined · Leave" : "Join preview"}
            </button>
          </div>
        );
      })}
    </>
  );
}

export default function Panel({
  mode,
  close,
  children,
  returnTo = "room",
  ...props
}: Props & {
  returnTo?: "room" | "Community" | "Planner";
  mode: number;
  close: () => void;
  children: React.ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  useEffect(() => {
    dialog.current!.scrollTop = 0;
    title.current!.focus({ preventScroll: true });
  }, [mode]);
  return (
    <dialog
      ref={dialog}
      aria-labelledby="panel-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <section>
        <div className="panel-bar">
          <span className="kicker">
            <Icon name={featureIcons[mode]} />
            {mode === Action.Settings ? "After Hours" : "Study room · Demo"}
          </span>
          <button
            className="round"
            onClick={close}
            aria-label={`Close and return to ${returnTo}`}
          >
            <Icon name="close" />
          </button>
        </div>
        <h2 ref={title} tabIndex={-1} id="panel-title">
          {mode === Action.Community && returnTo === "Community"
            ? "Study circles"
            : items[mode]}
        </h2>

        {mode === Action.Study && <Focus {...props} />}
        {(mode === Action.Achievements || mode === Action.Growth) && (
          <Growth {...props} awards={mode === Action.Achievements} />
        )}
        {mode === Action.Community && <Community {...props} />}
        {mode === Action.Settings && children}
        {mode !== Action.Settings && (
          <p className="privacy">
            {props.study.local
              ? "Saved only in this browser."
              : "Storage unavailable. Changes last until you reload."}
          </p>
        )}
      </section>
    </dialog>
  );
}
