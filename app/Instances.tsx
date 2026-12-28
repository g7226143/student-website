import { useLayoutEffect, useRef } from "react";
import * as T from "three";
import type { V } from "./Forms";

export type Instance = { p: V; s: V; c: string };
// One draw call for repeated details. Three also raycasts each instance.
export function Instances({
  parts,
  round = false,
}: {
  parts: Instance[];
  round?: boolean;
}) {
  const mesh = useRef<T.InstancedMesh>(null!);
  useLayoutEffect(() => {
    const m = mesh.current,
      matrix = new T.Matrix4(),
      color = new T.Color();
    parts.forEach(({ p, s, c }, i) => {
      m.setMatrixAt(i, matrix.makeScale(...s).setPosition(...p));
      m.setColorAt(i, color.set(c));
    });
    m.instanceMatrix.needsUpdate = true;
    m.instanceColor!.needsUpdate = true;
    m.computeBoundingSphere();
  }, [parts]);
  return (
    <instancedMesh
      args={[undefined, undefined, parts.length]}
      ref={mesh}
      castShadow
      receiveShadow
    >
      {round ? <sphereGeometry args={[1, 12, 9]} /> : <boxGeometry />}
      <meshStandardMaterial roughness={0.85} />
    </instancedMesh>
  );
}
