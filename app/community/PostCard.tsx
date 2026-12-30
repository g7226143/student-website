import { useId } from "react";
import { Icon } from "../Icon";
import { type Post, type Activity, relative } from "./data";
import s from "./community.module.css";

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
          width="19"
          height="19"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M19 0H0V19"
            fill="none"
            stroke="#d7ead6"
            strokeOpacity=".11"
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
          <path d="M0 0L6 3 0 6" fill="#d8eca7" />
        </marker>
      </defs>
      <rect width="620" height="218" fill="#193732" />
      <rect width="620" height="218" fill={`url(#${id}grid)`} />
      <g fill="none" stroke="#d6e9dc" strokeWidth="1.45">
        <path d="M35 26V172H373M30 33L35 25 40 33M366 167L374 172 366 177" />
        <path d="M35 172Q193 -93 351 172" stroke="#d4eea2" strokeWidth="2.6" />
        <path d="M193 40V172M35 40H193" strokeDasharray="5 6" opacity=".56" />
        <path d="M35 172L88 82" markerEnd={`url(#${id}tip)`} stroke="#d4eea2" />
        <path d="M72 172Q72 151 54 141M35 187V195M35 191H169M217 191H351M351 187V195" />
      </g>
      <g fill="#efc987">
        <circle cx="193" cy="40" r="5.5" />
        <circle cx="35" cy="172" r="4" />
        <circle cx="351" cy="172" r="4" />
      </g>
      <g
        fontFamily="Georgia,serif"
        fontStyle="italic"
        fill="#f8f8ef"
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
        <path d="M456 50H567M456 126H567" stroke="#f8f8ef" />
        <text x="407" y="196" fill="#d4eea2">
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
    <article className={s.card}>
      <div className={s.author}>
        <span className={s.avatar}>
          {p.author
            .split(" ")
            .map((v) => v[0])
            .join("")}
        </span>
        <div>
          <strong>{p.author}</strong>
          <small>
            {p.subject} · {relative(p.createdAt, now)}
          </small>
        </div>
        <span className={s.tag}>{p.category}</span>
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
          {p.formula && <div>{p.formula}</div>}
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
          <Icon name="file" />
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
          aria-label="Like"
          aria-pressed={a.liked}
          onClick={() => react("liked")}
        >
          <Icon name="heart" />
          {p.likes + Number(a.liked)}
        </button>
        <button
          className={question ? s.reply : undefined}
          aria-label={question ? "Reply" : "Comments"}
          onClick={() =>
            expand ? expand(true) : document.getElementById("reply")?.focus()
          }
        >
          <Icon name="comment" />
          {question ? "Reply · " : discussion ? "Comment · " : ""}
          {count}
        </button>
        <button
          aria-label="Save"
          aria-pressed={a.saved}
          onClick={() => react("saved")}
        >
          <Icon name="bookmark" />
          {p.saves + Number(a.saved)}
        </button>
      </div>
    </article>
  );
}
