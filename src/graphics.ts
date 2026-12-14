import * as T from 'three'
export const PI = Math.PI,
  tau = PI * 2
// Stable scenery keeps the same clear lanes across reloads and saved games.
let seed = 465
export function roll() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed / 4294967296
}
export function pick<T>(xs: T[]) {
  return xs[Math.floor(roll() * xs.length)]
}
export const cube = new T.BoxGeometry(),
  ball = new T.SphereGeometry(0.5, 12, 9)
export const cyl = new T.CylinderGeometry(0.5, 0.5, 1, 12),
  cone = new T.CylinderGeometry(0.32, 0.5, 1, 10)
export const disc = new T.CylinderGeometry(0.5, 0.5, 1, 48),
  plane = new T.PlaneGeometry()
const paints = new Map<string, T.Material>()
function paint(c: string) {
  if (!paints.has(c)) paints.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.83 }))
  return paints.get(c)!
}
export function texture(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d')!)
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}
type Shade = string | T.Material
export function part(
  parent: T.Object3D,
  geo: T.BufferGeometry,
  c: Shade,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  rx = 0,
  ry = 0,
  rz = 0,
) {
  const obj = new T.Mesh(geo, typeof c === 'string' ? paint(c) : c)
  obj.position.set(x, y, z)
  obj.scale.set(w, h, d)
  obj.rotation.set(rx, ry, rz, 'YXZ')
  parent.add(obj)
  return obj
}
export function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
  const obj = new T.Group()
  obj.position.set(x, y, z)
  parent.add(obj)
  return obj
}
const shade = new T.MeshBasicMaterial({
  map: texture(64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 1, 32, 32, 32)
    g.addColorStop(0, '#28183994')
    g.addColorStop(1, '#25132800')
    c.fillStyle = g
    c.fillRect(0, 0, 64, 64)
  }),
  transparent: true,
  depthWrite: false,
})
export function shadow(parent: T.Object3D, x: number, z: number, w: number, d = w) {
  return part(parent, plane, shade, x, 0.048, z, w, d, 1, -PI / 2)
}
type StaticMesh = T.Mesh<T.BufferGeometry, T.MeshStandardMaterial | T.MeshBasicMaterial>

function cells(meshes: StaticMesh[]) {
  const { geometry, material } = meshes[0]
  const triangles = ((geometry.index?.count ?? geometry.attributes.position.count) * meshes.length) / 3
  // The renderer culls per instance buffer, separately for the camera, reflections and sun.
  // Keep small sets together to limit draw calls and preserve translucent draw order.
  if (material.transparent || meshes.length < 64 || triangles < 72000) return [meshes]
  const groups = new Map<string, StaticMesh[]>()
  const size = triangles > 125000 ? 56 : 84
  for (const mesh of meshes) {
    const e = mesh.matrixWorld.elements
    const key = Math.floor(e[12] / size) + ',' + Math.floor(e[14] / size)
    let cell = groups.get(key)
    if (!cell) groups.set(key, (cell = []))
    cell.push(mesh)
  }
  return groups.values()
}

const identity = new T.Matrix4()
class Scenery extends T.InstancedMesh {
  override intersectsFrustum(view: T.Frustum | T.FrustumArray) {
    if (!super.intersectsFrustum(view)) return false
    // Campus batches are baked in world coordinates. Keep the original sorting sphere
    // and pad the tighter bounds for shader-driven leaf movement at peak wind.
    if (!this.matrixWorld.equals(identity)) return true
    if (!this.boundingBox) {
      this.computeBoundingBox()
      this.boundingBox!.expandByScalar(1.5)
    }
    return view.intersectsBox(this.boundingBox!)
  }
}

// Bake static transforms into per-shape batches. Moving characters keep independent joints.
export function batch(root: T.Group, parent: T.Object3D) {
  const preserve = (m: T.MeshBasicMaterial | T.MeshStandardMaterial) =>
    !!m.map || m instanceof T.MeshBasicMaterial || m.name === 'anodized' || m.metalness > 0 || m.emissive.getHex() !== 0
  root.updateMatrixWorld(true)
  const batches = new Map<string, StaticMesh[]>()
  root.traverse((m) => {
    if (!(m instanceof T.Mesh)) return
    // Batching plain colors must not erase metal, emissive or fabric properties.
    const key = m.geometry.uuid + (preserve(m.material) ? m.material.uuid : 'solid')
    if (!batches.has(key)) batches.set(key, [])
    batches.get(key)!.push(m)
  })
  for (const members of batches.values())
    for (const ms of cells(members)) {
      const { geometry, material } = ms[0]
      const keep = preserve(material)
      const Batch = parent instanceof T.Scene ? Scenery : T.InstancedMesh
      const obj = new Batch(geometry, keep ? material : paint('#ffffff'), ms.length)
      ms.forEach((m, i) => {
        obj.setMatrixAt(i, m.matrixWorld)
        if (!keep) obj.setColorAt(i, m.material.color)
      })
      obj.matrixAutoUpdate = false
      obj.castShadow = !material.transparent && (geometry !== plane || !!material.alphaTest)
      obj.receiveShadow = true
      parent.add(obj)
    }
}
