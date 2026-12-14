import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { build } from 'esbuild'
import { buildings, flagPoles } from './src/campus.ts'
import survey from './evidence/survey.json' with { type: 'json' }
test('the camera has no player, crowd, crew, figurative wall art or gameplay input', async () => {
  const result = await build({ entryPoints: ['film.mjs'], bundle: true, metafile: true, write: false })
  const inputs = Object.keys(result.metafile.inputs)
  assert.ok(inputs.includes('src/world.ts'))
  assert.ok(!inputs.some((name) => /students|crowdRig|crew\.mjs|site\.mjs|avatar|online\.ts|main\.ts/.test(name)))
  assert.ok(!readFileSync('src/architecture.ts', 'utf8').includes('part(figure'))
  assert.deepEqual(
    readdirSync('evidence')
      .filter((key) => /jpg|png|webp|mp4|play$/.test(key))
      .sort(),
    ['library.png'],
  )
  assert.ok(!readdirSync('art').includes('models'))
})
test('geometry and map correspondence', () => {
  assert.equal(buildings.length, 33)
  assert.equal(flagPoles.length, 60)
  assert.equal(survey.plan.length, 12)
  assert.ok(survey.ways.some((w) => w[0] === 'boundary' && w[1] === '365951344'))
  assert.ok(survey.ways.some(([kind, id]) => kind === 'building' && id === '182814089'))
  assert.doesNotMatch(readFileSync('atlas.mjs', 'utf8'), /campus\.png|residences\.png/)
  assert.doesNotMatch(readFileSync('evidence/area.osm', 'utf8'), /\b(?:uid|user|changeset|timestamp)=/)
  assert.ok(!readFileSync('evidence/library.png').includes('eXIf'))
})

test('film uses the game optics, tracking map and self-contained logo', async () => {
  const bundle = await build({ entryPoints: ['film.mjs'], bundle: true, metafile: true, write: false })
  for (const name of ['lens', 'map', 'radiance', 'reflections']) assert.ok(bundle.metafile.inputs['src/' + name + '.ts'])
  const logo = readFileSync('art/logo.svg', 'utf8')
  assert.match(logo, /REICHMAN/)
  assert.match(logo, /Herzliya/)
  assert.doesNotMatch(logo, /<image|<script/)
})
test('no equestrian figure remains beside the avenue', () => {
  assert.doesNotMatch(readFileSync('src/campusCourts.ts', 'utf8'), /equestrian|sculpture\(root\)/)
})
test('first build, comparison shapes and both facade versions are present', () => {
  const { old } = JSON.parse(readFileSync('evidence/models.json', 'utf8'))
  assert.equal(old.length, 22)
  assert.equal(survey.old.length, 14)
  assert.equal(survey.new.length, 15)
  assert.match(readFileSync('src/landmarks.ts', 'utf8'), /LIBRARY', 4.15/)
  assert.match(readFileSync('src/campusCourts.ts', 'utf8'), /dedication\(street, -5.06/)
  const frame = readFileSync('evidence/library.png')
  assert.equal(frame.readUInt32BE(16), 1940)
  assert.equal(frame.readUInt32BE(20), 1092)
})
test('on-screen tools identify real steps in the build', () => {
  const atlas = readFileSync('atlas.mjs', 'utf8')
  for (const tool of ['OpenStreetMap', 'Google Maps', 'Playwright', 'Three.js', 'Python', 'Computer Use', 'Chrome', 'WebGL', 'TypeScript']) {
    assert.ok(atlas.includes("'" + tool + "'"), tool)
  }
  const block = readFileSync('blockout.mjs', 'utf8')
  for (const line of ['building.position.set(x, 0, z)', 'floor.scale.set(width, height, depth)', 'scene.add(building)']) {
    assert.ok(block.includes(line) && atlas.includes(line), line)
  }
  assert.match(readFileSync('shoot.mjs', 'utf8'), /channel: 'chrome'/)
})
