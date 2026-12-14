import * as T from 'three'
import { ball, cube, cyl, disc, group, part, PI, shadow } from './graphics.ts'
import { type buildings, diningDeck, diningEntry, libraryEntry, libraryLift, obstacles } from './campus.ts'
import type { botany } from './landscape.ts'
import { lettering } from './lettering.ts'

type Building = (typeof buildings)[number]
type Flora = ReturnType<typeof botany>
const chalk = '#f6f2e7',
  iron = '#343e43',
  timber = '#643c2a',
  green = '#346150'

function blocks(root: T.Group) {
  return (x: number, y: number, z: number, w: number, h: number, d: number, color: string | T.Material) =>
    part(root, cube, color, x, y, z, w, h, d)
}

function dedication(g: T.Group, x: number, y: number, z: number) {
  lettering(g, 'ספריית מרק ריץ׳', x - 0.74, y + 0.46, z, 3.46, 0.34)
  lettering(g, 'THE MARC RICH LIBRARY', x, y, z, 5.1, 0.335)
}

export function libraryFacade(
  root: T.Group,
  building: Building,
  panes: T.Material[],
  tiles: T.Material,
  stucco: T.Material,
  flora: Flora,
) {
  const [x, z, w, d] = building
  const box = blocks(root)
  const front = x - w / 2,
    edge = z - d / 2
  box(x, 4, z, w, 8, d, tiles)
  // The stone return faces the lawn. The double-height timber frame looks onto the main avenue.
  const street = group(root, x + w / 2, 0, z)
  street.rotation.y = PI / 2
  const side = blocks(street)
  dedication(street, -5.06, 3.34, 0.032)
  side(2.77, 3.28, 0.06, 9.74, 6.52, 0.16, timber)
  for (let i = 0; i < 31; i++) side(2.77, 0.12 + i * 0.21, 0.159, 9.74, 0.014, 0.017, '#402922')
  for (const y of [1.66, 4.93]) {
    side(3.58, y, 0.161, 7.91, 2.64, 0.06, panes[4])
    for (let i = 0; i <= 6; i++) side(-0.38 + 1.32 * i, y, 0.209, 0.045, 2.67, 0.05, iron)
  }
  side(-1.34, 3.44, 0.17, 0.54, 5.94, 0.06, panes[3])
  for (let i = 0; i < 4; i++) {
    const u = front + 2.1 + i * 4
    box(u, 5.52, edge - 0.055, 1.15, 2.7, 0.16, iron)
    box(u, 5.51, edge - 0.09, 0.98, 2.54, 0.14, panes[4])
    box(u, 1.76, edge - 0.06, 3.91, 2.94, 0.15, panes[1])
    box(u, 1.76, edge - 0.17, 0.06, 2.94, 0.08, iron)
  }
  for (const y of [0.18, 1.06]) box(x, y, edge - 0.44, w, 0.055, 0.06, iron)
  for (let i = 0; i <= 80; i++) box(front + (i * w) / 80, 0.54, edge - 0.44, 0.032, 1.08, 0.032, iron)
  obstacles.push([x, edge - 0.44, w, 0.08])
  // Layer the low cream foyer over the taller rear wing. The doors stay recessed under its lintel.
  const lobby = group(root, front, 0, 0)
  lobby.rotation.y = PI / 2
  const face = blocks(lobby)
  face(-15.86, 6.41, 0.1, 16.42, 1.68, 0.22, panes[3])
  for (let j = 0; j <= 10; j++) face(-23.95 + j * 1.62, 6.43, 0.24, 0.058, 1.78, 0.11, iron)
  face(-15.84, 5.34, 0.54, 16.4, 0.22, 1.12, iron)
  face(-15.73, 4.18, 0.54, 16.24, 2.22, 1.11, stucco)
  face(-16, 1.58, 0.45, 7.94, 3.16, 0.9, stucco)
  obstacles.push([front + 0.51, 16, 1.04, 7.94])
  for (const z of [-23.63, -8.65]) face(z, 1.54, 0.56, 0.31, 3.08, 1.12, stucco)
  face(-15.99, 1.72, 0.92, 7.58, 1.18, 0.08, panes[1])
  for (let j = 0; j <= 6; j++) face(-19.74 + j * 1.25, 1.7, 0.98, 0.043, 1.23, 0.045, iron)
  dedication(lobby, -17.17, 3.86, 1.122)
  for (const [u, width] of [
    [-libraryEntry[1], 3.34],
    [-libraryLift[1], 2.91],
  ]) {
    face(u, 1.52, 0.06, width, 3.04, 0.17, iron)
    for (const s of [-1, 1]) {
      face(u + (s * width) / 4, 1.5, 0.16, width / 2 - 0.1, 2.93, 0.085, panes[3])
      face(u + s * 0.16, 1.18, 0.26, 0.041, 0.76, 0.055, chalk)
      face(u + (s * width) / 4, 1.02, 0.22, width / 2 - 0.09, 0.047, 0.035, chalk)
      part(lobby, disc, chalk, u + s * 0.68, 3.06, 0.63, 0.14, 0.035, 0.14)
    }
  }
  lettering(lobby, 'ROOF', -libraryLift[1], 3.5, 1.12, 1.23, 0.21)
  // A slatted screen and planting frame the far side of the lawn, leaving the center walk open.
  for (let i = 0; i < 35; i++) box(-16.35, 0.14 + i * 0.137, 8.05, 9.8, 0.09, 0.135, i % 3 ? '#97623d' : '#b78254')
  for (let i = 0; i <= 5; i++) box(-21.25 + i * 1.96, 2.41, 8.1, 0.092, 4.82, 0.18, iron)
  obstacles.push([-16.35, 8.05, 9.86, 0.25])
  for (let i = 0; i < 5; i++) flora.flowers(-11.1 + i * 0.73, 8.25)
  for (let i = 0; i < 36; i++) {
    const a = i * 2.4,
      y = 0.3 + (i % 8) * 0.36
    part(
      root,
      flora.cluster,
      flora.bush,
      -11.12 + 0.53 * Math.sin(a),
      y,
      8.45 + 0.24 * Math.cos(a),
      1.76,
      1.74,
      1.03,
      0.65,
      a,
      0.24,
    )
  }
}

