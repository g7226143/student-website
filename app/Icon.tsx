const icons = {
  edit: <path d="M18 3a2 2 0 0 1 3 3L9 18l-5 1 1-5ZM15 6l3 3M3 22h18" />,
  home: <path d="m3 10 9-8 9 8v11h-6v-7H9v7H3Z" />,
  heart: (
    <path d="M20 5a5.4 5.4 0 0 0-8 1 5.4 5.4 0 0 0-8-1c-4 4 0 10 8 16 8-6 12-12 8-16Z" />
  ),
  bookmark: <path d="M5 4Q5 2 7 2h10q2 0 2 2v17l-7-4-7 4Z" />,
  search: (
    <>
      <circle cx="10" cy="10" r="7" />
      <path d="m15 15 6 6" />
    </>
  ),
  comment: <path d="M21 11.5A9 9 0 0 1 8 20l-6 2 2-6a9 9 0 1 1 17-4.5Z" />,
  shield: <path d="M12 2 4 5v6q0 7 8 11 8-4 8-11V5ZM8 12l3 3 5-6" />,
  question: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9 9a3 3 0 1 1 4 3q-1 .5-1 2m0 3v.1" />
    </>
  ),
  file: <path d="M5 2h9l5 5v15H5ZM14 2v6h5M8 12h8m-8 4h6" />,
  moon: (
    <>
      <path d="M21 15.5A9.5 9.5 0 0 1 8.5 3 9.5 9.5 0 1 0 21 15.5Z" />
      <path
        fill="currentColor"
        stroke="none"
        d="m17 1 1.15 4.85L23 7l-4.85 1.15L17 13l-1.15-4.85L11 7l4.85-1.15Z"
      />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5M18.5 5.5 20 4" />
    </>
  ),
  pause: <path d="M8 5v14m8-14v14" strokeWidth="3" />,
  play: <path d="m6 4 13 8-13 8Z" fill="currentColor" />,
  tag: (
    <>
      <path d="M3 3h9l10 10-9 9L3 12Z" />
      <circle cx="8" cy="8" r="1" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M7 2v6m10-6v6M3 11h18M7 16h4" />
    </>
  ),
  book: (
    <path d="M12 6C9 4 5 3 2 4v15c3-1 7 0 10 2 3-2 7-3 10-2V4c-3-1-7 0-10 2v15" />
  ),
  growth: <path d="M2 21h20M4 15l6-7 4 4 7-8m-6 0h6v6" />,
  people: (
    <>
      <circle cx="9" cy="7" r="4" />
      <path d="M2 21a7 7 0 0 1 14 0M16 3a4 4 0 0 1 0 8m1 3q5 1 5 7" />
    </>
  ),
  arrow: <path d="M3 12h18m-7-7 7 7-7 7" />,
  close: <path d="m5 5 14 14M19 5 5 19" />,
  check: <path d="m4 12 5 5L20 6" />,
  plus: <path d="M3 12h18M12 3v18" />,
  timer: (
    <>
      <circle cx="12" cy="13" r="9" />
      <path d="M12 8v6l3 2M10 1h4" />
    </>
  ),
  settings: (
    <>
      <path d="M3 7h3m5 0h10M3 17h10m5 0h3" />
      <circle cx="8.5" cy="7" r="2.5" />
      <circle cx="15.5" cy="17" r="2.5" />
    </>
  ),
  trophy: (
    <path d="M6 3h12v6a6 6 0 0 1-12 0ZM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 4v5m-5 0h10" />
  ),
  drag: (
    <path d="M2 12h20M6 8l-4 4 4 4m12-8 4 4-4 4M12 2v20M8 6l4-4 4 4M8 18l4 4 4-4" />
  ),
  rotate: <path d="M3 3v6h6M3 9a9 9 0 1 1 1 9" />,
};
export type SymbolName = keyof typeof icons;
export const featureIcons: SymbolName[] = [
  "trophy",
  "sun",
  "book",
  "growth",
  "calendar",
  "people",
  "settings",
];
export function Icon({ name }: { name: SymbolName }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icons[name]}
    </svg>
  );
}
