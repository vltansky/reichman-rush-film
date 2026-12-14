import test from 'node:test'
import assert from 'node:assert/strict'
import { buildings, paths, records, inside, free, type Point } from '../src/campus.ts'

function location(name: string) {
  const b = buildings.find(([, , , , label]) => label === name)
  assert.ok(b, 'Missing campus landmark ' + name)
  return b
}

test('eastern entrance and the Low lecture hall precinct follow the university directory', () => {
  const [hallX, hallZ] = location('Low Lecture Halls')
  const [unionX, unionZ] = location('Student Union')
  const [centerX, centerZ] = location('Jusidman Center')
  assert.ok(location('Marc Rich Library')[0] < 0 && centerX > 0)
  assert.ok(hallZ > centerZ && unionZ > centerZ)
  assert.ok(hallX < unionX && unionX < location('Adelson Entrepreneurship')[0])
})

test('Alpern sits southwest of Administration with the gold route on its west side', () => {
  const [x, z, , depth] = location('Alpern Auditorium')
  const [a, b, w, d] = location('Radzyner Administration')
  assert.ok(x < a - w / 2 && z + depth / 2 < b - d / 2)
  assert.ok(z > location('Sammy Ofer Communications')[1])
  assert.ok(!free([30, -65]) && free([35, -56]))
  assert.ok(records[17][1] < z - depth / 2 - 2)
  assert.ok(records.slice(16, 19).every((p) => paths.some((lane) => inside(p, lane))))
})

test('the library return, dorms, Low and the Ofer recess follow their plan edges', () => {
  for (const p of [
    [-56, 8],
    [-9, 32],
    [-53, 58],
    [0, 66],
    [103, -74],
    [35, -29],
  ] as Point[])
    assert.ok(!free(p, 0), 'missing wall ' + p)
  for (const p of [
    [-22, 15],
    [-75, 63],
    [15, 62],
    [93, -74],
    [44, -40],
  ] as Point[])
    assert.ok(free(p, 0), 'missing setback ' + p)
})

test('paved approaches reach both sides of the avenue and cross the sculpture garden', () => {
  const links: [Point, Point][] = [
    [
      [-6, 27],
      [19, 27],
    ],
    [
      [61, -44.4],
      [88.9, -44.4],
    ],
    [
      [73, -65],
      [73, -17],
    ],
    [
      [15, -71],
      [46, -71],
    ],
  ]
  for (const [[x, z], [toX, toZ]] of links)
    for (let i = 0; i <= 100; i++) {
      const p: Point = [x + ((toX - x) * i) / 100, z + ((toZ - z) * i) / 100]
      assert.ok(
        paths.some((b) => inside(p, b)),
        'Unpaved approach ' + p,
      )
    }
})

test('Jusidman corners follow the curved glass instead of blocking the entire bounding box', () => {
  const [x, z] = location('Jusidman Center')
  assert.equal(free([x - 13, z + 9]), true)
  assert.equal(free([x + 13, z + 9]), true)
  assert.equal(free([x, z + 9]), false)
  for (let i = -10; i <= 10; i++) assert.equal(free([x, z + i], 0.2), false)
})

test('the center of each pedestrian path stays outside buildings', () => {
  const blocked = new Set<string>()
  for (const [x, z, w, d] of paths) {
    const reach = Math.max(w, d) / 2
    for (let i = -reach + 0.2; i < reach; i += 0.25) {
      const p: Point = w > d ? [x + i, z] : [x, z + i]
      if (!free(p, 0)) blocked.add([x, z].join(','))
    }
  }
  assert.deepEqual([...blocked], [])
})

test('the western academic wing leaves an open court between Business and Government', () => {
  const [x, z, , depth] = location('Arison Business')
  const [a, b, , d] = location('Lauder Government')
  assert.equal(z + depth / 2, b - d / 2)
  assert.ok(Math.abs(x - a) < 1)
  assert.ok(free([-59, -66]) && !free([-59, -82]))
  assert.ok(location('Ofer Lecture Halls')[0] < -55)
  assert.ok(location('Sustainability')[1] < location('Tiomkin Economics')[1])
})

test('the three campus residences have 13 floors and the administration galleries span three levels', () => {
  const towers = buildings.filter((b) => b[5] === 'tower')
  assert.deepEqual(
    towers.map((b) => b[6]),
    [13, 13, 13],
  )
  assert.equal(location('Cramer Tower')[5], 'tower')
  assert.equal(location('Radzyner Administration')[6], 3)
})

