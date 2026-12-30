import { Action } from "./items";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { MathUtils as M, PerspectiveCamera, Vector3 } from "three";
import type { Destination, View } from "./items";

const ease = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export type Controls = {
  mode: number;
  skip: boolean;
  reduced: boolean;
  end: () => void;
  start: () => void;
  move: (view: View | null) => void;
  destination: Destination;
  pins: React.RefObject<(HTMLButtonElement | null)[]>;
  labels: boolean;
  day: boolean;
};

const anchors = [
  [-0.071, 0.975, -0.237],
  [0.662, 1.22, -0.09],
  [0.483, 0.8, 0.21],
  [1.142, 1.64, -0.55],
  [0.201, 1.796, -0.744],
  [-0.32, 1.625, -0.75],
  [0.974, 0.88, 0.096],
].map((p) => new Vector3(...p));

export default function Camera({
  mode,
  skip,
  reduced,
  end,
  start,
  move,
  destination,
  gesture,
  pins,
  labels,
  day,
}: Controls & { gesture: React.MutableRefObject<boolean> }) {
  const gl = useThree((s) => s.gl);
  const invalidate = useThree((s) => s.invalidate);
  const state = useRef({
    time: 0,
    zoom: 0,
    x: 0,
    y: 0,
    dx: 0,
    dy: 0,
    touch: false,
    dragging: false,
  });
  const point = useRef(new Vector3());
  useEffect(() => {
    invalidate();
  }, [day, labels, reduced, invalidate]);
  useEffect(() => {
    // Reveal the canvas only after it has had a chance to paint.
    let id = requestAnimationFrame(() => {
      id = requestAnimationFrame(start);
    });
    return () => cancelAnimationFrame(id);
  }, [start]);
  useEffect(() => {
    const s = state.current;
    s.dx = destination.view === "shelf" ? 1.025 : 0;
    s.dy = 0;
    if (destination.replay) s.time = 0;
    invalidate();
  }, [destination, invalidate]);
  useEffect(() => {
    if (mode >= 0) return;
    const el = gl.domElement,
      s = state.current;
    let pointer = -1,
      x = 0,
      y = 0,
      initialX = 0,
      initialY = 0;
    function begin(e: PointerEvent) {
      if (!e.isPrimary || e.button !== 0 || pointer !== -1) {
        gesture.current = true;
        pointer = -1;
        s.dragging = false;
        return;
      }
      pointer = e.pointerId;
      s.touch = e.pointerType !== "mouse";
      x = e.clientX;
      y = e.clientY;
      initialX = s.dx;
      initialY = s.dy;
      gesture.current = false;
      el.setPointerCapture(pointer);
    }
    function pan(e: PointerEvent) {
      if (pointer !== e.pointerId) return;
      const tx = e.clientX - x,
        ty = e.clientY - y;
      if (!gesture.current && Math.hypot(tx, ty) < 7) return;
      if (!gesture.current) {
        gesture.current = true;
        s.dragging = true;
        move(null);
      }
      const limit = el.clientWidth < el.clientHeight ? 0.23 : 0.49;
      s.dx = M.clamp(initialX - (tx * 2.7) / el.clientWidth, -0.99, 1.65);
      s.dy = M.clamp(initialY + (ty * 2) / el.clientHeight, -limit, limit);
      invalidate();
    }
    function stop(e: PointerEvent) {
      if (pointer !== e.pointerId) return;
      pointer = -1;
      s.dragging = false;
      if (e.type !== "pointerup") gesture.current = true;
      if (gesture.current && Math.abs(s.dy) < 0.055) {
        if (Math.abs(s.dx) < 0.065) move("desk");
        if (Math.abs(s.dx - 1.025) < 0.065) move("shelf");
      }
    }
    el.addEventListener("pointerdown", begin);
    el.addEventListener("pointermove", pan);
    el.addEventListener("pointerup", stop);
    el.addEventListener("pointercancel", stop);
    el.addEventListener("lostpointercapture", stop);
    return () => {
      s.dragging = false;
      el.removeEventListener("pointerdown", begin);
      el.removeEventListener("pointermove", pan);
      el.removeEventListener("pointerup", stop);
      el.removeEventListener("pointercancel", stop);
      el.removeEventListener("lostpointercapture", stop);
    };
  }, [gl, gesture, move, invalidate, mode]);
  useFrame(({ camera, pointer, size }, dt) => {
    const s = state.current,
      cam = camera as PerspectiveCamera,
      a = size.width / size.height;
    const duration = destination.replay ? 2.6 : 1.55;
    s.time += Math.min(dt, 0.25);
    const enter = skip || reduced ? 1 : ease(Math.min(1, s.time / duration));
    if (enter === 1 && !skip) end();
    // A short first visit, with the full original camera fly-in available from settings.
    const approach = destination.replay ? enter : 0.74 + 0.26 * enter;
    s.zoom = reduced
      ? 0
      : M.clamp(
          s.zoom +
            (mode === Action.Achievements ? Math.min(dt, 0.35) : -dt) / 1.05,
          0,
          1,
        );
    const z = ease(s.zoom);
    const follow = !reduced && !s.touch && !s.dragging && mode < 0;
    const targetX = s.dx + (follow ? pointer.x * 0.045 : 0);
    const targetY = s.dy + (follow ? pointer.y * 0.04 : 0);
    s.x = reduced ? s.dx : M.damp(s.x, targetX, s.dragging ? 16 : 6, dt);
    s.y = reduced ? s.dy : M.damp(s.y, targetY, s.dragging ? 16 : 6, dt);
    const narrow = M.clamp((1.36 - a) / 0.92, 0, 1);
    // Leave space for the navigation on short, wide displays.
    const fov = M.clamp(51 / Math.pow(a, 0.4), size.height < 520 ? 47 : 42, 68);
    const dist = 1.99 + narrow * 0.6;
    const nextFov = M.lerp(fov, 42, z);
    if (Math.abs(cam.fov - nextFov) > 0.001) {
      cam.fov = nextFov;
      cam.updateProjectionMatrix();
    }
    cam.position.set(
      M.lerp(
        2.24 - (1.015 + narrow * 0.315) * approach + s.x * 0.095,
        0.105,
        z,
      ),
      M.lerp(1.66 - 0.237 * approach + s.y * 0.045, 1.119, z),
      M.lerp(4.12 + (dist - 4.12) * approach, 0.437, z),
    );
    cam.lookAt(
      M.lerp(0.167 - 0.139 * narrow + s.x, -0.065, z),
      M.lerp(1.246 + s.y, 0.977, z),
      -0.122 - 0.136 * z,
    );
    if (!labels || mode >= 0) return;
    cam.updateMatrixWorld();
    // Update DOM positions without scheduling React state changes on every frame.
    const used: [number, number][] = [];
    anchors.forEach((anchor, i) => {
      const el = pins.current[i];
      if (!el) return;
      const v = point.current.copy(anchor).project(cam);
      const x = ((v.x + 1) * size.width) / 2,
        y = ((1 - v.y) * size.height) / 2;
      const limit =
        (size.width <= 900 || a < 1.2) && size.height > 510 ? 164 : 94;
      // Keep the study-group note distinct from the planner on portrait phones.
      const safeX = M.clamp(
        x - (i === 5 && size.width < 600 ? 26 : 0),
        60,
        size.width - 60,
      );
      const side = i === 2 && x < 0.22 * size.width && size.width < 600;
      const inBounds = y > 87 && y < size.height - limit;
      const visible =
        (i !== 6 || !pins.current[2] || pins.current[2].hidden) &&
        v.z < 1 &&
        x > 7 &&
        x < size.width - 7 &&
        inBounds &&
        !side &&
        !used.some(
          ([px, py]) => Math.abs(px - safeX) < 110 && Math.abs(py - y) < 48,
        );
      el.hidden = !visible;
      if (visible) {
        used.push([safeX, y]);
        el.style.transform =
          "translate(-50%, -50%) translate(" +
          Math.round(safeX) +
          "px," +
          Math.round(y) +
          "px)";
      }
    });
  });
  return null;
}
