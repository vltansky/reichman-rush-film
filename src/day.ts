import { dist, type Point } from './campus.ts'

export const sprintGates: Point[] = [
  [0, 4],
  [0, -17],
  [0, -36],
  [0, -52],
]
export function sprintStep(step: number, elapsed: number, p: Point) {
  return elapsed >= 0 && elapsed <= 90 && sprintGates[step] && dist(p, sprintGates[step]) < 4.6 ? step + 1 : step
}
export function voiceRange(a: number, b: number, d: number) {
  return a === b ? Math.min(1, Math.max(0, (12 - d) / 9)) ** 2 : 0
}
export function skyAt(time: number, mode: number, weather: number) {
  const t = [time % 300, 0, 77, 145, 223, 265][mode] ?? 0
  const blend = (a: number, b: number, u = t) => {
    const x = Math.max(0, Math.min(1, (u - a) / (b - a)))
    return x * x * (3 - 2 * x)
  }
  const dawn = blend(175, 230) - blend(230, 268)
  return {
    dusk: blend(24, 78) - blend(185, 231),
    dark: blend(80, 127) - blend(175, 209),
    dawn,
    noon: blend(228, 262) - blend(263, 300),
    rain: weather === 0 ? blend(137, 162, time % 300) - blend(177, 207, time % 300) : +(weather === 2),
  }
}
export const breeze = { value: 1 },
  clock = { value: 0 },
  wet = { value: 0 }
export const outfits = ['#ece9da', '#e05f44', '#1b3e67', '#47c0ab', '#9f76c8', '#24232f']
export const day = {
  mode: 0,
  weather: 0,
  outfit: 5,
  action: 0,
  until: 0,
  space: 0,
  visit: 0,
  decor: 0,
  paint: 0,
  rep: 0,
  start: 0,
  gate: 0,
  finish: 0,
  party: false,
  coop: 0,
}
