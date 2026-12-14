import type { Block, Point } from './campus.ts'

// Local plan offsets from the RUNI directory (#51), aligned to the avenue. Sample the same
// rounded perimeter for the roof, colonnade and solid rows so players can round the corners.
const corners: Point[] = [
  [-4.1, -10.9],
  [-9, -10.9],
  [-12.3, -9.6],
  [-15.3, -6.5],
  [-15.9, -3.2],
  [-14.4, 0.9],
  [-8.2, 7.2],
  [-4, 10.5],
  [-1.1, 11.5],
  [3, 10.8],
  [7.6, 8.4],
  [13.8, 4],
  [15.8, 0.8],
  [15.6, -2.9],
  [14.4, -6.7],
  [12.4, -8.6],
  [9, -10],
  [6.3, -10.2],
]
export const jusidman = corners.flatMap((p, i): Point[] => {
  const at = (offset: number) => corners[(i + offset + corners.length) % corners.length]
  return Array.from({ length: 6 }, (_, j): Point => {
    const t = j / 6
    const axis = (k: 0 | 1) => {
      const a = at(-1)[k],
        b = p[k],
        c = at(1)[k],
        d = at(2)[k]
      return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))
    }
    return [axis(0), axis(1)]
  })
})

// Local X/Z offsets. Both the RUNI plan and OSM way 967371786 show the diagonal rear projection.
export const alpern: Point[] = [
  [-6.1, -4.5],
  [1.5, -4.5],
  [3.35, -6.4],
  [6.15, -3.9],
  [4.2, -1.7],
  [4.3, 6.2],
  [-3.1, 6.4],
  [-6, 3.3],
]

// Thin collision strips preserve the diagonal corners without sealing off the western walk.
function strips(x: number, z: number): Block[] {
  return Array.from({ length: 16 }, (_, j) => {
    const v = -6 + 0.8 * j
    const ends = alpern.flatMap(([a, b], i) => {
      const [c, d] = alpern[(i + 1) % alpern.length]
      if (v < Math.min(b, d) || v >= Math.max(b, d)) return []
      return [a + ((c - a) * (v - b)) / (d - b)]
    })
    const left = Math.min(...ends),
      right = Math.max(...ends)
    return [x + (left + right) / 2, z + v, right - left + 0.25, 0.81]
  })
}

export function footprint([x, z, w, d, , type]: readonly [number, number, number, number, string, string, number]): Block[] {
  if (type === 'alpern') return strips(x, z)
  const main: Block = [x, z, w, d]
  if (type === 'ofer') return [main, [x + w / 2 + 7.15, z - 2.3, 14.3, 10.7], [x + w / 2 + 10.9, z + 7.4, 6.2, 8.7]]
  if (type === 'admin') return [main, [x - 2.95, z + d / 2 + 1.85, 3.2, 3.7], [x + 3.35, z + d / 2 - 1.8, 3.7, 6]]
  if (type === 'arison')
    return [
      [x - 7, z, w - 14, d],
      [x + 12, z - 8.5, 14, 12],
    ]
  if (type === 'dome')
    return [
      [x, z, 23, 9],
      [x, z, 15, 12],
      [x, z, 12, 15],
      [x, z, 8, 17.8],
    ]
  if (type !== 'round') return [main]
  const rows: Block[] = []
  for (let j = -11; j <= 11; j++) {
    const xs = jusidman.filter(([, b]) => Math.abs(b - j) < 1).map(([a]) => a)
    const min = Math.min(...xs),
      max = Math.max(...xs)
    rows.push([x + (min + max) / 2, z + j, max - min + 0.4, 1])
  }
  return rows
}
