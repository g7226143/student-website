import * as T from "three";
const maps = new Map<string, T.CanvasTexture>();
export function art(key: string) {
  if (maps.has(key)) return maps.get(key)!;
  const canvas = document.createElement("canvas"),
    c = canvas.getContext("2d")!;
  canvas.width = canvas.height = 1024;
  let seed = 76;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function rect(color: string, x = 0, y = 0, w = 1024, h = 1024) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function dot(color: string, x: number, y: number, r: number) {
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fillStyle = color;
    c.fill();
  }
  function text(
    s: string,
    x: number,
    y: number,
    size: number,
    color = "#faf5da",
  ) {
    c.fillStyle = color;
    c.font = "bold " + size + "px Arial";
    c.fillText(s, x, y);
  }
  if (key === "glow" || key === "shadow") {
    const g = c.createRadialGradient(512, 512, 0, 512, 512, 510);
    const col = key === "glow" ? "255,171,58" : "0,0,0";
    [1, 0.55, 0.24, 0.08, 0].forEach((a, i) =>
      g.addColorStop(i / 4, "rgba(" + col + "," + a + ")"),
    );
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 1024);
  } else if (key === "screen") {
    const g = c.createLinearGradient(0, 0, 150, 990);
    g.addColorStop(0, "#061526");
    g.addColorStop(0.54, "#427a89");
    g.addColorStop(0.72, "#c89e80");
    g.addColorStop(1, "#132e39");
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 710; i++)
      dot("#ffffffa0", rand() * 1024, rand() * 530, rand() * 1.54);
    for (let k = 0; k < 6; k++) {
      let y = 0;
      for (let x = 0; x < 1024; x++) {
        y = 0.964 * y + (rand() - 0.5) * 10;
        const top =
          557 +
          63 * k +
          y +
          76 * Math.sin(x / 172 + k * 2.8) +
          19 * Math.sin(x / 91 + k);
        rect(
          ["#856f69", "#5b6568", "#344956", "#203a48", "#172937", "#0c1c28"][k],
          x,
          top,
          1,
          1024,
        );
      }
    }
    c.textAlign = "center";
    c.font = "300 170px Segoe UI";
    c.fillStyle = "#f1ffff";
    c.fillText("22:14", 512, 322);
    text("T U E S D A Y     /     F O C U S", 512, 389, 24);
    c.fillStyle = "#10242fd9";
    c.beginPath();
    c.roundRect(310, 843, 404, 99, 47);
    c.fill();
    text("ACHIEVEMENTS    ↗", 512, 906, 28, "#dcf5b3");
  } else if (key === "planner") {
    rect("#1a2522");
    for (let j = 0; j < 65000; j++)
      rect(
        rand() > 0.5 ? "#d1cdb810" : "#00000018",
        rand() * 1024,
        rand() * 1024,
        rand() * 4,
        2,
      );
    text("DECEMBER", 57, 123, 52, "#e0e4cd");
    text("2026", 835, 123, 42, "#b5c297");
    for (let i = 0; i < 7; i++) {
      text(
        ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"][i],
        63 + i * 132,
        224,
        22,
        "#aabfae",
      );
      rect("#738078", 50 + i * 132, 263, 2, 685);
    }
    for (let i = 0; i <= 5; i++) rect("#7d867f", 50, 263 + i * 137, 924, 2);
    for (let i = 1; i < 32; i++) {
      const x = 63 + (i % 7) * 132,
        y = 304 + 137 * Math.floor(i / 7);
      text(String(i), x, y, 22, "#ece6d6");
      if (i % 5 === 0 || i % 7 === 3) {
        c.save();
        c.translate(x + 6, y + 9);
        c.rotate(rand() * 0.14 - 0.07);
        rect("#0007", 3, 5, 104, 82);
        rect(i % 2 ? "#b9cd8d" : "#d1a76c", 0, 0, 104, 82);
        for (let j = 0; j < 3; j++)
          rect("#28322999", 11, 15 + 15 * j, 31 + rand() * 53, 4);
        c.restore();
      }
    }
  }
  const t = new T.CanvasTexture(canvas);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  maps.set(key, t);
  return t;
}
