import { useEffect, useRef } from "react";
import { Icon } from "../Icon";
import s from "./community.module.css";

export function Sheet({
  title,
  close,
  children,
  comments = false,
}: {
  title: string;
  close: () => void;
  children: React.ReactNode;
  comments?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current!;
    const source = document.activeElement as HTMLElement | null;
    const from =
      source?.closest("article")?.getBoundingClientRect() ??
      source?.getBoundingClientRect();
    el.showModal();
    const to = el.getBoundingClientRect();
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const dx = from ? from.left + from.width / 2 - to.left - to.width / 2 : 0;
      const dy = from ? from.top + from.height / 2 - to.top - to.height / 2 : 0;
      const mobile = innerWidth <= 700;
      el.animate(
        [
          {
            opacity: 0,
            transform: mobile
              ? "translateY(55%)"
              : `translate(${dx * 0.48}px,${dy * 0.48}px) scale(${Math.min(0.96, Math.max(0.6, (from?.width ?? 0) / to.width))})`,
          },
          { opacity: 1, transform: "none" },
        ],
        { duration: 250, easing: "cubic-bezier(.2,.8,.2,1)" },
      );
    }
    if (comments) el.querySelector("input")?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
      el.close();
      if (source?.isConnected) source.focus({ preventScroll: true });
    };
  }, [comments]);
  return (
    <dialog
      className={s.sheet}
      ref={dialog}
      aria-labelledby="sheet-title"
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <div>
        <div className={s.sheetHead}>
          <h2 id="sheet-title">{title}</h2>
          <button aria-label="Close" className="round" onClick={close}>
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
