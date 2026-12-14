import * as T from 'three'
const cols = 22,
  rows = 13,
  stride = cols + 1
const width = 1.86,
  height = 1.16
// Index pairs and rest lengths are identical for the entire avenue.
function constraints() {
  const links: number[] = []
  for (let y = 0; y <= rows; y++)
    for (let x = 0; x <= cols; x++) {
      const here = y * stride + x
      function link(u: number, v: number, k: number) {
        if (x + u > cols || y + v > rows || y + v < 0) return
        links.push(
          3 * here,
          3 * (here + u + v * stride),
          Math.hypot((u * width) / cols, (v * height) / rows),
          x === 0 ? 0 : k * 0.5,
          x === 0 ? k : k * 0.5,
        )
      }
      link(1, 0, 1)
      if (x) link(0, 1, 1)
      link(1, 1, 0.48)
      link(1, -1, 0.48)
      link(2, 0, 0.19)
      if (x) link(0, 2, 0.24)
    }
  return Float32Array.from(links)
}
const links = constraints()
export function cloth(phase: number) {
  const geometry = new T.PlaneGeometry(width, height, cols, rows)
  geometry.translate(width / 2, 0, 0)
  const position = geometry.attributes.position
  const p = position.array as Float32Array
  const old = p.slice()
  // A finite bound includes a folded or fully extended fly without per-frame bound reconstruction.
  geometry.boundingSphere = new T.Sphere(new T.Vector3(), 2.8)
  function step(t: number, wind: number) {
    const gust = wind * (0.89 + 0.26 * Math.sin(t * 2.3 + phase) + 0.21 * Math.sin(t * 4.33 - phase))
    for (let j = 0; j <= rows; j++) {
      const v = j / rows
      for (let i = 1; i <= cols; i++) {
        const q = (stride * j + i) * 3,
          u = i / cols
        const x = p[q],
          y = p[q + 1],
          z = p[q + 2]
        const a = t * 7.1 - u * 9.8 + phase + v * 1.8
        const pressure =
          gust *
          (16 * Math.sin(a) +
            16 * Math.sin(a * 1.72 - v * 4.8) +
            6 * Math.sin(t * 2.9 + phase) +
            26 * Math.sin(a * 2.35 + v * 4.2) * u)
        p[q] = x + 0.978 * (x - old[q]) + (gust * 17) / 3600
        p[q + 1] = y + 0.975 * (y - old[q + 1]) + (-9.81 + gust * (3 + 3.9 * Math.sin(a + v))) / 3600
        p[q + 2] = z + 0.965 * (z - old[q + 2]) + pressure / 3600
        old[q] = x
        old[q + 1] = y
        old[q + 2] = z
      }
    }
    // Links for each vertex are contiguous. Round each correction exactly as a Float32Array
    // write would, or tiny differences accumulate into different folds over time.
    for (let k = 0; k < 5; k++)
      for (let i = 0; i < links.length;) {
        const a = links[i] | 0
        let ax = p[a],
          ay = p[a + 1],
          az = p[a + 2]
        do {
          const b = links[i + 1] | 0
          const x = p[b] - ax,
            y = p[b + 1] - ay,
            z = p[b + 2] - az
          const delta = 1 - links[i + 2] / Math.sqrt(x * x + y * y + z * z + 1e-10)
          const left = links[i + 3] * delta,
            right = links[i + 4] * delta
          ax = Math.fround(ax + x * left)
          ay = Math.fround(ay + y * left)
          az = Math.fround(az + z * left)
          p[b] -= x * right
          p[b + 1] -= y * right
          p[b + 2] -= z * right
          i += 5
        } while (i < links.length && links[i] === a)
        p[a] = ax
        p[a + 1] = ay
        p[a + 2] = az
      }
  }
  function refresh() {
    position.needsUpdate = true
    geometry.computeVertexNormals()
  }
  return { geometry, step, refresh }
}
