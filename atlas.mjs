import data from './evidence/survey.json' with { type: 'json' }
import { paths } from './src/campus.ts'
import { drawMap } from './src/map.ts'
const paper = '#ffffff',
  mint = '#69ffa5',
  gold = '#ffe052',
  ink = '#0c1021'
export function ease(a, b, t) {
  const k = Math.min(1, Math.max(0, (t - a) / (b - a)))
  return k * k * (3 - 2 * k)
}
export async function plates(values) {
  const out = new Map()
  for (const [name, src] of values) {
    const im = new Image()
    im.src = 'data:image/png;base64,' + src
    await im.decode()
    out.set(name, im)
  }
  return out
}
function type(c, x, y, txt, size, color = paper, font = 'Barlow', spacing = 0) {
  c.font = size + 'px ' + font
  c.fillStyle = color
  c.letterSpacing = spacing + 'px'
  c.fillText(txt, x, y)
}
function line(c, x, y, w, h, color) {
  c.fillStyle = color
  c.fillRect(x, y, w, h)
}
function pointer(c, x, y) {
  c.save()
  c.translate(x, y)
  c.shadowBlur = 8
  c.shadowColor = '#000c'
  c.lineWidth = 2
  c.strokeStyle = '#fff'
  c.fillStyle = '#08131c'
  const p = new Path2D('M0 0 L5 32 L12 24 L19 37 L25 34 L18 21 L29 20 Z')
  c.fill(p)
  c.stroke(p)
  c.restore()
}
const model = Object.fromEntries(['plan', 'old', 'new'].map((key) => [key, data[key].map((path) => new Path2D(path))]))
const ways = data.ways.map(([kind, id, pts]) => {
  const path = new Path2D()
  for (const [x, y] of pts) path.lineTo(x, y)
  return { kind, id, pts, path }
})
function dot(c, x, y, r, color) {
  c.beginPath()
  c.arc(x, y, r, 0, 2 * Math.PI)
  c.fillStyle = color
  c.fill()
}
function shade(c, x, w) {
  const g = c.createLinearGradient(x, 0, w, 0)
  g.addColorStop(0, '#080e1afb')
  g.addColorStop(0.63, '#080e1aea')
  g.addColorStop(1, '#080e1a00')
  line(c, 0, 0, w, 864, g)
}
function job(c, head, body) {
  c.save()
  c.translate(60, 45)
  c.font = '35px Barlow'
  const w = Math.max(480, c.measureText(body).width + 158)
  const g = c.createLinearGradient(0, 0, w, 0)
  g.addColorStop(0, '#06111afa')
  g.addColorStop(0.81, '#06111ac9')
  g.addColorStop(1, '#06111a00')
  line(c, 0, 0, w, 137, g)
  line(c, 0, 0, 5, 137, mint)
  c.shadowColor = '#030714'
  c.shadowBlur = 6
  type(c, 27, 61, head, 49, mint, 'Anton')
  type(c, 27, 111, body, 35)
  c.restore()
}
function title(c, tag, name, action) {
  type(c, 88, 149, tag, 34, mint, 'Narrow', 2.5)
  c.save()
  c.translate(84, 294)
  c.transform(1, -0.046, -0.09, 1, 0, 0)
  type(c, 0, 0, name, 97, paper, 'Anton')
  c.restore()
  type(c, 88, 374, action, 43)
}
const mono = 'Menlo,monospace'
export function drawStreets(c, s, alpha) {
  c.save()
  for (const { kind, path } of ways) {
    const road = kind === 'road',
      border = kind === 'boundary'
    c.globalAlpha = alpha * (border ? 1 : road ? 0.57 : 0.74)
    c.strokeStyle = border ? mint : road ? '#7996b3' : '#95b0c8'
    c.lineWidth = (border ? 3.4 : road ? 2.7 : 1.4) / s
    c.fillStyle = border ? '#62ff9f11' : '#476279ba'
    if (!road) c.fill(path)
    c.stroke(path)
  }
  c.restore()
}
function background(c, t) {
  const g = c.createRadialGradient(1345, 415, 70, 1345, 415, 1410)
  g.addColorStop(0, '#203c4e')
  g.addColorStop(1, '#090e1b')
  line(c, 0, 0, 2048, 864, g)
  for (let i = -1; i < 34; i++) line(c, 64 * i + t * 6, 0, 1, 864, '#bddbff0b')
  for (let j = 0; j < 14; j++) line(c, 0, j * 64, 2048, 1, '#bddbff0b')
}
function planView(c, t, collect) {
  const s = collect ? 3.04 + 0.2 * ease(-0.46, 2.6, t) : 3.24
  c.save()
  c.translate(1388, 432)
  c.scale(s, s)
  c.translate(4, 20)
  c.lineJoin = 'round'
  drawStreets(c, s, collect ? 0.83 : 0.25)
  if (collect) {
    const boundary = ways.find(w => w.kind === 'boundary')
    c.strokeStyle = mint
    c.lineWidth = 1.55
    c.save()
    c.setLineDash([1100 * ease(0, 1.45, t), 1600])
    c.stroke(boundary.path)
    c.restore()
  }
  for (const [x, z, w, d] of paths) line(c, x - w / 2, z - d / 2, w, d, '#ecf4ff20')
  function layer(set, alpha, fill, stroke) {
    c.fillStyle = fill
    c.strokeStyle = stroke
    c.lineWidth = 1.04
    for (const [j, p] of set.entries()) {
      c.globalAlpha = alpha * (collect ? ease(-0.14 + j * 0.063, 0.38 + j * 0.063, t) : 1)
      c.fill(p)
      c.stroke(p)
    }
  }
  layer(model.plan, 1, collect ? '#a7cbdc91' : '#c8dee56b', '#ffffff')
  const k = ease(12.85, 13.32, t)
  if (collect) {
    for (const [j, [x, y, id]] of [
      [-42, 24, 30],
      [38, 33, 51],
      [100, -44, 8],
      [-72, -79, 32],
      [73, -82, 10],
      [40, -33, 12],
      [80, 66, 46],
      [-72, -38, 31],
    ].entries()) {
      c.globalAlpha = ease(0.31 + j * 0.09, 0.58 + j * 0.09, t)
      dot(c, x, y, 5.65, id === 30 ? gold : ink)
      c.textAlign = 'center'
      type(c, x, y + 2.25, String(id), 6.5, id === 30 ? ink : paper, 'Narrow')
    }
  } else {
    // The comparison SVG indexes the same buildings in order. Interpolate only
    // like rectangles. The two halls and the L-shaped wing have new contours.
    const rectangle = (p) =>
      p
        .match(/^M(-?[.0-9]+) (-?[.0-9]+) h([.0-9]+) v([.0-9]+)/)
        ?.slice(1)
        .map(Number)
    for (const [j, path] of model.old.entries()) {
      const u = ease(11.42 + j * 0.052, 12.49 + j * 0.052, t)
      const a = rectangle(data.old[j]),
        b = rectangle(data.new[j])
      if (a && b) {
        const p = new Path2D()
        p.rect(...a.map((v, index) => v + (b[index] - v) * u))
        const color = u > 0.92 ? mint : gold
        layer([p], 1, color + '48', color)
      } else {
        layer([path], 1 - u, gold + '46', gold)
        layer([model.new[j]], u, mint + '48', mint)
      }
    }
    layer(model.new.slice(model.old.length), k, mint + '48', mint)
  }
  c.restore()
  shade(c, 180, 965)
  if (collect) {
    title(c, '01   /   COLLECT    ·    ASTRA', 'OpenStreetMap', 'Trace the campus boundary')
    line(c, 90, 467, 47, 8, mint)
    type(c, 88, 577, 'Campus plan', 70, paper, 'Anton')
    type(c, 88, 645, 'Locate the buildings', 43)
    dot(c, 115, 726, 26, gold)
    type(c, 100, 736, '30', 31, ink, 'Narrow')
    type(c, 158, 738, 'Marc Rich Library', 36, gold)
  } else {
    title(c, '03   /   COMPARE & FIX', 'Python', 'Align the model with the plan')
    type(c, 88, 518, 'Overlap with 12 plan outlines', 39)
    type(c, 88, 649, '45.8%', 94, gold, 'Anton')
    c.save()
    c.globalAlpha = k
    type(c, 367, 628, '→', 55, paper, 'Arial')
    type(c, 450, 649, '78.0%', 94, mint, 'Anton')
    c.restore()
    line(c, 91, 714, 25, 8, paper)
    type(c, 130, 727, 'Plan', 29)
    line(c, 247, 714, 25, 8, k > 0.5 ? mint : gold)
    type(c, 285, 727, k > 0.5 ? 'Revised model' : 'First model', 29)
  }
  type(c, 65, 827, 'Reichman University campus plan    /    © OpenStreetMap contributors', 22, '#c7d3e0')
}
// Keep the research step reproducible offline. Draw the open survey at the
// plan scale, zoom into the library, then return to the first 3D camera.
function mapDetail(c, t) {
  const focus = ease(2.5, 3.46, t) * (1 - ease(4.3, 5, t))
  const scale = 3.24 + 4.95 * focus
  const x = 4 + 36 * focus, y = 20 - 35 * focus
  c.save()
  c.translate(1388, 432)
  c.scale(scale, scale)
  c.translate(x, y)
  drawStreets(c, scale, 1)
  const library = ways.find(way => way.id === '182814089')
  c.lineWidth = 4 / scale
  c.fillStyle = '#ffe05250'
  c.fill(library.path)
  c.strokeStyle = gold
  c.stroke(library.path)
  c.restore()
  shade(c, 180, 965)
  const atX = 1388 + (x - 40) * scale
  const atY = 432 + (y + 15) * scale
  dot(c, atX, atY, 27, gold)
  c.textAlign = 'center'
  type(c, atX, atY + 10, '30', 31, ink, 'Narrow')
  type(c, atX, atY + 62, 'Marc Rich Library', 32)
  c.textAlign = 'left'
  type(c, 88, 826, 'Map © OpenStreetMap contributors   /   ODbL 1.0', 24, '#cedbe7')
  pointer(c, atX + 16 + 251 * (1 - focus), atY + 10 - 178 * (1 - focus))
  title(c, '01   /   COLLECT', 'Google Maps', 'Check the layout from above')
  type(c, 88, 569, 'Playwright', 68, paper, 'Anton')
  type(c, 88, 633, 'Capture the reference view', 40)
  const coords = '32.17627,34.83674,18z'
  const f = ease(2.61, 3.42, t)
  type(c, 88, 706, 'maps/@' + coords.slice(0, Math.ceil(f * coords.length)), 31, gold, mono)
  if (f > 0.99) type(c, 88, 759, 'page.screenshot()', 31, mint, mono)
}
export function study(c, t, photos, i, draft) {
  if (i === 2) {
    const [picture, count] = draft(t)
    c.drawImage(picture, 0, 0, 2048, 864)
    shade(c, 125, 965)
    title(c, '02   /   BUILD', 'Three.js', 'Turn outlines into 3D buildings')
    const code = ['building.position.set(x, 0, z)', 'floor.scale.set(width, height, depth)', 'scene.add(building)']
    for (const [j, row] of code.entries()) {
      c.save()
      c.globalAlpha = ease(5.15 + j * .36, 5.45 + j * .36, t)
      const y = 478 + j * 50
      const lit = Math.min(2, Math.floor((t - 5.15) / .57)) === j
      if (lit) line(c, 87, y - 26, 5, 32, mint)
      type(c, 107, y, row, 28, lit ? mint : '#c1d0e0', mono)
      c.restore()
    }
    type(c, 87, 731, count + ' / 22', 74, gold, 'Anton')
    type(c, 325, 725, 'building sections', 35)
    type(c, 87, 824, '© OpenStreetMap contributors', 24, '#d1e1ef')
    return
  }
  background(c, t)
  if (i === 1) mapDetail(c, t)
  else planView(c, t, i === 0)
}
export function library(c, t, photos, view) {
  background(c, t)
  const y = 187,
    w = 948,
    h = 533
  const k = ease(17.27, 18.27, t)
  type(c, 64, 62, '03   /   COMPARE & FIX', 31, mint, 'Narrow', 2.5)
  type(c, 62, 146, 'Computer Use', 72, paper, 'Anton')
  type(c, 536, 139, 'Check the library sign', 43)
  const active = t >= 17.27
  line(c, 1570, 77, 417, 76, active ? mint : '#314961')
  type(c, 1600, 129, active ? 'Revised model' : 'Show revised model', 39, active ? ink : paper)
  c.drawImage(photos.get('library.png'), 60, y, w, h)
  const render = (early, clip) => {
    const frame = view(early)
    const width = (frame.height * w) / h
    c.save()
    c.beginPath()
    c.rect(1040, y, w * clip, h)
    c.clip()
    c.drawImage(frame, (frame.width - width) / 2, 0, width, frame.height, 1040, y, w, h)
    c.restore()
  }
  if (k < 1) render(true, 1)
  if (k > 0) render(false, k)
  if (k > 0 && k < 1) line(c, 1039 + w * k, y, 4, h, mint)
  // Underlines use the fixed matched views. They never overwrite the lettering.
  const underline = (x, y, w, dy, color, f) => {
    c.save()
    c.strokeStyle = color
    c.lineWidth = 5
    c.shadowColor = '#0009'
    c.shadowBlur = 4
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x + f * w, y + dy * f)
    c.stroke()
    c.restore()
  }
  const mark = ease(15.32, 15.94, t)
  underline(84, 639, 134, -8, mint, mark)
  if (k === 0) underline(1409, 552, 515, -51, gold, mark * (1 - ease(17, 17.27, t)))
  if (k === 1) underline(1199, 587, 157, -12, mint, ease(18.27, 18.62, t))
  // Follow the comparison from the photo to the model, then switch versions.
  const look = ease(15.55, 16.35, t), toggle = ease(16.58, 17.22, t)
  c.save()
  c.globalAlpha = ease(15, 15.22, t) * (1 - ease(17.4, 17.75, t))
  pointer(c, 194 + 1400 * look + 295 * toggle, 650 - 90 * look - 431 * toggle)
  c.restore()
  type(c, 61, 774, 'MARC RICH LIBRARY   /   PHOTO', 31, paper, 'Narrow', 2)
  type(c, 61, 815, 'Yaakov  /  Wikimedia Commons  /  CC0', 22, '#b8c7d8')
  type(c, 1040, 774, k < 0.5 ? 'FIRST MODEL' : 'REVISED MODEL', 31, k < 0.5 ? gold : mint, 'Narrow', 2)
  type(c, 1040, 822, k < 0.5 ? 'The sign is on the wrong side.' : 'Moved the sign left and framed the windows.', 34)
}
const radar = document.createElement('canvas')
radar.width = radar.height = 520
function track(c, pos, yaw, route) {
  const goal = route ? [0, -29] : undefined
  drawMap(radar, pos, yaw, goal, goal ? [pos, goal] : [], new Set())
  c.save()
  c.shadowColor = '#060812af'
  c.shadowBlur = 15
  dot(c, 162, 704, 104, ink)
  dot(c, 162, 704, 101, '#e6f1ff')
  dot(c, 162, 704, 99, ink)
  c.clip()
  c.globalAlpha = 0.96
  c.drawImage(radar, 63, 605, 198, 198)
  c.restore()
}
export function caption(c, t, i, photos, pos, yaw) {
  if (i === 8) {
    c.save()
    {
      c.globalAlpha = ease(27.56, 27.93, t)
      c.translate(0, 24 * (1 - c.globalAlpha))
    }
    c.save()
    c.globalAlpha *= 0.67
    shade(c, 30, 960)
    c.restore()
    c.drawImage(photos.get('mark.png'), 56, 80, 694, 546)
    c.translate(395, 661)
    c.rotate(-0.045)
    c.textAlign = 'center'
    const msg = 'GPT-6.3 ASTRA   /   CODEX'
    const w = 422
    line(c, -w / 2, -45, w, 66, mint)
    type(c, 0, 2, msg, 36, ink, 'Narrow', 1.7)
    c.restore()
    return
  }
  if (i !== 5) track(c, pos, yaw, i === 7)
  if (i === 5) {
    job(c, 'WebGL', 'Render light and shadows')
    return
  }
  if (i === 6) job(c, 'TypeScript', 'Simulate wind across 60 flags')
  if (i === 7) {
    const n = Math.round(157 * ease(25, 26.72, t))
    job(c, 'Chrome', 'Test the path    ' + n + ' / 157 clear')
    line(c, 60, 182, (476 * n) / 157, 4, mint)
  }
  c.save()
  c.textAlign = 'right'
  c.shadowBlur = 10
  c.shadowColor = '#010718'
  c.shadowOffsetY = 4
  type(c, 1980, 770, ['Avenue of Flags', 'Main Avenue'][i - 6], 61, paper, 'Yellowtail')
  c.restore()
}
