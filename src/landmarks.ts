import * as T from 'three'
import { cube, disc, group, part, PI } from './graphics.ts'
import { lettering } from './lettering.ts'
import { alpern, footprint, jusidman } from './footprints.ts'
import type { buildings } from './campus.ts'

const white = '#fffdf4',
  slate = '#36414a',
  navy = '#132b45',
  sand = '#eee5d7'
const downlight = new T.MeshBasicMaterial({ color: new T.Color(2.4, 1.8, 1.1) })

export function landmark(
  root: T.Group,
  building: (typeof buildings)[number],
  panes: T.Material[],
  stucco: T.Material,
  tiles: T.Material,
) {
  const [x, z, w, d, , type] = building
  const local = group(root, x, 0, z)
  const box = (
    a: number,
    y: number,
    b: number,
    width: number,
    h: number,
    depth: number,
    color: string | T.Material,
    angle = 0,
  ) => part(local, cube, color, a, y, b, width, h, depth, 0, angle)
  // All entrance parts use the same local normal. Rotating a facade must turn its type and door hardware too.
  function doors(front: number, width: number, height: number, center = 0, parent = local) {
    const pane = (a: number, y: number, b: number, width: number, h: number, depth: number, color: string | T.Material) =>
      part(parent, cube, color, a, y, b, width, h, depth)
    for (let i = -2; i <= 2; i++) {
      const offset = center + (i * width) / 5
      pane(offset, height / 2, front, width / 5, height, 0.12, panes[i === 0 ? 3 : 1])
      pane(offset, height * 0.68, front + 0.079, width / 5, 0.073, 0.09, slate)
      for (const s of [-1, 1]) pane(offset + (s * width) / 10, height / 2, front + 0.07, 0.06, height, 0.11, slate)
      part(parent, disc, downlight, offset, height - 0.02, front + 0.41, 0.14, 0.042, 0.14)
    }
    pane(center, height * 0.34, front + 0.09, 0.068, height * 0.68, 0.09, slate)
    for (const s of [-1, 1]) pane(center + 0.18 * s, 1.23, front + 0.16, 0.049, 0.89, 0.065, white)
  }
  // Archived pre-revision facade, used only for the matched comparison.
  if (type === 'reading') {
    local.rotation.y = PI / 2
    const front = w / 2
    // Recess the entry below the projecting sign and keep the roof terrace on the high wing.
    box(0, 2.57, -0.66, d, 5.14, w - 1.32, tiles)
    box(-3, 2.57, front - 0.66, d - 6, 5.14, 1.32, stucco)
    box(d / 2 - 0.21, 1.5, front - 0.66, 0.42, 3, 1.32, tiles)
    box(5.55, 4.01, front - 0.66, 6.1, 2.26, 1.32, stucco)
    box(0, 5.18, 0, d + 0.2, 0.19, w + 0.2, white)
    box(3.3, 4.04, front + 0.54, 10.4, 2.32, 1.56, sand)
    lettering(local, 'ספריית מרק ריץ׳', 4.15, 4.49, front + 1.34, 5.8, 0.46, 0, navy)
    lettering(local, 'THE MARC RICH LIBRARY', 4.15, 3.62, front + 1.34, 8.2, 0.53, 0, navy)
    for (let i = 0; i < 3; i++) box(-6.8 + i * 3.6, 1.91, front + 0.08, 3.45, 1.9, 0.15, panes[3])
    doors(front - 1.24, 5.32, 2.91, z - 27)
    return
  }
  if (type === 'psychology') {
    local.rotation.y = PI / 2
    const front = w / 2
    box(0, 5.39, 0, d, 10.78, w, stucco)
    box(0, 10.87, 0, d + 0.58, 0.26, w + 1.14, white)
    // Broad uninterrupted upper glass, narrow mullions and a raised ground-floor sill.
    for (let i = 0; i < 26; i++) {
      const k = d / 26,
        u = (i - 12.5) * k
      box(u, 1.97, front + 0.04, k - 0.04, 3.41, 0.14, panes[3])
      box(u, 7.39, front + 0.04, k - 0.04, 6.47, 0.14, panes[1])
      box(u, 7.29, front + 0.125, k - 0.04, 0.56, 0.04, panes[0])
      box(u - k / 2, 5.45, front + 0.13, 0.052, 10.44, 0.105, slate)
    }
    box(0, 0.17, front + 0.09, d, 0.34, 0.31, white)
    box(0, 3.89, front + 0.08, d, 0.57, 0.32, white)
    box(0, 5.65, -front, d, 9.71, 0.12, panes[2])
    for (const side of [-1, 1]) {
      for (let j = 0; j < 3; j++) box((side * d) / 2, 1.65 + j * 3.34, 0, 0.12, 1.18, w - 3, panes[1])
    }
    const end = group(local, -d / 2 - 0.09, 0, 0)
    end.rotation.y = -PI / 2
    lettering(end, 'IVCHER SCHOOL OF PSYCHOLOGY', 0, 9.52, 0, 8.63, 0.4)
    lettering(end, 'TIOMKIN SCHOOL OF ECONOMICS', 0, 8.92, 0, 8.63, 0.38)
    return
  }
  if (type === 'arison' || type === 'lauder') {
    // In the game north is +X. The architects describe a glazed grove frontage and a solid south wall.
    for (const [a, b, width, depth] of footprint(building)) {
      const cx = a - x,
        cz = b - z
      box(cx, 5.8, cz, width, 11.6, depth, stucco)
      box(cx, 11.65, cz, width + 0.3, 0.19, depth + 0.3, white)
      const side = cx + width / 2
      const length = type === 'arison' && cx < 0 ? depth - 12 : depth
      const end = cz + depth / 2
      if (length > 12) {
        const count = Math.round((length - 6) / 1.42),
          span = (length - 6) / count
        for (let i = 0; i < count; i++) {
          const u = end - 5 - (i + 0.5) * span
          for (let j = 0; j < 3; j++) box(side + 0.08, 2 + j * 3.64, u, 0.14, 3.62, span, panes[1])
          box(side + 0.19, 5.65, u + span / 2, 0.22, 11.32, 0.063, '#84969b')
        }
      }
      for (let i = cz - depth / 2 + 2; i < end - 1; i += 3) {
        box(cx - width / 2 - 0.06, 5.9, i, 0.15, 8.56, 0.81, panes[3])
        box(cx - width / 2 - 0.13, 5.9, i + 0.52, 0.16, 8.7, 0.16, tiles)
      }
    }
    if (type === 'arison') {
      // Recess the lobby in the return of the L so the public approach meets the open court.
      box(12, 3.8, -2.36, 13.7, 7.6, 0.34, panes[1])
      box(12, 4, -1.9, 14, 0.29, 1.75, white)
      for (const i of [6, 9, 15, 18]) box(i, 3.8, -2.11, 0.085, 7.6, 0.16, slate)
      doors(-2, 5.4, 3.85, 12)
      lettering(local, 'ARISON SCHOOL OF BUSINESS', 12, 8.98, -2.46, 12, 0.53, 0, navy)
    } else {
      const end = d / 2
      for (let i = -4; i < 5; i += 2) box(i, 4.75, end + 0.04, 0.87, 7.96, 0.16, panes[3])
      box(4, 8.2, end + 0.55, 6.2, 6.68, 1.34, white)
      box(5.86, 8.2, end - 1.98, 2.48, 6.68, 4.03, white)
      for (const [i, label] of [
        'בית ספר אריסון למנהל עסקים',
        'ARISON SCHOOL OF BUSINESS',
        'בית ספר לאודר לממשל',
        'LAUDER SCHOOL OF GOVERNMENT',
      ].entries())
        lettering(local, label, 7.12, 10.54 - i * 0.69, end - 1.5, 4.94, 0.31, PI / 2, navy)
    }
    return
  }
  if (type === 'round') {
    const curve = new T.CurvePath<T.Vector2>()
    const points = jusidman.map(([a, b]) => new T.Vector2(a, b))
    points.forEach((p, i) => curve.add(new T.LineCurve(p, points[(i + 1) % points.length])))
    const slab = new T.ExtrudeGeometry(new T.Shape(points.map((p) => new T.Vector2(p.x, -p.y))), {
      depth: 1,
      bevelEnabled: false,
    })
    const deck = (y: number, scale: number, height: number, color: string | T.Material) =>
      part(local, slab, color, 0, y, 0, scale, scale, height, -PI / 2)
    deck(0.01, 1.06, 0.07, tiles)
    deck(6.8, 1.018, 0.24, white)
    deck(9.04, 0.89, 0.16, white)
    // Even spacing along the perimeter keeps the white fins from bunching at the three turns.
    const rim = curve.getSpacedPoints(76)
    for (let i = 0; i < 76; i++) {
      const a = rim[i],
        b = rim[i + 1],
        mid = a.clone().lerp(b, 0.5)
      const angle = Math.atan2(a.y - b.y, b.x - a.x)
      const width = a.distanceTo(b)
      box(mid.x * 0.92, 3.42, mid.y * 0.92, width * 0.94, 6.8, 0.13, panes[1], angle)
      box(mid.x * 0.875, 8.03, mid.y * 0.875, width * 0.9, 2.04, 0.1, panes[3], angle)
      box(a.x * 0.885, 8.03, a.y * 0.885, 0.17, 2.08, 0.46, white, angle)
      if (a.x < -14 && Math.abs(a.y + 4) < 3.7) continue
      box(a.x * 0.985, 3.4, a.y * 0.985, 0.23, 6.8, 0.82, white, angle)
    }
    const portal = group(local, -15.1, 0, -4)
    portal.rotation.y = -PI / 2
    part(portal, cube, white, 0, 4.05, 0.49, 8.4, 0.95, 1.27)
    lettering(portal, 'DANIEL JUSIDMAN CONFERENCE CENTER', 0, 4.05, 1.14, 7.84, 0.36, 0, navy)
    for (const s of [-1, 1]) {
      part(portal, cube, panes[3], s * 1.16, 1.83, 0.54, 2.3, 3.52, 0.15)
      part(portal, cube, white, s * 0.17, 1.44, 0.65, 0.05, 1.04, 0.08)
      part(portal, cube, white, s * 3.91, 1.81, 0.55, 0.23, 3.62, 0.7)
    }
    return
  }
  if (type === 'dome') {
    local.rotation.y = -PI / 2
    part(local, disc, stucco, 0, 3.46, 0, 17.65, 6.92, 17.65)
    part(local, disc, white, 0, 6.98, 0, 17.8, 0.15, 17.8)
    for (const s of [-1, 1]) {
      box(0, 3.14, s * 9.35, 8.95, 6.28, 3.15, stucco)
      box(0, 5.17, s * 11, 9.26, 2.2, 1.08, white)
      for (const side of [-1, 1]) {
        box(side * 4.34, 2.1, s * 11, 0.59, 4.2, 1.12, white)
        box(side * 4.34, 2.68, s * 11.58, 0.28, 0.2, 0.13, slate)
      }
    }
    doors(11, 8.1, 4.1)
    for (const side of [-1, 1]) {
      box(side * 3.34, 1.34, 11.09, 1.46, 2.6, 0.08, '#a76536')
      box(side * 2.92, 1.27, 11.16, 0.04, 0.81, 0.08, white)
    }
    for (let i = -3; i <= 3; i++) part(local, disc, downlight, i, 4.057, 11.42, 0.16, 0.04, 0.16)
    lettering(local, 'IVCHER AUDITORIUM         אודיטוריום איבצ׳ר', 0, 4.61, w / 2 + 0.06, 8.67, 0.37, 0, navy)
    return
  }
  if (type === 'alpern') {
    const wall = new T.ExtrudeGeometry(new T.Shape(alpern.map(([a, b]) => new T.Vector2(a, -b))), {
      depth: 5.44,
      bevelEnabled: false,
    })
    part(local, wall, stucco, 0, 0, 0, 1, 1, 1, -PI / 2)
    part(local, wall, white, 0, 5.44, 0, 1.06, 1.06, 0.04, -PI / 2)
    // Keep the glazing in the recessed entry bay, clear of the chamfer to its right.
    const face = group(local, -6.09, 0, -0.6)
    face.rotation.y = -PI / 2
    for (const s of [-1, 1]) {
      part(face, cube, panes[2], s * 3, 2.68, 0.04, 1.46, 5.36, 0.19)
      part(face, cube, tiles, s * 2.19, 2.7, 0.16, 0.55, 5.4, 0.92)
      for (const y of [1.45, 3.97]) box(0, y, s * 5.43 + 0.88, 1.03, 1.9, 0.19, panes[3])
    }
    box(-4.62, 2.66, 4.94, 4.17, 5.3, 0.16, panes[2], -0.82)
    part(face, cube, panes[1], 0, 4.61, 0.09, 3, 1.63, 0.15)
    part(face, cube, slate, 0, 4.61, 0.18, 0.069, 1.65, 0.09)
    part(face, cube, slate, 0, 3.36, 0.49, 5.85, 0.72, 1.3)
    lettering(face, 'ALPERN AUDITORIUM', 0, 3.35, 1.16, 5.48, 0.31, 0, white)
    part(face, cube, tiles, 0, 1.52, 0.05, 3.92, 3.04, 0.15)
    part(face, cube, slate, 0, 1.36, 0.142, 1.97, 2.72, 0.08)
    part(face, cube, '#8d5027', 0, 1.32, 0.21, 1.76, 2.64, 0.09)
    part(face, cube, white, -0.69, 1.29, 0.29, 0.05, 0.53, 0.08)
    part(face, cube, white, 1.48, 1.51, 0.18, 0.55, 0.43, 0.05)
    return
  }
  if (type === 'hangar') {
    local.rotation.y = PI
    box(0, 2.94, 0, w, 5.88, d, white)
    const gable = new T.Shape()
    gable.moveTo(-w / 2, 0)
    gable.lineTo(0, 3.3)
    gable.lineTo(w / 2, 0)
    gable.closePath()
    part(local, new T.ExtrudeGeometry(gable, { depth: d, bevelEnabled: false }), white, 0, 5.87, -d / 2, 1, 1, 1)
    for (const s of [-1, 1]) {
      for (let j = 0; j < 15; j++) box(s * (w / 2 + 0.08), 3.48 + j * 0.16, 0, 0.25, 0.124, d - 0.54, slate)
      for (let j = -3; j <= 3; j++) box(s * (w / 2 + 0.2), 4.66, (j * (d - 0.56)) / 6, 0.22, 2.62, 0.15, white)
      part(local, cube, slate, (s * w) / 4, 7.57, 0, 8.08, 0.16, d - 0.25, 0, 0, -s * 0.43)
      box(s * (w / 2 - 0.24), 2.93, d / 2, 0.28, 5.9, 0.4, sand)
    }
    const front = d / 2
    lettering(local, 'אולמות קרול וג׳ואי לאו', 0, 5.39, front + 0.02, 8, 0.48, 0, navy)
    lettering(local, 'CAROL AND JOEY LOW LECTURE HALLS', 0, 4.45, front + 0.02, w - 1, 0.44, 0, navy)
    box(0, 3.21, front + 0.27, 3.44, 0.13, 0.91, white)
    doors(front + 0.09, 2.87, 3.11)
  }
}
