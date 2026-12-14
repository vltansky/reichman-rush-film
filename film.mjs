import { blockout } from './blockout.mjs'
import { flagGlass } from './glass.mjs'
import { surroundings } from './horizon.mjs'
import * as T from 'three'
import { atmosphere } from './src/sunlight.ts'
import { loadSurfaces } from './src/assets.ts'
import { clock, breeze } from './src/day.ts'
import { campus, facadeStudy } from './src/world.ts'
import { free, flagPoles, buildings } from './src/campus.ts'
import { lens, scan } from './src/lens.ts'
import { plates, study, caption, ease, library } from './atlas.mjs'
const V = (...xyz) => new T.Vector3(...xyz)
const cuts = [0, 2.5, 5, 10, 15, 20, 22.5, 25, 27.5, 30]
function camera(t, cam, i) {
  const u = (t - cuts[i]) / (cuts[i + 1] - cuts[i])
  const k = 0.76 * u + 0.24 * ease(0, 1, u)
  const move = (a, b) => V(...a).lerp(V(...b), k)
  let pos,
    at,
    angle = 35,
    sun = 0.32,
    span = 40,
    dusk = 0,
    dir = V(0.48, 0.32, -1.26)
  scan.value = 2
  switch (i) {
    case 4:
      pos = V(3.5, 1.46, 23.9)
      at = V(-8.23, 5.03, 31.18)
      angle = 39
      dir = V(0.85, 0.75, -0.5)
      sun = 0.75
      break
    case 5: {
      // Register the opening projection with the plan at 3.23 screen units per metre.
      const a = ease(-0.12, 1.25, u),
        theta = a * 1.08,
        orbit = 0.49 * a,
        radius = 339 - 161 * a
      at = V(-4 - 9 * a, 3 * a, -20 + 13 * a)
      pos = at
        .clone()
        .add(
          V(
            radius * Math.sin(theta) * Math.sin(orbit),
            radius * Math.cos(theta),
            radius * Math.sin(theta) * Math.cos(orbit) + 0.01,
          ),
        )
      angle = 43
      span = 200
      sun = 0.72
      dir = V(-0.86, 0.95, 0.64)
      scan.value = -0.1 + 1.23 * ease(0.01, 0.64, u)
      break
    }
    case 6:
      pos = move([-87.49, 1.58, -55.42], [-87.69, 2.25, -50.1])
      at = move([-96.48, 3.48, -47.55], [-96.5, 3.61, -43.16])
      angle = 50
      sun = 0.75
      dir = V(0.65, 0.89, -0.47)
      break
    case 7:
      pos = move([0, 1.7, 36.5], [0, 2.2, 17.5])
      at = move([0, 2.48, 23], [0, 2.3, -10])
      angle = 40
      dir = V(-0.32, 0.49, -1.02)
      break
    case 8:
      pos = move([63, 106, 135], [83, 129, 149])
      at = move([-15, 6, -8], [-12, 7, -15])
      angle = 42
      span = 206
      sun = 0.14
      dusk = 0.23 + 0.36 * k
      dir = V(-0.96, 0.34 - 0.12 * k, -0.83)
      break
  }
  cam.position.copy(pos)
  cam.lookAt(at)
  cam.fov = angle
  cam.updateProjectionMatrix()
  return { at, dir: dir.normalize(), sun, span, dusk }
}
window.init = async (W, H, files) => {
  await Promise.all([
    loadSurfaces(files),
    document.fonts.load('30px Barlow'),
    document.fonts.load('30px Narrow'),
    document.fonts.load('30px Anton'),
    document.fonts.load('30px Yellowtail'),
  ])
  const r = new T.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true })
  r.setSize(W, H)
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(37, W / H, 0.17, 950)
  const { update, sun } = atmosphere(scene, r)
  sun.shadow.mapSize.setScalar(W >= 1800 ? 4096 : 2048)
  sun.shadow.camera.far = 850
  sun.shadow.radius = 2.4
  // Capture reflections before the first frame, with no character modules loaded.
  update(cam, 0)
  const world = campus(scene, r)
  surroundings(scene)
  const sky = scene.children.find((o) => o.material?.uniforms?.solar)
  const ambient = scene.children.find((o) => o.isHemisphereLight)
  const show = lens(r)
  const draft = blockout(r)
  const glass = flagGlass(scene, W)
  breeze.value = 0.36
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const c = canvas.getContext('2d', { alpha: false })
  let photos
  window.plates = async (data) => {
    photos = await plates(data)
  }
  const blocked = []
  for (let j = 0; j <= 156; j++) {
    const z = 49 - j * 0.5
    if (!free([0, z], 0.45)) blocked.push(z)
  }
  if (blocked.length || flagPoles.length !== 60 || buildings.length !== 33)
    throw Error('Campus check failed at ' + blocked.join(','))
  console.log('Browser model verified: 157 clear samples, 33 building sections and 60 flags')
  function draw(i, t) {
    c.save()
    c.scale(W / 2048, H / 864)
    if (i <= 3) study(c, t, photos, i, draft)
    else {
      const p = camera(t, cam, i)
      clock.value = t
      update(cam, p.dusk, 0, 0, p.sun)
      sky.scale.setScalar(2)
      sky.material.uniforms.solar.value.copy(p.dir)
      sun.target.position.copy(p.at)
      sun.position.copy(p.at).addScaledVector(p.dir, 400)
      const s = p.span
      Object.assign(sun.shadow.camera, { left: -s, right: s, top: s, bottom: -s })
      sun.shadow.camera.updateProjectionMatrix()
      sun.shadow.normalBias = s < 60 ? 0.021 : 0.082
      sun.shadow.bias = -0.000025
      sun.intensity = (i === 6 ? 5.55 : i === 5 ? 5.7 : 7.45 + 0.9 * p.sun) * (1 - 0.96 * p.dusk)
      ambient.intensity = 0.87 - 0.16 * p.dusk
      scene.fog.density = 0.0063 - 0.00495 * ease(46, 97, s)
      scene.fog.color.set(0xffe2c1).lerp(new T.Color(0xabc5de), p.sun).lerp(new T.Color(0x4c436a), p.dusk)
      scene.environmentIntensity = 0.42 - 0.26 * p.dusk
      glass.visible = i === 6
      world(p.dusk, t, cam)
      const view = (early) => {
        facadeStudy.draft.visible = early
        facadeStudy.final.visible = !early
        show(scene, cam, sun, p.dusk)
        return r.domElement
      }
      if (i === 4) library(c, t, photos, view)
      else {
        c.drawImage(view(false), 0, 0, 2048, 864)
        const dir = cam.getWorldDirection(V())
        caption(c, t, i, photos, [cam.position.x, cam.position.z], Math.atan2(-dir.x, -dir.z))
      }
    }
    c.restore()
  }
  // The last blockout frame and the overlay share the same scale and origin.
  const tail = document.createElement('canvas')
  tail.width = W
  tail.height = H
  window.frame = (t) => {
    const i = cuts.findLastIndex((a) => t >= a)
    const fade = [0, 0, 0.21, 0.29, 0, 0, 0, 0, 0.17][i]
    const blend = t - cuts[i] < fade
    if (blend) {
      draw(i - 1, i === 3 ? cuts[i] - 0.001 : t)
      tail.getContext('2d').drawImage(canvas, 0, 0)
    }
    draw(i, t)
    if (blend) {
      c.globalAlpha = 1 - ease(0, fade, t - cuts[i])
      c.drawImage(tail, 0, 0)
    }
    c.globalAlpha = 1 - ease(0, 0.27, t) + ease(29.48, 29.96, t)
    c.fillStyle = '#080e1a'
    c.fillRect(0, 0, W, H)
    c.globalAlpha = 1
    return canvas.toDataURL('image/jpeg', 0.96)
  }
}
