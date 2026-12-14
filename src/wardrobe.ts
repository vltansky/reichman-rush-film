import * as T from 'three'
import { texture } from './graphics.ts'

// Use the same woven pattern across the entire flag atlas.
let fabric: T.Texture | undefined
export function weave() {
  if (fabric) return fabric
  let seed = 5237
  const rng = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  fabric = texture(512, 512, (c) => {
    c.fillStyle = '#dedede'
    c.fillRect(0, 0, 512, 512)
    for (let y = 0; y < 512; y++) {
      c.fillStyle = 'rgba(10,12,16,' + rng() * 0.16 + ')'
      c.fillRect(0, y, 512, 1)
      for (let x = 0; x < 512; x += 4) {
        c.fillStyle = 'rgba(255,255,255,' + (0.18 + rng() * 0.79) + ')'
        c.fillRect(x + (y % 4), y, 2, 1)
      }
    }
  })
  fabric.wrapS = fabric.wrapT = T.RepeatWrapping
  fabric.repeat.set(4, 4)
  return fabric
}
