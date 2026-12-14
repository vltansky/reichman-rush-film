import * as T from 'three'
import { courtPaint } from './courtPaint.ts'
import { athleticsCourt, courtWing, obstacles, type buildings } from './campus.ts'
import { cube, cyl, group, part, plane, PI, texture } from './graphics.ts'
import { lettering } from './lettering.ts'
import type { botany } from './landscape.ts'

const roof = new T.CylinderGeometry(0, 1, 1, 4, 1, false, PI / 4)
const navy = '#12355a',
  cream = '#fcf7e9',
  metal = '#304a48'
type Building = (typeof buildings)[number]

// The office fronts face the paths between the narrow directory footprints.
// Keep the canopies cantilevered so there are no posts in the pedestrian alleys.
export function office(root: T.Group, [x, z, w, d, name]: Building, panes: T.Material[], stucco: T.Material) {
  const wing = group(root, x, 0, z)
  const side = d > w
  const length = side ? d : w,
    depth = side ? w : d
  const recanati = name === 'International School' || name === 'Faculty Offices 38'
  wing.rotation.y = recanati ? -PI / 2 : side ? PI / 2 : name === 'Admissions' ? 0 : PI
  const box = (x: number, y: number, z: number, w: number, h: number, d: number, c: string | T.Material) =>
    part(wing, cube, c, x, y, z, w, h, d)
  box(0, 1.54, 0, length, 3.08, depth, stucco)
  box(0, 0.21, 0, length + 0.06, 0.42, depth + 0.06, '#beafa0')
  part(wing, roof, '#ad5439', 0, 3.65, 0, (length + 0.46) * 0.708, 1.18, (depth + 0.44) * 0.708)
  box(0, 3.11, 0, length + 0.45, 0.14, depth + 0.45, cream)
  const front = depth / 2
  for (const s of [-1, 1]) {
    for (let i = 1.98; i < length / 2 - 0.65; i += 1.63) {
      box(i * s, 1.62, front, 1.4, 1.57, 0.11, panes[3])
      box(i * s, 1.62, front + 0.07, 0.045, 1.61, 0.07, cream)
      box(i * s, 0.82, front + 0.06, 1.51, 0.09, 0.18, cream)
      box(i * s, 1.75, -front, 1.35, 1.22, 0.1, panes[2])
    }
    box((s * length) / 2, 1.66, 0, 0.12, 1.58, depth * 0.58, panes[1])
    box((s * length) / 2, 1.66, 0, 0.2, 1.68, 0.055, cream)
    box(s * 0.54, 1.16, front + 0.04, 1.04, 2.32, 0.16, panes[0])
    box(s * 0.13, 1.14, front + 0.18, 0.04, 0.56, 0.064, cream)
  }
  box(0, 2.53, front + 0.42, 5.65, 0.18, 0.98, cream)
  box(0, 2.84, front + 0.81, 5.4, 0.61, 0.18, navy)
  lettering(wing, name.toUpperCase(), 0, 2.84, front + 0.915, 5.12, 0.33, 0, cream)
}

// The campus tournament photo shows horizontal boards and white sliding frames.
// Face the windows onto the open sideline, with a door on the parking approach.
function timberWing(root: T.Group) {
  const [x, z, d, w] = courtWing
  const wing = group(root, x, 0, z)
  wing.rotation.y = PI / 2
  const box = (a: number, b: number, c: number, l: number, h: number, t: number, color: string) =>
    part(wing, cube, color, a, b, c, l, h, t)
  const front = d / 2
  box(0, 1.51, 0, w, 3.02, d, '#522d22')
  for (let j = 0; j < 19; j++)
    box(0, 0.18 + j * 0.153, 0, w + 0.034, 0.143, d + 0.034, ['#834537', '#723e2f', '#7a4232'][j % 3])
  box(0, 0.095, 0, w + 0.08, 0.19, d + 0.08, '#91867a')
  for (const s of [-1, 1]) {
    part(wing, cube, '#a2462a', 0, 3.25, s * 0.91, w + 0.68, 0.14, 1.96, s * 0.35)
    box(0, 2.91, s * 1.83, w + 0.75, 0.16, 0.16, '#5d3026')
    for (let i = -32; i <= 32; i++)
      part(wing, cyl, '#bb5f42', i * 0.225, 3.31, s * 0.91, 0.063, 1.98, 0.063, PI / 2 + s * 0.35)
  }
  box(0, 3.09, 0, w - 0.04, 0.35, d - 0.1, '#673527')
  box(0, 3.41, 0, w - 0.04, 0.31, d * 0.54, '#6d3929')
  for (let j = 0; j < 8; j++) {
    const u = (j - 3.5) * 1.73
    for (const side of [-1, 1]) {
      box(u, 1.86, side * (front + 0.03), 1.19, 0.91, 0.09, cream)
      box(u, 1.86, side * (front + 0.085), 1.045, 0.765, 0.045, j % 3 ? '#476074' : '#273c52')
      box(u, 1.86, side * (front + 0.12), 0.055, 0.79, 0.052, cream)
      box(u, 1.4, side * (front + 0.095), 1.24, 0.065, 0.22, cream)
    }
    if (j === 3 || j === 7) continue
    box(u, 0.58, front + 0.19, 0.84, 0.56, 0.36, '#d1cfc6')
    box(u, 0.58, front + 0.38, 0.72, 0.46, 0.033, '#625f56')
    for (let k = -3; k <= 3; k++) box(u, 0.58 + k * 0.06, front + 0.41, 0.74, 0.021, 0.025, '#bfbcb3')
  }
  const door = group(wing, -w / 2, 0, 0)
  door.rotation.y = -PI / 2
  part(door, cube, cream, 0, 1.24, 0.05, 1.42, 2.48, 0.09)
  for (const s of [-1, 1]) part(door, cube, '#294153', s * 0.318, 1.19, 0.112, 0.58, 2.32, 0.05)
  part(door, cube, '#683829', 0, 2.66, 0.38, 2.32, 0.14, 1.04)
  for (const s of [-1, 1]) {
    box(s * (w / 2 - 0.12), 1.45, front + 0.09, 0.096, 2.9, 0.11, '#c1a179')
    box(s * 3.52, 2.58, front + 0.12, 0.45, 0.12, 0.19, '#ece4c9')
  }
}

