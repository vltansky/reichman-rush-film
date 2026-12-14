import * as T from 'three'
import { skyline } from './src/street.ts'
import { part, cube, batch } from './src/graphics.ts'
import { botany } from './src/landscape.ts'
const box = (root, x, y, z, w, h, d, m) => part(root, cube, m, x, y, z, w, h, d)
// Illustrative horizon beyond the play area. Seeded separately from the real street geometry.
export function surroundings(scene) {
  let seed = 49
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const city = [new T.Group(), new T.Group(), new T.Group(), new T.Group()],
    ground = new T.Group()
  const treePlane = new T.PlaneGeometry()
  const canopy = botany(ground).canopy
  const mats = [2, 3, 4, 6, 9, 12].map((n) => skyline(n))

  box(ground, 0, -0.55, 0, 2400, 0.08, 2400, '#837e53')
  for (let i = -12; i <= 12; i++)
    for (let j = -12; j <= 12; j++) {
      const X = i * 55,
        Z = j * 55
      if (Math.abs(X) < 180 && Math.abs(Z) < 175) continue
      const farm = (X > 140 && Z < 76 && X < 400) || (Z < -170 && Z > -325 && X > -160 && X < 210)
      const park = rand() < 0.09 || farm
      box(ground, X, -0.33, Z, 55, 0.35, 55, '#74716a')
      box(ground, X, -0.16, Z, 49, 0.1, 49, park ? ['#8a9753', '#b1945d', '#c5a674'][(i * i) % 3] : '#999575')
      for (let q = 0; q < 4; q++) {
        const x = X + (q % 2 ? 12 : -12),
          z = Z + (q > 1 ? 12 : -12)
        if (!park && rand() > 0.13) {
          const idx = Math.floor(rand() ** 2 * 6),
            h = [6, 9, 12, 18, 27, 36][idx],
            w = 11 + rand() * 9
          const layer = city[idx > 3 ? 2 + (q % 2) : rand() < 0.68 ? 0 : 1]
          box(layer, x, h / 2 - 0.1, z, w, h, 17, mats[idx])
          box(layer, x, h, z, w + 0.44, 0.53, 17.46, '#decfb6')
          box(layer, x + 1, h + 0.96, z - 1, w * 0.43, 1.6, 6, '#c8bcaa')
        }
        if (Math.hypot(x, z) < 430) {
          const r = rand() * 4 + 3
          for (let m = 0; m < 4; m++)
            part(ground, treePlane, canopy, x - 10, r * 0.78, z, r * 1.8, r * 1.8, 1, 0.12, m * 0.81)
          box(ground, x - 10, r * 0.37, z, 0.49, r * 0.74, 0.5, '#54463e')
        }
      }
    }

  for (const g of [...city, ground]) batch(g, scene)
}
