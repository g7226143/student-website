import { categories, type Category, type Draft } from "./data";
import { Icon } from "../Icon";
import s from "./community.module.css";
export function Composer({
  publish,
  initial,
}: {
  publish: (draft: Draft) => void;
  initial: Category;
}) {
  return (
    <form
      className={s.compose}
      onSubmit={(e) => {
        e.preventDefault();
        const values = new FormData(e.currentTarget);
        const read = (key: string) => String(values.get(key)).trim();
        publish({
          title: read("title"),
          category: read("category") as Category,
          body: read("body"),
          subject: read("subject") || "General",
        });
      }}
    >
      <div className={s.pair}>
        <label>
          Category
          <select name="category" defaultValue={initial}>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          Subject
          <input name="subject" maxLength={36} placeholder="e.g. Physics" />
        </label>
      </div>
      <label>
        Title
        <input
          name="title"
          required
          maxLength={110}
          pattern=".*\S.*"
          placeholder="What are you working on?"
        />
      </label>
      <label>
        Post
        <textarea
          required
          name="body"
          maxLength={2400}
          rows={5}
          placeholder="Share a study tip or ask a question…"
          onChange={(e) =>
            e.target.setCustomValidity(
              e.target.value.trim() ? "" : "Write something before posting.",
            )
          }
        />
      </label>
      <p>Local demo · Only visible in this tab. No files are uploaded.</p>
      <button className="primary">
        Add to feed <Icon name="arrow" />
      </button>
    </form>
  );
}
