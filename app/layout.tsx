import "./style.css";
export const metadata = { title: "After Hours • Study Room" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preload" href="/student.glb" as="fetch" crossOrigin="anonymous" />
        <link rel="preload" href="/laptop.glb" as="fetch" crossOrigin="anonymous" />
        <link rel="preload" href="/potted-houseplant.glb" as="fetch" crossOrigin="anonymous" />
        <link rel="preload" href="/basis_transcoder.wasm" as="fetch" crossOrigin="anonymous" />
      </head>
      <body>{children}</body>
    </html>
  );
}
