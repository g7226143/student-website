import { Icon } from "../Icon";
import type { Post } from "./data";
import s from "./community.module.css";
export function Sidebar({
  posts,
  search,
}: {
  posts: Post[];
  search: (term: string) => void;
}) {
  const subjects = [...new Set(posts.map((p) => p.subject))]
    .map((subject) => ({
      subject,
      count: posts
        .filter((p) => p.subject === subject)
        .reduce((n, p) => n + p.likes, 0),
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);
  const peak = Math.max(1, ...subjects.map((item) => item.count));
  return (
    <aside className={s.sidebar}>
      <div className={s.sidebox}>
        <h2>
          <Icon name="growth" />
          Trending subjects
        </h2>
        {subjects.map(({ subject, count }, i) => (
          <button
            key={subject}
            className={s.rank}
            onClick={() => search(subject)}
          >
            <span className={s.rankIndex}>0{i + 1}</span>
            <span className={s.rankBody}>
              <span className={s.rankTop}>
                <strong>{subject}</strong>
                <small>{count} likes</small>
              </span>
              <span className={s.meter} aria-hidden="true">
                <i style={{ width: `${Math.round((count / peak) * 100)}%` }} />
              </span>
            </span>
          </button>
        ))}
      </div>
      <div className={s.sidebox}>
        <h2>
          <Icon name="book" />
          Study topics
        </h2>
        <div className={s.chips}>
          {[
            "Projectile motion",
            "Integration",
            "Enzyme activity",
            "Active recall",
            "Momentum",
          ].map((t) => (
            <button key={t} onClick={() => search(t)}>
              {t}
            </button>
          ))}
        </div>
      </div>
      <div className={s.rules}>
        <h2>
          <Icon name="shield" />
          Community guidelines
        </h2>
        <p>
          Be kind when correcting mistakes. Credit original work and leave
          personal details out of posts.
        </p>
      </div>
    </aside>
  );
}
