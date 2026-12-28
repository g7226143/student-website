import * as T from "three";
import { useMemo } from "react";
import { Ball, Tube, ink, rod } from "./Forms";
export default function Headphones() {
  const band = useMemo(() => {
    const shape = new T.Shape();
    shape.moveTo(-0.005, -0.017);
    shape.lineTo(0.005, -0.017);
    shape.lineTo(0.005, 0.017);
    shape.lineTo(-0.005, 0.017);
    shape.closePath();
    const path = new T.CatmullRomCurve3(
      [
        [-0.101, 0.041],
        [-0.094, 0.095],
        [-0.073, 0.13],
        [-0.037, 0.145],
        [0, 0.15],
        [0.037, 0.145],
        [0.073, 0.13],
        [0.094, 0.095],
        [0.101, 0.041],
      ].map(([x, y]) => new T.Vector3(x, y, -0.006)),
    );
    return new T.ExtrudeGeometry(shape, {
      extrudePath: path,
      steps: 48,
      bevelEnabled: false,
    });
  }, []);
  return (
    <group position={[0, 0.019, -0.009]} rotation-x={-0.13}>
      <mesh geometry={band} castShadow>
        <meshStandardMaterial color="#171a1d" roughness={0.45} />
      </mesh>
      {[-1, 1].map((d) => (
        <group key={d}>
          {rod([d * 0.101, 0.067, 0], [d * 0.112, 0.01, 0], 0.005, "#94897b")}
          <group
            position={[d * 0.094, 0, 0]}
            rotation-z={(-d * Math.PI) / 2}
            scale={[1.22, 1, 1]}
          >
            <Ball p={[0, 0, 0]} s={[0.056, 0.023, 0.052]} c="#171615" />
            <Tube p={[0, 0.017, 0]} s={[0.046, 0.048, 0.018]} c={ink} />
            <Tube p={[0, 0.027, 0]} s={[0.044, 0.045, 0.003]} c="#918572" />
            <Ball p={[0, 0.027, 0]} s={[0.044, 0.01, 0.044]} c="#22272b" />
            <Tube p={[0, 0.037, 0]} s={[0.012, 0.012, 0.001]} c="#7f8882" />
          </group>
        </group>
      ))}
    </group>
  );
}
