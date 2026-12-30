import Window, { Beams } from "./Window";
import Plaster from "./Plaster";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as T from "three";
import {
  RepeatBox,
  Box,
  Ball,
  rod,
  Tube,
  Print,
  series,
  ink,
  X,
  gold,
} from "./Forms";

function Clock({ still }: { still: boolean }) {
  const hand = useRef<T.Group>(null!);
  useFrame(({ clock }) => {
    if (!still) hand.current.rotation.z = -clock.elapsedTime * 0.105;
  });
  return (
    <group position={[-0.667, 1.936, -0.756]} scale={0.79}>
      <Tube p={[0, 0, 0]} s={[0.211, 0.211, 0.06]} r={X} c={gold} />
      <Tube p={[0, 0, 0.032]} s={[0.198, 0.198, 0.009]} r={X} c={ink} />
      <RepeatBox
        count={12}
        start={[0, 0.166, 0.04]}
        step={[0, 0, 0]}
        s={[0.009, 0.031, 0.004]}
        c="#eee2c3"
        radial
      />
      <Box
        p={[-0.052, 0.033, 0.045]}
        s={[0.124, 0.013, 0.005]}
        r={[0, 0, -0.56]}
        c="#fff1d2"
      />
      <Box
        p={[0.073, 0.011, 0.046]}
        s={[0.154, 0.009, 0.006]}
        r={[0, 0, 0.15]}
        c="#fff1d2"
      />
      <group ref={hand}>
        <Box p={[0, 0.069, 0.052]} s={[0.005, 0.174, 0.004]} c={gold} />
      </group>
    </group>
  );
}
export default function Environment({
  day,
  still,
}: {
  day: boolean;
  still: boolean;
}) {
  return (
    <>
      <Window day={day} still={still} />
      <Beams day={day} still={still} />
      <Plaster day={day} still={still} />
      <Box p={[0, 3, 1.9]} s={[7, 0.12, 6]} c="#303939" />
      {[3.3].map((x) => (
        <Box key={x} p={[x, 1.5, 2]} s={[0.1, 3, 6]} c="#1b3532" />
      ))}
      <RepeatBox
        count={25}
        roughness={1.32}
        start={[-3.24, -0.046, 2]}
        step={[0.27, 0, 0]}
        s={[0.268, 0.09, 6]}
        c="wood"
      />
      <Box p={[0, 0.005, 1.36]} s={[3.26, 0.01, 2.7]} c="#263733" />
      <Box p={[0.24, 0.084, -0.786]} s={[5.6, 0.167, 0.07]} c={ink} />
      <Clock still={still} />
      {/* Soft contact shadows remain visible on devices without shadow maps. */}
      <Print
        id="shadow"
        p={[-0.3, 0.019, 0.59]}
        w={1.64}
        h={1.32}
        r={X}
        alpha={0.87}
      />
      <Print id="shadow" p={[0, 0.018, 0.02]} w={3.86} h={1.78} r={X} />
      <Print id="shadow" p={[1.66, 0.02, -0.31]} w={1.83} h={1.46} r={X} />
      <Print
        id="shadow"
        p={[0.18, 1.01, -0.805]}
        w={3.4}
        h={0.82}
        alpha={0.87}
      />
      <Print id="shadow" p={[1.18, 1.264, -0.804]} w={1.24} h={4.3} />
      <Print id="shadow" p={[0.205, 1.787, -0.803]} w={1.33} h={1.03} />
      <Print id="shadow" p={[-0.669, 1.91, -0.803]} w={0.61} h={0.61} />
      {series(3, (i) => (
        <group key={i}>
          <Box
            p={[0, 0.017, 2.49 + i * 0.045]}
            s={[3.2, 0.002, 0.014]}
            c="#847560"
          />
          <Box
            p={[0, 2.89, -0.39 + i * 1.1]}
            s={[6.65, 0.11, 0.094]}
            c="#182725"
          />
        </group>
      ))}
      <Box p={[0.22, 2.78, -0.754]} s={[5.56, 0.103, 0.141]} c="#192925" />
      <Box p={[0.22, 2.719, -0.706]} s={[5.56, 0.008, 0.021]} c="!#b9bf83" />
    </>
  );
}