function baskets(root: T.Group) {
  const [x, z, , d] = athleticsCourt
  const glass = new T.MeshStandardMaterial({
    color: '#bacfd6',
    transparent: true,
    opacity: 0.27,
    metalness: 0.14,
    roughness: 0.23,
    side: T.DoubleSide,
  })
  const hoop = new T.TorusGeometry(0.235, 0.026, 6, 28)
  const net = texture(256, 128, (c) => {
    c.strokeStyle = '#e1ded1'
    c.lineWidth = 1.5
    c.beginPath()
    for (let i = 0; i <= 256; i += 8) {
      c.moveTo(i, 0)
      c.lineTo(i, 128)
    }
    for (let i = 0; i <= 128; i += 8) {
      c.moveTo(0, i)
      c.lineTo(256, i)
    }
    c.stroke()
  })
  const twine = new T.MeshStandardMaterial({ map: net, alphaTest: 0.34, side: T.DoubleSide })
  for (const s of [-1, 1]) {
    const end = group(root, x, 0, z + (s * d) / 2)
    end.rotation.y = s > 0 ? PI : 0
    const box = (a: number, b: number, c: number, l: number, h: number, t: number, color: string) =>
      part(end, cube, color, a, b, c, l, h, t)
    // The padded stanchion sits behind the mouth of the goal. One shallow solid covers its net and frame.
    obstacles.push([x, z + s * (d / 2 - 0.62), 3.12, 0.87])
    box(0, 1.78, 0.57, 0.19, 3.56, 0.19, metal)
    box(0, 1.08, 0.57, 0.37, 2.16, 0.37, '#224581')
    box(0, 3.44, 1.42, 0.15, 0.14, 1.84, metal)
    part(end, cube, metal, 0, 3.04, 1.35, 0.1, 0.11, 1.87, -0.44)
    part(end, plane, glass, 0, 3.37, 2.38, 1.83, 1.1, 1)
    for (const a of [-1, 1]) {
      box(0.91 * a, 3.37, 2.38, 0.048, 1.16, 0.072, cream)
      box(0, 3.37 + a * 0.55, 2.38, 1.84, 0.046, 0.072, cream)
      box(0.305 * a, 3.29, 2.43, 0.045, 0.48, 0.023, cream)
      box(0, 3.29 + a * 0.22, 2.43, 0.63, 0.041, 0.024, cream)
      box(1.51 * a, 1.02, 1.02, 0.084, 2.04, 0.084, cream)
      box(1.51 * a, 0.068, 0.6, 0.071, 0.071, 0.83, metal)
      part(end, plane, twine, 1.51 * a, 1.03, 0.65, 0.8, 1.95, 1, 0, PI / 2)
      for (let i = 0; i < 5; i++) box(1.51 * a, 0.19 + i * 0.4, 1.02, 0.089, 0.19, 0.09, '#203966')
    }
    part(end, plane, twine, 0, 1.03, 0.23, 3, 1.95, 1)
    part(end, plane, twine, 0, 2.01, 0.63, 3, 0.81, 1, PI / 2)
    box(0, 2.04, 1.02, 3.11, 0.086, 0.085, cream)
    for (let i = -4; i <= 4; i++) box(i * 0.34, 2.04, 1.02, 0.17, 0.09, 0.09, '#203966')
    box(0, 3.05, 2.53, 0.17, 0.08, 0.23, '#bd4624')
    part(end, hoop, '#e5491e', 0, 3.05, 2.83, 1, 1, 1, PI / 2)
    for (let i = 0; i < 12; i++) {
      const a = (i * PI) / 6
      part(end, cyl, cream, 0.191 * Math.sin(a), 2.85, 2.83 + 0.191 * Math.cos(a), 0.016, 0.42, 0.016, 0.21, a)
    }
  }
}

