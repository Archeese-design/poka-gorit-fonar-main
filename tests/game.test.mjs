import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  canPlace, coastAt, DIFFICULTIES, DOCK, FISH, FISHING_GROUNDS, firstFit, fishBiting,
  lanternSight, LIGHT_SECONDS, Night, readProgress, WORLD,
} from '../src/game.ts'
import { terrainRange, terrainTile } from '../src/terrain.ts'

const openWater = { x: 870, y: 1120 }
const trench = FISHING_GROUNDS.find(ground => ground.id === 'trench')
const rolls = (...values) => () => values.shift() ?? 0

function sailTo(night, point, radius) {
  for (let i = 0; i < 5400 && night.atSea; i++) {
    const dx = point.x - night.boat.x
    const dy = point.y - night.boat.y
    const distance = Math.hypot(dx, dy)
    if (distance <= radius) return true
    night.update(1 / 60, dx / distance, dy / distance, false)
    assert.ok(night.boat.y >= coastAt(night.boat.x) + 39)
  }
  return false
}

function newVoyage(random = rolls()) {
  const night = new Night(random)
  assert.equal(night.openVillage(), true)
  assert.equal(night.accept(), true)
  assert.equal(night.depart(), true)
  return night
}

function catchFish(night, point, kind) {
  Object.assign(night.boat, point)
  assert.equal(night.cast(), true)
  night.update(3, 0, 0, false)
  assert.equal(night.phase, 'bite')
  assert.equal(night.hook(), true)
  for (let i = 0; i < 1800 && night.phase === 'reeling'; i++) {
    const held = night.marker + night.velocity * .17 < night.target
    night.update(1 / 60, 0, 0, held)
  }
  assert.equal(night.phase, 'cargo')
  assert.equal(night.pending, kind)
  const slot = firstFit(night.hold, kind)
  assert.ok(slot)
  assert.equal(night.stow(slot.x, slot.y), true)
}

test('ordinary water supports the cod order and sale of perch', () => {
  const night = newVoyage(rolls(0, 0, 0, 0, 0, .5))
  catchFish(night, openWater, 'cod')
  catchFish(night, openWater, 'perch')
  assert.equal(night.dock(), false)
  Object.assign(night.boat, DOCK)
  assert.equal(night.dock(), true)
  assert.deepEqual(night.landed, ['cod', 'perch'])
  assert.equal(night.sell('cod'), false)
  assert.equal(night.sell('perch'), true)
  assert.equal(night.money, 7)
  assert.equal(night.deliver(), true)
  assert.equal(night.order, 'complete')
  assert.equal(night.money, 19)
  assert.equal(night.deliver(), false)
})

test('light runs during fishing and cargo, then loses only the current catch', () => {
  const night = newVoyage()
  night.landed = ['perch']
  catchFish(night, openWater, 'cod')
  assert.ok(night.light < LIGHT_SECONDS)
  night.phase = 'cargo'
  night.pending = 'perch'
  night.light = .5
  night.update(.5, 0, 0, false)
  assert.equal(night.phase, 'lost')
  assert.equal(night.pending, undefined)
  assert.equal(night.castTarget, undefined)
  assert.deepEqual(night.hold, [])
  assert.deepEqual(night.landed, ['perch'])
  assert.equal(night.depart(), true)
  assert.equal(night.light, 6 * 60)
  assert.equal(night.order, 'accepted')
})

test('the lantern radius, forward range and spread contract with the remaining light', () => {
  const samples = [360, 240, 120, 1, 0].map(lanternSight)
  assert.ok(samples[0].forward > samples[0].radius)
  for (let i = 1; i < samples.length; i++) {
    for (const key of ['radius', 'forward', 'halfAngle']) assert.ok(samples[i][key] < samples[i - 1][key])
  }
  assert.deepEqual(samples.at(-1), { radius: 0, forward: 0, halfAngle: 0 })
})

test('casting works as soon as the boat leaves the dock and can have no bite', () => {
  const night = newVoyage(rolls(.3, .93))
  assert.equal(night.nearDock, true)
  assert.equal(night.cast(), true)
  assert.ok(night.castTarget)
  night.update(3, 0, 0, false)
  assert.equal(night.phase, 'sailing')
  assert.equal(night.castTarget, undefined)
  assert.match(night.message, /не клюнула/)
})

