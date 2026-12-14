import * as T from 'three'
import { cube, part, PI } from './graphics.ts'
import { surface } from './assets.ts'
import { dormCourt, athleticsCourt, diningDeck, libraryCourt, paths, streets, buildings, inside } from './campus.ts'

// Use an independent sequence for dressing. A denser garden must never reroll collision geometry.
export function avenue(root: T.Group) {
  let seed = 15743
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const bronze = '#675549'
  const leafStrip = new T.PlaneGeometry(1, 1, 2, 5)
  const v = leafStrip.attributes.position
  for (let j = 0; j < v.count; j++) {
    const t = v.getY(j) + 0.5,
      q = v.getX(j)
    v.setXYZ(j, q * Math.sin(t * 2.96 + 0.172), t - 0.44 * t * t, 0.71 * t * t - Math.abs(q) * 0.067)
  }
  leafStrip.computeVertexNormals()
  // Back faces get their own normals for the long backlit blades.
  const front = leafStrip.toNonIndexed()
  const raw = front.attributes.position
  const coords: number[] = []
  for (let j = 0; j < raw.count; j += 3) {
    for (const k of [0, 1, 2, 2, 1, 0]) coords.push(raw.getX(j + k), raw.getY(j + k), raw.getZ(j + k))
  }
  const blade = new T.BufferGeometry()
  blade.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  blade.computeVertexNormals()
  function agave(x: number, y: number, z: number, size: number, n: number) {
    for (let i = 0; i < n; i++) {
      const length = size * (0.55 + random() * 0.58)
      const color = ['#405035', '#798937', '#608042', '#a7a749', '#35634f', '#435739'][i % 6]
      part(
        root,
        blade,
        color,
        x,
        y,
        z,
        size * (0.054 + random() * 0.093),
        length,
        length,
        (i / n - 0.72) * 1.25,
        i * 2.4 + x,
      )
    }
  }
  for (const s of [-1, 1]) {
    for (let j = 0; j < 220; j++) {
      const z = 43 - random() * 144
      if (
        z > 40 ||
        (z < 6 && z > -40) ||
        (s < 0 && Math.abs(z - 16) < 2.6) ||
        Math.abs(z - 27) < 3.3 ||
        Math.abs(z) < 5 ||
        Math.abs(z + 17) < 4 ||
        Math.abs(z + 46) < 4 ||
        Math.abs(z + 77) < 4
      )
        continue
      agave(s * (5.55 + random() * 1.42), 0, z, 0.21 + random() * 0.83, 10)
    }
  }
  const leaf = new T.CircleGeometry(0.5, 6)
  const foliage = new T.MeshStandardMaterial({
    map: surface('shrub_02-Diffuse'),
    alphaMap: surface('shrub_02-Alpha'),
    alphaTest: 0.52,
    side: T.DoubleSide,
    color: 0xb2b657,
  })
  const bush = new T.PlaneGeometry()
  const uv = bush.attributes.uv
  for (let j = 0; j < 4; j++) uv.setX(j, 0.27 + 0.72 * uv.getX(j))
  const paved = [
    dormCourt,
    athleticsCourt,
    diningDeck,
    libraryCourt,
    [-91.8, -35, 9, 44] as [number, number, number, number],
    ...paths,
    ...streets,
    ...buildings.map(([x, z, w, d]) => [x, z, w, d] as [number, number, number, number]),
  ]
  for (let i = 0; i < 1150; i++) {
    const x = random() * 216 - 100,
      z = random() * 193 - 120
    if (paved.some((b) => inside([x, z], b, 1))) continue
    const s = 0.27 + random() * 0.73
    for (let j = 0; j < 5; j++)
      part(
        root,
        bush,
        foliage,
        x + random() * 0.73,
        0.27 * s,
        z + random() * 0.73,
        s * 1.16,
        s * 0.78,
        1,
        random() * 0.37,
        j * 2.4,
      )
  }
  for (let i = 0; i < 490; i++) {
    const s = random() > 0.5 ? 1 : -1,
      x = s * (1 - Math.pow(random(), 4)) * 5.1,
      z = 41 - random() * 124
    part(
      root,
      leaf,
      ['#905629', '#bc783c', '#7d6229', '#693c27'][i % 4],
      x,
      0.013,
      z,
      0.038 + random() * 0.033,
      0.071 + random() * 0.093,
      1,
      -PI / 2,
      random() * 6.28,
    )
  }
  // Recessed grates sit just above the paving, below the route arrows.
  for (const s of [-1, 1])
    for (let j = 0; j < 12; j++) {
      const z = 21.6 - 10.8 * j
      part(root, cube, bronze, 4.81 * s, 0.006, z, 0.4, 0.015, 0.84)
      for (let k = 0; k < 11; k++) part(root, cube, '#202426', 4.81 * s, 0.014, z - 0.35 + 0.07 * k, 0.332, 0.008, 0.037)
    }
}
