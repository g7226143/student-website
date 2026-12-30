import { useEffect, useState } from "react";
import {
  blank,
  samples,
  type Post,
  type Activity,
  type Draft,
  type Category,
} from "./data";
const pageSize = 10;
const storage = "after-hours:community:v1";
type Demo = { start: number; mine: Post[]; actions: Record<string, Activity> };
export function useFeed() {
  const [demo, set] = useState<Demo>({ start: 0, mine: [], actions: {} });
  const [now, clock] = useState(0);
  const [category, setCategory] = useState<Category | "All">("All");
  const [query, setQuery] = useState("");
  const [saved, onlySaved] = useState(false);
  const [requested, setPage] = useState(1);
  useEffect(() => {
    const initialPage = Number(new URL(location.href).searchParams.get("page"));
    if (Number.isSafeInteger(initialPage) && initialPage > 0)
      setPage(initialPage);
    const time = Date.now();
    let initial: Demo = { start: time, mine: [], actions: {} };
    try {
      const cached = JSON.parse(sessionStorage.getItem(storage) || "null");
      if (cached?.start && Array.isArray(cached.mine) && cached.actions)
        initial = cached;
    } catch {}
    set(initial);
    clock(time);
    const interval = setInterval(() => clock(Date.now()), 60000);
    return () => clearInterval(interval);
  }, []);
  useEffect(() => {
    if (demo.start)
      try {
        sessionStorage.setItem(storage, JSON.stringify(demo));
      } catch {}
  }, [demo]);
  const examples = samples(demo.start);
  const posts = [...demo.mine, ...examples].sort(
    (a, b) => b.createdAt - a.createdAt,
  );
  const term = query.trim().toLowerCase();
  const matches = posts.filter(
    (p) =>
      (category === "All" || p.category === category) &&
      (!saved || demo.actions[p.id]?.saved) &&
      [p.title, p.author, p.subject, p.body, p.category, p.attachment?.name]
        .join(" ")
        .toLowerCase()
        .includes(term),
  );
  // A paginated API can supply total and visible directly from count and results.
  const total = matches.length;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(requested, pages);
  const visible = matches.slice((page - 1) * pageSize, page * pageSize);
  useEffect(() => {
    if (!demo.start) return;
    if (requested !== page) setPage(page);
    const url = new URL(location.href);
    // Filters are tab-local, so only persist page numbers for the full feed.
    if (page > 1 && !term && !saved && category === "All")
      url.searchParams.set("page", String(page));
    else url.searchParams.delete("page");
    if (url.href !== location.href) history.replaceState(null, "", url);
  }, [demo.start, requested, page, category, term, saved]);
  function filter(value: Category | "All") {
    setCategory(value);
    setPage(1);
  }
  function search(value: string) {
    setQuery(value);
    setPage(1);
  }
  function reset(text = "", favorites = false) {
    search(text);
    filter("All");
    onlySaved(favorites);
    window.scrollTo(0, 0);
  }
  function publish(draft: Draft) {
    const time = Date.now();
    const post: Post = {
      ...draft,
      id: String(time),
      author: "You",
      createdAt: time,
      comments: [],
      likes: 0,
      saves: 0,
    };
    set((prev) => ({ ...prev, mine: [post, ...prev.mine] }));
    clock(time);
    reset();
  }
  function update(id: string, change: (a: Activity) => Activity) {
    set((prev) => ({
      ...prev,
      actions: { ...prev.actions, [id]: change(prev.actions[id] ?? blank) },
    }));
  }
  function reactions(id: string) {
    return {
      activity: demo.actions[id] ?? blank,
      react: (key: "liked" | "saved") =>
        update(id, (a) => ({ ...a, [key]: !a[key] })),
    };
  }
  function reply(id: string, body: string) {
    update(id, (a) => ({
      ...a,
      replies: [...a.replies, { author: "You", body }],
    }));
  }
  return {
    now,
    examples,
    total,
    page,
    pages,
    setPage,
    visible,
    category,
    filter,
    query,
    search,
    saved,
    reset,
    publish,
    reactions,
    reply,
  };
}
export type FeedState = ReturnType<typeof useFeed>;
