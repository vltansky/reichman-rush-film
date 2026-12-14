import * as T from 'three'
import study from './evidence/models.json' with { type: 'json' }
import { ease, drawStreets } from './atlas.mjs'
import { paths } from './src/campus.ts'

// The first models in the archived comparison were simple blocks and two round halls.
// Draw them independently so the game scene cannot leak into the first pass.
export function blockout(r) {
  const scene = new T.Scene()
  scene.background = new T.Color('#0b1422')
  const camera = new T.OrthographicCamera(-1024, 1024, 432, -432, 0.1, 1800)
  const sheet = document.createElement('canvas')
  sheet.width = 4096
  sheet.height = 4096
  const ctx = sheet.getContext('2d')
  ctx.fillStyle = '#111f30'
  ctx.fillRect(0, 0, 4096, 4096)
  ctx.translate(2048, 2048)
  ctx.scale(4, 4)
  for (let k = -510; k < 510; k += 10) {
    ctx.fillStyle = '#e7faff0d'
    ctx.fillRect(k, -512, 0.24, 1024)
    ctx.fillRect(-512, k, 1024, 0.24)
  }
  drawStreets(ctx, 3.24, 0.58)
  for (const [x, z, w, d] of paths) {
    ctx.fillStyle = '#96bbc439'
    ctx.fillRect(x - w / 2, z - d / 2, w, d)
  }
  const tex = new T.CanvasTexture(sheet)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 8
  const ground = new T.Mesh(new T.PlaneGeometry(1024, 1024), new T.MeshBasicMaterial({ map: tex }))
  ground.rotation.x = -Math.PI / 2
  scene.add(ground)
  const mat = (color) => new T.MeshStandardMaterial({ color, roughness: 0.8 })
  const stone = mat('#c2e1ea'),
    glass = mat('#37778b'),
    top = mat('#fbfaff')
  const blocks = study.old.map(([x, z, w, d, , type, levels], i) => {
    const building = new T.Group()
    building.position.set(x, 0, z)
    const round = type === 'round' || type === 'dome'
    const shape = round ? new T.CylinderGeometry(0.5, 0.5, 1, 48) : new T.BoxGeometry()
    const slab = (y, height, m, pad = 0) => {
      const floor = new T.Mesh(shape, m)
      floor.position.y = y
      const width = w + pad, depth = d + pad
      floor.scale.set(width, height, depth)
      building.add(floor)
    }
    for (let j = 0; j < levels; j++) {
      slab(1.8 + j * 3.6, 3.58, stone)
      slab(2.04 + j * 3.6, 1.82, glass, 0.09)
    }
    slab(levels * 3.6 + 0.15, 0.31, top, 0.34)
    const edge = new T.LineSegments(new T.EdgesGeometry(shape, 27), new T.LineBasicMaterial({ color: '#ffdf51' }))
    edge.position.y = levels * 1.8 + 0.19
    edge.scale.set(w + 0.5, levels * 3.6 + 0.5, d + 0.5)
    building.add(edge)
    scene.add(building)
    const shadow = new T.Mesh(
      round ? new T.CircleGeometry(0.5, 48) : new T.PlaneGeometry(1, 1),
      new T.MeshBasicMaterial({ color: 0x020715, transparent: true, opacity: 0.62 }),
    )
    shadow.rotation.x = -Math.PI / 2
    shadow.scale.set(w, d, 1)
    scene.add(shadow)
    return { building, shadow, levels, x, z, delay: (z + 135) * 0.007 + (x + 125) * 0.0016 + (i % 3) * 0.068 }
  })
  const sun = new T.DirectionalLight(0xffe9c2, 2.3)
  sun.position.set(-1, 1.65, 0.67)
  scene.add(sun, new T.HemisphereLight(0xebf5ff, 0x84abce, 1.72))
  return (t) => {
    let count = 0
    const a = ease(5, 7.74, t) * (1 - ease(8.24, 10, t)),
      tilt = 0.96 * a,
      yaw = -0.46 * a
    const scale = 3.24 + 0.82 * a
    const shift = (364 - 92 * a) / scale
    camera.left = -1024 / scale - shift
    camera.right = 1024 / scale - shift
    camera.top = 432 / scale
    camera.bottom = -432 / scale
    camera.updateProjectionMatrix()
    const target = new T.Vector3(-4, 0, -20)
    camera.position
      .copy(target)
      .add(
        new T.Vector3(
          Math.sin(tilt) * Math.sin(yaw),
          Math.cos(tilt),
          Math.sin(tilt) * Math.cos(yaw) + 0.00001,
        ).multiplyScalar(660),
      )
    camera.lookAt(target)
    for (const { building, shadow, delay, levels, x, z } of blocks) {
      const k = ease(5.32 + delay, 6.82 + delay, t)
      if (k > 0.3) count++
      building.visible = shadow.visible = k > 0
      building.scale.y = Math.max(0.005, k)
      shadow.position.set(x + k * levels * 0.99, 0.04, z - k * levels * 0.72)
    }
    r.render(scene, camera)
    return [r.domElement, count]
  }
}
