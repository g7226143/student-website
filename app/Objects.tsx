import Volumes from "./Volumes";
import { Model } from "./Assets";
import { createContext, useContext, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Group } from "three";
import { Box, Ball, Tube, rod, series, ink, gold, X, Print, V } from "./Forms";
import { items } from "./items";
export const Actions = createContext({
  select: (i: number) => {},
  label: (s: string) => {},
  day: false,
  still: false,
});
function Hot({
  id,
  children,
  p = [0, 0, 0],
}: {
  id: number;
  children: React.ReactNode;
  p?: V;
}) {
  const { select, label, day, still } = useContext(Actions),
    [over, set] = useState(false),
    ref = useRef<Group>(null!);
  useFrame(() =>
    ref.current.scale.setScalar(
      still
        ? 1
        : ref.current.scale.x +
            ((over ? 1.021 : 1) - ref.current.scale.x) * 0.2,
    ),
  );
  return (
    <group
      position={p}
      ref={ref}
      onPointerOver={(e) => {
        e.stopPropagation();
        set(true);
        label(id === 1 ? (day ? "Night mode" : "Daylight") : items[id]);
      }}
      onPointerOut={() => {
        set(false);
        label("");
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (e.delta < 8) select(id);
      }}
    >
      {children}
    </group>
  );
}

function Contact({ p, w, h }: { p: V; w: number; h: number }) {
  return <Print id="shadow" p={p} w={w} h={h} r={X} alpha={0.91} />;
}
function Cabinet({ x }: { x: number }) {
  return (
    <group position={[x, 0, -0.065]}>
      <Box p={[0, 0.365, 0]} s={[0.382, 0.658, 0.817]} c="wood" b={0.008} />
      <Box p={[0, 0.035, 0]} s={[0.354, 0.07, 0.77]} c={ink} />
      {series(3, (i) => (
        <group key={i} position={[0, 0.147 + i * 0.215, 0.416]}>
          <Box p={[0, 0, 0]} s={[0.359, 0.208, 0.033]} c="wood" b={0.006} />
          {[-1, 1].map((d) => (
            <group key={d}>
              {rod(
                [0.061 * d, 0.042, 0.015],
                [0.061 * d, 0.042, 0.04],
                0.006,
                gold,
              )}
            </group>
          ))}
          {rod([-0.073, 0.042, 0.04], [0.073, 0.042, 0.04], 0.007, gold)}
        </group>
      ))}
    </group>
  );
}
export function Desk() {
  return (
    <>
      <Box
        p={[0, 0.748, -0.076]}
        s={[2.426, 0.064, 1.067]}
        c="wood"
        b={0.012}
      />
      <Box p={[0, 0.7, -0.076]} s={[2.39, 0.035, 1.03]} c={ink} b={0.006} />
      <Cabinet x={1} />
      <Cabinet x={-1} />
      <Box
        p={[-0.084, 0.782, -0.019]}
        s={[0.793, 0.004, 0.62]}
        c="#1d302c"
        b={0.002}
      />
      <Hot id={0} p={[-0.071, 0.787, -0.011]}>
        <Model name="laptop" scale={1.53} />
        <Print
          id="screen"
          p={[0, 0.188, -0.226]}
          w={0.445}
          h={0.276}
          r={[-0.349, 0, 0]}
        />
      </Hot>
      <Contact p={[-0.071, 0.785, -0.016]} w={0.864} h={0.57} />
      <Hot id={1} p={[0.662, 0.78, -0.29]}>
        <Model name="table-lamp" scale={1.21} />
        <Print id="glow" w={1.13} h={1.07} p={[0, 0.456, 0.205]} alpha={0.36} />
      </Hot>
      <Contact p={[0.665, 0.786, -0.284]} w={0.55} h={0.43} />
      <Hot id={2} p={[0.974, 0.78, 0.096]}>
        <Volumes />
      </Hot>
      <Contact p={[0.974, 0.781, 0.096]} w={0.58} h={0.41} />
      <Hot id={2} p={[0.483, 0.788, 0.21]}>
        <Model name="open-book" scale={1.267} y={-0.22} />
      </Hot>
      <Contact p={[0.483, 0.786, 0.21]} w={0.58} h={0.407} />
      {rod([0.511, 0.839, 0.15], [0.607, 0.819, 0.247], 0.006, ink)}
      <Model
        name="white-enamel-mug"
        p={[0.327, 0.785, -0.094]}
        y={1.3}
        scale={1.45}
      />
      <Contact p={[0.327, 0.785, -0.094]} w={0.28} h={0.22} />
      <Model
        name="potted-houseplant"
        p={[-0.973, 0.78, -0.273]}
        scale={0.394}
        y={1.58}
      />
      <Contact p={[-0.973, 0.781, -0.273]} w={0.49} h={0.36} />
      <Hot id={2} p={[-0.874, 0.78, 0.164]}>
        <Model name="lying-book-stack" scale={1.76} y={0.14} />
      </Hot>
      <Tube p={[-0.519, 0.866, -0.348]} s={[0.068, 0.061, 0.168]} c={ink} />
      {series(7, (i) => (
        <group key={i}>
          {rod(
            [-0.519, 0.823, -0.348],
            [
              -0.58 + i * 0.02,
              1.04 + 0.032 * Math.cos(i),
              -0.347 + 0.046 * Math.sin(i),
            ],
            0.006,
            i % 2 ? gold : ink,
          )}
        </group>
      ))}
    </>
  );
}
export function Shelf() {
  return (
    <group position={[1.47, 0, -0.583]}>
      <Box p={[0, 1.5, -0.181]} s={[1.25, 3, 0.054]} c="#141813" />
      {series(23, (i) => (
        <Box
          key={i}
          p={[-0.59 + i * 0.054, 1.502, -0.14]}
          s={[0.042, 2.985, 0.05]}
          c="wood"
          b={0.005}
        />
      ))}
      {series(3, (i) => (
        <Hot id={2} key={i} p={[0, 1.389 + i * 0.49, 0]}>
          <Box p={[0, 0, 0]} s={[1.23, 0.049, 0.406]} c="wood" b={0.008} />
          <Box p={[0, -0.027, 0.144]} s={[1.148, 0.005, 0.019]} c="!#ffcd86" />
          <Print id="shadow" p={[0, -0.092, -0.111]} w={1.91} h={0.36} />
        </Hot>
      ))}
      <Hot id={3} p={[-0.328, 1.415, 0.045]}>
        <Model name="gold-cup-trophy" p={[0, -1.011, -0.4381]} scale={0.674} />
      </Hot>
      <Hot id={2} p={[0.124, 1.415, 0.033]}>
        <Model name="book-row-with-leaning-book" scale={1.36} />
      </Hot>
      <Hot id={2} p={[-0.323, 1.905, 0.021]}>
        <Model name="upright-book-row" scale={1.32} />
      </Hot>
      <Hot id={2} p={[0.145, 1.905, 0.01]}>
        <Model name="lying-book-stack" scale={1.47} y={0.17} />
      </Hot>
      <Model name="potted-houseplant" p={[-0.254, 2.397, 0.056]} scale={0.56} />
    </group>
  );
}
export function Planner() {
  return (
    <Hot id={4} p={[0.201, 1.796, -0.767]}>
      <Box p={[0, 0, 0]} s={[0.828, 0.551, 0.045]} c={ink} b={0.01} />
      <Print p={[0, 0, 0.024]} w={0.796} h={0.52} id="planner" lit />
    </Hot>
  );
}
