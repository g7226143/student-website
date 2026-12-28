import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as T from "three";
export default function Lighting({
  day,
  still,
  low,
}: {
  day: boolean;
  still: boolean;
  low: boolean;
}) {
  const lamp = useRef<T.PointLight>(null!),
    fill = useRef<T.HemisphereLight>(null!),
    sun = useRef<T.DirectionalLight>(null!);

  const aim = useMemo(() => {
    const obj = new T.Object3D();
    obj.position.set(0.418, 0.78, 0.12);
    return obj;
  }, []);
  const pool = useRef<T.SpotLight>(null!);
  const progress = useRef(0);
  useFrame(({ clock }, dt) => {
    const f = (progress.current = T.MathUtils.damp(
      progress.current,
      +day,
      3,
      dt,
    ));
    lamp.current.intensity =
      (0.419 - 0.39 * f) *
      (still ? 1 : 1 + 0.019 * Math.sin(clock.elapsedTime * 3));
    pool.current.intensity = 1.08 - 0.99 * f;
    sun.current.intensity = 2.45 + 2.57 * f;
    sun.current.color.setRGB(0.13 + 0.87 * f, 0.61 + 0.28 * f, 1 - 0.18 * f);
    fill.current.intensity = 0.57 + 1.23 * f;
  });
  return (
    <>
      <primitive object={aim} />
      <spotLight
        ref={pool}
        position={[0.57, 1.24, -0.075]}
        target={aim}
        angle={1.04}
        penumbra={0.96}
        distance={1.78}
        color="#ffbc77"
        castShadow={!low}
        shadow-mapSize={[512, 512]}
        shadow-radius={4}
        shadow-bias={-0.0008}
        shadow-normalBias={0.002}
        shadow-camera-near={0.04}
      />
      <hemisphereLight ref={fill} args={["#cee3ff", "#a27e6c", 0.78]} />
      <directionalLight
        ref={sun}
        position={[-1.29, 1.91, -0.382]}
        castShadow={!low}
        shadow-mapSize={[1024, 1024]}
        shadow-normalBias={0.008}
        shadow-camera-left={-3}
        shadow-camera-right={3}
        shadow-camera-top={3}
        shadow-camera-bottom={-3}
      />
      <pointLight
        ref={lamp}
        position={[0.698, 1.221, -0.072]}
        distance={2.34}
        color="#ffb754"
      />
      <pointLight
        position={[-0.065, 1.025, 0.053]}
        intensity={0.068}
        color="#86faff"
        distance={1.1}
      />
      <pointLight
        position={[1.217, 1.83, -0.197]}
        intensity={0.193}
        color="#ffbb66"
        distance={1.56}
      />
      <pointLight
        position={[1.29, 2.31, -0.19]}
        intensity={0.105}
        color="#ffb765"
        distance={1.1}
      />
    </>
  );
}
