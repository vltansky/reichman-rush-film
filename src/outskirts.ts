import * as T from 'three'
import { cone, cube, cyl, disc, group, part, PI, plane, shadow } from './graphics.ts'
import { skyline } from './street.ts'
import { lettering } from './lettering.ts'
import type { botany } from './landscape.ts'

const cream = '#ede5d5',
  ash = '#c4b8a8',
  iron = '#36474d',
  glass = '#496672'
type Flora = ReturnType<typeof botany>
type Fill = T.Material | string

// +X is north and +Z east. Align the OSM street grid to the compressed playable perimeter.
// These shapes are visual scenery only. Never add these to the campus collision or GPS grid.
export function outskirts(root: T.Group, flora: Flora) {
  let seed = 6742
  // Keep exterior planting independent of the random stream used by pedestrians.
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const box = (x: number, y: number, z: number, w: number, h: number, d: number, c: Fill) =>
    part(root, cube, c, x, y, z, w, h, d)
  const flat = (x: number, z: number, w: number, d: number, c: Fill, y = 0.027) =>
    part(root, plane, c, x, y, z, w, d, 1, -PI / 2)
  const disk = (x: number, z: number, r: number, y: number, c: string) => part(root, disc, c, x, y / 2, z, 2 * r, y, 2 * r)
  function tree(x: number, z: number, h: number, thin = false) {
    if (!thin) {
      flora.tree(x, z, h / 7.4, true)
      return
    }
    part(root, cone, '#675543', x, h * 0.31, z, h * 0.038, h * 0.62, h * 0.038)
    shadow(root, x, z, h * 0.45)
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4
      part(
        root,
        plane,
        flora.canopy,
        x + 0.14 * Math.sin(a),
        h * (0.38 + i * 0.055),
        z + 0.14 * Math.cos(a),
        h * (0.36 - 0.016 * i),
        h * 0.74,
        1,
        0.08,
        a,
        0.04,
      )
    }
  }
  // The playable ground ends at 160. Extend the horizon under it and vary the cultivated strips.
  flat(0, 0, 900, 900, '#929052', -0.084)
  for (let i = 0; i < 14; i++) {
    flat(163 + 12 * i, 96, 12, 226, ['#85944f', '#8e9c55', '#9da259'][i % 3], 0.008)
    flat(24, -230 - 9 * i, 245, 9, ['#d0ad73', '#c9a165', '#aa9d55', '#caba7c'][i % 4], 0.009)
  }
  flat(41, -194, 171, 59, '#c3a067', 0.011)
  flat(-42, -190, 114, 29, '#b8a372', 0.012)
  for (let j = 0; j < 55; j++) {
    const t = rand()
    tree(176 + rand() * 66, -220 + 220 * t, 8 + rand() * 10, j % 6 === 0)
    tree(-111 + rand() * 240, -266 - rand() * 41, 6 + rand() * 8, j % 4 === 0)
  }
  for (let j = 0; j < 24; j++) tree(180 + j * 4.2, 137 + 2 * rand(), 4 + rand() * 2)

  function road(x: number, from: number, to: number, width: number) {
    const len = to - from
    flat(x, (from + to) / 2, width, len, '#5e6267', 0.033)
    for (const s of [-1, 1]) flat(x + s * (width / 2 - 0.3), (from + to) / 2, 0.095, len, cream, 0.042)
    for (let z = from + 2; z < to - 1; z += 6) flat(x, z, 0.12, 2.9, cream, 0.045)
  }
  // Begin Boulevard has separated carriageways. Alterman passes a planted roundabout by the western lot.
  road(135, -340, 240, 7.2)
  road(145, -340, 240, 7.2)
  road(-124, -296, -106, 8)
  road(-124, -92, 240, 8)
  flat(129.25, -26, 4.2, 425, '#c7b6a0')
  flat(-117.45, -22, 4.5, 423, '#cdbda5')
  flat(-130.4, -44, 4.5, 377, '#d2c0ac')
  flat(8, 231, 277, 10, '#626368')
  flat(-183, -99, 104, 7, '#626368')
  disk(-124, -99, 11.2, 0.058, '#686a6d')
  disk(-124, -99, 6.15, 0.18, cream)
  disk(-124, -99, 5.75, 0.22, '#657e42')
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4
    flora.flowers(-124 + Math.sin(a) * 4.4, -99 + Math.cos(a) * 4.4)
  }
  tree(-124, -99, 9.5)
  for (const z of [-99, 5, 75])
    for (let i = -3; i <= 3; i++) {
      if (z !== -99) flat(-124, z + i * 0.95, 7.2, 0.5, cream, 0.053)
      for (const x of [135, 145]) flat(x, z + i * 0.95, 6.6, 0.5, cream, 0.054)
    }
  for (let i = 0; i < 92; i++) {
    const z = -136 + i * 2.5
    for (const x of [131.4, -119.95])
      if (x > 0 || Math.abs(z + 99) > 11.2) box(x, 0.087, z, 0.17, 0.175, 2.5, i % 2 ? cream : '#c54932')
  }
  for (let j = 0; j < 29; j++) {
    const z = -150 + j * 10.6
    tree(153 + rand() * 2, z, 4.4 + rand() * 3)
    if (j % 3 === 0) tree(140, z, 6.3 + rand() * 2, true)
    if (j % 4 === 0) flora.tree(154, z + 5, 1.22)
    if (Math.abs(z + 99) > 13 && Math.abs(z + 58) > 5) {
      if (j % 3 === 0) flora.tree(-134, z, 1.14)
      else tree(-135, z, 6.6 + rand() * 2)
    }
  }
  for (const [x, z, label, he] of [
    [129, 44, 'MENACHEM BEGIN', 'שדרות מנחם בגין'],
    [-130, -58, 'NATAN ALTERMAN', 'נתן אלתרמן'],
  ] as const) {
    const stop = group(root, x, 0, z)
    stop.rotation.y = x > 0 ? -PI / 2 : PI / 2
    const panel = (a: number, b: number, c: number, w: number, h: number, d: number, color: string) =>
      part(stop, cube, color, a, b, c, w, h, d)
    panel(0, 2.71, 0, 5.8, 0.16, 1.92, iron)
    panel(0, 2.52, -0.6, 5.4, 0.18, 0.16, '#f2bd42')
    for (const side of [-1, 1]) panel(side * 2.48, 1.31, -0.56, 0.105, 2.62, 0.105, iron)
    panel(0, 1.74, -0.58, 5, 0.98, 0.08, '#175783')
    lettering(stop, he, 0, 1.95, -0.52, 4, 0.33, 0, cream)
    lettering(stop, label, 0, 1.53, -0.52, 4.6, 0.29, 0, cream)
    panel(0, 0.46, 0.09, 3.8, 0.12, 0.55, '#aa7745')
    for (const side of [-1, 1]) panel(side * 1.6, 0.23, 0.09, 0.12, 0.46, 0.42, iron)
  }

  function parking(x: number, z: number, rows: number, spaces: number) {
    const w = spaces * 2.66
    flat(x, z, w + 8, rows * 15 + 3, '#878482', 0.037)
    for (let j = 0; j < rows; j++) {
      const v = z + (j - (rows - 1) / 2) * 15
      for (let i = 0; i <= spaces; i++) {
        const u = x - w / 2 + i * 2.66
        for (const s of [-1, 1]) flat(u, v + 4.77 * s, 0.078, 4.65, '#ebe2ca', 0.049)
      }
      for (const s of [-1, 1]) {
        const u = x + s * (w / 2 + 0.92)
        box(u, 0.12, v, 1.72, 0.24, 8.2, ash)
        box(u, 0.25, v, 1.58, 0.055, 8.04, '#838448')
        tree(u, v, 6 + rand() * 2)
      }
    }
    const sign = group(root, x + w * 0.34, 0, z + (z < 0 ? 1 : -1) * rows * 7.5)
    if (z > 0) sign.rotation.y = PI
    part(sign, cyl, iron, 0, 1.35, 0, 0.09, 2.7, 0.09)
    part(sign, cube, '#175783', 0, 2.5, 0, 1.04, 1.04, 0.08)
    lettering(sign, 'P', 0, 2.5, 0.05, 0.78, 0.76, 0, cream)
  }
  parking(-51, -161, 2, 39)
  parking(71, 154, 7, 24)
  parking(17, 173, 4, 12)
  flat(36, 98, 180, 3.6, '#e0c9ac')
  flat(-2, -142.5, 227, 4, '#d1bca8')
  for (const z of [-144.9, 100.8]) {
    for (let x = -104; x < 121; x += 12.7) {
      if (Math.abs(x) < 6 || Math.abs(x - 43) < 6) continue
      if ((x > 0 && z > 0) || (x < 0 && z < 0)) {
        if (rand() < 0.36) flora.tree(x, z, 0.83)
        else tree(x, z, 4.1 + rand() * 2.4)
      } else tree(x, z, 6.5 + rand() * 6, true)
    }
  }
  for (const x of [-92, -57, -20, 17, 55, 90, 117]) {
    for (const z of [-147, 105]) {
      part(root, cyl, iron, x, 3.45, z, 0.115, 6.9, 0.115)
      box(x, 6.88, z, 2.45, 0.17, 0.45, iron)
      for (const s of [-1, 1]) box(x + s * 0.8, 6.78, z, 0.7, 0.055, 0.38, '#fff3c9')
    }
  }
  // The meadow and the low Apollonia sports complex sit across Alterman, south of the campus.
  flat(-172, -56, 72, 70, '#739746')
  flat(-155, -58, 2.6, 69, '#ddbf93', 0.036)
  flat(-174, -76, 74, 2.6, '#ddbf93', 0.039)
  for (let j = 0; j < 14; j++) tree(-162 - rand() * 38, -90 + rand() * 61, 5 + rand() * 7)
  for (const z of [-72, -44, 61, 73]) flora.tree(-145, z, 1.34)
  box(-166, 3.9, 11, 36, 7.8, 58, cream)
  box(-147.88, 3.94, 11, 0.33, 5.88, 54, glass)
  for (let z = -16; z < 39; z += 2.7) box(-147.5, 3.78, z, 0.67, 7.56, 0.25, ash)
  box(-165, 7.98, 11, 39, 0.52, 60, cream)
  box(-147, 3.1, 13, 3.2, 6.2, 13, cream)
  lettering(root, 'APOLLONIA', -145.35, 4.37, 13, 9, 0.9, PI / 2)
  box(-145.26, 1.68, 13, 0.18, 3.36, 8, glass)
  box(-168, 3.5, -161, 44, 7, 47, cream)
  for (const y of [2, 5]) box(-145.95, y, -161, 0.18, 1.94, 45, glass)
  for (let z = -183; z < -138; z += 4) box(-145.72, 3.7, z, 0.44, 7.4, 0.55, ash)
  box(-165, 3.8, -129, 22, 7.6, 17, ash)
  for (let i = 0; i < 12; i++) tree(-141, -188 + i * 5.6, 5 + rand() * 3)

  // Heights are estimates except for the tagged 8- and 12-storey blocks. Keep views across the lots open.
  const facades = new Map<number, T.Material>()
  for (const [x, z, n] of [
    [-70, 127, 12],
    [-40, 141, 8],
    [-102, 174, 7],
    [-78, 193, 8],
    [-39, 205, 7],
    [-40, 178, 6],
    [-159, 106, 6],
    [-177, 97, 8],
    [-155, 150, 6],
    [-177, 138, 7],
    [-213, 94, 8],
    [-99, -236, 8],
    [-67, -248, 7],
    [-188, -233, 8],
    [37, -161, 6],
  ]) {
    const h = 3 * n
    const homes = facades.get(n) ?? skyline(n)
    facades.set(n, homes)
    box(x, h / 2, z, 18, h, 18, homes)
    box(x, h + 0.14, z, 18.7, 0.28, 18.7, cream)
    box(x + 2, h + 1.19, z - 2, 6, 2.1, 8, ash)
    box(x + 1, h / 2, z - 9.2, 3, h, 0.65, cream)
    for (let j = 1; j < n; j++) {
      box(x + 5, j * 3, z - 9.65, 7, 0.28, 1.66, cream)
      box(x + 5, j * 3 + 0.58, z - 10.4, 7, 0.9, 0.085, glass)
    }
  }
  for (let j = 0; j < 22; j++) tree(-112 + rand() * 85, 109 + rand() * 9, 6 + rand() * 5)
  for (let j = 0; j < 17; j++) tree(15 + rand() * 103, -179 - rand() * 8, 4 + rand() * 4)

  for (let i = 0; i < 10; i++) {
    const z = -133 + i * 24
    for (const x of [140, -119]) {
      if (x < 0 && Math.abs(z + 99) < 13) continue
      const post = group(root, x, 0, z)
      part(post, cone, iron, 0, 3.9, 0, 0.18, 7.8, 0.18)
      for (const side of x < 0 ? [-1] : [-1, 1]) {
        part(post, cube, iron, side * 0.95, 7.7, 0, 2, 0.102, 0.102, 0, 0, side * 0.18)
        part(post, cube, iron, side * 2.12, 7.89, 0, 0.92, 0.15, 0.46)
        part(post, cube, cream, side * 2.12, 7.8, 0, 0.79, 0.06, 0.39)
      }
    }
  }
  // A low, continuous railing marks the playable limit without hiding the streets from eye level.
  for (const [x, z, n, angle] of [
    [-115, -22, 59, PI / 2],
    [127, -22, 59, PI / 2],
    [6, -140, 60, 0],
    [6, 96, 60, 0],
  ]) {
    const rail = group(root, x, 0, z)
    rail.rotation.y = angle
    const width = n * 4 + 2
    // A few discontinuous banks of shrubs leave clear views of the bus stops and roundabout.
    for (let i = 0; i < 12; i++) {
      const u = -111 + i * 20
      if (Math.abs(u) < 6 || (x === 127 && Math.abs(u + 66) < 9) || (x === -115 && Math.abs(u - 36) < 9)) continue
      for (let j = 0; j < 22; j++) {
        part(
          rail,
          flora.cluster,
          flora.bush,
          u + j * 0.31,
          0.39 + rand() * 0.22,
          (x === 127 || z === -140 ? 1 : -1) * 0.61,
          1.42,
          1.11,
          1,
          rand() * 1.4,
          rand() * PI,
          rand() * PI,
        )
      }
    }
    part(rail, cube, ash, 0, 0.14, 0, width, 0.28, 0.44)
    for (const y of [0.5, 0.85]) part(rail, cube, iron, 0, y, 0, width, 0.056, 0.063)
    for (let i = 0; i <= n; i++) part(rail, cube, iron, (i / n - 0.5) * width, 0.54, 0, 0.089, 0.81, 0.089)
  }
}
