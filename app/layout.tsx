import "./style.css";
import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: "After Hours · Study room",
  description:
    "Plan a study session, focus with a timer, follow your progress and explore study groups in an interactive 3D room.",
};
export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: "#0b1917",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
