import { showers, sway } from './rain.ts'
import { lettering } from './lettering.ts'
import { flags } from './flags.ts'
import { arabov, administration, adelson } from './architecture.ts'
import { residences, residenceGarden } from './residences.ts'
import { gardens, directions, forecourt } from './gardens.ts'
import { footprint } from './footprints.ts'
import { libraryFacade, diningHall, foodCounter } from './campusCourts.ts'
import { landmark } from './landmarks.ts'
import { athletics, office } from './athletics.ts'
import { avenue } from './avenue.ts'
import { windows, courtyard } from './reflections.ts'
import { outskirts } from './outskirts.ts'
import { lamps, frond } from './street.ts'
import { surface } from './assets.ts'
import { botany, groundMaterial } from './landscape.ts'
import { glazing, masonry } from './facade.ts'
import * as T from 'three'
import {
  athleticsCourt,
  courtWing,
  dormCourt,
  dormWalks,
  libraryCourt,
  diningDeck,
  buildings,
  paths,
  streets,
  obstacles,
  stops,
  records,
  free,
  inside,
  dist,
  type Point,
} from './campus.ts'
import { PI, part, texture, batch, shadow, cube, ball, cyl, cone, plane, roll, pick } from './graphics.ts'
const stone = '#f7e6ce',
  white = '#fffbef',
  steel = '#3c4144',
  wood = '#ae5c37'
