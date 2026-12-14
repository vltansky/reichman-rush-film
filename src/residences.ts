import * as T from 'three'
import { cube, cyl, disc, group, part, PI, texture, shadow } from './graphics.ts'
import { lettering } from './lettering.ts'
import type { botany } from './landscape.ts'
import { type buildings, obstacles, dormRooms } from './campus.ts'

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

export function residences(root: T.Group, building: Building, panes: T.Material[]) {
  const [x, z, width, depth, name, , floors] = building
  const south = name === 'South Residence',
    cramer = name === 'Cramer Tower'
  const w = south ? depth : width,
    d = south ? width : depth
  const g = group(root, x, 0, z)
  if (south) g.rotation.y = -PI / 2
  // The shared balconies face opposite corners on the two sides of the court.
  const balcony = (i: number) => (cramer ? -1 : 1) * (i === 3 || i === 4 ? 1 : i === 10 || i === 11 ? -1 : 0)
  const box = blocks(g)
  const floor = 3.06,
    cut = 4.7
  const louvers = texture(32, 128, (c) => {
    c.fillStyle = '#24292b'
    c.fillRect(0, 0, 32, 128)
    c.fillStyle = '#565c5e'
    for (let i = 0; i < 128; i += 4) c.fillRect(0, i, 32, 1)
  })
  louvers.wrapS = louvers.wrapT = T.RepeatWrapping
  const shutter = new T.MeshStandardMaterial({ map: louvers, roughness: 0.74 })
  // Split the slabs around the recessed corners. Keep the ground floor intact for collision.
  for (let i = 0; i < floors; i++) {
    const y = i * floor
    const side = balcony(i)
    if (side) {
      box(0, y + floor / 2, cut / 2, w, floor - 0.05, d - cut)
      box((-side * cut) / 2, y + floor / 2, (-d + cut) / 2, w - cut, floor - 0.05, cut)
      const cx = (side * (w - cut)) / 2,
        cz = (-d + cut) / 2
      box(cx, y + floor / 2, cz + cut / 2, cut, floor, 0.09, panes[3])
      box(cx - (side * cut) / 2, y + floor / 2, cz, 0.12, floor, cut, bronze)
      if (i === 4 || i === 11) {
        box(cx, y + floor - 0.08, cz, cut, 0.17, cut, bronze)
        for (const a of [-1, 1])
          for (const b of [-1, 1]) part(g, disc, light, cx + a, y + floor - 0.18, cz + b, 0.18, 0.035, 0.18)
      } else {
        box(cx, y, cz, cut, 0.18, cut)
        for (const h of [0.12, 1.05]) {
          box(cx, y + h, -d / 2, cut, 0.07, 0.08, trim)
          box((side * w) / 2, y + h, cz, 0.08, 0.07, cut, trim)
        }
        for (let j = 0; j < 6; j++) {
          box(cx + side * (cut / 2 - j * 0.9), y + 0.52, -d / 2, 0.045, 1, 0.05, trim)
          box((side * w) / 2, y + 0.52, -d / 2 + j * 0.9, 0.05, 1, 0.045, trim)
        }
      }
    } else box(0, y + floor / 2, 0, w, floor - 0.05, d)
    if (!side) box(0, y, 0, w + 0.036, 0.086, d + 0.036, '#62666a')
  }
  for (const s of [-1, 1]) {
    for (const axis of [0, 1]) {
      const length = axis ? d : w
      const wall = face(g, axis ? (s * w) / 2 : 0, axis ? 0 : (s * d) / 2, axis ? (s * PI) / 2 : s > 0 ? 0 : PI)
      const panel = blocks(wall)
      // A continuous glazed base connects the lobbies to the sheltered study rooms.
      for (let j = 0; j < 10; j++) {
        const u = ((j - 4.5) * length) / 10
        panel(u, 1.54, 0.044, length / 10 - 0.049, 2.94, 0.105, panes[(j + axis) % 3])
        panel(u - length / 20, 1.54, 0.109, 0.054, 3.04, 0.081, trim)
        if (j % 3 === 0) panel(u - length / 20, 1.54, 0.19, 0.39, 3.06, 0.39)
      }
      panel(0, 3.03, 0.23, length + 0.46, 0.27, 0.68)
      for (let i = 1; i < floors; i++) {
        const side = balcony(i)
        for (let j = 0; j < 6; j++) {
          // The shutter pattern is deterministic and independent of the tree placement seed.
          const phase = j * 5 + i * 7 + axis * 2 + s + 2
          const offset = ((j - 2.5) * length) / 6
          if (side && (axis ? s === side && -s * offset < -d / 2 + cut + 1.2 : s < 0 && -offset * side > w / 2 - cut - 1.2))
            continue
          if (!south && !axis && s < 0 && i === (cramer ? 4 : 2) && (cramer ? j <= 2 : j >= 3)) continue
          const y = i * floor + 1.55,
            shift = phase % 4 === 0 ? -0.49 : 0.43
          panel(offset + shift, y, 0.035, 1.04, 1.96, 0.085, panes[phase % 4])
          panel(offset + shift, y + 0.28, 0.083, 1.03, 0.075, 0.04, trim)
          if (phase % 5 !== 0) panel(offset - shift * 1.51, y - 0.02, 0.075, 1.07, floor - 0.035, 0.14, shutter)
        }
      }
    }
  }
  box(0, floor * floors + 0.22, 0, w + 0.08, 0.47, d + 0.08)
  const top = floor * floors + 0.46
  box(0, top + 0.8, 0, w * 0.39, 1.6, d * 0.32, '#d8d6ce')
  for (const side of [-1, 1]) {
    box(side * (w / 2 - 0.14), top + 0.29, 0, 0.23, 0.58, d)
    box(0, top + 0.29, side * (d / 2 - 0.14), w, 0.58, 0.23)
    for (let i = -2; i <= 2; i++) {
      box(i * 2.63, top + 0.36, side * 5.13, 2.24, 0.72, 1.42, '#c6c7be')
      part(g, cyl, trim, i * 2.63, top + 0.75, side * 5.13, 0.95, 0.06, 0.95)
    }
  }
  const street = face(g, 0, -d / 2, PI)
  if (!south) {
    const level = floor * (cramer ? 4 : 2) + 1.5
    const u = cramer ? -4.57 : 4.57
    lettering(street, cramer ? 'מעונות קרמר' : 'בית מייקל', u + 1.99, level + 0.56, 0.1, 3.65, 0.34)
    lettering(street, cramer ? 'THE DAPHNA AND GERALD' : 'MICHAEL HOUSE', u - 0.65, level - 0.05, 0.1, 6.64, 0.36)
    if (cramer) lettering(street, 'CRAMER DORMITORIES', u - 1.21, level - 0.57, 0.1, 5.54, 0.36)
  }
  const door = cramer ? face(g, w / 2, 64 - z, PI / 2) : street
  const lobby = blocks(door)
  lobby(0, 1.46, 0.32, 4.88, 2.92, 0.28, trim)
  for (const s of [-1, 1]) {
    lobby(s * 1.15, 1.44, 0.47, 2.2, 2.83, 0.085, panes[3])
    lobby(s * 0.19, 1.29, 0.57, 0.044, 1.04, 0.053, chalk)
    lobby(s * 1.17, 1.09, 0.55, 2.19, 0.066, 0.044, chalk)
    lobby(s * 2.57, 1.56, 0.36, 0.36, 3.12, 0.78)
  }
  lobby(0, 3.07, 0.68, 6.04, 0.35, 1.86)
  if (cramer) lettering(door, 'CRAMER', 0, 2.69, 0.55, 2.46, 0.24, 0, chalk)
}

