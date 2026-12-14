import { sway } from './rain.ts'
import { wet } from './day.ts'
import * as T from 'three'
import { surface } from './assets.ts'
import { part, plane, cone, shadow, PI, tau } from './graphics.ts'

export function groundMaterial(mask: T.Texture) {
  const mat = new T.MeshStandardMaterial({
    map: mask,
    roughness: 0.84,
    normalMap: surface('rectangular_paving-nor_gl'),
    normalScale: new T.Vector2(0.78, 0.78),
  })
  mat.normalMap!.repeat.set(68, 68)
  // Use the layout map solely for zoning. A near-field repeat preserves real paving detail at walking height.
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.wet = wet
    shader.uniforms.blocks = { value: surface('rectangular_paving-Diffuse') }
    shader.uniforms.turf = { value: surface('grass_ground-Diffuse') }
    shader.uniforms.road = { value: surface('asphalt_02-Diffuse') }
    shader.fragmentShader =
      'uniform float wet;uniform sampler2D blocks,turf,road;\n' +
      shader.fragmentShader
        .replace(
          '#include <map_fragment>',
          `
    vec3 zone=texture2D(map,vMapUv).rgb;
    float green=smoothstep(.015,.15,zone.g-zone.r);
    float stone=smoothstep(.06,.24,zone.r-zone.b);
    vec3 paving=texture2D(blocks,vMapUv*68.).rgb*vec3(2.,1.93,1.87);
    vec3 lawn=texture2D(turf,vMapUv*40.).rgb*vec3(.91,1.57,.85);
    vec3 asphalt=texture2D(road,vMapUv*54.).rgb;
    diffuseColor.rgb=mix(mix(asphalt,paving*mix(.88,1.16,zone.r),stone),lawn,green); diffuseColor.rgb*=1.-wet*(.39-.24*green);
  `,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `
      #include <roughnessmap_fragment>
      float weather=texture2D(road,vMapUv*9.2).r;
      roughnessFactor=mix(.86,.49+smoothstep(.018,.16,weather)*.27,stone*(1.-green));roughnessFactor=mix(roughnessFactor,.23,wet*(1.-green));
      `,
        )
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <normal_fragment_maps>',
      `
      vec3 smoothGround=normal;
      #include <normal_fragment_maps>
      normal=normalize(mix(smoothGround,normal,stone*(1.-green)));
    `,
    )
  }
  return mat
}

export function botany(root: T.Group) {
  // Keep variation independent of collision and mission placement.
  let seed = 86
  const rng = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const trunk = new T.MeshStandardMaterial({ map: surface('jacaranda_tree-trunk_diff'), color: 0xb6a598 })
  const palmTrunk = new T.MeshStandardMaterial({
    map: surface('palm_tree_bark-Diffuse'),
    normalMap: surface('palm_tree_bark-nor_gl'),
    color: 0xb3987b,
  })
  palmTrunk.map!.repeat.y = palmTrunk.normalMap!.repeat.y = 3.2
  const canopy = new T.MeshStandardMaterial({
    map: surface('jacaranda_tree-leaves_diff'),
    alphaMap: surface('jacaranda_tree-leaves_alpha'),
    alphaTest: 0.33,
    side: T.DoubleSide,
    color: 0xd9f6a5,
    emissive: 0x0c1804,
    roughness: 1,
  })
  const bush = new T.MeshStandardMaterial({
    map: surface('shrub_02-Diffuse'),
    alphaMap: surface('shrub_02-Alpha'),
    alphaTest: 0.46,
    side: T.DoubleSide,
    color: 0xc9ff9c,
    emissive: 0x091204,
  })
  sway(canopy)
  sway(bush)
  const cluster = new T.PlaneGeometry()
  const uv = cluster.attributes.uv
  for (let i = 0; i < 4; i++) uv.setX(i, 0.235 + uv.getX(i) * 0.765)
  const branch = (a: T.Vector3, b: T.Vector3, r: number) => {
    const d = b.clone().sub(a),
      m = a.clone().lerp(b, 0.5)
    const mesh = part(root, cone, trunk, m.x, m.y, m.z, r, d.length() + 0.12, r)
    mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())
  }
  function tree(x: number, z: number, s: number, distant = false) {
    const base = new T.Vector3(x, 0, z),
      fork = base.clone().add(new T.Vector3(0.22 * s, 3.1 * s, 0.05))
    branch(base, fork, 0.67 * s)
    shadow(root, x, z, 6 * s)
    // Distant trees share the canopy texture but use fewer, larger leaf clusters to limit overdraw.
    for (let j = 0; j < (distant ? 4 : 8); j++) {
      const a = j * 2.4,
        rad = s * (1.4 + rng() * 1.6)
      const node = new T.Vector3(x + Math.sin(a) * rad, (4.7 + (j % 3) * 1.07 + rng()) * s, z + Math.cos(a) * rad)
      const elbow = node.clone().lerp(fork, 0.48)
      elbow.y -= 0.38 * s
      branch(fork, elbow, 0.25 * s)
      branch(elbow, node, 0.16 * s)
      for (let k = 0; k < (distant ? 3 : 9); k++) {
        const f = k * 2.4,
          r = s * (0.4 + rng() * 1.25),
          w = ((distant ? 4.35 : 2.05) + rng() * 1.48) * s
        part(
          root,
          plane,
          canopy,
          node.x + Math.sin(f) * r,
          node.y + (rng() - 0.48) * 2 * s,
          node.z + Math.cos(f) * r,
          w,
          w,
          1,
          (rng() - 0.5) * 2.85,
          f,
          rng() * 6,
        )
      }
    }
  }
  function flowers(x: number, z: number) {
    shadow(root, x, z, 2.5)
    for (let k = 0; k < 24; k++) {
      const a = k * 2.4,
        r = rng() * 0.48
      part(
        root,
        cluster,
        bush,
        x + Math.sin(a) * r,
        0.52 + rng() * 0.25,
        z + Math.cos(a) * r,
        1.07,
        0.95,
        1,
        rng() * 1.8,
        a,
        rng() * PI,
      )
    }
    for (let k = 0; k < 6; k++) {
      const a = rng() * tau
      const u = x + Math.cos(a) * 0.63,
        v = z + Math.sin(a) * 0.63,
        y = 0.83 + rng() * 0.36
      for (let i = 0; i < 5; i++) {
        const c = i % 2 ? '#ef4d83' : '#ac1745'
        part(
          root,
          petal,
          c,
          u + (rng() - 0.5) * 0.21,
          y + rng() * 0.16,
          v + (rng() - 0.5) * 0.21,
          0.119,
          0.086,
          0.1,
          rng() * 3,
          a,
        )
      }
    }
  }
  const petal = new T.IcosahedronGeometry(0.55)
  return { tree, flowers, palmTrunk, canopy, bush, cluster }
}
