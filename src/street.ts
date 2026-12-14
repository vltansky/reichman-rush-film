import { localLights } from './illumination.ts'
import * as T from 'three'
import { part, texture, PI, plane } from './graphics.ts'

export function skyline(floors: number) {
  // Align balcony slabs and window bands regardless of the building height.
  const map = texture(512, 64 * floors, (c) => {
    c.fillStyle = '#c8bfb1'
    c.fillRect(0, 0, 512, 64 * floors)
    for (let r = 0; r < floors; r++) {
      const y = r * 64
      c.fillStyle = '#736f6d'
      c.fillRect(0, y, 512, 8)
      for (let i = 0; i < 8; i++) {
        const k = 64 * i,
          gray = 42 + Math.round(40 * Math.sin(i * 78 + r * 31))
        c.fillStyle = 'rgb(' + (gray + 45) + ',' + (gray + 69) + ',' + (gray + 77) + ')'
        c.fillRect(k + 6, y + 9, 49, 41)
        c.fillStyle = '#c9c4b6'
        c.fillRect(k + 27, y + 8, 4, 42)
        c.fillStyle = '#605e59'
        c.fillRect(k, y + 31, 64, 2)
      }
      c.fillStyle = '#f8ead6'
      c.fillRect(0, y + 49, 512, 14)
      c.fillStyle = '#d2c9bf'
      c.fillRect(213, y, 54, 64)
    }
  })
  return new T.MeshStandardMaterial({ map })
}
export function lamps(scene: T.Scene, phone: boolean) {
  const poolLights = localLights(scene, phone ? 4 : 6)
  // Match the two rows of recessed lights in the Arabov canopy, grouped along its width.
  for (const side of [-1, 1]) {
    poolLights.add(side * 7.2, 3.72, 45.5, 16)
    poolLights.add(side * 2.7, 3.84, 43.5, 34)
  }
  const focus = new T.Vector3()
  const falloff = texture(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, '#ffdb95')
    g.addColorStop(0.28, '#ffaf5a70')
    g.addColorStop(0.7, '#ff7e2624')
    g.addColorStop(1, '#ff652000')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
  const glow = new T.SpriteMaterial({ map: falloff, transparent: true, depthWrite: false, blending: T.AdditiveBlending })
  const pool = new T.MeshBasicMaterial({ map: falloff, transparent: true, depthWrite: false, blending: T.AdditiveBlending })
  const bulb = new T.MeshStandardMaterial({
    map: texture(1, 1, (c) => {
      c.fillStyle = 'white'
      c.fillRect(0, 0, 1, 1)
    }),
    color: 0xe8e2d3,
    roughness: 0.37,
    emissive: 0xffc76c,
  })
  const lights = new T.Group()
  scene.add(lights)
  function place(x: number, z: number) {
    poolLights.add(x, 3.4, z, 39)
    const s = new T.Sprite(glow)
    s.position.set(x, 3.4, z)
    s.scale.setScalar(2.2)
    lights.add(s)
    part(lights, plane, pool, x, 0.025, z, 10, 10, 1, -PI / 2)
  }
  function update(n: number, camera?: T.Camera) {
    if (camera) {
      camera.getWorldDirection(focus).multiplyScalar(6).add(camera.position)
      poolLights.update(focus.x, focus.z, n)
    }
    lights.visible = n > 0.04
    glow.opacity = n * 0.45
    pool.opacity = n * 0.12
    bulb.emissiveIntensity = 0.105 + 3.2 * n
  }
  return { place, bulb, update }
}
export function frond() {
  const v: number[] = []
  function face(a: number[], b: number[], c: number[]) {
    v.push(...a, ...b, ...c, ...c, ...b, ...a)
  }
  const y = (t: number) => 0.54 * t - 0.81 * t * t
  for (let i = 0; i < 38; i++) {
    const t = i / 38,
      u = (i + 1) / 38
    const w = 0.125 * Math.sin(0.21 + t * 2.84)
    for (const s of [-1, 1]) {
      const edge = [w * s, y(t + 0.086) - 0.061 - 0.021 * Math.sin(22 * i + s), t + 0.11]
      const a = [0, y(t), t],
        b = [0, y(u), u]
      face(a, edge, b)
      face(a, b, [s * 0.008, y(t) - 0.007, t])
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3))
  g.computeVertexNormals()
  return g
}