// RUNI's gallery shows open passages beside glass rooms. Share the solids with the map and GPS.
export function residenceGarden(root: T.Group, flora: ReturnType<typeof botany>, panes: T.Material[]) {
  const box = blocks(root)
  for (const [x, z, w, d] of dormRooms) {
    box(x, 1.51, z, w, 3.02, d, panes[1])
    for (const s of [-1, 1]) {
      for (let j = 0; j <= 4; j++) box(x + w * (j / 4 - 0.5), 1.51, z + (s * d) / 2, 0.075, 3.02, 0.108, trim)
      for (let j = 0; j <= 5; j++) box(x + (s * w) / 2, 1.51, z + d * (j / 5 - 0.5), 0.098, 3.02, 0.069, trim)
      box(x, 2.49, z + (s * d) / 2, w, 0.073, 0.083, trim)
      box(x + (s * w) / 2, 2.49, z, 0.093, 0.073, d, trim)
    }
  }
  for (const [x, z, w, d] of [
    [-43.93, 65.16, 15.1, 9.7],
    [-76.89, 59.76, 15.1, 7.5],
    [-83.32, 55.83, 3.17, 15.32],
  ]) {
    box(x, 3.22, z, w, 0.34, d)
    for (let i = 1; i < w; i += 2.25)
      for (const s of [-1, 1]) part(root, disc, light, x - w / 2 + i, 3.034, z + s * (d / 2 - 0.59), 0.136, 0.035, 0.136)
  }
  for (const [x, z] of [
    [-46.83, 60.75],
    [-40.41, 60.75],
    [-46.91, 69.44],
    [-40.41, 69.44],
    [-80.65, 56.63],
    [-80.65, 62.97],
    [-83.92, 49.05],
    [-83.92, 56.63],
  ]) {
    box(x, 1.55, z, 0.34, 3.1, 0.38)
    obstacles.push([x, z, 0.34, 0.38])
  }
  // A low bench curves along the lawn. Use close-fitting spans to keep the parallel paths clear.
  for (let i = 0; i < 12; i++) {
    const a = (i - 5.5) * 0.093,
      x = -32.5 + Math.sin(a) * 8,
      z = 48.25 + (1 - Math.cos(a)) * 8
    const seat = face(root, x, z, -a)
    const slab = blocks(seat)
    slab(0, 0.22, 0, 0.74, 0.44, 0.56, '#b0a699')
    for (let k = 0; k < 4; k++) slab(0, 0.474, (k - 1.5) * 0.166, 0.754, 0.078, 0.154, '#895334')
    obstacles.push([x, z, 0.76, 0.69])
  }
  // Original splayed steel fins, inspired by the red sculpture in Minrav's courtyard photographs.
  const art = group(root, -54, 0, 49)
  obstacles.push([-54, 49, 1.14, 1.14])
  shadow(root, -54, 49, 3.42)
  part(art, disc, '#aba49a', 0, 0.091, 0, 1.68, 0.18, 1.68)
  for (let j = 0; j < 9; j++) {
    const a = j * 2.4,
      h = 3.5 + 0.62 * Math.cos(j * 1.75)
    const fin = face(art, 0, 0, a)
    part(fin, cube, j % 2 ? '#ca3033' : '#a81727', 0.25, h * 0.33, 0, 0.19, h * 0.61, 0.235)
    part(fin, cube, j % 2 ? '#e42a30' : '#b41624', 0.5, h * 0.81, 0, 0.19, h * 0.46, 0.235, 0, 0, -0.31 - j * 0.012)
  }
  for (const [x, z, s] of [
    [-64, 48.87, 1.55],
    [-72.21, 48.95, 1.05],
    [-80.21, 40.8, 0.94],
    [-35, 55.01, 0.84],
    [-19.5, 50.18, 0.96],
    [-31, 56.32, 0.64],
    [-73.16, 73.04, 0.97],
    [-39.2, 74.42, 0.86],
    [-48.37, 74.42, 0.94],
  ]) {
    obstacles.push([x, z, 0.71 * s, 0.71 * s])
    flora.tree(x, z, s)
  }
  for (const [x, z] of [
    [-49.75, 49.05],
    [-37.38, 49.1],
    [-72, 55.18],
    [-35.42, 60.92],
    [-41.7, 76.3],
    [-73.5, 66.6],
    [-80.4, 46.32],
  ]) {
    obstacles.push([x, z, 0.21, 0.21])
    part(root, cyl, trim, x, 1.9, z, 0.093, 3.8, 0.093)
    part(root, cyl, light, x, 3.77, z, 0.45, 0.098, 0.45)
    part(root, disc, trim, x, 3.86, z, 0.63, 0.098, 0.63)
  }
  for (const x of [-58, -56.3, -52.1, -50.4, -29.9, -28.15, -26.4]) {
    for (let j = 0; j < 5; j++)
      part(root, flora.cluster, flora.bush, x + (j - 2) * 0.34, 0.31, 50.06, 0.86, 0.61, 0.77, 0.22, j * 1.42, 0.92)
  }
}
