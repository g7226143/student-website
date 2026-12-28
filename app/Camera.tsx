import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";

import { MathUtils as M, PerspectiveCamera } from "three";
// Equivalent to power2.inOut without a runtime animation library.
const ease = (t: number) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export type Controls = {
  mode: number;
  skip: boolean;
  reduced: boolean;
  end: (v: boolean) => void;
  start: (v: boolean) => void;
};
export default function Camera({ mode, skip, reduced, end, start }: Controls) {
  const gl = useThree((s) => s.gl);
  const state = useRef({ time: 0, zoom: 0, x: 0, y: 0, dx: 0, dy: 0 });
  useEffect(() => {
    const el = gl.domElement,
      s = state.current;
    let down = false,
      previousX = 0,
      previousY = 0;
    function begin(e: PointerEvent) {
      down = true;
      previousX = e.clientX;
      previousY = e.clientY;
      el.setPointerCapture(e.pointerId);
    }
    function move(e: PointerEvent) {
      if (down) {
        s.dx = M.clamp(
          s.dx - ((e.clientX - previousX) / el.clientWidth) * 2.7,
          -0.99,
          1.65,
        );
        s.dy = M.clamp(
          s.dy + ((e.clientY - previousY) / el.clientHeight) * 2,
          -0.56,
          0.54,
        );
        previousX = e.clientX;
        previousY = e.clientY;
      }
    }
    function stop() {
      down = false;
    }
    el.addEventListener("pointerdown", begin);
    el.addEventListener("pointermove", move);
    el.addEventListener("lostpointercapture", stop);
    return () => {
      el.removeEventListener("pointerdown", begin);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("lostpointercapture", stop);
    };
  }, [gl]);
  useFrame(({ camera, pointer, size }, dt) => {
    const s = state.current,
      cam = camera as PerspectiveCamera,
      a = size.width / size.height;
    if (!s.time) start(true);
    s.time += Math.min(dt, 0.35);
    const enter =
      skip || reduced
        ? 1
        : ease(Math.min(1, s.time / 2.6));
    if (enter === 1 && !skip) end(true);
    s.zoom = M.clamp(
      s.zoom + (mode === 0 ? Math.min(dt, 0.35) : -dt) / 1.1,
      0,
      1,
    );
    const z = reduced ? 0 : ease(s.zoom);
    s.x = M.damp(s.x, s.dx + (reduced ? 0 : pointer.x * 0.052), 4, dt);
    s.y = M.damp(s.y, s.dy + (reduced ? 0 : pointer.y * 0.05), 4, dt);
    const narrow = M.clamp((1.36 - a) / 0.92, 0, 1);
    const fov = M.clamp(51 / Math.pow(a, 0.4), 39, 68),
      dist = 1.99 + narrow * 0.6;
    const nextFov = M.lerp(fov, 42, z);
    if (Math.abs(cam.fov - nextFov) > 0.001) {
      cam.fov = nextFov;
      cam.updateProjectionMatrix();
    }
    cam.position.set(
      M.lerp(2.24 - (1.015 + narrow * 0.315) * enter + s.x * 0.095, 0.105, z),
      M.lerp(1.66 - 0.237 * enter + s.y * 0.045, 1.119, z),
      M.lerp(4.12 + (dist - 4.12) * enter, 0.437, z),
    );
    cam.lookAt(
      M.lerp(0.167 - 0.139 * narrow + s.x, -0.065, z),
      M.lerp(1.246 + s.y, 0.977, z),
      -0.122 - 0.136 * z,
    );
  });
  return null;
}
