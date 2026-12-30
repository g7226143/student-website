import { useEffect, useState } from "react";
import { Icon } from "../Icon";
import type { Achievement } from "./achievements";
import s from "./growth.module.css";
export function Meter({ value, label }: { value: number; label: string }) {
  return (
    <div
      className={s.track}
      role="progressbar"
      aria-label={label}
      aria-valuenow={value}
    >
      <span style={{ transform: "scaleX(" + value / 100 + ")" }} />
    </div>
  );
}
export function Badges({ badges }: { badges: Achievement[] }) {
  const earned = badges.filter((b) => b.earned);
  const signature = earned.map((b) => b.name).join("|");
  const [fresh, reveal] = useState<string[]>([]);
  useEffect(() => {
    const key = "after-hours:seen-badges:v1";
    try {
      const previous = localStorage.getItem(key);
      reveal(
        previous === null
          ? []
          : signature
              .split("|")
              .filter((name) => name && !previous.split("|").includes(name)),
      );
      localStorage.setItem(key, signature);
    } catch {}
  }, [signature]);
  return (
    <section
      id="achievements"
      tabIndex={-1}
      aria-label="Achievements"
      className={s.card + " " + s.badges}
    >
      <div className={s.between}>
        <h2>Achievements</h2>
        <strong>
          {earned.length} of {badges.length} earned
        </strong>
      </div>
      <p>Based on your saved targets across all time.</p>
      {badges.map((b, i) => (
        <div
          className={s.badge}
          key={b.name}
          data-earned={b.earned}
          data-new={fresh.includes(b.name)}
        >
          <span className={s.medal}>
            <Icon
              name={
                i === 0
                  ? "sun"
                  : i === 4
                    ? "calendar"
                    : i === 1
                      ? "book"
                      : i === 2
                        ? "growth"
                        : "trophy"
              }
            />
          </span>
          <div>
            <div className={s.between}>
              <h3>{b.name}</h3>
              <small>
                {b.earned ? "Earned" : "Locked · " + b.value + "/" + b.goal}
              </small>
            </div>
            <p>{b.criteria}</p>
            {!b.earned && (
              <Meter
                label={b.name}
                value={Math.round((b.value / b.goal) * 100)}
              />
            )}
          </div>
        </div>
      ))}
    </section>
  );
}
