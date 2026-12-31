import { useEffect, useRef, useState } from "react";
import { Icon } from "../Icon";
import { categories, type Post } from "./data";
import type { FeedState } from "./useFeed";
import { PostCard, avatarTone, initials } from "./PostCard";
import { Sheet } from "./Sheet";
import s from "./community.module.css";

function pageNumbers(page: number, pages: number) {
  if (pages <= 5) return Array.from({ length: pages }, (_, i) => i + 1);
  if (page <= 3) return [1, 2, 3, 4, null, pages];
  if (page >= pages - 2)
    return [1, null, pages - 3, pages - 2, pages - 1, pages];
  return [1, null, page - 1, page, page + 1, null, pages];
}

export function Feed({
  feed,
  create,
}: {
  feed: FeedState;
  create: () => void;
}) {
  const [detail, show] = useState<{ post: Post; comments: boolean } | null>(
    null,
  );
  const { visible, category, filter, saved, now, reactions } = feed;
  const start = useRef<HTMLDivElement>(null);
  const { page, pages, setPage } = feed;
  function goTo(next: number) {
    setPage(next);
    requestAnimationFrame(() => {
      start.current?.focus({ preventScroll: true });
      start.current?.scrollIntoView({
        block: "start",
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
    });
  }
  const opened = useRef(false);
  useEffect(() => {
    if (!now || opened.current) return;
    opened.current = true;
    const id = new URL(location.href).searchParams.get("post");
    const post = feed.examples.find((item) => item.id === id);
    if (post) show({ post, comments: false });
  }, [now, feed.examples]);
  const current = detail?.post;
  const replies = current
    ? [...current.comments, ...reactions(current.id).activity.replies]
    : [];
  return (
    <div className={s.feed}>
      <button className={s.prompt} onClick={create}>
        <span className={s.avatar}>Y</span>Share notes or ask a question…
        <Icon name="edit" />
      </button>
      <div className={s.filters} role="group" aria-label="Filter by category">
        {(["All", ...categories] as const).map((c) => (
          <button
            key={c}
            aria-pressed={c === category}
            onClick={() => filter(c)}
          >
            {c}
          </button>
        ))}
      </div>
      <div
        className={s.sort}
        ref={start}
        tabIndex={-1}
        role="group"
        aria-label={`Posts, page ${page} of ${pages}`}
      >
        <span aria-live="polite">
          {saved
            ? "Saved posts"
            : feed.query.trim() || category !== "All"
              ? "Results"
              : "Latest posts"}{" "}
          · {feed.total}
          {pages > 1 && ` · Page ${page} of ${pages}`}
        </span>
        <span>Newest first</span>
      </div>
      {!visible.length && (
        <div className={s.empty}>
          <h2>{saved ? "No saved posts here" : "No matching posts"}</h2>
          <p>Try a different subject or clear the filters.</p>
          <button onClick={() => feed.reset()}>Show all posts</button>
        </div>
      )}
      {visible.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          now={now}
          {...reactions(post.id)}
          expand={(comments) => show({ post, comments })}
        />
      ))}
      {pages > 1 && (
        <div role="navigation" aria-label="Feed pages" className={s.pagination}>
          <button disabled={page === 1} onClick={() => goTo(page - 1)}>
            Previous
          </button>
          <div>
            {pageNumbers(page, pages).map((n, i) =>
              n === null ? (
                <span key={"gap" + i} aria-hidden="true">
                  …
                </span>
              ) : (
                <button
                  key={n}
                  aria-label={"Page " + n}
                  aria-current={n === page ? "page" : undefined}
                  onClick={() => goTo(n)}
                >
                  {n}
                </button>
              ),
            )}
          </div>
          <button disabled={page === pages} onClick={() => goTo(page + 1)}>
            Next
          </button>
        </div>
      )}
      {current && (
        <Sheet
          title="Post details"
          close={() => {
            show(null);
            const url = new URL(location.href);
            if (url.searchParams.has("post")) {
              url.searchParams.delete("post");
              history.replaceState(history.state, "", url);
            }
          }}
          comments={detail.comments}
        >
          <PostCard post={current} now={now} {...reactions(current.id)} />
          <div className={s.replies}>
            <h3>Comments ({replies.length})</h3>
            <div className={s.replyList} aria-live="polite">
              {!replies.length && (
                <p className={s.noReplies}>
                  No comments yet. Start the thread.
                </p>
              )}
              {replies.map((r, i) => (
                <div className={s.replyItem} key={i}>
                  <span
                    className={s.avatarSm}
                    data-tone={avatarTone(r.author)}
                    aria-hidden="true"
                  >
                    {initials(r.author)}
                  </span>
                  <div className={s.replyBody}>
                    <strong>{r.author}</strong>
                    <p>{r.body}</p>
                  </div>
                </div>
              ))}
            </div>
            <form
              className={s.replyForm}
              onSubmit={(e) => {
                e.preventDefault();
                const entry = e.currentTarget.elements.namedItem(
                  "reply",
                ) as HTMLInputElement;
                if (entry.value.trim()) {
                  feed.reply(current.id, entry.value.trim());
                  entry.value = "";
                  entry.focus();
                }
              }}
            >
              <input
                type="text"
                id="reply"
                name="reply"
                aria-label="Add a comment"
                placeholder="Add a local comment…"
                required
                maxLength={600}
              />
              <button aria-label="Post comment" className="primary">
                <Icon name="arrow" />
              </button>
            </form>
          </div>
        </Sheet>
      )}
    </div>
  );
}
