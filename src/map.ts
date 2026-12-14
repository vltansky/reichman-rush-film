import { alpern, footprint, jusidman } from './footprints.ts'
import {
  arabovWalls,
  athleticsCourt,
  courtWing,
  diningDeck,
  dormRooms,
  buildings,
  paths,
  streets,
  records,
  type Point,
} from './campus.ts'
// Cache the static shapes once. The rotating radar redraws every few frames.
const plan = buildings.map((building) => ({
  building,
  blocks: building[5] === 'round' || building[5] === 'alpern' ? [] : footprint(building),
}))
export function drawMap(
  canvas: HTMLCanvasElement,
  p: Point,
  yaw: number,
  goal: Point | undefined,
  route: Point[],
  found: Set<number>,
  large = false,
  span = 93,
) {
  const c = canvas.getContext('2d')!,
    w = canvas.width
  c.save()
  c.fillStyle = '#122034'
  c.fillRect(0, 0, w, w)
  c.translate(w / 2, w / 2)
  const scale = w / (large ? 260 : span)
  c.scale(scale, scale)
  if (!large) c.rotate(-yaw)
  c.translate(large ? -6 : -p[0], large ? 22 : -p[1])
  c.fillStyle = '#364c49'
  c.fillRect(-114, -139, 240, 234)
  if (!large) {
    c.fillStyle = '#2d4240'
    for (let i = 0; i < 400; i++) {
      c.beginPath()
      c.arc(Math.cos(i * 87) * 96, Math.sin(i * 53) * 119, 1.65 + (i % 3), 0, Math.PI * 2)
      c.fill()
    }
    c.fillStyle = '#262e32'
    for (const [x, z, a, b] of paths) c.fillRect(x - a / 2 - 0.52, z - b / 2 - 0.52, a + 1.04, b + 1.04)
  }
  c.fillStyle = '#a3a99d'
  for (const [x, z, a, b] of [...paths, ...streets]) c.fillRect(x - a / 2, z - b / 2, a, b)
  const [dx, dz, dw, dd] = diningDeck
  c.fillStyle = '#ae8a68'
  c.fillRect(dx - dw / 2, dz - dd / 2, dw, dd)
  c.fillStyle = '#4a793e'
  c.fillRect(-94.5, -54.2, 2.4, 24.2)
  c.fillRect(-94.5, -27.8, 2.4, 10.5)
  const [cx, cz, cw, cd] = athleticsCourt
  c.save()
  c.translate(cx, cz)
  c.fillStyle = '#242830'
  c.fillRect(-cw / 2, -cd / 2, cw, cd)
  c.strokeStyle = '#ff962e'
  c.lineWidth = 0.42
  c.strokeRect(-cw / 2 + 1.37, -cd / 2 + 1.02, cw - 2.74, cd - 2.04)
  for (const end of [-1, 1]) c.strokeRect(-2.32, end * (cd / 2 - 1.02), 4.64, -end * 5.33)
  if (large) {
    c.font = 'bold 3.5px Arial'
    c.textAlign = 'center'
    c.fillStyle = 'white'
    c.rotate(-Math.PI / 2)
    c.fillText('Tal Itzhaki', 0, -0.6, cd - 4)
    c.fillText('Court', 0, 3.4, cd - 4)
  }
  c.restore()
  const [wx, wz, ww, wd] = courtWing
  c.fillStyle = '#834532'
  c.fillRect(wx - ww / 2, wz - wd / 2, ww, wd)
  c.fillStyle = '#486566'
  for (const [x, z, w, d] of dormRooms) c.fillRect(x - w / 2, z - d / 2, w, d)
  for (const { building, blocks } of plan) {
    const [x, z, a, b, name, type] = building
    c.fillStyle = '#152128'
    c.strokeStyle = '#c6d3cc'
    c.lineWidth = 0.44
    c.beginPath()
    // Reuse the rendered perimeter and collision returns so the atlas shows
    // the playable recesses at Arison, Administration and Ofer.
    if (type === 'round' || type === 'alpern') {
      for (const [u, v] of type === 'round' ? jusidman : alpern) c.lineTo(x + u, z + v)
      c.closePath()
    } else if (type === 'dome') c.ellipse(x, z, a / 2, b / 2, 0, 0, Math.PI * 2)
    else for (const [u, v, width, depth] of blocks) c.rect(u - width / 2, v - depth / 2, width, depth)
    c.stroke()
    c.fill()
    if (large && name !== 'Reading Room') {
      c.save()
      c.fillStyle = 'white'
      c.font = 'bold 3.8px Arial'
      c.textAlign = 'center'
      c.translate(x, type === 'arison' ? z - 8.5 : z)
      if (b > a * 1.15) c.rotate(-Math.PI / 2)
      c.fillText(
        name
          .replace('Efi Arazi Computer Science', 'Efi Arazi')
          .replace('Ivcher Auditorium', 'Ivcher')
          .replace('Marc Rich Library', 'Library')
          .replace('Cafeteria 14', '14')
          .replace('Drahi Innovation', 'Drahi')
          .replace('Sammy Ofer Communications', 'Sammy Ofer')
          .replace('Radzyner Administration', 'Admin')
          .replace('Sports Department', 'Sports')
          .replace('Career Center', 'Careers')
          .replace('Media Office', 'Media')
          .replace('Alpern Auditorium', 'Alpern')
          .replace('Admissions', 'Admit')
          .replace('Adelson Entrepreneurship', 'Adelson')
          .replace('International School', 'RRIS')
          .replace('Faculty Offices 38', 'Faculty')
          .replace('Law Administration', 'Law')
          .replace('Tiomkin Economics', 'Psych / Econ'),
        0,
        1.2,
        Math.max(a, b) - 1,
      )
      c.restore()
    }
  }
  c.fillStyle = '#152128'
  for (const [x, z, a, b] of arabovWalls) c.fillRect(x - a / 2, z - b / 2, a, b)
  if (large) {
    c.save()
    c.font = 'bold 3.5px Arial'
    c.textAlign = 'center'
    c.fillStyle = '#10252b'
    c.fillText('Radzyner Sq.', 18.5, -32.9, 19)
    c.save()
    c.translate(-90, -36)
    c.rotate(-Math.PI / 2)
    c.fillStyle = '#f7ffef'
    c.strokeStyle = '#152128'
    c.lineWidth = 1.12
    c.strokeText('Avenue of Flags', 0, 1, 34)
    c.fillText('Avenue of Flags', 0, 1, 34)
    c.restore()
    c.fillStyle = '#f7ffef'
    c.strokeStyle = '#152128'
    c.lineWidth = 1
    c.strokeText('Arabov Gate', -14.6, 46.25, 20)
    c.fillText('Arabov Gate', -14.6, 46.25, 20)
    c.restore()
  }
  if (goal) {
    c.strokeStyle = '#ff236b'
    c.lineWidth = large ? 1.65 : 2.45
    c.lineJoin = 'round'
    c.beginPath()
    route.forEach(([x, z]) => c.lineTo(x, z))
    c.stroke()
    c.fillStyle = '#ff4285'
    c.strokeStyle = '#fff'
    c.lineWidth = 0.61
    c.beginPath()
    // Keep a distant record's bearing visible on the clipped circular radar.
    const dx = goal[0] - p[0],
      dz = goal[1] - p[1]
    const k = large ? 1 : Math.min(1, (span * 0.41) / (Math.hypot(dx, dz) || 1))
    c.arc(p[0] + dx * k, p[1] + dz * k, large ? 3.2 : (3.2 * span) / 93, 0, Math.PI * 2)
    c.fill()
    c.stroke()
  }
  records.forEach(([x, z], i) => {
    if (found.has(i)) return
    c.fillStyle = '#ffd548'
    c.beginPath()
    c.arc(x, z, 2, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = '#401525'
    c.beginPath()
    c.arc(x, z, 0.76, 0, Math.PI * 2)
    c.fill()
  })
  c.translate(...p)
  c.rotate(yaw)
  if (!large) c.scale(span / 93, span / 93)
  c.beginPath()
  c.moveTo(0, -5.8)
  c.lineTo(3.5, 3.9)
  c.lineTo(0, 2)
  c.lineTo(-3.5, 3.9)
  c.closePath()
  c.fillStyle = '#65ffa4'
  c.strokeStyle = '#112035'
  c.lineWidth = 1.1
  c.fill()
  c.stroke()
  if (!large) {
    c.rotate(-yaw)
    c.translate(40.5, 0)
    c.rotate(yaw)
    c.beginPath()
    c.arc(0, 0, 4.25, 0, Math.PI * 2)
    c.fillStyle = '#111827'
    c.fill()
    c.fillStyle = 'white'
    c.font = 'bold 5.2px Arial'
    c.textAlign = 'center'
    c.fillText('N', 0, 1.9)
  }
  c.restore()
}
