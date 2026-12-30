import { useState } from "react";
import { Icon } from "../Icon";
import { samples, rank, type BoardPeriod } from "./scores";
import { rate } from "./analytics";
import s from "./growth.module.css";
export function Leaderboard() {
  const [period, set] = useState<BoardPeriod>("Weekly");
  return (
    <aside className={s.board + " " + s.card} aria-label="Demo leaderboard">
      <div className={s.line}>
        <Icon name="trophy" />
        <h2>Leaderboard</h2>
      </div>
      <p>Demo · Fictional students only</p>
      <div className={s.tabs} role="group" aria-label="Leaderboard period">
        {(["Weekly", "Monthly"] as const).map((k) => (
          <button key={k} aria-pressed={period === k} onClick={() => set(k)}>
            {k}
          </button>
        ))}
      </div>
      <div className={s.between}>
        <small>Rank & display name</small>
        <small>Targets</small>
      </div>
      <ol>
        {rank(samples[period]).map((row) => (
          <li key={row.displayName} data-top={row.rank <= 3}>
            <span aria-label={"Rank " + row.rank}>#{row.rank}</span>
            <div className={s.avatar} aria-hidden="true">
              {row.displayName
                .split(" ")
                .map((v) => v[0])
                .join("")}
            </div>
            <div>
              <strong>{row.displayName}</strong>
              <small>
                {rate(row.completed, row.planned)}% · {row.activeDays} active
                days
              </small>
            </div>
            <b>{row.completed}</b>
          </li>
        ))}
      </ol>
      <p>
        Students who finish more distinct targets rank higher. Completion rate
        breaks ties. Equal scores share a rank.
      </p>
      <p>
        Active days count days with a completed target. Target counts alone
        cannot measure mastery.
      </p>
      <div className={s.private}>
        <Icon name="shield" />
        Your progress is private. You aren’t ranked.
      </div>
    </aside>
  );
}
