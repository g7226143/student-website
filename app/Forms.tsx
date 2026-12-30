import { useLayoutEffect, useMemo, useRef } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoundedBox } from "@react-three/drei";
import * as T from "three";
import { art } from "./art";
export type V = [number, number, number];
export const X: V = [-Math.PI / 2, 0, 0],
  ink = "#152127",
  gold = "#db9546";
export const series = (n: number, f: (i: number) => React.ReactNode) =>
  Array.from({ length: n }, (_, i) => f(i));
type Props = { p: V; s: V; c: string; r?: V; b?: number };

const loader = new T.TextureLoader();
const cache = new Map<string, T.Texture>();
function texture(name: string, tile: number) {
  if (!cache.has(name)) {
    const t = loader.load("/" + name + ".webp");
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(tile, tile);
    t.anisotropy = 4;
    if (name.endsWith("color")) t.colorSpace = T.SRGBColorSpace;
    cache.set(name, t);
  }
  return cache.get(name)!;
}
function surface(c: string, roughness = 1.16) {
  const kind =
    c === "wood"
      ? "wood"
      : c === "#23423c" || c === "#303939" || c === "#1b3532"
        ? "wall"
        : c === "#263733" || c === "#1d302c"
          ? "fabric"
          : null;
  if (kind) {
    const tile = kind === "fabric" ? 7 : kind === "wall" ? 2 : 1;
    return (
      <meshStandardMaterial
        map={kind === "fabric" ? null : texture(kind + "-color", tile)}
        color={kind === "wood" ? "#deb68d" : kind === "wall" ? "#70938b" : c}
        normalMap={texture(kind + "-normal", tile)}
        normalScale={new T.Vector2(0.62, 0.62)}
        roughnessMap={texture(kind + "-rough", tile)}
        roughness={kind === "wood" ? roughness : 1}
      />
    );
  }
  return c.startsWith("!") ? (
    <meshBasicMaterial color={c.slice(1)} />
  ) : (
    <meshStandardMaterial
      color={c}
      roughness={c === gold ? 0.27 : 0.79}
      metalness={c === gold ? 0.8 : c === ink ? 0.42 : 0}
    />
  );
}
export function Box({ p, s, c, r, b }: Props) {
  return b ? (
    <RoundedBox
      position={p}
      rotation={r}
      args={s}
      radius={b}
      smoothness={1}
      castShadow
      receiveShadow
    >
      {surface(c, s[0] > 2 ? 1.02 : 1.16)}
    </RoundedBox>
  ) : (
    <mesh position={p} rotation={r} castShadow receiveShadow>
      <boxGeometry args={s} />
      {surface(c, s[0] > 2 ? 1.02 : 1.16)}
    </mesh>
  );
}
export function Ball({ p, s, c, r }: Props) {
  return (
    <mesh position={p} rotation={r} scale={s} castShadow receiveShadow>
      <sphereGeometry args={[1, 20, 14]} />
      {surface(c)}
    </mesh>
  );
}
export function Tube({ p, s, c, r }: Props) {
  return (
    <mesh position={p} rotation={r} castShadow receiveShadow>
      <cylinderGeometry args={[...s, 32]} />
      {surface(c)}
    </mesh>
  );
}
export function rod(a: V, b: V, d: number, c: string) {
  const v = new T.Vector3(...b).sub(new T.Vector3(...a));
  const q = new T.Quaternion().setFromUnitVectors(
    new T.Vector3(0, 1, 0),
    v.clone().normalize(),
  );
  return (
    <mesh
      position={v
        .clone()
        .multiplyScalar(0.5)
        .add(new T.Vector3(...a))}
      quaternion={q}
      castShadow
    >
      <cylinderGeometry args={[d, d, v.length(), 12]} />
      {surface(c)}
    </mesh>
  );
}
export function Print({
  p,
  w,
  h,
  id,
  r,
  lit = false,
  alpha = 1,
  materialRef,
}: {
  p: V;
  w: number;
  h: number;
  id: string;
  r?: V;
  lit?: boolean;
  alpha?: number;
  materialRef?: React.Ref<T.MeshBasicMaterial>;
}) {
  return (
    <mesh position={p} rotation={r} receiveShadow={lit} raycast={() => null}>
      <planeGeometry args={[w, h]} />
      {lit ? (
        <meshStandardMaterial
          map={art(id)}
          emissiveMap={art(id)}
          emissive="#ffffff"
          emissiveIntensity={0.44}
        />
      ) : (
        <meshBasicMaterial
          ref={materialRef}
          transparent
          depthWrite={false}
          opacity={alpha}
          map={art(id)}
          toneMapped={false}
          blending={id === "glow" ? T.AdditiveBlending : T.NormalBlending}
        />
      )}
    </mesh>
  );
}

// Repeated architectural details share geometry, maps and a single draw call.
export function RepeatBox({
  count,
  start,
  step,
  s: [w, h, d],
  c,
  b = 0,
  tilt = 0,
  radial = false,
  roughness,
}: {
  count: number;
  start: V;
  step: V;
  s: V;
  c: string;
  b?: number;
  tilt?: number;
  radial?: boolean;
  roughness?: number;
}) {
  const mesh = useRef<T.InstancedMesh>(null!);
  const geometry = useMemo(
    () =>
      b ? new RoundedBoxGeometry(w, h, d, 1, b) : new T.BoxGeometry(w, h, d),
    [w, h, d, b],
  );
  useLayoutEffect(() => {
    const item = new T.Object3D();
    for (let i = 0; i < count; i++) {
      item.position.set(...start).addScaledVector(new T.Vector3(...step), i);
      item.rotation.set(tilt, 0, radial ? (i * Math.PI * 2) / count : 0);
      if (radial) item.position.applyQuaternion(item.quaternion);
      item.updateMatrix();
      mesh.current.setMatrixAt(i, item.matrix);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
    mesh.current.computeBoundingSphere();
  }, [count, start, step, tilt, radial]);
  return (
    <instancedMesh
      ref={mesh}
      args={[geometry, undefined, count]}
      castShadow
      receiveShadow
    >
      {surface(c, roughness)}
    </instancedMesh>
  );
}
