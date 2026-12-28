import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { PMREMGenerator } from "three";
import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
function Reflections() {
  const gl = useThree((s) => s.gl),
    scene = useThree((s) => s.scene);
  useEffect(() => {
    const pmrem = new PMREMGenerator(gl),
      room = new RoomEnvironment();
    const env = pmrem.fromScene(room, 0.05, 0.1, 100, { size: 64 });
    scene.environment = env.texture;
    scene.environmentIntensity = 0.048;
    pmrem.dispose();
    room.dispose();
    return () => {
      scene.environment = null;
      env.dispose();
    };
  }, [scene, gl]);
  return null;
}
import { Assets } from "./Assets";
import { Canvas, useFrame } from "@react-three/fiber";
import { useRef, useState } from "react";
import { ACESFilmicToneMapping } from "three";
import Camera, { Controls } from "./Camera";
import Environment from "./Environment";
import Student from "./Student";
import { Actions, Desk, Planner, Shelf } from "./Objects";
import Lighting from "./Lighting";
function Quality({ drop }: { drop: () => void }) {
  const elapsed = useRef(0),
    count = useRef(0);
  useFrame((_, dt) => {
    if (++count.current > 10) elapsed.current += dt;
    if (count.current === 42 && elapsed.current > 1.15) drop();
  });
  return null;
}
export default function Room(
  props: Controls & {
    day: boolean;
    select: (id: number) => void;
    label: (v: string) => void;
    fail: (v: boolean) => void;
  },
) {
  const [low, quality] = useState(
    innerWidth < 650 || navigator.hardwareConcurrency <= 4,
  );
  const [hover, cursor] = useState(false);
  const { day, reduced: still, select } = props;
  return (
    <Canvas
      style={{ cursor: hover ? "pointer" : "grab" }}
      shadows={!low}
      dpr={low ? 1 : [1, 1.5]}
      camera={{ near: 0.035, far: 16 }}
      gl={{ antialias: true, toneMapping: ACESFilmicToneMapping }}
      onCreated={({ gl }) =>
        gl.domElement.addEventListener("webglcontextlost", () =>
          props.fail(true),
        )
      }
    >
      <color attach="background" args={["#102338"]} />

      <Actions.Provider
        value={{
          day,
          still,
          select,
          label: (v) => {
            props.label(v);
            cursor(!!v);
          },
        }}
      >
        <Assets>
          <Quality drop={() => quality(true)} />
          <Reflections />
          <Camera {...props} />
          <Lighting {...{ day, still, low }} />
          <Environment {...{ day, still }} />
          <Desk />
          <Student still={still} />
          <Shelf />
          <Planner />
        </Assets>
      </Actions.Provider>
    </Canvas>
  );
}