function terrain(scene: T.Scene, size: number) {
  const map = texture(size, size, (c) => {
    c.scale(size / 320, size / 320)
    c.translate(160, 160)
    c.fillStyle = '#8db650'
    c.fillRect(-160, -160, 320, 320)
    for (let i = 0; i < 46000; i++) {
      c.fillStyle = pick(['#537d3122', '#dbde6425', '#567d4918'])
      c.fillRect(roll() * 320 - 160, roll() * 320 - 160, roll() * 2, roll() * 0.65)
    }
    for (const [x, z, w, d] of streets) {
      c.fillStyle = '#72747b'
      c.fillRect(x - w / 2, z - d / 2, w, d)
      c.fillStyle = '#f6e1bb'
      if (w > d && d < 15) for (let i = x - w / 2; i < x + w / 2 - 2; i += 6) c.fillRect(i, z, 2, 0.14)
      if (d > w) for (let i = z - d / 2; i < z + d / 2 - 2; i += 6) c.fillRect(x, i, 0.14, 2)
    }
    for (let i = 64; i <= 118; i += 3) c.fillRect(i, 17, 0.1, 8)
    const foundations = buildings.flatMap(footprint)
    for (const [x, z, w, d] of foundations) {
      c.fillStyle = '#cbbbaa'
      c.fillRect(x - w / 2 - 2, z - d / 2 - 2, w + 4, d + 4)
    }
    // The extra paving uses a fixed tint so its length cannot reseed unrelated tree and window placement.
    const walks = new Set(dormWalks)
    for (const path of paths) {
      const [x, z, w, d] = path
      if (walks.has(path)) {
        c.fillStyle = '#dfc6a7'
        c.fillRect(x - w / 2, z - d / 2, w, d)
        continue
      }
      c.fillStyle = '#ffe4c3'
      c.fillRect(x - w / 2 - 0.24, z - d / 2 - 0.24, w + 0.48, d + 0.48)
      c.fillStyle = '#cba38c'
      c.fillRect(x - w / 2, z - d / 2, w, d)
      for (let j = 0; j < d; j += 0.6)
        for (let k = 0; k < w; k += 1.2) {
          c.fillStyle = pick(['#dfb699', '#e8c4a4', '#ebc9a7', '#e6bba1', '#edd0af'])
          c.fillRect(x - w / 2 + k, z - d / 2 + j, Math.min(w - k, 1.15), Math.min(d - j, 0.55))
        }
    }
    const [wingX, wingZ, wingW, wingD] = courtWing
    c.fillStyle = '#d9c3ae'
    c.fillRect(wingX - wingW / 2 - 0.5, wingZ - wingD / 2 - 0.8, wingW + 1.85, wingD + 1.6)
    // A pale stone apron separates the gate and the plaza from the brick avenue.
    for (const [x, z, w, d] of [
      [-15, 41.25, 30, 6.25],
      [8, -43, 25, 18],
    ]) {
      c.fillStyle = '#bc9073'
      c.fillRect(x, z, w, d)
      for (let i = 0; i < w; i += 2)
        for (let j = 0; j < d; j++) {
          c.fillStyle = (i + 3 * j) % 5 === 0 ? '#e6caaa' : '#f5d3ad'
          c.fillRect(x + i, z + j, Math.min(w - i, 1.96), Math.min(d - j, 0.96))
        }
    }
    // Grass flanks the red brick walk. A continuous paved channel remains along both record routes.
    c.fillStyle = '#83ab54'
    c.fillRect(8.4, -43.7, 19.3, 5.15)
    c.fillRect(8.4, -29.1, 19.3, 5.05)
    // The shaded approach has a smooth central lane with brick walks on both sides.
    c.fillStyle = '#77797d'
    c.fillRect(-2.91, -38, 5.82, 42)
    // Split the flag lawn at the crosswalk aligned with the two school offices.
    c.fillStyle = '#7da244'
    c.fillRect(-94.48, -54.2, 2.34, 24.16)
    c.fillRect(-94.48, -27.78, 2.34, 10.5)
    // Keep the through lanes and parking shoulders continuous where pedestrian paths cross.
    c.fillStyle = '#72747b'
    c.fillRect(-15, 47.5, 140, 7)
    for (const [x, z, w, d] of foundations) {
      c.shadowColor = '#51393da3'
      c.shadowBlur = 35
      c.fillStyle = '#706462'
      c.fillRect(x - w / 2, z - d / 2, w, d)
    }
  })
  const ground = part(scene, plane, groundMaterial(map), 0, 0, 0, 320, 320, 1, -PI / 2)
  ground.receiveShadow = true
  return map
}
// Keep the two versions separate from shared batches so both use the same camera, sun and neighbors.
export const facadeStudy = { draft: new T.Group(), final: new T.Group() }
export function campus(scene: T.Scene, renderer?: T.WebGLRenderer, phone = false) {
  const mask = terrain(scene, phone ? 2048 : 4096)
  const root = new T.Group()
  const flora = botany(root)
  const panes = glazing(),
    tiles = masonry()
  const glasswork = windows(panes)
  const box = (x: number, y: number, z: number, w: number, h: number, d: number, c: string | T.Material, ry = 0) =>
    part(root, cube, c, x, y, z, w, h, d, 0, ry)
  const pole = (x: number, y: number, z: number, w: number, h: number, c: string) => part(root, cyl, c, x, y, z, w, h, w)
  function solid(x: number, z: number, w: number, d = w) {
    obstacles.push([x, z, w, d])
  }
  function palm(x: number, z: number, h: number) {
    solid(x, z, 0.51)
    shadow(root, x, z, 2.7)
    part(root, cone, flora.palmTrunk, x, h / 2, z, 0.51, h, 0.51)
    for (let i = 0; i < 22; i++) {
      const l = 3.25 + roll() * 1.6
      part(
        root,
        leaf,
        pick(['#31452b', '#516325', '#354931', '#64773b']),
        x,
        h,
        z,
        l,
        l,
        l,
        (i / 22 - 0.72) * 1.6 + roll() * 0.15,
        i * 2.4,
      )
    }
  }
  const leaf = frond()
  function tree(x: number, z: number, s: number) {
    solid(x, z, 0.66)
    flora.tree(x, z, s)
    // Reserve the legacy random draws to keep obstacle positions stable for existing saves.
    for (let i = 0; i < 45; i++) roll()
  }
  const lights = lamps(scene, phone)
  const stucco = new T.MeshStandardMaterial({ map: surface('plastered_wall_02-Diffuse'), color: 0xfff3e5 })
  stucco.map!.repeat.set(3, 1)
  function twinLamp(x: number, z: number) {
    const paint = '#1d493e'
    pole(x, 1.75, z, 0.115, 3.5, paint)
    pole(x, 0.37, z, 0.21, 0.74, paint)
    lights.place(x, z)
    for (const s of [-1, 1]) {
      for (let j = 0; j < 10; j++) {
        const a = (PI * (j + 0.5)) / 10
        part(
          root,
          cyl,
          paint,
          x + s * 0.44 * (1 - Math.cos(a)),
          3.48 + 0.44 * Math.sin(a),
          z,
          0.069,
          0.151,
          0.069,
          0,
          0,
          -s * a,
        )
      }
      part(root, cone, paint, x + s * 0.88, 3.43, z, 0.48, 0.19, 0.48)
      part(root, ball, lights.bulb, x + s * 0.88, 3.29, z, 0.35, 0.24, 0.35)
    }
  }
  function lamp(x: number, z: number) {
    pole(x, 1.68, z, 0.105, 3.36, steel)
    pole(x, 0.27, z, 0.24, 0.54, steel)
    for (const [y, r, h] of [
      [0.06, 0.31, 0.11],
      [0.14, 0.285, 0.06],
      [0.56, 0.203, 0.08],
      [3.09, 0.19, 0.15],
      [3.16, 0.38, 0.08],
      [3.188, 0.43, 0.04],
      [3.63, 0.4, 0.04],
      [3.73, 0.12, 0.13],
    ])
      pole(x, y, z, r, h, steel)
    lights.place(x, z)
    part(root, ball, lights.bulb, x, 3.4, z, 0.55, 0.55, 0.55)
    pole(x, 3.67, z, 0.38, 0.08, steel)
  }
  function flower(x: number, z: number) {
    if ((x > 0 || Math.abs(z - 16) > 2.5) && Math.abs(z - 27) > 3 && (Math.abs(x) > 9 || z < 4 || z > 10))
      flora.flowers(x, z)
    for (let i = 0; i < 30; i++) roll()
  }
  function bench(x: number, z: number, s: number) {
    solid(x, z, 0.6, 2.3)
    shadow(root, x, z, 1.8, 3.6)
    for (const t of [-1, 1]) {
      box(x, 0.23, z + t * 0.89, 0.56, 0.46, 0.11, steel)
      box(x + s * 0.23, 0.66, z + t * 0.89, 0.08, 0.85, 0.09, steel)
    }
    for (let i = 0; i < 3; i++) {
      box(x + i * 0.18 - 0.18, 0.48, z, 0.163, 0.08, 2.4, wood)
      box(x + 0.2 * s, 0.69 + i * 0.16, z, 0.08, 0.14, 2.4, wood)
    }
  }
  for (const building of buildings) {
    const [x, z, w, d, title, type, n] = building
    const h = n * 3.65 + 0.7
    if (
      type === 'psychology' ||
      type === 'arison' ||
      type === 'lauder' ||
      type === 'round' ||
      type === 'dome' ||
      type === 'hangar' ||
      type === 'alpern'
    ) {
      landmark(root, building, panes, stucco, tiles)
      continue
    }
    if (type === 'office') {
      office(root, building, panes, stucco)
      continue
    }
    if (type === 'admin') {
      administration(root, building, panes, tiles)
      continue
    }
    if (type === 'tower') {
      residences(root, building, panes)
      continue
    }
    if (type === 'adelson') {
      adelson(root, building, panes)
      continue
    }
    if (type === 'reading') {
      const early = new T.Group(),
        late = new T.Group()
      landmark(early, building, panes, stucco, tiles)
      libraryFacade(late, building, panes, tiles, stucco, flora)
      batch(early, facadeStudy.draft)
      batch(late, facadeStudy.final)
      facadeStudy.draft.visible = false
      scene.add(facadeStudy.draft, facadeStudy.final)
      continue
    }
    if (type === 'counter') {
      foodCounter(root, building, panes, stucco)
      continue
    }
    if (type === 'cafe') {
      diningHall(root, building, panes, flora)
      // Preserve the twenty glazing picks of the previous shell so other buildings retain their window tint.
      for (let i = 0; i < 20; i++) roll()
      continue
    }
    const red = type === 'red'
    box(x, h / 2, z, w, h, d, type === 'library' || type === 'stone' ? tiles : stucco)
    // Use the same return dimensions for the visible shells, terrain mask and navigation.
    if (type === 'ofer') {
      for (const [a, b, width, depth] of footprint(building).slice(1)) {
        box(a, h / 2, b, width, h, depth, stucco)
        box(a, h + 0.05, b, width + 0.2, 0.24, depth + 0.2, white)
        for (let level = 0; level < n; level++)
          for (const sign of [-1, 1]) {
            const y = level * 3.65 + 1.88
            box(a, y, b + (sign * depth) / 2, width - 1, 2.65, 0.15, panes[1])
            box(a + (sign * width) / 2, y, b, 0.15, 2.65, depth - 1, panes[1])
          }
      }
    }
    for (let y = 0; y < n; y++) {
      const top = y * 3.65
      for (let side of [-1, 1]) {
        for (let axis of [0, 1]) {
          const length = axis ? d : w
          const facade = (
            offset: number,
            level: number,
            depth: number,
            width: number,
            height: number,
            thick: number,
            c: string | T.Material,
          ) => {
            if (axis) box(x + side * (w / 2 + depth), top + level, z + offset, thick, height, width, c)
            else box(x + offset, top + level, z + side * (d / 2 + depth), width, height, thick, c)
          }
          const spacing = type === 'library' ? 5 : 4
          for (let k = -length / 2 + 2.4; k < length / 2 - 1; k += spacing) {
            const dark = pick(panes)
            const windowWidth = type === 'library' ? (y ? 1.16 : 4.4) : red ? 1.6 : 3.58
            if (type === 'library' && axis && side === 1) continue
            facade(k, 1.82, 0.04, windowWidth, red ? 1.6 : 2.86, 0.14, dark)
            for (const edge of [-1, 1]) {
              facade(k + edge * windowWidth * 0.5, 1.82, 0.098, 0.075, red ? 1.71 : 2.97, 0.22, steel)
              facade(k, 1.82 + edge * (red ? 0.84 : 1.45), 0.13, windowWidth + 0.1, 0.09, 0.3, steel)
            }
            facade(k, 2.56, 0.13, windowWidth + 0.08, 0.08, 0.08, steel)
            if (!red && type !== 'library') facade(k, 1.82, 0.13, 0.08, 2.86, 0.11, steel)
            if (type === 'fins' || type === 'glass') facade(k - 1.85, 1.86, 0.53, 0.24, 3.76, 1.2, white)
          }
          if (type === 'library') continue
          facade(0, 3.61, 0.12, length + 0.3, 0.26, 0.5, type === 'ofer' ? wood : white)
          if (type === 'ofer')
            for (let j = 0; j < 4; j++) facade(0, 2.65 + j * 0.2, 0.3, length - 0.5, 0.095, 0.64, '#d1ab82')
        }
      }
    }
    if (red) {
      for (const side of [-1, 1]) {
        const roof = part(root, cube, '#ad4f29', x, h + 0.76, z + side * d * 0.25, w + 1.5, 0.23, d * 0.535, side * 0.25)
        roof.position.y = h + d * 0.061
        for (let j = 0; j <= w * 3; j++) {
          part(
            root,
            cyl,
            '#c46c44',
            x - w / 2 + j / 3,
            h + d * 0.061 + 0.12,
            z + side * d * 0.25,
            0.125,
            d * 0.533,
            0.125,
            PI / 2 + side * 0.25,
          )
        }
      }
    }
    box(x, h, z, w + 0.67, 0.36, d + 0.67, red ? '#b84a27' : white)
    // Keep the service enclosure behind the library terrace rail and its string lights.
    if (!red) box(type === 'library' ? x - 2.6 : x, h + 0.71, z, w * 0.41, 1.45, d * 0.35, '#bcafa1')
    if (type === 'library') continue
    const s = z > 0 ? -1 : 1,
      front = z + (s * d) / 2,
      wide = Math.min(w - 0.2, 16)
    box(x, 1.74, front, 5.6, 3.45, 1, panes[1])
    for (const j of [-1, 1]) {
      box(x + j * 1.11, 1.48, front + s * 0.57, 2.18, 2.95, 0.12, panes[0])
      box(x + j * 0.18, 1.46, front + s * 0.68, 0.048, 1, 0.049, white)
    }
    box(x, 3.68, front + s * 0.7, wide, 1.25, 2.85, stone)
    lettering(root, title.toUpperCase(), x, 3.66, front + s * 2.14, wide - 0.15, 0.53, s > 0 ? 0 : PI, '#162b46')
    for (let j of [-1, 1]) box(x + j * (wide * 0.5 - 0.34), 1.57, front + s * 1.62, 0.4, 3.16, 0.4, white)
  }
  residenceGarden(root, flora, panes)
  // Reserve the walk edges before scattering scenery so trunks never close a crossing.
  for (const [x, z] of [
    [-6.72, 22.8],
    [-5.8, 10.3],
    [6.2, 13.6],
    [6.4, 22],
    [6.12, 31],
    [-6.2, -6.4],
    [6.2, -7.4],
    [-6.6, -20.3],
    [6.22, -21.7],
    [-6.3, -28],
    [6.35, -26.5],
    [-6.25, -36],
    [6.3, -39.7],
  ]) {
    if (free([x, z], 0.79)) {
      solid(x, z, 0.76)
      flora.tree(x, z, 1.43 + 0.32 * Math.cos(z * 2.71))
    }
  }
  for (const [x, z] of [
    [-5, 36.9],
    [5, 32.4],
    [-5, 12.6],
    [5, 12.6],
    [-5, -5],
    [5, -5],
    [-5, -23],
    [5, -23],
    [-88.15, -10.25],
    [-88.15, -37.25],
  ]) {
    twinLamp(x, z)
    solid(x, z, 0.21)
  }
  athletics(root, flora)
  arabov(root, panes, tiles)
  forecourt(root, flora, tiles)
  gardens(root, flora, tiles)
  directions(root)
  // Tree and prop exclusion zones protect every checkpoint and collection trigger.
  function clear(x: number, z: number, r: number) {
    const p: Point = [x, z]
    return (
      free(p, r) &&
      !inside(p, athleticsCourt, r) &&
      !inside(p, dormCourt, r) &&
      !inside(p, libraryCourt, r) &&
      !inside(p, diningDeck, r) &&
      !inside(p, [-91.8, -35, 9, 44], r) &&
      !inside(p, [73, -41, 20, 43], 0.4) &&
      !paths.concat(streets).some((b) => inside(p, b, r)) &&
      [...stops, ...records, [16, -57] as Point].every((q) => dist(p, q) > r + 3)
    )
  }
  for (let i = 0; i < 620; i++) {
    const x = roll() * 222 - 103,
      z = roll() * 214 - 132
    if (clear(x, z, 2.6)) tree(x, z, 0.68 + roll() * 0.72)
  }
  for (let i = 0; i < 370; i++) {
    const x = roll() * 222 - 103,
      z = roll() * 210 - 129
    if (clear(x, z, 0.95)) flower(x, z)
  }
  for (let i = 0; i < 12; i++)
    for (let s of [-1, 1]) {
      const x = s * 5.96,
        z = i === 1 ? 35 : i === 2 && s < 0 ? 19.8 : 41 - i * 12
      if (z >= -39) {
        if (z === -19 && free([x, -25], 1.2)) bench(x, -25, s)
        continue
      }
      if (free([x, z], 1.25)) palm(x, z, 7 + roll() * 4)
      if (i % 2 === 0 && (s > 0 || z < 5)) lamp(s * 5.03, z - 3)
      if (free([x, z - 6], 1.2) && ![0, 1, 2, 3].includes(i)) bench(x, z - 6, s)
      for (let j = -2; j <= 2; j++)
        if (z + j < 40 && (s < 0 || Math.abs(z + j + 34) > 3) && Math.abs(z + j) > 5 && free([x, z + j], 0.1))
          flower(x + s * 0.92, z + j)
    }
  for (const side of [-1, 1]) {
    for (let i = -102; i < 42; i += 1.2) {
      if (
        Math.abs(i - 27) < 3 ||
        (side < 0 && Math.abs(i - 16) < 2.6) ||
        Math.abs(i) < 4.5 ||
        Math.abs(i + 17) < 3.6 ||
        (side > 0 && Math.abs(i + 34) < 3) ||
        Math.abs(i + 46) < 3 ||
        Math.abs(i + 77) < 4
      )
        continue
      box(side * 5.23, 0.043, i, 0.24, 0.115, 1.18, '#c3b8a8')
    }
  }
  const fly = flags(scene, root)
  for (let x = -100; x < 120; x += 13) {
    if (Math.abs(x + 90) > 3 && x < 69 && free([x, -4.8], 1)) palm(x, -4.8, 7 + roll() * 4)
    if (x < 69 || x === 95) lamp(x, 4.6)
    // Break the regular row at the Arison forecourt to leave both arms of the crossing open.
    if (x === -61 || x === -48) {
      const edge = x === -61 ? -64.5 : -45
      if (free([edge, -71], 1)) palm(edge, -71, 8.2)
    } else if ((x < 10 || x > 50) && free([x, -68.8], 1)) palm(x, -68.8, 8.2)
  }
  // Road markings stay above the textured ground, below tire marks and contact shadows.
  for (let x = -11; x < 119; x += 6) if (Math.abs(x) > 5) box(x, 0.013, 51, 2.8, 0.008, 0.108, '#f8f4e5')
  for (const z of [47.7, 54.3])
    for (const [x, w] of [
      [-10, 10],
      [62, 102],
    ])
      box(x, 0.013, z, w, 0.008, 0.11, '#f8f4e5')
  for (let x = -3.6; x < 4; x += 1.2) box(x, 0.014, 51, 0.62, 0.008, 6.2, '#f5f1de')
  outskirts(root, flora)
  // Preserve the old skyline's random stream offset so student spawn positions do not shift.
  for (let i = 0; i < 90 * 3; i++) roll()
  avenue(root)
  batch(root, scene)
  if (renderer) glasswork.reflection.value = courtyard(renderer, scene, phone ? 256 : 512)
  for (const m of scene.children)
    if (m instanceof T.InstancedMesh && m.geometry === leaf) {
      m.material = m.material.clone()
      sway(m.material, true)
    }
  const weather = renderer ? showers(scene, mask, renderer.extensions.has('EXT_color_buffer_float')) : undefined
  return (night: number, time: number, cam?: T.Camera, reduced = false) => {
    if (cam) weather?.(cam, reduced)
    glasswork.late.value = night
    lights.update(night, cam)
    fly(time)
    panes.forEach((p, i) => {
      p.emissive.set(0xffd6a1).lerp(new T.Color(0xffa045), night)
      p.emissiveIntensity = 0.17 + night * [0.18, 1.4, 3.3, 0.28, 2.6][i]
    })
  }
}
