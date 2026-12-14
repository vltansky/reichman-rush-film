import { clock, breeze } from './day.ts'
import * as T from 'three'
import { part, PI, ball, cyl } from './graphics.ts'
import { cloth } from './cloth.ts'
import { weave } from './wardrobe.ts'
import { surface } from './assets.ts'
import { flagPoles, obstacles } from './campus.ts'

export function flags(scene: T.Scene, root: T.Group) {
  const hardware = new T.MeshStandardMaterial({ color: 0xe2e2da, metalness: 0.46, roughness: 0.32 })
  const map = surface('recanati-flags')
  const fabric = new T.MeshStandardMaterial({
    map,
    side: T.DoubleSide,
    roughness: 0.94,
    bumpMap: weave(),
    bumpScale: 0.006,
    emissiveMap: map,
    emissive: 0xffeedd,
    emissiveIntensity: 0.074,
  })
  // Each column shares one cloth simulation. Sample only its own tile, leaving the weave at full scale.
  fabric.onBeforeCompile = (shader) => {
    // Reveal the moving cloth grid directly in flag UVs so the lines follow every gust.
    shader.uniforms.filmTime = clock
    shader.vertexShader = 'varying vec2 clothUv;\n' + shader.vertexShader
    shader.fragmentShader = 'varying vec2 clothUv; uniform float filmTime;\n' + shader.fragmentShader
    shader.vertexShader = shader.vertexShader.replace(
      '#include <uv_vertex>',
      `
      #include <uv_vertex>
      clothUv = uv;
      vec2 cell = vec2(flagColumn, 5.0 - float(gl_InstanceID));
      vMapUv = (cell + mix(vec2(.012,.018), vec2(.988,.982), uv)) / vec2(10.,6.);
      vEmissiveMapUv = vMapUv;
    `,
    )
    shader.vertexShader = 'attribute float flagColumn;\n' + shader.vertexShader
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      vec3 worldN=inverseTransformDirection(normal,viewMatrix);
      float back=max(0.,dot(-worldN,normalize(vec3(-.19,.244,-1.))));
      outgoingLight+=diffuseColor.rgb*vec3(.35,.29,.19)*back*min(1.,directionalLights[0].color.r*.26);
      outgoingLight*=.82+.18*abs(dot(worldN,vec3(.34,0.,.94)));
      float alpha = (1.0 - smoothstep(22.87, 23.96, filmTime));
      vec2 grid = clothUv * vec2(22.,13.);
      vec2 dist = abs(fract(grid - .5) - .5) / max(fwidth(grid), vec2(.001));
      float wire = 1. - smoothstep(.34, .86, min(dist.x,dist.y));
      outgoingLight = mix(outgoingLight, .21*outgoingLight + vec3(.18,1.,.58)*wire, alpha);
      #include <opaque_fragment>`,
    )
  }
  const row = Array.from({ length: 10 }, (_, i) => {
    const f = cloth(i * 0.72)
    const mesh = new T.InstancedMesh(f.geometry, fabric, 6)
    mesh.name = 'Recanati flags'
    mesh.castShadow = mesh.receiveShadow = true
    const columns = new Float32Array(6).fill(i)
    f.geometry.setAttribute('flagColumn', new T.InstancedBufferAttribute(columns, 1))
    for (let j = 0; j < 6; j++) {
      const [x, z] = flagPoles[j * 10 + i]
      obstacles.push([x, z, 0.146, 0.146])
      part(root, cyl, hardware, x, 2.65, z, 0.102, 5.3, 0.102)
      part(root, cyl, hardware, x, 0.12, z, 0.18, 0.24, 0.18)
      part(root, ball, hardware, x, 5.35, z, 0.128, 0.128, 0.128)
      part(root, cyl, '#aba898', x + 0.065, 2.71, z + 0.035, 0.012, 4.94, 0.012)
      const y = 4.72,
        scale = 0.73
      for (const side of [-1, 1])
        part(root, cyl, hardware, x + 0.081, y + side * 0.58 * scale, z, 0.041, 0.16, 0.041, 0, 0, PI / 2)
      const matrix = new T.Matrix4().makeRotationY(0.17)
      matrix.scale(new T.Vector3(scale, scale, scale)).setPosition(x + 0.11, y, z)
      mesh.setMatrixAt(j, matrix)
    }
    scene.add(mesh)
    // Start with hanging fabric even if reduced motion freezes the first frame.
    for (let j = -85; j < 0; j++) f.step(j / 60, 0.36)
    f.refresh()
    return f
  })
  let frame = 0
  return (time: number) => {
    const target = Math.floor(time * 60)
    if (frame === target) return
    // Drop elapsed background-tab steps to avoid a simulation backlog on resume.
    frame = Math.max(frame, target - 4)
    while (frame < target) {
      for (const f of row) f.step(frame / 60, breeze.value)
      frame++
    }
    for (const f of row) f.refresh()
  }
}
