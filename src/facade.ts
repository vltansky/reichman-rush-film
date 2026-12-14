import * as T from 'three'
import { texture } from './graphics.ts'

// Reuse five glass textures across campus. Keeping this deterministic and separate from
// the placement seed lets the artwork change without moving trees into the race route.
export function glazing() {
  return ['#4485a1', '#3b7988', '#6fa8b6', '#2d657f', '#8db1ae'].map((tint, i) => {
    const map = texture(256, 256, (c) => {
      const sky = c.createLinearGradient(0, 0, 0, 256)
      sky.addColorStop(0, tint)
      sky.addColorStop(0.52, '#87b1b9')
      sky.addColorStop(0.63, '#ddad90')
      sky.addColorStop(1, '#184059')
      c.fillStyle = sky
      c.fillRect(0, 0, 256, 256)
      c.fillStyle = '#142e42a0'
      for (let j = 0; j < 10; j++) {
        const y = 145 + Math.sin(2.34 * (j + i)) * 28
        c.fillRect(28 * j, y, 29, 256 - y)
        c.fillStyle = '#c4cfbc66'
        for (let k = 0; k < 3; k++) c.fillRect(28 * j + 3, y + 12 * k + 6, 17, 5)
        c.fillStyle = '#142e42a0'
      }
      c.fillStyle = '#162e3fa8'
      c.fillRect(0, 0, 256, 256)
      c.fillStyle = '#fff3cf94'
      c.fillRect(87, 23, 78, 4)
      c.fillStyle = '#131f30'
      c.fillRect(0, 240, 256, 16)
      c.fillStyle = '#c8efff25'
      c.beginPath()
      c.moveTo(142, 0)
      c.lineTo(219, 0)
      c.lineTo(66, 256)
      c.lineTo(-9, 256)
      c.fill()
      c.strokeStyle = '#1e2f3f'
      c.lineWidth = 7
      c.strokeRect(0, 0, 256, 256)
    })
    return new T.MeshStandardMaterial({
      map,
      roughness: 0.27,
      emissiveMap: map,
      emissive: 0xffddaa,
      emissiveIntensity: 0.14,
    })
  })
}
export function masonry() {
  const map = texture(1024, 512, (c) => {
    c.fillStyle = '#bba593'
    c.fillRect(0, 0, 1024, 512)
    for (let i = 0; i < 16; i++)
      for (let j = -1; j < 16; j++) {
        c.fillStyle = ['#f5dcc3', '#ecd2b6', '#efd4bb', '#fbe1c4'][Math.floor((Math.sin(i * 67 + j * 85) + 1) * 1.98)]
        c.fillRect(j * 64 + (i % 2) * 32, i * 32, 63, 31)
      }
  })
  return new T.MeshStandardMaterial({ map })
}
