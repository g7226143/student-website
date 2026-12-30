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
// Low-power devices animate at 30 fps when idle. Camera input still invalidates immediately.
function Cadence() {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    const timer = window.setInterval(() => invalidate(), 1000 / 30);
    return () => clearInterval(timer);
  }, [invalidate]);
  return null;
}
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
    earned: number;
    select: (id: number) => void;
    label: (id: number) => void;
    fail: () => void;
    blocked: boolean;
  },
) {
  // Resolve asset URLs once. Resizing and rotating never fetch a second tier.
  const [mobile] = useState(
    () => innerWidth < 760 || matchMedia("(pointer: coarse)").matches,
  );
  const [low, quality] = useState(mobile || navigator.hardwareConcurrency <= 4);
  const gesture = useRef(false);
  const { day, reduced: still, select, label, blocked } = props;
  const [hidden, setHidden] = useState(document.hidden);
  useEffect(() => {
    const sync = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);
  const idle = still || blocked || hidden;
  // Demand rendering pauses the room without tearing down the camera or loader.
  return (
    <Canvas
      style={{ touchAction: "pinch-zoom" }}
      frameloop={idle || low ? "demand" : "always"}
      shadows={!low}
      dpr={low ? 1 : [1, 1.5]}
      camera={{ near: 0.035, far: 16 }}
      gl={{ antialias: true, toneMapping: ACESFilmicToneMapping }}
      onCreated={({ gl }) =>
        gl.domElement.addEventListener("webglcontextlost", props.fail, {
          once: true,
        })
      }
    >
      <color attach="background" args={["#102338"]} />
      <Actions.Provider value={{ day, still, select, label, gesture }}>
        <Assets mobile={mobile} fail={props.fail}>
          {!idle && low && <Cadence />}
          {!idle && !low && <Quality drop={() => quality(true)} />}
          <Reflections />
          <Camera {...props} gesture={gesture} />
          <Lighting {...{ day, still, low }} />
          <Environment {...{ day, still }} />
          <Desk earned={props.earned} />
          <Student still={still} />
          <Shelf />
          <Planner />
        </Assets>
      </Actions.Provider>
    </Canvas>
  );
}
