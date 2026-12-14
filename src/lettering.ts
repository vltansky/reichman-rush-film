import * as T from 'three'
import { Font } from 'three/examples/jsm/loaders/FontLoader.js'
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js'
import outlines from '../art/letters.json' with { type: 'json' }
import { part } from './graphics.ts'

const font = new Font(outlines)
const badges = new Map<string, TextGeometry>()
const metals = new Map<string, T.MeshStandardMaterial>()
function anodized(color: string) {
  if (!metals.has(color)) {
    const mat = new T.MeshStandardMaterial({ color, metalness: 0.38, roughness: 0.33 })
    mat.name = 'anodized'
    metals.set(color, mat)
  }
  return metals.get(color)!
}
export function lettering(
  parent: T.Object3D,
  label: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  angle = 0,
  color = '#152b42',
) {
  // Heebo outlines use visual glyph order. Reverse Hebrew runs only, preserving the English words.
  const text = label.replace(/[א-ת׳]+(?: [א-ת׳]+)*/g, (s) => [...s].reverse().join(''))
  let geo = badges.get(text)
  if (!geo) {
    geo = new TextGeometry(text, {
      font,
      size: 1,
      depth: 0.106,
      curveSegments: 4,
      bevelEnabled: true,
      bevelSize: 0.006,
      bevelThickness: 0.009,
      bevelSegments: 1,
    })
    geo.center()
    geo.computeBoundingBox()
    badges.set(text, geo)
  }
  const span = geo.boundingBox!.getSize(new T.Vector3())
  const scale = Math.min(h / span.y, w / span.x)
  const d = scale * 0.064
  const obj = part(
    parent,
    geo,
    anodized(color),
    x + Math.sin(angle) * d,
    y,
    z + Math.cos(angle) * d,
    scale,
    scale,
    scale,
    0,
    angle,
  )
  obj.castShadow = obj.receiveShadow = true
  return obj
}
