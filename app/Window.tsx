import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as T from "three";
import { RepeatBox, Box, series, ink, rod } from "./Forms";
import { Model } from "./Assets";

const vertex = `
 varying vec2 st;
 void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
`;
const outside = `
 varying vec2 st;
 uniform sampler2D city;
 uniform float light;
 void main(){
 vec2 uv=vec2(st.x,clamp(st.y*.79-.073,0.,1.));
 vec3 c=texture2D(city,uv,1.).rgb;
 float l=dot(c,vec3(.21,.72,.07));
 vec3 dusk=c*vec3(.32,.59,.77)+vec3(.005,.038,.041);
 vec3 fog=mix(vec3(1.,.91,.68),vec3(.32,.68,.85),smoothstep(.26,.8,st.y));
 vec3 am=mix(fog,vec3(.17,.26,.30)+min(l,.36)*.69,1.-smoothstep(.10,.34,uv.y));
 gl_FragColor=vec4(mix(dusk,am,light),1.);
 #include <colorspace_fragment>
 }`;
const shafts = `
 varying vec2 st;
 uniform float light;
 void main(){
 float u=st.x,v=st.y;
 float ribs=smoothstep(-.42,.63,cos(v*106.81));
 float shape=smoothstep(.0,.12,v)*(1.-smoothstep(.79,1.,v));
 float a=pow(1.-u,2.)*shape*(.35+.65*ribs);
 gl_FragColor=vec4(mix(vec3(.39,.76,.93),vec3(1.,.85,.59),light),a*(.051+light*.145));
 }`;
export default function Window({
  day,
  still,
}: {
  day: boolean;
  still: boolean;
}) {
  const city = useTexture("/bund.webp");
  city.colorSpace = T.SRGBColorSpace;
  const uniforms = useMemo(
    () => ({ city: { value: city }, light: { value: 0 } }),
    [city],
  );
  const frame = useRef<T.Group>(null!);
  const material = useRef<T.ShaderMaterial>(null!);
  useFrame((_, dt) => {
    material.current.uniforms.light.value = still
      ? +day
      : T.MathUtils.damp(material.current.uniforms.light.value, +day, 3, dt);
    frame.current.rotation.x =
      0.12 + material.current.uniforms.light.value * 0.08;
  });
  return (
    <group position={[-1.56, 0, 0.66]} rotation-y={Math.PI / 2}>
      <mesh position={[0.32, 1.67, -0.42]}>
        <planeGeometry args={[4.64, 3.44]} />
        <shaderMaterial
          ref={material}
          vertexShader={vertex}
          fragmentShader={outside}
          uniforms={uniforms}
        />
      </mesh>
      <Box p={[0, 0.276, 0]} s={[3.04, 0.552, 0.26]} c="#23423c" />
      <Box p={[0, 2.875, 0]} s={[3.04, 0.27, 0.26]} c="#23423c" />
      <Box p={[-2.83, 1.5, 0]} s={[2.82, 3, 0.26]} c="#23423c" />
      <mesh position={[0, 1.65, -0.04]}>
        <planeGeometry args={[2.94, 2.2]} />
        <meshStandardMaterial
          color="#608697"
          transparent
          opacity={0.13}
          roughness={0.08}
          metalness={0.63}
          depthWrite={false}
        />
      </mesh>
      {[-1.43, -0.52, 0.4, 1.41].map((x) => (
        <Box
          key={x}
          p={[x, 1.64, 0.005]}
          s={[0.045, 2.26, 0.128]}
          c={ink}
          b={0.005}
        />
      ))}
      {[0.55, 2.205, 2.73].map((y) => (
        <Box key={y} p={[0, y, 0.005]} s={[2.94, 0.045, 0.123]} c={ink} />
      ))}
      <Box p={[0, 0.551, 0.101]} s={[3, 0.079, 0.389]} c="wood" b={0.009} />
      <Box
        p={[1.425, 1.666, 0.084]}
        s={[0.121, 2.25, 0.248]}
        c="wood"
        b={0.009}
      />
      <group ref={frame} position={[0, 2.69, 0.12]}>
        <RepeatBox
          count={19}
          start={[0, 0, 0]}
          step={[0, -0.044, 0]}
          s={[2.81, 0.008, 0.068]}
          tilt={0.52}
          c="#594633"
        />
        {[-1.226, -0.214, 0.959, 1.31].map((x) => (
          <group key={x}>
            {rod([x, 0, 0.025], [x, -0.813, 0.025], 0.0026, ink)}
          </group>
        ))}
      </group>
      <Model
        name="potted-houseplant"
        p={[0.61, 0.592, 0.155]}
        scale={0.68}
        y={0.76}
      />
      <Model
        name="potted-houseplant"
        p={[-0.56, 0.592, 0.138]}
        scale={0.811}
        y={-1.24}
      />
    </group>
  );
}
export function Beams({ day, still }: { day: boolean; still: boolean }) {
  const uniforms = useMemo(() => ({ light: { value: 0 } }), []);
  const material = useRef<T.ShaderMaterial>(null!);
  useFrame((_, dt) => {
    material.current.uniforms.light.value = still
      ? +day
      : T.MathUtils.damp(material.current.uniforms.light.value, +day, 3, dt);
  });
  return (
    <group position={[-1.425, 2.25, -0.36]} rotation-z={-0.385}>
      <mesh position={[1.74, 0, 0]} raycast={() => null}>
        <planeGeometry args={[3.48, 0.79]} />
        <shaderMaterial
          ref={material}
          uniforms={uniforms}
          vertexShader={vertex}
          fragmentShader={shafts}
          transparent
          depthWrite={false}
          blending={T.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}