test('the athletics court and the admissions offices follow the north side of the directory', async () => {
  const { athleticsCourt, streets } = await import('../src/campus.ts')
  assert.ok(athleticsCourt, 'missing Tal Itzhaki Athletics Court')
  const [x, z, w, d] = athleticsCourt
  // OSM way 967371788 in the existing campus transform, rounded to a tenth of a game unit.
  assert.deepEqual([x, z, w, d], [114.45, -11.4, 17.6, 26.8])
  assert.ok(
    streets.every(([a, b, width, depth]) => Math.abs(a - x) >= (width + w) / 2 || Math.abs(b - z) >= (depth + d) / 2),
  )
  for (const [name, a, b] of [
    ['Admissions', 73.8, -11.4],
    ['Sports Department', 82.7, 1.4],
    ['Career Center', 84.2, 8.5],
    ['Media Office', 94.2, -9.6],
  ] as const) {
    const [cx, cz] = location(name)
    assert.ok(Math.hypot(cx - a, cz - b) < 0.5, name)
  }
  assert.ok(free([88, -9]), 'old single office block still seals the courtyard')
})

test('the plaza, gallery and gate side entrances have distinct place names', async () => {
  const { campusPlace } = await import('../src/campus.ts')
  assert.equal(campusPlace([9, -34]), 'Radzyner Square')
  assert.equal(campusPlace([21, -36.6]), 'Radzyner Square')
  assert.equal(campusPlace([32, -36]), 'Radzyner Administration')
  assert.equal(campusPlace([-9, 43]), 'Arabov Gate')
  assert.equal(campusPlace([0, 56]), 'Arabov Gate')
  assert.equal(campusPlace([0, 25]), 'Marc Rich Library')
  assert.equal(campusPlace([114, -11]), 'Tal Itzhaki Athletics Court')
})

test('Recanati flags face the international offices across the Psychology and Economics walk', async () => {
  const { campusPlace, flagPoles } = await import('../src/campus.ts')
  assert.equal(campusPlace([-90, -36]), 'Avenue of Flags')
  assert.equal(campusPlace([0, -32]), 'Radzyner Square')
  assert.equal(campusPlace([0, -14]), 'Campus Walk')
  const [a, b, w, d, , , levels] = location('Tiomkin Economics')
  const [x, z, width] = location('International School')
  assert.equal(levels, 3)
  assert.ok(Math.abs(z - b) < 10)
  assert.equal(new Set(flagPoles.map((p) => p.join(','))).size, 60)
  for (const [px, pz] of flagPoles) {
    assert.ok(px > a + w / 2 && px < x - width / 2 && Math.abs(pz - b) < d / 2)
    assert.ok(Math.abs(pz + 29) > 1.4, 'crossing through the lawn')
  }
  assert.ok(location('Faculty Club')[0] > -20 && location('Law Administration')[1] > -10)
})

test('library courtyard and cafeteria deck carry the same names as their entrances', async () => {
  const { campusPlace } = await import('../src/campus.ts')
  for (const p of [
    [-8, 16],
    [-15, 12],
    [-22.5, 21.8],
    [-7, 28],
  ] as Point[])
    assert.equal(campusPlace(p), 'Marc Rich Library')
  for (const p of [
    [18, -71],
    [25, -77],
    [22, -81.5],
  ] as Point[])
    assert.equal(campusPlace(p), 'Cafeteria')
  assert.equal(campusPlace([29, -67.1]), 'Alpern Auditorium')
})

test('directory 14 sits across from Alpern with a through path to the main cafeteria', () => {
  const [x, z, w, d] = location('Cafeteria 14')
  const [a, b] = location('Alpern Auditorium')
  assert.ok(x + w / 2 < a && Math.abs(z - b) < 4 && z > location('Cafeteria')[1])
  assert.ok(!free([x, z], 0.1))
  assert.ok(free([x, z - d / 2 - 1.5], 0.7))
})

test('the dormitory forecourt joins the two named towers and the offset southern block', async () => {
  const { campusPlace, streets } = await import('../src/campus.ts')
  const [sx, sz, sw, sd] = location('South Residence')
  const [cx, cz] = location('Cramer Tower')
  const [mx, mz] = location('Michael House')
  assert.ok(sx < cx && cx < mx && sz < cz && cz < mz && sd > sw)
  for (const p of [
    [-44, 51],
    [-74, 48],
    [-20, 56],
  ] as Point[]) {
    assert.equal(campusPlace(p), 'Student Dorms')
    assert.ok(!streets.some((b) => inside(p, b)), 'Road across the residence lawn')
  }
  for (const p of [
    [-44, 62],
    [-49, 64],
    [-44, 79],
    [-77, 44],
    [-77, 70],
    [-39, 79],
  ] as Point[]) {
    assert.ok(paths.some((b) => inside(p, b)) && free(p, 0.68), 'Dorm path ' + p)
  }
  assert.equal(campusPlace([-49, 64]), 'Cramer Tower')
  assert.equal(campusPlace([-27, 61]), 'Michael House')
  assert.equal(campusPlace([0, 56]), 'Arabov Gate')
})