function diningTable(root: T.Group, x: number, z: number) {
  const table = group(root, x, 0, z)
  const box = blocks(table)
  if (z > diningDeck[1] - diningDeck[3] / 2) obstacles.push([x, z, 2.32, 1.94])
  shadow(root, x, z, 3.7, 3.35)
  box(0, 0.793, 0, 2.32, 0.077, 0.88, '#e2dbbe')
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) {
      box(s * 0.97, 0.4, t * 0.32, 0.046, 0.78, 0.046, iron)
      const chair = group(table, s * 0.59, 0, t * 0.685)
      chair.rotation.y = (t < 0 ? PI : 0) + 0.14 * s * t
      const seat = blocks(chair)
      seat(0, 0.46, 0, 0.48, 0.064, 0.46, green)
      seat(0, 0.704, 0.2, 0.48, 0.355, 0.062, green).rotation.x = 0.11
      part(chair, ball, green, 0, 0.874, 0.225, 0.48, 0.16, 0.058)
      for (const a of [-1, 1]) for (const b of [-1, 1]) seat(a * 0.185, 0.24, b * 0.17, 0.032, 0.449, 0.032, iron)
    }
    part(table, cyl, chalk, s * 0.69, 0.91, -s * 0.24, 0.097, 0.164, 0.097)
    part(table, cyl, iron, s * 0.69, 0.994, -s * 0.24, 0.112, 0.019, 0.112)
  }
}
export function diningHall(root: T.Group, building: Building, panes: T.Material[], flora: Flora) {
  const [x, z, w, d] = building
  const front = z + d / 2
  const box = blocks(root)
  const [dx, dz, dw, dd] = diningDeck
  // A thin board surface sits under GPS arrows, tyre marks and foot shadows.
  const colors = ['#b08261', '#be906d', '#a77b5b', '#b48766', '#bc8761']
  box(dx, 0.004, dz, dw, 0.008, dd, '#513629')
  for (let i = 0; i < 60; i++) {
    const v = front + ((i + 0.5) * dd) / 60
    const seam = dx + ((i % 5) - 2) * 1.46
    for (const s of [-1, 1]) {
      const end = dx + (s * dw) / 2
      box((seam + end) / 2, 0.013, v, Math.abs(end - seam) - 0.014, 0.016, dd / 60 - 0.009, colors[(i * 7 + s + 5) % 5])
    }
  }
  for (const s of [-1, 1]) box(diningEntry[0] + s * 1.32, 0.024, front + 2, 0.048, 0.004, 4, '#e8bc52')
  // The narrower glazed gable fronts the service block. The roof follows the same slope as the green rafters.
  const span = 7.6,
    rise = 4,
    eave = 3.08
  const pitch = Math.atan2(rise, span)
  // The propped doors expose a recessed dining area. The room transition stays at the deck threshold.
  box(x, eave / 2, z - 3.8, w, eave, d - 7.6, '#797c71')
  box(x, 0.015, front - 3.8, w, 0.03, 7.6, '#c0b8a4')
  box(x, eave, front - 3.8, w, 0.09, 7.6, '#d4c6ac')
  const light = new T.MeshBasicMaterial({ color: 0xffe5a4 })
  box(x, 0.59, front - 6.81, 7.7, 1.18, 1.25, green)
  box(x, 1.18, front - 6.81, 7.87, 0.06, 1.3, chalk)
  for (let i = -2; i <= 2; i++) {
    box(x + i * 1.64, 2.89, front - 5.59, 1.05, 0.075, 0.3, light)
    box(x + i * 1.64, 2.12, front - 7.46, 1.52, 0.84, 0.12, panes[2])
  }
  for (const s of [-1, 1]) {
    for (const v of [2, 4.55]) diningTable(root, x + s * 2.32, front - v)
    box(x + s * 3.65, 1.54, front - 3.8, 0.18, 3.08, 7.6, timber)
  }
  const gable = new T.Shape()
  gable.moveTo(-span, 0)
  gable.lineTo(0, rise)
  gable.lineTo(span, 0)
  gable.closePath()
  const attic = new T.ExtrudeGeometry(gable, { depth: d, bevelEnabled: false })
  // Extruded triangles otherwise tile the window texture in world units and break the reflection.
  const { position, uv } = attic.attributes
  for (let i = 0; i < position.count; i++) uv.setXY(i, 0.5 + position.getX(i) / (2 * span), position.getY(i) / rise)
  part(root, attic, panes[1], x, eave, z - d / 2 + 0.035, 1, 1, 1)
  for (const side of [-1, 1]) {
    const u = x + (side * span) / 2
    box(u, eave + rise / 2 + 0.13, z, Math.hypot(span, rise) + 0.65, 0.2, d + 0.83, '#a6ada6').rotation.z = -side * pitch
    box(u, eave + rise / 2, front + 0.2, Math.hypot(span, rise) + 0.34, 0.18, 0.24, green).rotation.z = -side * pitch
    for (let i = 0; i < 21; i++)
      box(x + side * 9.8, 0.08 + i * 0.146, front + 0.036, 4.38, 0.135, 0.105, i % 2 ? '#875032' : '#975a37')
    for (let i = 0; i < 10; i++) {
      const v = z - d / 2 + ((i + 0.5) * d) / 10
      box(x + (side * w) / 2, 1.6, v, 0.16, 2.89, d / 10 - 0.06, panes[3])
      box(x + side * (w / 2 + 0.08), 1.6, v + d / 20, 0.13, 3.11, 0.092, green)
    }
    box(x + (side * (w / 2 + span)) / 2, eave + 0.05, z, w / 2 - span + 0.24, 0.19, d + 0.43, iron)
    box(x + side * (w / 2 + 0.09), 1.03, z, 0.1, 0.12, d, green)
  }
  for (let i = -5; i <= 5; i++) {
    const u = x + (i * span) / 5,
      h = eave + rise * (1 - Math.abs(i) / 5)
    const base = i === 0 ? eave : 0
    box(u, (h + base) / 2, front + 0.18, 0.112, h - base, 0.138, green)
    if (i < 5 && i !== -1 && i !== 0)
      box(u + span / 10, eave / 2, front + 0.097, span / 5 - 0.05, eave, 0.119, panes[Math.abs(i) % 4])
  }
  for (let i = 0; i <= 3; i++) box(x, eave + i, front + 0.175, span * 2 * (1 - i / 4), 0.12, 0.142, green)
  for (const s of [-1, 1]) {
    box(x + (s * (span + 1.52)) / 2, 1.02, front + 0.191, span - 1.52, 0.088, 0.108, green)
    const door = group(root, diningEntry[0] + s * 1.52, 0, front + 0.28)
    door.rotation.y = s * 1.24
    const panel = blocks(door)
    const u = -s * 0.74
    panel(u, 1.5, 0, 1.46, 2.98, 0.068, panes[1])
    for (const y of [0.08, 1.02, 2.95]) panel(u, y, 0, 1.5, 0.098, 0.115, green)
    for (const k of [-1, 1]) panel(u + k * 0.71, 1.51, 0, 0.085, 2.98, 0.11, green)
    panel(u - s * 0.6, 1.24, 0.115, 0.042, 0.51, 0.048, chalk)
    part(door, disc, chalk, u, 1.96, 0.045, 0.395, 0.013, 0.395, PI / 2)
    obstacles.push([diningEntry[0] + s * 1.28, front + 0.98, 0.58, 1.52])
  }
  // Keep the queue between the two seating banks and a continuous crossing to Ofer.
  for (const u of [12, 16.6, 27.6, 31.6]) diningTable(root, u, -74)
  for (const u of [11, 15.7, 28.2, 32.3]) diningTable(root, u, -80.4)
  for (const [u, v, k] of [
    [9.28, -74.7, 1.36],
    [13.62, -81.85, 1.44],
    [14.28, -74.15, 1.65],
    [30, -81.57, 1.26],
    [33.42, -74.8, 1.46],
  ]) {
    flora.tree(u, v, k)
    part(root, cyl, iron, u, 0.03, v, 1.43, 0.032, 1.43)
    obstacles.push([u, v, 0.73 * k, 0.73 * k])
  }
}

