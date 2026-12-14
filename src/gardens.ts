import * as T from 'three'
import { ball, cone, cube, cyl, disc, group, part, PI, shadow } from './graphics.ts'
import { lettering } from './lettering.ts'
import type { botany } from './landscape.ts'
import { obstacles } from './campus.ts'

export function gardens(root: T.Group, flora: ReturnType<typeof botany>, stone: T.Material) {
  const bronze = new T.MeshStandardMaterial({ color: 0x405449, metalness: 0.52, roughness: 0.38 })
  const iron = new T.MeshStandardMaterial({ color: 0x884b34, metalness: 0.35, roughness: 0.52 })
  const loop = new T.TorusGeometry(0.69, 0.13, 8, 32)
  // The tour places sculpture on white plinths in a grove. Use original forms and keep both walks open.
  for (const [x, z, style] of [
    [67, -26, 0],
    [79, -30, 1],
    [67, -37, 2],
    [79, -40, 0],
    [67, -50, 1],
    [79, -55, 2],
    [69, -58, 0],
    [69, -22, 3],
    [69, -28, 4],
    [65, -34, 5],
    [69, -40, 4],
    [65, -47.5, 3],
    [69, -48, 5],
    [65, -56, 4],
    [67, -62, 3],
    [77, -25, 5],
    [81, -27, 0],
    [81, -32, 4],
    [77, -37, 5],
    [81, -47.5, 3],
    [77, -51, 5],
    [82, -58, 4],
    [77, -62, 0],
    [48, -22, 5],
    [50, -28, 4],
    [47, -34, 0],
    [49, -40, 5],
    [49, -51, 3],
    [47, -56, 2],
    [50, -60, 1],
    [57, -54, 4],
  ]) {
    const base = group(root, x, 0, z)
    obstacles.push([x, z, 1.64, 1.64])
    shadow(root, x, z, 3.8)
    part(base, cube, '#ecebe1', 0, 0.41, 0, 1.64, 0.82, 1.64)
    part(base, cube, '#42382f', 0, 0.85, 0, 1.33, 0.06, 1.33)
    part(base, cube, '#866c43', 0, 0.58, 0.826, 0.46, 0.19, 0.022)
    const art = group(base, 0, 0, 0)
    art.rotation.y = x * 0.72 + z * 0.27
    art.scale.y = 0.86 + 0.17 * (1 + Math.sin(x + z))
    art.position.y = 0.85 * (1 - art.scale.y)
    if (style === 3) {
      for (let i = 0; i < 5; i++)
        part(art, cube, iron, 0.18 * i - 0.36, 1.46 + 0.14 * i, 0, 0.09, 1.64 + i * 0.22, 0.75, 0.21 * i, 0.17 * i)
    } else if (style === 4) {
      for (let i = 0; i < 3; i++)
        part(
          art,
          ball,
          bronze,
          Math.sin(i * 3.8) * 0.32,
          1.12 + 0.54 * i,
          0,
          1.26 - i * 0.19,
          0.71,
          0.78,
          0,
          0.75 * i,
          0.27 * i,
        )
    } else if (style === 5) {
      for (const side of [-1, 1]) {
        part(art, cube, bronze, side * 0.34, 1.37, 0, 0.16, 1.29, 0.25, 0, 0, side * 0.33)
        part(art, loop, iron, side * 0.31, 2.19, 0, 0.9, 0.74, 1, 0.26, side * 0.65)
      }
    } else if (style === 0) {
      for (let i = 0; i < 3; i++) part(art, loop, bronze, 0, 1.68 + i * 0.31, 0, 1, 0.98, 1, 0.43, i * 1.18 + 0.27, 0.32)
    } else if (style === 1) {
      for (const s of [-1, 1]) {
        part(art, cube, iron, 0.28 * s, 1.93, 0, 0.19, 2.2, 1, 0.15 * s, 0.46 * s, 0.46 * s)
        part(art, cube, iron, 0.1 * s, 2.55, 0.08, 0.95, 0.18, 0.91, 0, s * 0.5, -s * 0.66)
      }
    } else {
      part(art, cone, bronze, 0, 1.47, 0, 0.42, 1.24, 0.42)
      for (let i = 0; i < 7; i++) {
        const a = i * 2.4
        part(
          art,
          ball,
          bronze,
          0.45 * Math.sin(a),
          1.86 + i * 0.13,
          0.45 * Math.cos(a),
          1.17,
          0.33,
          0.55,
          0.35,
          -a,
          0.16 * i,
        )
      }
    }
  }
  for (const [x, z, s] of [
    [66, -22, 1.43],
    [80, -23, 1.61],
    [68, -31, 1.7],
    [78, -35, 1.36],
    [66, -40, 1.45],
    [80, -49, 1.66],
    [68, -54, 1.48],
    [78, -59, 1.55],
    [69.5, -35.2, 1.64],
    [81.4, -41, 1.78],
    [65, -50, 1.58],
    [81, -54, 1.71],
    [66, -60, 1.5],
  ]) {
    obstacles.push([x, z, 0.8, 0.8])
    flora.tree(x, z, s)
  }
  // The narrow, winding channel in the university gallery has a continuous low stone lip.
  const water = new T.MeshStandardMaterial({ color: 0x398589, roughness: 0.16, metalness: 0.18, emissive: 0x10383c })
  const channel = (t: number) => -54 + Math.sin(t * 0.92) * 1.04
  for (let j = 0; j < 56; j++) {
    const t = -7 + j * 0.25,
      z0 = channel(t),
      z1 = channel(t + 0.25)
    const length = Math.hypot(0.25, z1 - z0),
      x = 15 + t + 0.125,
      z = (z0 + z1) / 2
    const segment = group(root, x, 0, z)
    segment.rotation.y = -Math.atan2(z1 - z0, 0.25)
    part(segment, cube, water, 0, 0.103, 0, length + 0.12, 0.034, 0.62)
    for (const side of [-1, 1]) part(segment, cube, stone, 0, 0.09, 0.394 * side, length + 0.13, 0.18, 0.215)
    if (j % 2 === 0) obstacles.push([x, z, 0.94, 0.94])
  }
  const stoneSign = group(root, 77, 0, -21)
  obstacles.push([77, -21, 3.9, 0.42])
  part(stoneSign, cube, stone, 0, 0.61, 0, 3.9, 1.22, 0.42)
  lettering(stoneSign, 'גן הפסלים', 0, 0.87, 0.22, 2.7, 0.24)
  lettering(stoneSign, 'DEBORAH SCHOCKEN', 0, 0.54, 0.22, 3.48, 0.18)
  lettering(stoneSign, 'SCULPTURE GARDEN', 0, 0.29, 0.22, 3.48, 0.18)
}

