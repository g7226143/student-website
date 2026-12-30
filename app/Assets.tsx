import { createContext, useContext, useMemo, useEffect, useState } from "react";
import { useThree } from "@react-three/fiber";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { KTX2Loader } from "three/examples/jsm/loaders/KTX2Loader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import * as T from "three";
import { pencilNotes } from "./paper";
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
const essential = new Set<Name>([
  "student",
  "laptop",
  "office-chair",
  "table-lamp",
  "open-book",
  "gold-cup-trophy",
]);
const lightModels = new Set<Name>([
  "student",
  "office-chair",
  "table-lamp",
  "lying-book-stack",
  "book-row-with-leaning-book",
  "upright-book-row",
  "potted-houseplant",
]);

function path(name: Name, mobile: boolean) {
  if (!mobile && name === "potted-houseplant") return "/lite/plant-wide.glb";
  const light = lightModels.has(name) && (mobile || name !== "table-lamp");
  return (light ? "/lite/" : "/") + name + ".glb";
}

export function Assets({
  children,
  mobile,
  fail,
}: {
  children: React.ReactNode;
  mobile: boolean;
  fail: () => void;
}) {
  const gl = useThree((s) => s.gl);
  const [library, setLibrary] = useState<Record<string, T.Group> | null>(null);
  useEffect(() => {
    let active = true;
    const decoder = new KTX2Loader()
      .setTranscoderPath("/")
      .setWorkerLimit(2)
      .detectSupport(gl);
    const loader = new GLTFLoader()
      .setMeshoptDecoder(MeshoptDecoder)
      .setKTX2Loader(decoder);
    async function load(name: Name): Promise<[Name, T.Group]> {
      const { scene } = await loader.loadAsync(path(name, mobile));
      scene.traverse((m) => {
        if (!(m instanceof T.Mesh)) return;
        m.castShadow = m.receiveShadow = true;
        if (name === "open-book") pencilNotes(m.material);
        if (m.name === "screen")
          m.material = new T.MeshBasicMaterial({ color: "#101415" });
        if (name === "student" && m.material instanceof T.MeshStandardMaterial)
          m.material.color.set("#b5c2bf");
      });
      return [name, scene];
    }

    async function prepare() {
      const empty = Object.fromEntries(
        names.map((name) => [name, new T.Group()]),
      );
      try {
        const core = await Promise.all(
          names
            .filter((n) => essential.has(n))
            .map(async (n) => {
              try {
                return await load(n);
              } catch (e) {
                if (n !== "office-chair") throw e;
                return [n, empty[n]] as const;
              }
            }),
        );
        if (!active) return;
        setLibrary({ ...empty, ...Object.fromEntries(core) });
        // The room is usable while secondary props finish downloading.
        const rest = await Promise.allSettled(
          names.filter((n) => !essential.has(n)).map(load),
        );
        if (!active) return;
        const props = Object.fromEntries(
          rest.flatMap((r) => (r.status === "fulfilled" ? [r.value] : [])),
        );
        setLibrary((prev) => ({ ...prev, ...props }));
      } catch {
        if (active) fail();
      } finally {
        decoder.dispose();
      }
    }
    void prepare();
    return () => {
      active = false;
    };
  }, [gl, mobile, fail]);
  if (!library) return null;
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