// The plan and aerial show a low red roof. The counter and window detailing are an interpretation.
export function foodCounter(root: T.Group, [x, z, w, d, name]: Building, panes: T.Material[], stucco: T.Material) {
  const hall = group(root, x, 0, z)
  hall.rotation.y = PI
  const box = blocks(hall)
  const front = d / 2
  box(0, 1.51, 0, w, 3.02, d, stucco)
  for (const s of [-1, 1]) {
    box(0, 3.41, (s * d) / 4, w + 0.61, 0.15, d * 0.59, '#bc613e').rotation.x = s * 0.37
    for (let j = 0; j < 41; j++)
      part(hall, cyl, '#b45336', (j - 20) * 0.21, 3.48, (s * d) / 4, 0.088, d * 0.59, 0.088, PI / 2 + s * 0.37)
    box((s * w) / 2, 1.68, 0, 0.13, 1.47, d * 0.72, panes[1])
    box(s * 1.67, 1.53, -front, 2.86, 1.26, 0.14, panes[2])
  }
  box(0, 3.85, 0, w + 0.7, 0.14, 0.24, '#8c432b')
  box(0, 1.67, front, 6, 1.41, 0.19, panes[3])
  for (let i = -2; i <= 2; i++) box(i * 1.45, 1.67, front + 0.1, 0.066, 1.53, 0.084, green)
  box(0, 1.01, front + 0.22, 6.32, 0.096, 0.56, timber)
  box(0, 2.62, front + 0.39, 6.6, 0.16, 1.05, green)
  box(0, 2.82, front + 0.86, 5.78, 0.53, 0.16, '#153854')
  lettering(hall, name.toUpperCase(), 0, 2.83, front + 0.949, 4.87, 0.29, 0, chalk)
  for (const a of [-2.19, 1.85, 2.16]) part(hall, cyl, chalk, a, 1.16, front + 0.35, 0.13, 0.2, 0.13)
}