export function directions(root: T.Group) {
  // Numbers match RUNI's bilingual directory. Arrows face players coming from the eastern entrance.
  const junctions: [number, number, [number, string, number][], number?][] = [
    [
      97.95,
      8.7,
      [
        [2, 'ATHLETICS', 1],
        [7, 'ADMISSIONS', -1],
        [8, 'IVCHER', 0],
      ],
    ],
    [
      5.88,
      35,
      [
        [16, 'CAFETERIA', 0],
        [51, 'JUSIDMAN', 1],
        [30, 'LIBRARY', 0],
      ],
    ],
    [
      -5.9,
      18.65,
      [
        [30, 'LIBRARY', -1],
        [12, 'RADZYNER SQ', 0],
        [16, 'CAFETERIA', 0],
      ],
    ],
    [
      5.7,
      -73.24,
      [
        [16, 'CAFETERIA', 1],
        [9, 'E. ARAZI', 1],
        [32, 'ARISON', -1],
      ],
    ],
    [
      -12.9,
      56.83,
      [
        [39, 'DORMS', 0],
        [40, 'ARABOV GATE', 1],
      ],
      PI / 2,
    ],
    [
      -6.12,
      5.86,
      [
        [37, 'FLAGS', -1],
        [31, 'LAUDER', -1],
        [12, 'RADZYNER SQ', 0],
      ],
    ],
    [
      -92.8,
      -4.92,
      [
        [37, 'FLAGS', 1],
        [36, 'PSYCHOLOGY', 1],
        [35, 'SUSTAINABILITY', 1],
      ],
      PI / 2,
    ],
    [
      5.88,
      -30.6,
      [
        [12, 'RADZYNER SQ', 1],
        [13, 'ALPERN', 0],
        [16, 'CAFETERIA', 0],
      ],
    ],
    [
      5.88,
      -57.4,
      [
        [14, 'CAFETERIA', 1],
        [16, 'CAFETERIA', 0],
        [10, 'SAMMY OFER', 1],
        [32, 'ARISON', -1],
      ],
    ],
  ]
  for (const [x, z, rows, yaw = 0] of junctions) {
    const post = group(root, x, 0, z)
    post.rotation.y = yaw
    obstacles.push([x, z, 0.24, 0.24])
    part(post, cyl, '#404547', 0, 1.66, 0, 0.135, 3.32, 0.135)
    for (const [i, [id, title, turn]] of rows.entries()) {
      const y = 3.03 - i * 0.515
      part(post, cube, '#12335c', 0, y, 0, 2.58, 0.49, 0.14)
      part(post, disc, '#ef621c', -0.99, y, 0.08, 0.36, 0.02, 0.36, PI / 2)
      lettering(post, String(id), -0.99, y, 0.1, 0.29, 0.19, 0, '#fffdf7')
      lettering(post, title, 0.01, y, 0.084, 1.46, 0.19, 0, '#fffdf7')
      const arrow = group(post, 1, y, 0.09)
      arrow.rotation.z = (-turn * PI) / 2
      part(arrow, cube, '#fffdf7', 0, 0, 0, 0.043, 0.265, 0.018)
      for (const sign of [-1, 1]) part(arrow, cube, '#fffdf7', 0.057 * sign, 0.08, 0, 0.045, 0.177, 0.018, 0, 0, sign * 0.81)
    }
  }
}

