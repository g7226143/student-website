import { useId } from "react";
import { Icon } from "../Icon";
import { type Post, type Activity, relative } from "./data";
import s from "./community.module.css";

export function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((v) => v[0]?.toUpperCase() ?? "")
    .join("");
}

export function avatarTone(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++)
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  return hash % 4;
}

function Diagram() {
  const id = useId();
  return (
    <svg
      className={s.diagram}
      viewBox="0 0 620 218"
      role="img"
      aria-label="Projectile motion. Range equals initial speed squared times sine of twice the launch angle divided by gravity. Maximum height equals initial speed squared times sine squared of the launch angle divided by twice gravity."
    >
      <defs>
        <pattern
          id={id + "grid"}
          width="20"
          height="20"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M20 0H0V20"
            fill="none"
            style={{ stroke: "var(--diagram-grid)" }}
          />
        </pattern>
        <marker
          id={id + "tip"}
          markerWidth="7"
          markerHeight="7"
          refX="5"
          refY="3"
          orient="auto"
        >
          <path d="M0 0L6 3 0 6" style={{ fill: "var(--diagram-accent)" }} />
        </marker>
      </defs>
      <rect width="620" height="218" style={{ fill: "var(--diagram-bg)" }} />
      <rect width="620" height="218" fill={`url(#${id}grid)`} />
      <g
        fill="none"
        strokeWidth="1.45"
        style={{ stroke: "var(--diagram-axis)" }}
      >
        <path d="M35 26V172H373M30 33L35 25 40 33M366 167L374 172 366 177" />
        <path
          d="M35 172Q193 -93 351 172"
          strokeWidth="2.6"
          style={{ stroke: "var(--diagram-accent)" }}
        />
        <path d="M193 40V172M35 40H193" strokeDasharray="5 6" opacity=".52" />
        <path
          d="M35 172L88 82"
          markerEnd={`url(#${id}tip)`}
          style={{ stroke: "var(--diagram-accent)" }}
        />
        <path d="M72 172Q72 151 54 141M35 187V195M35 191H169M217 191H351M351 187V195" />
      </g>
      <g style={{ fill: "var(--diagram-dot)" }}>
        <circle cx="193" cy="40" r="5.5" />
        <circle cx="35" cy="172" r="4" />
        <circle cx="351" cy="172" r="4" />
      </g>
      <g
        style={{
          fontFamily: "var(--font-display)",
          fill: "var(--diagram-ink)",
        }}
        fontStyle="italic"
        fontSize="21"
      >
        <text x="46" y="88">
          v₀
        </text>
        <text x="80" y="163">
          θ
        </text>
        <text x="203" y="109">
          H
        </text>
        <text x="186" y="199">
          R
        </text>
        <text x="407" y="57">
          R ={" "}
        </text>
        <text x="468" y="41">
          v₀² sin 2θ
        </text>
        <text x="502" y="83">
          g
        </text>
        <text x="407" y="132">
          H ={" "}
        </text>
        <text x="468" y="117">
          v₀² sin² θ
        </text>
        <text x="498" y="156">
          2g
        </text>
        <path
          d="M456 50H567M456 126H567"
          style={{ stroke: "var(--diagram-ink)" }}
        />
        <text x="407" y="196" style={{ fill: "var(--diagram-highlight)" }}>
          T = 2v₀ sin θ / g
        </text>
      </g>
    </svg>
  );
}

export type Reactions = {
  activity: Activity;
  react: (action: "liked" | "saved") => void;
};
export function PostCard({
  post: p,
  now,
  activity: a,
  react,
  expand,
}: {
  post: Post;
  now: number;
  expand?: (comments: boolean) => void;
} & Reactions) {
  const question = p.category === "Doubts";
  const discussion = p.category === "Discussions";
  const count = a.replies.length + p.comments.length;
  return (
    <article className={s.card} data-category={p.category}>
      <div className={s.author}>
        <span className={s.avatar} data-tone={avatarTone(p.author)}>
          {initials(p.author)}
        </span>
        <div>
          <strong>{p.author}</strong>
          <small>
            {p.subject} · {relative(p.createdAt, now)}
          </small>
        </div>
        <span className={s.tag} data-category={p.category}>
          {p.category}
        </span>
      </div>
      <h3 className={question ? s.question : undefined}>
        {question && <Icon name="question" />}
        {expand ? (
          <button className={s.title} onClick={() => expand(false)}>
            {p.title}
          </button>
        ) : (
          p.title
        )}
      </h3>
      {p.category === "Notes" && !p.diagram ? (
        <div className={s.note}>
          {p.formula && <div className={s.formula}>{p.formula}</div>}
          <p className={s.body}>{p.body}</p>
        </div>
      ) : (
        <p className={s.body}>{p.body}</p>
      )}
      {p.diagram &&
        (expand ? (
          <button
            className={s.preview}
            aria-label="Expand projectile notes"
            onClick={() => expand(false)}
          >
            <Diagram />
          </button>
        ) : (
          <Diagram />
        ))}
      {p.attachment && (
        <div className={s.file}>
          <span className={s.fileIcon}>
            <Icon name="file" />
          </span>
          <div>
            <strong>{p.attachment.name}</strong>
            <small>{p.attachment.size} · Sample PDF</small>
          </div>
          {expand ? (
            <button
              aria-label="Preview attachment"
              onClick={() => expand(false)}
            >
              <Icon name="arrow" />
            </button>
          ) : (
            <p>{p.attachment.preview}</p>
          )}
        </div>
      )}
      <div className={s.actions}>
        <button
          data-kind="like"
          aria-label="Like"
          aria-pressed={a.liked}
          onClick={() => react("liked")}
        >
          <Icon name="heart" />
          <span>{p.likes + Number(a.liked)}</span>
        </button>
        <button
          className={question ? s.reply : undefined}
          aria-label={question ? "Reply" : "Comments"}
          onClick={() =>
            expand ? expand(true) : document.getElementById("reply")?.focus()
          }
        >
          <Icon name="comment" />
          <span>
            {question ? "Reply · " : discussion ? "Comment · " : ""}
            {count}
          </span>
        </button>
        <button
          data-kind="save"
          aria-label="Save"
          aria-pressed={a.saved}
          onClick={() => react("saved")}
        >
          <Icon name="bookmark" />
          <span>{p.saves + Number(a.saved)}</span>
        </button>
      </div>
    </article>
  );
}