export function athletics(root: T.Group, flora: ReturnType<typeof botany>) {
  const [x, z, w, d] = athleticsCourt
  timberWing(root)
  baskets(root)
  part(root, plane, courtPaint(w, d), x, 0.033, z, w, d, 1, -PI / 2)
  // Fence openings line up with the two approaches from Admissions. Render and
  // register each run together so the GPS never routes through an invisible panel.
  const mesh = texture(128, 128, (c) => {
    c.strokeStyle = metal
    c.lineWidth = 1.65
    c.beginPath()
    for (let i = 0; i <= 128; i += 16) {
      c.moveTo(i, 0)
      c.lineTo(i, 128)
      if (i % 32 === 0) {
        c.moveTo(0, i)
        c.lineTo(128, i)
      }
    }
    c.stroke()
  })
  mesh.wrapS = mesh.wrapT = T.RepeatWrapping
  mesh.repeat.set(2.5, 3)
  const wire = new T.MeshStandardMaterial({ map: mesh, side: T.DoubleSide, alphaTest: 0.38 })
  function run(a: number, b: number, len: number, alongZ = false) {
    const fence = group(root, a, 0, b)
    if (alongZ) fence.rotation.y = PI / 2
    obstacles.push([a, b, alongZ ? 0.14 : len, alongZ ? len : 0.14])
    const n = Math.ceil(len / 3.3)
    for (let i = 0; i <= n; i++) {
      const u = -len / 2 + (i * len) / n
      part(fence, cyl, metal, u, 1.59, 0, 0.098, 3.18, 0.098)
      if (i < n) part(fence, plane, wire, u + len / (2 * n), 1.63, 0, len / n, 2.93, 1)
    }
    for (const h of [0.16, 3.1]) part(fence, cube, metal, 0, h, 0, len, 0.078, 0.08)
  }
  for (const s of [-1, 1]) run(x, z + (s * d) / 2, w)
  run(x + w / 2, z, d, true)
  run(x - w / 2, -22, 5.6, true)
  // Match the open team side and shade the boundary along Menachem Begin Street.
  for (const [a, b, size] of [
    [124.54, -23, 1.26],
    [124.67, -16.9, 1.54],
    [124.61, -6.77, 1.32],
    [124.7, 1.76, 1.48],
    [121.65, 7.62, 1.56],
    [115.46, 8.25, 1.32],
    [108.7, 7.52, 1.6],
    [104.6, 3.07, 1.12],
    [97.94, -20.44, 1.34],
  ]) {
    flora.tree(a, b, size)
    obstacles.push([a, b, 0.59 * size, 0.59 * size])
  }
  const lens = new T.MeshBasicMaterial({ color: new T.Color(1.7, 1.6, 1.4) })
  for (const a of [105.97, 122.94]) {
    for (const b of [-21.3, -3.48]) {
      const facing = a < x ? 1 : -1
      obstacles.push([a, b, 0.21, 0.21])
      part(root, cyl, '#696f71', a, 3.93, b, 0.126, 7.86, 0.126)
      part(root, cube, metal, a, 7.82, b, 0.13, 0.13, 1.35)
      for (const offset of [-0.38, 0.38]) {
        part(root, cube, metal, a + 0.08 * facing, 7.82, b + offset, 0.18, 0.49, 0.6, 0, 0, -0.68 * facing)
        part(root, cube, lens, a + 0.16 * facing, 7.75, b + offset, 0.035, 0.43, 0.54, 0, 0, -0.68 * facing)
      }
    }
  }
  const sign = group(root, x - 4.96, 1.85, z + d / 2)
  part(sign, cube, navy, 0, 0, 0, 5.15, 1.14, 0.16)
  for (const s of [-1, 1]) {
    const face = group(sign, 0, 0, s * 0.093)
    if (s < 0) face.rotation.y = PI
    lettering(face, 'מגרש ספורט טל יצחקי', 0, 0.22, 0, 4.87, 0.35, 0, cream)
    lettering(face, 'TAL ITZHAKI ATHLETICS COURT', 0, -0.23, 0, 4.86, 0.27, 0, cream)
  }
  // Keep shade along the back line and planting beside the doors, off the crossings.
  for (const [a, b] of [
    [76.8, -8.5],
    [79, -2.1],
    [87.2, -2.1],
    [96.8, -12.6],
    [96.8, -6.2],
    [96.4, 2.95],
  ]) {
    part(root, cube, cream, a, 0.18, b, 1.53, 0.36, 0.86)
    part(root, cube, '#654732', a, 0.36, b, 1.4, 0.045, 0.74)
    obstacles.push([a, b, 1.53, 0.86])
    for (const step of [-0.46, 0, 0.46]) flora.flowers(a + step, b)
  }
  for (const pos of [104.1, 109.3, 115.3, 121.5]) {
    obstacles.push([pos, -26.2, 0.7, 0.7])
    flora.tree(pos, -26.2, 1.17)
  }
}