// The university's Radzyner photo shows low flowerbeds, trees and steps facing a paved square.
// Keep the center and the north-south record route clear for the rider.
export function forecourt(root: T.Group, flora: ReturnType<typeof botany>, stone: T.Material) {
  for (const [x, z] of [
    [11, -41],
    [11, -27],
    [26, -41],
    [26, -27],
    [32.9, -25],
  ]) {
    const w = x > 31 ? 1.55 : 5.1
    obstacles.push([x, z, w, 1.65])
    part(root, cube, stone, x, 0.21, z, w, 0.42, 1.65)
    part(root, cube, '#684937', x, 0.425, z, w - 0.26, 0.055, 1.39)
    if (x < 31) flora.tree(x, z, x === 26 ? 0.97 : 1.29)
    for (let j = 0; j < Math.floor(w); j++) flora.flowers(x + j - Math.floor(w) / 2 + 0.5, z)
  }
  for (const side of [-1, 1]) {
    const x = side * 15.6
    obstacles.push([x, 46.15, 4.8, 1.18])
    part(root, cube, stone, x, 0.09, 46.15, 4.8, 0.18, 1.18)
    part(root, cube, '#614638', x, 0.18, 46.15, 4.62, 0.03, 1)
    for (const dx of [-1.55, 0, 1.55]) flora.flowers(x + dx, 46.15)
    flora.tree(x, 46.15, 0.62)
  }
  // Young trees line the pedestrian side of the gate. Keep all planting behind the crosswalk.
  for (const [x, z, s] of [
    [-12.14, 46.3, 1.43],
    [2.58, 46.69, 0.52],
    [6.78, 46.35, 0.49],
    [9.84, 46.43, 0.54],
  ]) {
    const w = x < 0 ? 3.35 : 0.8
    obstacles.push([x, z, w, 1.18])
    part(root, cube, '#6a5137', x, 0.03, z, w, 0.06, 1.18)
    if (x < 0) {
      flora.tree(x, z, s)
      for (const dx of [-1, 0, 1]) flora.flowers(x + dx, z)
      continue
    }
    // The low, trained crowns sit above the gate lettering from the approach.
    const h = 2.68 + s
    part(root, cyl, '#725844', x, h * 0.5, z, 0.115, h, 0.115)
    for (const side of [-1, 1]) {
      part(root, cyl, '#7e5f45', x + side * 0.25, 0.75, z, 0.048, 1.5, 0.048, 0, 0, 0.08 * side)
      part(root, cyl, '#725844', x + side * 0.32, h - 0.17, z, 0.066, 0.78, 0.066, 0, 0, -side * 1.04)
    }
    shadow(root, x, z, 2.6)
    for (let j = 0; j < 18; j++) {
      const a = j * 2.4,
        r = 0.24 + j * 0.04
      part(
        root,
        flora.cluster,
        flora.canopy,
        x + r * Math.sin(a),
        h + 0.27 - 0.38 * r * r,
        z + r * Math.cos(a),
        1.23,
        0.92,
        1,
        a * 0.24,
        a,
        0.2 * Math.sin(a),
      )
    }
  }
  // Recessed hedge, flower border and the olive trees frame the administration entry.
  obstacles.push([32.88, -44.98, 1.36, 3.6])
  for (let j = 0; j < 6; j++) {
    const z = -46.5 + j * 0.62
    part(root, cube, '#3f5624', 32.96, 0.61, z, 1.05, 1.24, 0.66)
    for (let k = 0; k < 4; k++)
      part(root, flora.cluster, flora.bush, 32.5 + 0.16 * k, 1.07, z, 1.23, 1.1, 1, k * 0.6, j * 0.61 + k)
  }
  for (const z of [-39.04, -28.45]) {
    for (let j = 0; j < 11; j++) flora.flowers(15 + j * 0.95, z)
  }
  for (const z of [-42.39, -26.93]) {
    obstacles.push([32.58, z, 1.04, 1.04])
    part(root, disc, stone, 32.58, 0.11, z, 1.64, 0.22, 1.64)
    flora.tree(32.58, z, 0.55)
  }
  const sign = group(root, 8, 0, -28.06)
  sign.rotation.y = -PI / 2
  part(sign, cube, stone, 0, 0.62, 0, 4.44, 1.24, 0.42)
  obstacles.push([8, -28.06, 0.42, 4.44])
  lettering(sign, 'כיכר רדזינר', 0, 0.85, 0.23, 3.67, 0.34)
  lettering(sign, 'RADZYNER SQUARE', 0, 0.39, 0.23, 3.9, 0.27)
  for (const [x, z] of [
    [18, 40],
    [35, 17],
    [47, 17],
    [52, 40],
    [40, 18],
    [15, 16],
  ]) {
    obstacles.push([x, z, 0.78, 0.78])
    flora.tree(x, z, 1.54)
  }
}
