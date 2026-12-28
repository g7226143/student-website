import { useMemo } from "react";
import * as T from "three";
import { Box, X } from "./Forms";

const books = [
  {
    name: "THE NIGHT SKY",
    color: "#263b39",
    height: 0.058,
    width: 0.314,
    angle: -0.074,
  },
  {
    name: "Linear Algebra",
    color: "#754530",
    height: 0.047,
    width: 0.296,
    angle: 0.092,
  },
  {
    name: "OPTICS",
    color: "#27323a",
    height: 0.049,
    width: 0.288,
    angle: -0.032,
  },
  {
    name: "Field Notes",
    color: "#535742",
    height: 0.031,
    width: 0.246,
    angle: 0.19,
  },
];
function jacket(i: number, top: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = top ? 354 : 88;
  const c = canvas.getContext("2d")!,
    book = books[i];
  c.fillStyle = book.color;
  c.fillRect(0, 0, 512, 354);
  c.fillStyle = c.strokeStyle = "#dec898";
  c.textAlign = "center";
  c.font = top ? "italic 58px Georgia" : "28px Georgia";
  c.fillText(book.name, 256, top ? 176 : 54);
  if (top) {
    c.strokeRect(20, 20, 472, 314);
    c.font = "15px Georgia";
    c.fillText("O B S E R V A T O R Y    /    0 4", 256, 229);
    for (let j = 0; j < 4; j++) {
      c.beginPath();
      c.ellipse(256, 76, 37, 13, j * 0.76, 0, 2 * Math.PI);
      c.stroke();
    }
  } else {
    for (const x of [19, 25, 477, 483]) c.fillRect(x, 5, 2, 78);
    c.fillRect(431, 33, 16, 18);
  }
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
function Volume({ i }: { i: number }) {
  const { color, height: h, width: w, angle } = books[i],
    depth = w * 0.693;
  const spine = useMemo(() => jacket(i, false), [i]),
    cover = useMemo(() => (i === 3 ? jacket(i, true) : null), [i]);
  return (
    <group
      position={[
        0.008 * Math.sin(i),
        books.slice(0, i).reduce((sum, b) => sum + b.height, 0),
        0,
      ]}
      rotation-y={angle}
    >
      <Box
        p={[0, h / 2, 0]}
        s={[w - 0.009, h - 0.007, depth - 0.009]}
        c="#c9b591"
        b={0.002}
      />
      {[0.002, h - 0.002].map((y) => (
        <Box key={y} p={[0, y, 0]} s={[w, 0.004, depth]} c={color} b={0.0015} />
      ))}
      <Box
        p={[0, h / 2, depth / 2 - 0.004]}
        s={[w, h, 0.012]}
        b={0.005}
        c={color}
      />
      <mesh position={[0, h / 2, depth / 2 + 0.0024]} receiveShadow>
        <planeGeometry args={[w - 0.008, h - 0.006]} />
        <meshStandardMaterial map={spine} />
      </mesh>
      {cover && (
        <mesh position={[0, h + 0.0003, 0]} rotation={X} receiveShadow>
          <planeGeometry args={[w - 0.003, depth - 0.004]} />
          <meshStandardMaterial map={cover} />
        </mesh>
      )}
    </group>
  );
}
export default function Volumes() {
  return books.map((b, i) => <Volume key={b.name} i={i} />);
}
