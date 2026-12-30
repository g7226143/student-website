import { createPortal } from "@react-three/fiber";
import Headphones from "./Headphones";
import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import * as T from "three";
import { Model, useModel } from "./Assets";
import { Box, Tube, ink, type V } from "./Forms";

function seat(source: T.Group) {
  const person = clone(source);
  const bone = (name: string) => person.getObjectByName(name)!;
  const world = (name: string) => bone(name).getWorldPosition(new T.Vector3());
  // Rotate relative to the authored bind pose, preserving the bone roll.
  function point(joint: string, child: string, direction: V) {
    const b = bone(joint),
      axis = world(child).sub(world(joint)).normalize();
    const turn = new T.Quaternion().setFromUnitVectors(
      axis,
      new T.Vector3(...direction).normalize(),
    );
    const parent = b.parent!.getWorldQuaternion(new T.Quaternion());
    b.quaternion.premultiply(
      parent.clone().invert().multiply(turn).multiply(parent),
    );
  }
  bone("hips").position.y -= 0.344;
  point("spine", "spine1", [0, 1, 0.2]);
  point("neck", "head", [0, 1, 0.432]);
  bone("head").rotateX(0.023);
  for (const d of [-1, 1]) {
    const k = d > 0 ? "_L" : "_R";
    point("thigh" + k, "calf" + k, [0.12 * d, -0.078, 1]);
    point("calf" + k, "foot" + k, [0.06 * d, -1, 0.12 * d]);
    point("foot" + k, "toe" + k, [0.03 * d, -0.45, 1]);
    point("upperarm" + k, "forearm" + k, [0.17 * d, -1, 0.534]);
    point("forearm" + k, "hand" + k, [-0.34 * d, 0.157, 1]);
    point("hand" + k, "middle_01" + k, [-0.26 * d, -0.105, 1]);
    // Align the knuckle line to the key bed without changing the reach.
    const wrist = bone("hand" + k),
      q = wrist.parent!.getWorldQuaternion(new T.Quaternion());
    const across = world("pinky_01" + k)
      .sub(world("index_01" + k))
      .normalize();
    const rotate = new T.Quaternion().setFromUnitVectors(
      across,
      new T.Vector3(d, 0, 0.26).normalize(),
    );
    wrist.quaternion.premultiply(
      q.clone().invert().multiply(rotate).multiply(q),
    );
  }
  person.traverse((m) => {
    if (m instanceof T.SkinnedMesh) m.frustumCulled = false;
  });
  const chest = bone("chest"),
    rest = chest.quaternion.clone();
  const fingers = [
    "index_01_L",
    "middle_01_R",
    "middle_01_L",
    "index_01_R",
  ].map((n) => ({ b: bone(n), q: bone(n).quaternion.clone() }));
  return {
    person,
    animate(t: number) {
      chest.quaternion.copy(rest);
      chest.rotateX(0.012 * Math.sin(1.8 * t));
      fingers.forEach(({ b, q }, i) => {
        b.quaternion.copy(q);
        b.rotateX(
          0.135 * Math.sin(11 * t + i * 2) * Math.min(1, 1.6 + Math.sin(t * 2)),
        );
      });
    },
  };
}
export default function Student({ still }: { still: boolean }) {
  const model = useModel("student");
  const chair = useModel("office-chair");
  const { person, animate } = useMemo(() => seat(model), [model]);
  useFrame(({ clock }) => {
    if (!still) animate(clock.elapsedTime);
  });
  return (
    <group
      position={[-0.35, 0, 0.519]}
      rotation-y={Math.PI - 0.46}
      onClick={(e) => e.stopPropagation()}
      onPointerOver={(e) => e.stopPropagation()}
    >
      {chair.children.length ? (
        <Model name="office-chair" p={[0, 0, -0.035]} />
      ) : (
        <group>
          <Box p={[0, 0.46, 0]} s={[0.46, 0.067, 0.45]} c={ink} b={0.022} />
          <Box
            p={[0, 0.74, -0.225]}
            s={[0.44, 0.57, 0.062]}
            c={ink}
            b={0.024}
          />
          <Tube p={[0, 0.23, 0]} s={[0.035, 0.035, 0.42]} c={ink} />
          <Tube p={[0, 0.03, 0]} s={[0.26, 0.27, 0.06]} c={ink} />
        </group>
      )}
      {createPortal(<Headphones />, person.getObjectByName("head")!)}
      <primitive object={person} dispose={null} />
    </group>
  );
}
