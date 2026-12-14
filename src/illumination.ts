import * as T from 'three'
import type { skyAt } from './day.ts'

export function roomLight({ dusk, dark, rain, noon }: ReturnType<typeof skyAt>) {
  const daylight = (1 - dusk) * (1 - dark)
  return {
    sun: daylight * (1 - 0.94 * rain) * (8.3 + 0.9 * noon),
    elevation: 0.27 + 0.52 * noon,
    sky: (2.65 + noon * 0.75) * daylight * (1 - 0.45 * rain) + 0.29 * (1 - dark) + 0.065,
    lamp: 2.1 + 12.5 * dusk + 3.2 * rain,
  }
}

type Source = { x: number; y: number; z: number; power: number; distance: number }
export function localLights(scene: T.Scene, limit: number) {
  // A fixed light count avoids shader recompilation as the player moves between rows of lamps.
  const lights = Array.from({ length: limit }, () => {
    const light = new T.PointLight(0xffbd72, 0, 10.5, 2)
    scene.add(light)
    return light
  })
  const sources: Source[] = []
  function add(x: number, y: number, z: number, power: number) {
    sources.push({ x, y, z, power, distance: 0 })
  }
  function update(x: number, z: number, strength: number) {
    if (strength <= 0) {
      for (const light of lights) light.intensity = 0
      return
    }
    for (const s of sources) s.distance = Math.hypot(x - s.x, z - s.z)
    sources.sort((a, b) => a.distance - b.distance)
    // Fade to zero before a slot changes hands, including ties on the centre of the avenue.
    const edge = Math.min(24, sources[limit]?.distance ?? Infinity)
    for (const [i, light] of lights.entries()) {
      const s = sources[i]
      if (!s) continue
      light.position.set(s.x, s.y, s.z)
      light.intensity = s.power * strength * T.MathUtils.smoothstep(edge - s.distance, 0, 3)
    }
  }
  return { add, update }
}
