import * as T from 'three'
import { cube, cyl, disc, group, part, PI } from './graphics.ts'
import { lettering } from './lettering.ts'
import { footprint } from './footprints.ts'
import { type buildings, obstacles, arabovWalls, gatePavilion, gateDedication } from './campus.ts'

const chalk = '#fbf8ed',
  trim = '#28343b',
  bronze = '#ac6937'
const light = new T.MeshBasicMaterial({ color: new T.Color(2.6, 1.88, 0.94) })
type Building = (typeof buildings)[number]
function blocks(g: T.Group) {
  return (x: number, y: number, z: number, w: number, h: number, d: number, c: T.Material | string = chalk) =>
    part(g, cube, c, x, y, z, w, h, d)
}

// All façades face local +Z. Keep metal, glass and lettering on the same transform.
function face(root: T.Group, x: number, z: number, angle: number) {
  const g = group(root, x, 0, z)
  g.rotation.y = angle
  return g
}

export function arabov(root: T.Group, panes: T.Material[], stone: T.Material) {
  // The spawn axis runs through the pedestrian opening to the right of the pavilion.
  // Leave room behind the other opening to turn past the Reading Room.
  const entry = group(root, 0, 0, 44)
  const box = blocks(entry)
  box(-1.55, 4.74, 0, 26.7, 0.26, 5.45)
  box(-1.55, 4.58, 0, 26.44, 0.075, 5.28, '#e6dbc7')
  for (let i = -14; i <= 11; i++) {
    box(i, 4.535, 0, 0.014, 0.018, 5.26, '#b8b1a7')
    if (i % 2 === 0) for (const s of [-1, 1]) part(entry, disc, light, i + 0.42, 4.52, s * 1.86, 0.13, 0.042, 0.13)
  }
  for (const wall of arabovWalls) {
    const [x, z, w, d] = wall
    obstacles.push(wall)
    box(x, 2.27, z - 44, w, 4.54, d)
    for (const t of [-1, 1]) {
      const g = face(entry, x, z - 44 + (t * d) / 2, t === 1 ? 0 : PI)
      const panel = blocks(g)
      for (let j = 1; j < 6; j++) panel(0, j * 0.76, 0.004, w, 0.014, 0.01, '#c9c1b1')
      if (wall === gatePavilion) {
        for (const [u, width] of [
          [0, 1.49],
          [1.68, 0.51],
        ]) {
          panel(t * u, 2.27, 0.02, width, 4.53, 0.07, trim)
          panel(t * u, 2.25, 0.062, width - 0.12, 4.43, 0.04, panes[1])
          for (const y of [2.28, 3.83]) panel(t * u, y, 0.096, width, 0.06, 0.06, trim)
        }
        panel(0, 1.13, 0.1, 0.048, 2.26, 0.07, trim)
        for (const s of [-1, 1]) panel(s * 0.115, 1.12, 0.16, 0.034, 0.66, 0.042, bronze)
        lettering(g, 'אוניברסיטת רייכמן', -1.55 * t, 1.69, 0.024, 1.36, 0.16)
        lettering(g, 'REICHMAN UNIVERSITY', -1.55 * t, 1.42, 0.024, 1.44, 0.145)
        for (let i = 0; i < 5; i++)
          panel(t * (-1.96 + 0.05 * i * i), 1.95 + i * 0.205, 0.032, 0.11, 0.11, 0.04, trim).rotation.z = PI / 4
      } else if (wall === gateDedication) {
        lettering(g, 'שער ארבוב', 0, 2.33, 0.021, 2.22, 0.3)
        lettering(g, 'ARABOV GATE', 0, 1.91, 0.021, 2.38, 0.265)
        lettering(g, 'IN MEMORY OF DAVID ARABOV', 0, 1.57, 0.021, 2.28, 0.105)
      }
    }
    if (Math.abs(x) > 10) for (const s of [-1, 1]) box(x - (Math.sign(x) * w) / 2, 2.26, s * 1.31, 0.095, 4.52, 0.2, trim)
  }
  for (const z of [42.98, 44.27, 45.61, 46.9]) {
    part(entry, cyl, '#999892', -1.95, 0.37, z - 44, 0.158, 0.74, 0.158)
    part(entry, cyl, '#d6d6cb', -1.95, 0.735, z - 44, 0.166, 0.035, 0.166)
    obstacles.push([-1.95, z, 0.16, 0.16])
  }
  for (const x of [-9.6, -8.55]) {
    box(x, 0.016, 2.28, 0.72, 0.014, 0.1, stone)
  }
}

