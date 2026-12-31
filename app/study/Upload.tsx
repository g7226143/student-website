import { useState, useEffect } from "react";
import { options, labels } from "./catalog";
import c from "../study-ui/shell.module.css";
import s from "./study.module.css";

function FilePreview({ file }: { file: File }) {
  const [preview, set] = useState(""),
    [failed, fail] = useState(false);
  useEffect(() => {
    let active = true;
    if (file.type === "text/plain") {
      file
        .slice(0, 8000)
        .text()
        .then(
          (text) => {
            if (active) set(text);
          },
          () => {
            if (active) fail(true);
          },
        );
      return () => {
        active = false;
      };
    }
    const url = URL.createObjectURL(file);
    set(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  if (failed)
    return (
      <p role="alert">Couldn’t display this file. Try a different file.</p>
    );
  if (!preview) return <p role="status">Preparing preview…</p>;
  if (file.type === "text/plain")
    return <div className={s.excerpt}>{preview}</div>;
  if (file.type === "application/pdf")
    return (
      <>
        <iframe title={"PDF preview of " + file.name} src={preview} />
        <a href={preview} target="_blank" rel="noreferrer">
          Open local PDF in a new tab ↗
        </a>
      </>
    );
  return (
    <img
      src={preview}
      alt={"Local preview of " + file.name}
      onError={() => fail(true)}
    />
  );
}

export function Upload({ close }: { close: () => void }) {
  const [file, setFile] = useState<File>(),
    [error, warn] = useState(""),
    [draft, setDraft] = useState<Record<string, string>>();
  return (
    <form
      className={c.compose + " " + s.upload}
      onSubmit={(e) => {
        e.preventDefault();
        const fields = Object.fromEntries(
          new FormData(e.currentTarget).entries(),
        );
        const values: Record<string, string> = {};
        for (const [key, value] of Object.entries(fields)) {
          if (typeof value !== "string") continue;
          if (!value.trim()) {
            warn("Complete all fields with more than spaces.");
            return;
          }
          values[key] = value.trim();
        }
        if (!file) {
          warn("Choose a valid file to preview.");
          return;
        }
        warn("");
        setDraft(values);
        e.currentTarget.closest("dialog")?.scrollTo(0, 0);
      }}
    >
      <p>
        Local preview only. Your file stays on this device and is discarded when
        you close this window.
      </p>
      <div hidden={!!draft}>
        <div className={c.compose}>
          <label>
            Title
            <input name="title" required maxLength={100} />
          </label>
          <label>
            Description
            <textarea name="description" required maxLength={500} />
          </label>
          <div className={s.fields}>
            {(["board", "year", "level"] as const).map((key) => (
              <label key={key}>
                {labels[key]}
                <select required name={key}>
                  <option value="">Select</option>
                  {options[key].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
            ))}
            {(["subject", "chapter"] as const).map((key) => (
              <label key={key}>
                {labels[key]}
                <input required maxLength={70} name={key} />
              </label>
            ))}
            <label>
              Resource type
              <select name="kind">
                <option>Notes</option>
                <option>Practice</option>
                <option>Formula sheet</option>
                <option>Chapter summary</option>
              </select>
            </label>
          </div>
          <label>
            File · PDF, PNG, JPEG or TXT up to 5 MB
            <input
              type="file"
              accept="application/pdf,image/png,image/jpeg,text/plain"
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (!f) return;
                if (
                  ![
                    "application/pdf",
                    "image/png",
                    "image/jpeg",
                    "text/plain",
                  ].includes(f.type) ||
                  !f.size ||
                  f.size > 5 * 1024 * 1024
                ) {
                  warn(
                    "Select a non-empty PDF, PNG, JPEG or TXT file up to 5 MB.",
                  );
                  setFile(undefined);
                  return;
                }
                setFile(f);
                warn("");
              }}
            />
          </label>
          {file && (
            <div className={s.row}>
              {file.name} · {Math.ceil(file.size / 1024)} KB
              <button type="button" onClick={() => setFile(undefined)}>
                Remove file
              </button>
            </div>
          )}
          <label className={s.check}>
            <input type="checkbox" required />I have permission to share this
            file.
          </label>
        </div>
      </div>
      {error && <p role="alert">{error}</p>}
      {draft && file && (
        <div className={s.reader}>
          <h3>{draft.title}</h3>
          <p>{draft.description}</p>
          <p>
            {[
              draft.board,
              draft.year,
              draft.level,
              draft.subject,
              draft.chapter,
              draft.kind,
            ].join(" · ")}
          </p>
          <strong>{file.name}</strong>
          <FilePreview file={file} />
        </div>
      )}
      <div className={s.row}>
        <button type="button" onClick={close}>
          Cancel
        </button>
        {draft ? (
          <button
            key="edit"
            type="button"
            className="primary"
            onClick={() => setDraft(undefined)}
          >
            Edit details
          </button>
        ) : (
          <button key="preview" className="primary">
            Preview resource
          </button>
        )}
      </div>
    </form>
  );
}
