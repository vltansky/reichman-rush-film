import { footprint } from './footprints.ts'
export type Point = [number, number]
export type Block = [number, number, number, number]
const bounds = [-114, -139, 126, 95]
// OSM way 967371788 projected into the same avenue-aligned frame as Ivcher.
// Keep the timber wing between the two existing gate paths, separate from the playing surface.
export const athleticsCourt: Block = [114.45, -11.4, 17.6, 26.8]
export const courtWing: Block = [103.07, -8.5, 3.08, 14.2]
export const buildings = [
  [-40.85, 24.4, 32.5, 33.6, 'Marc Rich Library', 'library', 2],
  [-16.45, 32.6, 16.3, 17.2, 'Reading Room', 'reading', 2],
  // RUNI map #51 and #8 use the same avenue-aligned transform as the adjoining Ofer/Arazi wings.
  [38.1, 33.3, 32, 23, 'Jusidman Center', 'round', 1],
  [100.5, -44.4, 23, 18, 'Ivcher Auditorium', 'dome', 1],
  [63.1, -83.25, 54.6, 15.3, 'Sammy Ofer Communications', 'ofer', 5],
  [97.8, -65, 15.8, 13, 'Efi Arazi Computer Science', 'glass', 5],
  [49, -117, 22, 25, 'Drahi Innovation', 'fins', 4],
  [22, -92, 24, 17, 'Cafeteria', 'cafe', 1],
  [-72, -73, 38, 29, 'Arison Business', 'arison', 3],
  [-72.95, -34.25, 10.5, 48.5, 'Lauder Government', 'lauder', 3],
  [-95, -110, 32, 19, 'Radzyner Law', 'stone', 2],
  [-62.1, -108.95, 27.6, 13.5, 'Ofer Lecture Halls', 'stone', 2],
  [-34, -31, 12, 18, 'President and CEO', 'red', 1],
  [-16, -62, 19, 10, 'Faculty Offices', 'red', 1],
  [38.65, -36.65, 9.1, 28.1, 'Radzyner Administration', 'admin', 3],
  [80.5, 65.4, 35.9, 11.2, 'Adelson Entrepreneurship', 'adelson', 5],
  // Directory 39 and OSM 967371783/646266307. The southern block turns toward the lawn.
  [-94.4, 39.05, 18.7, 22.1, 'South Residence', 'tower', 13],
  [-60.4, 66.55, 18.7, 20.5, 'Cramer Tower', 'tower', 13],
  [-27.4, 72.9, 18.7, 20.5, 'Michael House', 'tower', 13],
  [5.9, 71.1, 13.9, 23.1, 'Low Lecture Halls', 'hangar', 1],
  [73.8, -11.4, 9.1, 4.1, 'Admissions', 'office', 1],
  [-102, -36, 11, 38, 'Tiomkin Economics', 'psychology', 3],
  [27, 66, 10, 13, 'Student Union', 'red', 1],
  // Directory #13 crosses the old gold lane. The paved bypass runs west of the angled return.
  [29.55, -61.2, 12.3, 12.8, 'Alpern Auditorium', 'alpern', 1],
  [-102, -80, 11, 30, 'Sustainability', 'stone', 2],
  // Directory entries 5, 3 and 4 surround the walk from the parking area to court 2.
  [82.7, 1.4, 15.4, 5.5, 'Sports Department', 'office', 1],
  [84.2, 8.5, 17.4, 4, 'Career Center', 'office', 1],
  [94.2, -9.6, 4.4, 9.4, 'Media Office', 'office', 1],
  // Directory 37 and 38 face the glass Psychology wing across the flag lawn.
  [-85.1, -41.5, 3.9, 23.7, 'International School', 'office', 1],
  [-85.1, -17, 4.2, 21.8, 'Faculty Offices 38', 'office', 1],
  [-12.2, -18.5, 5.2, 8.2, 'Faculty Club', 'office', 1],
  [-17.8, -7.1, 13.9, 5.2, 'Law Administration', 'office', 1],
  // Directory 14 is the small cafeteria opposite Alpern. Only the main hall (16) has a playable interior.
  [10.54, -60.72, 8.1, 3.66, 'Cafeteria 14', 'counter', 1],
] as const
// The atlas and the collision layer must use the same gaps under the entrance canopy.
export const gatePavilion: Block = [-4.35, 44, 4.6, 2.94]
export const gateDedication: Block = [4.65, 44, 2.78, 2.94]
export const arabovWalls: Block[] = [[-14.45, 44, 0.9, 5.38], gatePavilion, gateDedication, [10.95, 44, 1.65, 5.38]]
// Two staggered lines share the strip between the glazed facade and the paved walk.
// The 2021 campus tour reports 60 poles. Leave the mid-block crossing open.
export const flagPoles: Point[] = Array.from({ length: 60 }, (_, i) => {
  const pair = Math.floor(i / 2)
  return [i % 2 ? -92.67 : -93.98, (pair < 9 ? -17.9 - pair * 1.12 : -31 - (pair - 9) * 1.1) - (i % 2) * 0.34]
})
const radzynerSquare: Block = [20, -34, 26, 20]
// These walks share their dimensions with the atlas, scenery exclusions and the door prompts.
export const libraryCourt: Block = [-15.1, 15.8, 19, 16.4]
export const diningDeck: Block = [21, -78.1, 26, 10.8]
export const libraryEntry: Point = [-22.5, 21.7]
export const diningEntry: Point = [22, -81.5]
export const libraryLift: Point = [-22.5, 10.5]
export const dormCourt: Block = [-50.35, 61.75, 70.7, 41.5]
export const dormLobby: Point = [-49, 64]
// The passage between the glazed rooms and the strip along the towers are open to players.
export const dormRooms: Block[] = [
  [-48.89, 68, 4.4, 4.53],
  [-39.13, 65.23, 4.78, 7.96],
  [-71.96, 59.91, 4.44, 6.56],
]
export const dormWalks: Block[] = [
  [-60.5, 52.62, 91, 3.42],
  [-77, 48, 3.9, 64],
  [-58.25, 79.57, 41.3, 3.18],
  [-44, 79.7, 4.5, 10],
  [-26, 61, 18.5, 2.8],
  [-81.02, 38, 7.6, 3.4],
  [-60.6, 55, 19.45, 2.02],
  [-16.33, 67.86, 2.75, 32.64],
  [-31, 84.13, 29.6, 1.45],
  [-44, 56.9, 12.98, 6.73],
]
export const paths: Block[] = [
  [0, -36, 10, 190],
  [-19, 0, 182, 8],
  [-35, -12, 64, 6],
  [-90, -24.5, 4, 67],
  [-55, -42, 8, 64],
  [-47, -96, 94, 6],
  [53.5, -17, 105, 4.8],
  [68, -65, 43.6, 7],
  [30, -33.5, 7, 40],
  [61, -42, 6, 52],
  [85, -41, 5, 48],
  [-7, -77, 85, 6],
  [-8, -46, 83, 5],
  [-19, -28, 5, 31],
  [10, -104, 24, 6],
  [64.5, 13.1, 105, 4.2],
  [57.5, 28, 5, 34],
  [10, 46, 190, 3],
  [-62, 23, 5, 46],
  [-87, 15, 39, 6],
  [63, 50, 6, 18],
  [-9, 57, 6, 29],
  [117, -64, 5, 72],
  [-20, -97, 6, 36],
  [13, 57, 50, 4.8],
  [37, 73, 7, 32],
  [100, -11, 4.8, 48],
  // Keep the first sixteen lane indices stable for pedestrian spawns. These branches also feed GPS and the ground mask.
  [6.75, 27, 29.5, 4.5],
  [16, 19.5, 3.6, 16],
  [18.5, 28.5, 7, 11],
  [74.5, -44.4, 29, 4.2],
  [73, -41, 3.6, 49],
  [85, -44, 8, 13],
  [19.5, -61, 7.6, 4],
  [54, -41, 3.6, 49],
  [50, -46, 13, 3.5],
  [39.5, -19.5, 4, 5],
  [27, 57.5, 3.5, 4],
  [20, 71, 3, 31],
  [-5, 71, 6, 30],
  [-49, -82, 5, 30],
  [-57, -68, 18, 4],
  [-60, -62, 4, 25],
  [-62, -98, 4, 6],
  [-94, -97, 4, 7],
  [-102, -60, 4, 10],
  [-98, -60, 9, 4],
  [8, -65, 16, 4.6],
  [10.1, -57.34, 11, 2.27],
  [16, -66, 5, 12],
  [31, -71, 36, 5],
  [46, -68, 5, 8],
  [-14, 16, 21, 4],
  [-44, 61, 4.5, 31],
  [-28, 59, 43, 4.8],
  [-47.5, 64, 7, 4],
  [-27.4, 61, 4.5, 3],
  [-96.5, -12, 18, 5],
  [-95.32, -36, 1.72, 39],
  [-90, -29, 12, 1.8],
  [-93.75, -76.5, 4.6, 41],
  [-92, -56.75, 6, 3.3],
  [-92, -95.7, 5, 3],
  [-73, -6, 20, 4],
  [-82, -9, 4, 8],
  [-64, -9, 4, 8],
  // The central forecourt opens toward the administration galleries. Preserve the through route to the café.
  radzynerSquare,
  [10, -34, 20, 5],
  [19, -21, 6, 9],
  [0, 43, 14, 5],
  [16, 32, 4, 10],
  [12, 36, 11, 3.5],
  [9, 32, 3, 10],
  [70.5, 6, 4, 16],
  [70.5, -4.4, 3.8, 9.6],
  [80.8, -5.4, 22, 4],
  [85, -11, 3.5, 13],
  [98.5, 0, 15, 4.2],
  [87.8, 5.3, 24.4, 2.1],
  [108.5, -28, 19, 4.4],
  [110, 5, 20, 4],
  [124.7, -11.4, 2.2, 35],
  [-22.42, 16.1, 3.42, 15.8],
  [-15.1, 22.22, 16.4, 2.94],
  [22, -77.3, 4.52, 12.4],
  ...dormWalks,
]
export const streets: Block[] = [
  [-109, 0, 8, 181],
  [122, -44, 8, 32],
  [122, 48, 8, 84],
  [5, 89, 238, 10],
  [-3, -133, 231, 9],
  [50, 51, 130, 7],
  [91, 29, 60, 27],
]
export const records: Point[] = [
  [0, 11],
  [0, -5],
  [0, -22],
  [0, -34],
  [14, -46],
  [30, -46],
  [30, -29],
  [16, -17],
  // The original eight keep their save IDs. The outer loop leads north to the café.
  [21, 0],
  [35, 0],
  [50, 0],
  [64, 0],
  [61, -17],
  [61, -33],
  [61, -49],
  [61, -65],
  [46, -71],
  [30, -71],
  [15, -71],
  [0, -65],
  [0, -80],
  [-19, -77],
  [-32, -73],
  [-50, -68],
  // Append the gate approach so saved record indices 0–23 keep their locations.
  [0, 48],
  [0, 29],
]
// Keep the original scenery clearances so trees and benches retain their locations.
const clearances: Point[] = [
  [61, -65],
  [61, -17],
  [30, -17],
  [0, -17],
  [0, 0],
  [-60, 0],
  [-88, 0],
  [-88, -12],
  [-55, -12],
  [-55, -46],
  [0, -46],
  [0, -76],
  [0, -40],
  [16, -16],
]
export const stops: Point[] = [
  [-1, -10],
  [20.5, -79.9],
  [-21.8, 21.65],
  [53, -65],
  [17, -51],
  [87, -39],
  [73, -65],
  ...clearances,
]
export const dist = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1])
export const obstacles: Block[] = [...buildings.flatMap(footprint), courtWing, ...dormRooms]
export function inside([x, z]: Point, [a, b, w, d]: Block, r = 0) {
  return Math.abs(a - x) < w / 2 + r && Math.abs(b - z) < d / 2 + r
}
// Scenery appends fixed solids during construction. Index only new entries and rebuild after removal.
// Padding lets normal camera and vehicle queries visit exactly one cell, even at its edge.
const cells = new Map<number, Block[]>()
const cell = (v: number) => Math.floor(v / 12)
const padding = 2
// Campus spans fewer than 64 cells per axis, including solids crossing its edges.
const cellKey = (i: number, j: number) => i * 64 + j
let indexed = 0
let lastBlock: Block | undefined
function nearby(x: number, z: number) {
  if (indexed && lastBlock !== obstacles[indexed - 1]) {
    cells.clear()
    indexed = 0
  }
  while (indexed < obstacles.length) {
    const block = obstacles[indexed++]
    lastBlock = block
    const [a, b, w, d] = block
    for (let i = cell(a - w / 2 - padding); i <= cell(a + w / 2 + padding); i++)
      for (let j = cell(b - d / 2 - padding); j <= cell(b + d / 2 + padding); j++) {
        const key = cellKey(i, j)
        let list = cells.get(key)
        if (!list) cells.set(key, (list = []))
        list.push(block)
      }
  }
  return cells.get(cellKey(cell(x), cell(z)))
}
export function campusPlace(p: Point) {
  if (inside(p, dormCourt)) {
    if (inside(p, [-50.5, 65, 8, 9])) return 'Cramer Tower'
    if (inside(p, [-26.8, 62, 19, 3.3])) return 'Michael House'
    if (p[0] < -81 && p[1] < 50.1) return 'South Residence'
    return 'Student Dorms'
  }
  if (inside(p, libraryCourt) || inside(p, [-7.1, 32, 3.1, 16])) return 'Marc Rich Library'
  if (inside(p, diningDeck) || inside(p, [19, -71.15, 22, 3.2])) return 'Cafeteria'
  if (inside(p, radzynerSquare) && p[0] < 31.5) return 'Radzyner Square'
  if (inside(p, athleticsCourt, 2.1)) return 'Tal Itzhaki Athletics Court'
  if ((p[1] >= 41.3 && p[1] <= 47.5 && p[0] >= -14.9 && p[0] <= 11.8) || (Math.abs(p[0]) < 5.6 && p[1] >= 40 && p[1] <= 60))
    return 'Arabov Gate'
  if (inside(p, [-91.45, -34, 7.86, 45])) return 'Avenue of Flags'
  if (Math.abs(p[0]) < 5.6 && p[1] <= 40 && p[1] >= -44) {
    if (Math.abs(p[1] + 34) < 3.5) return 'Radzyner Square'
    if (p[1] >= 23 && p[1] <= 31) return 'Marc Rich Library'
    return 'Campus Walk'
  }
  let nearest = 22,
    name = 'Herzliya'
  for (const [x, z, w, d, title] of buildings) {
    const distance = Math.hypot(Math.max(0, Math.abs(x - p[0]) - w / 2), Math.max(0, Math.abs(z - p[1]) - d / 2))
    if (distance < nearest) {
      nearest = distance
      name = title
    }
  }
  return name
}
export function free(p: Point, r = 0.45) {
  if (!(p[0] > bounds[0] + r && p[0] < bounds[2] - r && p[1] > bounds[1] + r && p[1] < bounds[3] - r)) return false
  const solids = r <= padding ? nearby(p[0], p[1]) : obstacles
  if (solids) for (const b of solids) if (inside(p, b, r)) return false
  return true
}
// Clearance includes the scooter. Rebuild the grid after scenery registers its solid objects.
export function navigation() {
  const w = 121,
    h = 118,
    n = w * h
  const point = (i: number): Point => [(i % w) * 2 - 114, Math.floor(i / w) * 2 - 139]
  const cost = Array.from({ length: n }, (_, i) => {
    const p = point(i)
    return !free(p, 1.1) ? Infinity : paths.some((b) => inside(p, b)) ? 1 : 1.4
  })
  function nearest(p: Point) {
    let k = -1,
      best = Infinity
    for (let i = 0; i < n; i++)
      if (cost[i] < Infinity) {
        const [x, z] = point(i),
          d = (p[0] - x) ** 2 + (p[1] - z) ** 2
        if (d < best) {
          best = d
          k = i
        }
      }
    return k
  }
  let last = -1
  const next = new Int32Array(n)
  return (from: Point, to: Point) => {
    const goal = nearest(to)
    // Route the entire campus once per destination so detours update cheaply.
    if (goal !== last) {
      last = goal
      next.fill(-1)
      const scores = new Float32Array(n).fill(Infinity),
        queue = [goal]
      scores[goal] = 0
      for (let i = 0; i < queue.length; i++) {
        const j = queue[i]
        for (const d of [1, -1, w, -w, w + 1, w - 1, -w + 1, -w - 1]) {
          const k = j + d
          if (k < 0 || k >= n || !isFinite(cost[k])) continue
          const diagonal = Math.abs(d) !== 1 && Math.abs(d) !== w
          if (diagonal && (!isFinite(cost[j + Math.sign(d) * w]) || !isFinite(cost[k - Math.sign(d) * w]))) continue
          const v = scores[j] + cost[k] * (diagonal ? 1.414 : 1)
          if (v < scores[k] - 0.001) {
            scores[k] = v
            next[k] = j
            queue.push(k)
          }
        }
      }
    }
    const route = [from]
    let i = nearest(from)
    while (i !== goal && i >= 0 && route.length < 300) {
      route.push(point(i))
      i = next[i]
    }
    route.push(to)
    return route
  }
}
