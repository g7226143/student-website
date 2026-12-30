import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as T from "three";
import { useTexture } from "@react-three/drei";

// Project the blind pattern in metres so it stays anchored as the camera moves.
export default function Plaster({
  day,
  still,
}: {
  day: boolean;
  still: boolean;
}) {
  const bump = useTexture("/wall-normal.webp");
  bump.wrapS = bump.wrapT = T.RepeatWrapping;
  const uniforms = useMemo(
    () => ({ detail: { value: bump }, sun: { value: 0 } }),
    [bump],
  );
  const material = useRef<T.ShaderMaterial>(null!);
  useFrame((_, dt) => {
    material.current.uniforms.sun.value = still
      ? +day
      : T.MathUtils.damp(material.current.uniforms.sun.value, +day, 3, dt);
  });
  return (
    <mesh position={[0.93, 1.5, -0.81]}>
      <planeGeometry args={[4.86, 3]} />
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={`
 varying vec2 p;
 void main(){p=(modelMatrix*vec4(position,1.)).xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `}
        fragmentShader={`
 varying vec2 p;
 uniform float sun;
 uniform sampler2D detail;
 float hash(vec2 n){return fract(sin(dot(n,vec2(41.5,97.3)))*4738.4);}
 float noise(vec2 uv){
 vec2 a=floor(uv),t=fract(uv);t=t*t*(3.-2.*t);
 return mix(mix(hash(a),hash(a+vec2(1,0)),t.x),mix(hash(a+vec2(0,1)),hash(a+vec2(1)),t.x),t.y)-.5;
 }
 float falloff(vec2 center,vec2 scale){vec2 d=(p-center)/scale;return exp(-dot(d,d));}
 void main(){
 float grain=texture2D(detail,p*.63).r-.5;
 grain+=.49*(texture2D(detail,p*.12).g-.5)+.4*(texture2D(detail,p*1.93).g-.5);
 float along=p.x+1.45;
 float h=p.y+.411*along;
 float blinds=smoothstep(1.88,1.94,h)*(1.-smoothstep(2.65,2.74,h));
 float stripes=.54+.36*cos(h*142.8)*exp(-along*.94);
 float mask=blinds*stripes*(1.-smoothstep(1.15,2.68,along));
 float window=smoothstep(.52,.61,h)*(1.-smoothstep(2.63,2.72,h))*(1.-smoothstep(.8,2.57,along));
 vec3 paint=mix(vec3(.009,.021,.019),vec3(.043,.092,.077),sun);
 paint+=mix(vec3(.013,.041,.046),vec3(.145,.21,.137),sun)*window*(.48+.64*mask);
 paint+=mix(vec3(.012,.025,.025),vec3(.185,.184,.096),sun)*mask;
 paint+=vec3(.49,.206,.057)*falloff(vec2(.61,1.24),vec2(.47,.52))*(1.-.81*sun);
 paint*=.3+.7*smoothstep(.0,.27,along);
 paint*=1.-.83*falloff(vec2(.08,.72),vec2(1.7,.35));
 paint*=1.-.83*falloff(vec2(1.,1.72),vec2(.207,1.79));
 paint*=max(.26,1.+grain*.87+noise(p*9.)*.16+noise(p*34.)*.10);
 gl_FragColor=vec4(paint,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}
      />
    </mesh>
  );
}
