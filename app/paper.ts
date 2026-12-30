import type { MeshStandardMaterial } from "three";

// Use the book's own curved surface and its normalized model coordinates.
// The ink follows the pages, with no floating decals or extra draw call.
export function pencilNotes(material: MeshStandardMaterial) {
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying vec3 paper;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n paper = vec3(position.xz, normal.y);",
      );
    shader.fragmentShader =
      "varying vec3 paper;\n" +
      shader.fragmentShader.replace(
        "#include <map_fragment>",
        `#include <map_fragment>
      float x = abs(paper.x), y = paper.y;
      float a = smoothstep(.15,.18,x)*(1.-smoothstep(.80,.84,x));
      a *= (1.-smoothstep(.54,.58,abs(y)))*smoothstep(.5,.8,paper.z);
      float lines = abs(fract(8.*y+.5)-.5);
      float mark = .17*(1.-smoothstep(.025,.13,lines));
      if (paper.x < 0. && y < .1) {
        float plot = abs(y+.22-.18*sin(x*9.));
        mark = .43*(1.-smoothstep(.006,.028,plot)) + .08*step(abs(y+.22),.014);
      }
      diffuseColor.rgb *= 1.-a*mark;`,
      );
  };
}