export function adelson(root: T.Group, building: Building, panes: T.Material[]) {
  const [x, z, w, d, , , levels] = building
  const g = face(root, x, z, PI)
  const box = blocks(g),
    height = levels * 3.48
  box(0, height / 2, 0, w, height, d)
  for (const side of [-1, 1]) {
    const wall = face(g, 0, (side * d) / 2, side > 0 ? 0 : PI)
    const panel = blocks(wall)
    for (let j = 0; j < 8; j++) {
      const a = ((j - 3.5) * w) / 8
      panel(a, height / 2, 0.04, w / 8 - 0.16, height - 0.26, 0.13, trim)
      for (let i = 0; i < levels; i++) panel(a, 1.73 + i * 3.48, 0.13, w / 8 - 0.33, 3.24, 0.09, panes[1])
      panel(a, height / 2, 0.22, 0.075, height - 0.18, 0.1, trim)
    }
    for (let j = 0; j <= 8; j++)
      if (j !== 7 && j !== 4) panel(((j - 4) * w) / 8, height / 2 + 0.56, 0.75, 0.32, height + 1.12, 1.94)
    panel(w / 2 - 4.49, height / 2 + 0.25, 0.39, 8.94, height + 0.5, 0.51)
    lettering(wall, 'בית ספר אדלסון ליזמות', w / 2 - 4.52, height - 1.5, 0.66, 7.5, 0.54)
    lettering(wall, 'ADELSON SCHOOL OF ENTREPRENEURSHIP', w / 2 - 4.52, height - 2.28, 0.66, 8.13, 0.42)
    const end = face(g, (side * w) / 2, 0, (side * PI) / 2)
    const sideBox = blocks(end)
    for (const a of [-4, 4]) sideBox(a, height / 2, 0.07, 1.9, height - 0.8, 0.17, panes[3])
  }
  box(0, 3.63, d / 2 + 1.19, 9.2, 0.23, 2.7)
  for (const s of [-1, 1]) box(s * 0.44, 1.5, d / 2 + 0.45, 0.055, 1.25, 0.06)
}

export function administration(root: T.Group, building: Building, panes: T.Material[], stone: T.Material) {
  const [x, z, w, d, , , n] = building
  const g = face(root, x, z, -PI / 2)
  const box = blocks(g)
  const h = n * 3.45
  box(0, h / 2, -1, d, h, w - 2)
  for (const [a, b, width, depth] of footprint(building).slice(1)) {
    box(b - z, h / 2, x - a, depth, h, width)
    for (let i = 0; i < n; i++) box(b - z + depth / 2, 1.65 + 3.45 * i, x - a, 0.1, 2, width * 0.66, panes[1])
  }
  for (let i = 0; i < n; i++) {
    const base = i * 3.45
    for (let j = -3; j <= 3; j++) {
      const u = j * 3.81
      box(u, base + 1.54, w / 2 - 1.95, 3.1, 2.71, 0.15, panes[2])
      box(u, base + 1.64, -w / 2, 2.32, 1.8, 0.15, panes[3])
      box(u + 1.86, base + 1.68, w / 2 - 0.27, 0.25, 3.36, 0.37)
    }
    for (const s of [-1, 1]) box((s * d) / 2, base + 1.67, -1.29, 0.12, 2.29, w - 3.6, panes[3])
    // Stop the slab behind the parapet. A projecting edge cuts through the bilingual lettering.
    box(0, base + 0.09, w / 2 - 1.06, d, 0.18, 2.15)
    if (i > 0) {
      box(-0.4, base + 0.35, w / 2, d - 0.8, 1.73, 0.26)
      box(-0.4, base + 1.31, w / 2, d - 0.8, 0.055, 0.07, '#75878b')
      for (let j = -11; j < 12; j++) box(j * 1.14, base + 1.23, w / 2, 0.04, 0.17, 0.055, trim)
    }
  }
  const front = w / 2
  box(0, h, front - 0.84, d + 0.38, 0.59, 2.64)
  for (const a of [-9, 0, 9]) box(a, h + 0.42, front, 0.29, 0.21, 0.15, trim).rotation.x = -0.42
  lettering(g, 'בניין רדזינר למנהלה', 2.1, 4.14, front + 0.14, 6.35, 0.43)
  lettering(g, 'RADZYNER ADMINISTRATION BUILDING', 2.1, 3.45, front + 0.14, 10.34, 0.53)
  box(-5.72, 0.57, front, 12.87, 1.14, 0.23)
  for (const j of [1, 2]) {
    const u = j * 1.88
    box(u, 1.65, front - 1.81, 1.8, 1.23, 0.12, '#a87e55')
    for (let k = 0; k < 5; k++)
      box(
        u - 0.6 + 0.31 * k,
        1.51 + (k % 3) * 0.17,
        front - 1.73,
        0.28,
        0.48,
        0.03,
        ['#f1e9cd', '#acc8ca', '#efe0a4'][k % 3],
      )
  }
  // Open stair at the right end of the gallery. The lower flight stays within the building footprint.
  for (let i = 0; i < 19; i++) {
    const height = ((i + 1) * 3.45) / 19
    box(6.24 + i * 0.32, height / 2, front - 0.95, 0.32, height, 1.86, stone)
  }
  const slope = Math.atan2(3.45, 6.08)
  for (const [dy, thickness] of [
    [0.14, 1.37],
    [1.04, 0.065],
  ]) {
    const color = dy > 1 ? trim : chalk
    box(5.45, dy + 0.62, front, 1.84, thickness, 0.18, color)
    box(9.34, dy + 2.34, front, 7.02, thickness, 0.18, color).rotation.z = slope
    box(13.02, dy + 4.06, front, 1.53, thickness, 0.18, color)
  }
  for (let j = 0; j < 6; j++) box(6.36 + j * 1.18, 1.56 + j * 0.67, front, 0.05, 0.32, 0.064, trim)
  // Distinct stair tower without the figurative wall sculpture for this edit.
  box(-12.33, 5.85, front - 0.56, 3.62, 11.7, 1.64)
  box(-11.16, 5.12, front + 0.29, 1.15, 10.24, 0.09, panes[3])
  for (let j = 1; j < 11; j++) box(-11.16, j * 0.91, front + 0.36, 1.15, 0.055, 0.07, trim)
}