test('a rich patch raises the chance of a bite with the same roll', () => {
  assert.equal(fishBiting(openWater, rolls(.73, 0)), undefined)
  assert.equal(fishBiting(FISHING_GROUNDS[0], rolls(.73, 0)), 'cod')
})

test('legendary fish are rare draws within particular waters and can be sold', () => {
  const bank = FISHING_GROUNDS.find(ground => ground.id === 'bank')
  assert.equal(fishBiting(bank, rolls(.3, .04)), 'ghostEel')
  assert.equal(fishBiting(trench, rolls(.3, .04)), 'moonAngler')
  assert.equal(fishBiting(trench, rolls(.3, .5, 0)), 'angler')
  assert.equal(fishBiting(openWater, rolls(.3, .04)), 'cod')
  const night = newVoyage(rolls(0, .3, .04))
  catchFish(night, trench, 'moonAngler')
  Object.assign(night.boat, DOCK)
  assert.equal(night.dock(), true)
  assert.equal(night.sell('moonAngler'), true)
  assert.equal(night.money, FISH.moonAngler.price)
})

test('the legendary bite window is shorter and a missed bite clears the cast', () => {
  const night = newVoyage(rolls(0, .3, .04))
  Object.assign(night.boat, trench)
  assert.equal(night.cast(), true)
  night.update(1.6, 0, 0, false)
  assert.equal(night.hookedFish, 'moonAngler')
  assert.equal(night.phaseTime, DIFFICULTIES.legendary.bite)
  assert.ok(FISH.moonAngler.tolerance < FISH.cod.tolerance)
  night.update(DIFFICULTIES.legendary.bite, 0, 0, false)
  assert.equal(night.phase, 'sailing')
  assert.equal(night.hookedFish, undefined)
  assert.equal(night.castTarget, undefined)
})

test('manual movement respects the shoreline and reaches all rich waters', () => {
  assert.equal(WORLD.width * WORLD.height, 6 * 3600 * 2875)
  for (const ground of FISHING_GROUNDS) {
    assert.ok(sailTo(newVoyage(), ground, ground.radius), ground.id)
  }
})

test('the far corner is reachable and the boat can return on one lantern charge', () => {
  const night = newVoyage()
  const far = { x: WORLD.width - 60, y: WORLD.height - 60 }
  assert.equal(sailTo(night, far, 24), true)
  assert.equal(sailTo(night, DOCK, DOCK.radius), true)
  assert.equal(night.dock(), true)
  assert.ok(night.light > 180)
})

test('terrain streaming includes view edges and only loads nearby tiles', () => {
  const view = { left: WORLD.width - 1040, top: WORLD.height - 1000, right: WORLD.width, bottom: WORLD.height }
  const range = terrainRange(view, WORLD)
  const first = terrainTile(range.left, range.top, WORLD)
  const last = terrainTile(range.right, range.bottom, WORLD)
  assert.ok(range.left > 0 && range.top > 0)
  assert.ok((range.right - range.left + 1) * (range.bottom - range.top + 1) <= 9)
  assert.ok(first.x <= view.left && first.y <= view.top)
  assert.equal(last.x + last.width, WORLD.width)
  assert.equal(last.y + last.height, WORLD.height)
  assert.ok(last.width > 0 && last.height > 0)
})

test('cargo rejects overlap and fish that would hang outside the hold', () => {
  const hold = [{ kind: 'cod', x: 0, y: 0 }]
  assert.equal(canPlace(hold, 'perch', 1, 0), false)
  assert.equal(canPlace(hold, 'perch', 2, 2), false)
  assert.equal(canPlace(hold, 'cod', 3, 0), false)
  assert.deepEqual(firstFit(hold, 'perch'), { x: 2, y: 0 })
})

test('storage restores original and legendary fish from the same save', () => {
  const saved = readProgress({ getItem: () => '{"order":"accepted","money":7,"landed":["cod","angler","ghostEel","junk","__proto__"]}' })
  assert.deepEqual(saved, { order: 'accepted', money: 7, landed: ['cod', 'angler', 'ghostEel'] })
  assert.deepEqual(readProgress({ getItem: () => 'bad' }), { order: 'available', money: 0, landed: [] })
})
