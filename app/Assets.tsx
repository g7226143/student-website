import { createContext, useContext, useMemo } from "react";
import { useLoader, useThree } from "@react-three/fiber";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { KTX2Loader } from "three/examples/jsm/loaders/KTX2Loader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import * as T from "three";
import type { V } from "./Forms";

const names = [
  "student",
  "office-chair",
  "laptop",
  "lying-book-stack",
  "open-book",
  "white-enamel-mug",
  "potted-houseplant",
  "gold-cup-trophy",
  "book-row-with-leaning-book",
  "upright-book-row",

  "table-lamp",
] as const;
type Name = (typeof names)[number];
const Models = createContext<Record<string, T.Group>>({});
const loaders = new WeakMap<T.WebGLRenderer, KTX2Loader>();
export function Assets({ children }: { children: React.ReactNode }) {
  const gl = useThree((s) => s.gl);
  const results = useLoader(
    GLTFLoader,
    names.map((n) => "/" + n + ".glb"),
    (loader) => {
      let decoder = loaders.get(gl);
      if (!decoder) {
        decoder = new KTX2Loader()
          .setTranscoderPath("/")
          .setWorkerLimit(2)
          .detectSupport(gl);
        loaders.set(gl, decoder);
      }
      loader.setMeshoptDecoder(MeshoptDecoder).setKTX2Loader(decoder);
    },
  );
  const library = useMemo(
    () =>
      Object.fromEntries(
        results.map(({ scene }, i) => {
          scene.traverse((m) => {
            if (!(m instanceof T.Mesh)) return;
            m.castShadow = true;
            m.receiveShadow = true;
            if (m.name === "screen")
              m.material = new T.MeshBasicMaterial({ color: "#101415" });
            if (
              names[i] === "student" &&
              m.material instanceof T.MeshStandardMaterial
            ) {
              m.material.color.set("#b5c2bf");
            }
          });
          return [names[i], scene];
        }),
      ),
    [results],
  );
  return <Models.Provider value={library}>{children}</Models.Provider>;
}
export function useModel(name: Name) {
  return useContext(Models)[name];
}
export function Model({
  name,
  p = [0, 0, 0],
  scale = 1,
  y = 0,
}: {
  name: Name;
  p?: V;
  scale?: number | V;
  y?: number;
}) {
  const original = useModel(name);
  const copy = useMemo(() => original.clone(), [original]);
  return (
    <primitive
      object={copy}
      position={p}
      rotation-y={y}
      scale={scale}
      dispose={null}
    />
  );
}
