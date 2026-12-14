import * as T from 'three'
import { PI, texture } from './graphics.ts'

// Original wing pattern for the campus court. Draw once at load time so the field
// uses a single material and doesn't need the source photographs at runtime.
export function courtPaint(w: number, d: number) {
  const map = texture(1024, 1536, (c) => {
    c.scale(1024 / w, 1536 / d)
    c.translate(w / 2, d / 2)
    const ink = '#20232c',
      chalk = '#fcf9ed',
      silver = '#adb5bd'
    c.fillStyle = ink
    c.fillRect(-w / 2, -d / 2, w, d)
    const leaf = (x: number, z: number, size: number, width: number, angle: number, color: string) => {
      c.save()
      c.translate(x, z)
      c.rotate(angle)
      c.fillStyle = color
      c.beginPath()
      c.moveTo(0, 0)
      c.bezierCurveTo(size * 0.3, -width * 0.85, size * 0.64, -width * 0.38, size, 0)
      c.bezierCurveTo(size * 0.74, width * 0.12, size * 0.38, width * 0.92, 0, 0)
      c.fill()
      c.restore()
    }
    const ring = (x: number, z: number, r: number, width: number, start: number, end: number, color: string) => {
      c.strokeStyle = color
      c.lineWidth = width
      c.beginPath()
      c.arc(x, z, r, start, end)
      c.stroke()
    }
    for (const side of [-1, 1]) {
      c.save()
      c.scale(1, side)
      // The two fans meet at half court. Leave the out-of-bounds apron clear.
      c.beginPath()
      c.rect(-7.43, 0, 14.86, 12.38)
      c.clip()
      for (let i = 0; i < 8; i++) {
        const a = 0.31 + i * 0.19
        leaf(-2 + Math.cos(a) * 1.8, Math.sin(a) * 1.8, 12 - i * 0.22, 1.39, a, i % 3 === 0 ? silver : chalk)
        leaf(-2 + Math.cos(a) * 5, Math.sin(a) * 5, 6, 0.43, a, ink)
      }
      ring(-2, 0, 9.23, 0.15, 0.05, 1.94, ink)
      ring(-2, 0, 9.47, 0.09, 0.05, 1.94, ink)
      for (let i = 0; i < 7; i++) {
        const z = i * 1.89 + 0.8
        leaf(-7.85, z, 6.9 - i * 0.37, 1.54, -0.24, i % 2 ? silver : chalk)
        leaf(-7.95, z, 4.1 - i * 0.23, 0.45, -0.24, ink)
      }
      c.fillStyle = ink
      c.beginPath()
      c.arc(0.45, 6.65, 3.51, 0, 2 * PI)
      c.fill()
      ring(0.45, 6.65, 3.18, 0.22, 0.35, 5.85, silver)
      ring(0.45, 6.65, 2.56, 0.62, -1.34, 3.23, chalk)
      ring(0.45, 6.65, 1.65, 0.53, 1.94, 6.89, silver)
      for (let j = 0; j < 4; j++) {
        const a = (j * PI) / 2
        leaf(0.45, 6.65, 1.22, 0.71, a, chalk)
      }
      for (let j = 0; j < 9; j++) {
        c.save()
        c.translate(-2.24 + j * 1.14, 11.33 - 0.55 * Math.sin(j * 0.8))
        c.rotate(PI / 4)
        c.fillStyle = j % 2 ? chalk : silver
        c.fillRect(-0.44, -0.44, 0.88, 0.88)
        c.restore()
      }
      c.restore()
    }
    leaf(-6.95, 0, 14.06, 2.36, 0, ink)
    leaf(-6.74, 0, 13.2, 1.44, 0, chalk)
    leaf(-4.45, 0, 9, 0.44, 0, ink)
    // A fine dark edge keeps the orange stripe visible over both white and black paint.
    for (const [width, color] of [
      [0.154, '#532a1b'],
      [0.103, '#ff932a'],
    ] as const) {
      c.lineWidth = width
      c.strokeStyle = color
      c.strokeRect(-7.43, -12.38, 14.86, 24.76)
      c.beginPath()
      c.moveTo(-7.43, 0)
      c.lineTo(7.43, 0)
      for (const side of [-1, 1]) {
        c.moveTo(-2.32, side * 12.38)
        c.lineTo(-2.32, side * 7.05)
        c.lineTo(2.32, side * 7.05)
        c.lineTo(2.32, side * 12.38)
      }
      c.stroke()
    }
  })
  return new T.MeshStandardMaterial({ map, roughness: 0.87 })
}
