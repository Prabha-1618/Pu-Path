import assert from 'node:assert/strict'
import test from 'node:test'
import { ACADEMIC_LEVELS, ADMIN_INTERIOR_PLANS, INDOOR_FLOOR_PLANS } from './campusData.js'
import { destinations } from './campusLocations.js'
import { resolveInitialMapState } from './mapUrlState.js'
import {
  findNearestWashroom,
  findRoute,
  getWashroomsWithDistances,
} from './navigation.js'

test('Academic Block exposes six levels G through 5 labeled as sample', () => {
  assert.deepEqual(ACADEMIC_LEVELS, ['G', '1', '2', '3', '4', '5'])
  for (const level of ACADEMIC_LEVELS) {
    assert.equal(INDOOR_FLOOR_PLANS[level].isSample, true)
    assert.ok(INDOOR_FLOOR_PLANS[level].rooms.some((r) => r.kind === 'stairs'))
  }
})

test('Admin 1 remains Admin 1 while Library is mapped inside Academic Block Floor G', () => {
  assert.equal(destinations.library.label, 'Admin 1')
  const gRooms = INDOOR_FLOOR_PLANS.G.rooms
  assert.ok(gRooms.some((r) => r.id === 'library_room' && r.label === 'Library'))
})

test('Classroom flow: Main Gate -> Classroom 101 door via Floor 1', () => {
  const room101 = INDOOR_FLOOR_PLANS[1].rooms.find((r) => r.id === 'room_101')
  assert.ok(room101.aliases.includes('101'))

  const route = findRoute('gate', 'room_101')
  assert.ok(route)
  assert.equal(route.initialBuildingKey, 'blockA')
  assert.equal(route.initialFloor, '1')
  assert.equal(route.floorChangeText, 'Stairs: Floor G → Floor 1')
  assert.equal(route.indoorByFloor['blockA:1'].targetDoor.label, 'Classroom 101 door')
  assert.ok(route.steps.some((s) => s.includes('Classroom 101 door')))
})

test('Office flows: Main Gate -> Admissions Office (Admin 1) & Accounts Office (Admin 2) doors', () => {
  assert.equal(ADMIN_INTERIOR_PLANS.library.buildingName, 'Admin 1')
  assert.equal(ADMIN_INTERIOR_PLANS.blockB.buildingName, 'Admin 2')

  const toAdmissions = findRoute('gate', 'admissions_office')
  assert.ok(toAdmissions)
  assert.equal(toAdmissions.initialBuildingKey, 'library')
  assert.equal(toAdmissions.initialFloor, 'G')
  assert.deepEqual(toAdmissions.outdoorPoints.at(-1), [0, 40.5])
  assert.equal(toAdmissions.indoorByFloor['library:G'].targetDoor.label, 'Admissions Office door')
  assert.ok(toAdmissions.steps.some((s) => s.includes('Admissions Office door')))

  const toAccounts = findRoute('gate', 'accounts_office')
  assert.ok(toAccounts)
  assert.equal(toAccounts.initialBuildingKey, 'blockB')
  assert.equal(toAccounts.initialFloor, 'G')
  assert.deepEqual(toAccounts.outdoorPoints.at(-1), [43.4, 5.5])
  assert.equal(toAccounts.indoorByFloor['blockB:G'].targetDoor.label, 'Accounts Office door')
  assert.ok(toAccounts.steps.some((s) => s.includes('Accounts Office door')))
})

test('Flow 1: 407 routes Main Gate -> Academic Block entrance -> stairs -> Floor 4 corridor -> Lab 407 door', () => {
  const route = findRoute('gate', 'lab_407')
  assert.ok(route)
  assert.ok(route.outdoorPoints.length >= 2)
  assert.deepEqual(route.outdoorPoints[0], [0, -55.4])
  assert.deepEqual(route.outdoorPoints.at(-1), [-43.4, 5.5])
  assert.equal(route.hasIndoorLeg, true)
  assert.equal(route.initialFloor, '4')
  assert.equal(route.floorChangeText, 'Stairs: Floor G → Floor 4')
  assert.equal(route.indoorByFloor['blockA:4'].targetDoor.label, 'Lab 407 door')

  // Verify every indoor route segment is strictly orthogonal (no diagonal cuts through walls)
  for (const floorData of Object.values(route.indoorByFloor)) {
    for (let i = 0; i < floorData.points.length - 1; i++) {
      const a = floorData.points[i]
      const b = floorData.points[i + 1]
      assert.ok(a.x === b.x || a.y === b.y, `Non-orthogonal segment on floor ${floorData.level}`)
    }
  }
  assert.ok(route.steps.some((s) => s.includes('Academic Block entrance')))
  assert.ok(route.steps.some((s) => s.includes('Floor G to Floor 4')))
  assert.ok(route.steps.some((s) => s.includes('Lab 407 door')))
})

test('Flow 2: 207 routes Main Gate -> Academic Block -> Stairs G to Floor 2 -> Lab 207 door', () => {
  const route = findRoute('gate', 'lab_207')
  assert.ok(route)
  assert.equal(route.initialFloor, '2')
  assert.equal(route.floorChangeText, 'Stairs: Floor G → Floor 2')
  assert.equal(route.indoorByFloor['blockA:2'].targetDoor.label, 'Lab 207 door')
})

test('Flow 3: Library routes Main Gate -> Academic Block -> Floor G corridor -> Library door', () => {
  const route = findRoute('gate', 'library_room')
  assert.ok(route)
  assert.equal(route.initialFloor, 'G')
  assert.equal(route.floorChangeText, null)
  assert.equal(route.indoorByFloor['blockA:G'].targetDoor.label, 'Library door')
})

test('Flow 4: Nearest washroom starting from Lab 407 selects Floor 4 washroom via walking distance', () => {
  const nearest = findNearestWashroom('lab_407')
  assert.equal(nearest.id, 'washroom_4')
  assert.equal(nearest.level, '4')

  const byFloor = getWashroomsWithDistances('lab_407')
  const floor3 = byFloor.find((w) => w.level === '3')
  const floor4 = byFloor.find((w) => w.level === '4')
  assert.ok(floor4.distanceMeters < floor3.distanceMeters)

  const route = findRoute('lab_407', 'nearest_washroom')
  assert.ok(route)
  assert.equal(route.outdoorPoints.length, 0)
  assert.equal(route.initialFloor, '4')
  assert.equal(route.floorChangeText, null)
  assert.equal(route.indoorByFloor['blockA:4'].targetDoor.label, 'Washroom (Floor 4) door')
})

test('Step-free route avoids stairs via ramp/corridor/demo lift and falls back when unmapped', () => {
  // Step-free route to Floor 2 Lab 207 uses Lift (G -> 2), never stairs
  const stepFree207 = findRoute('gate', 'lab_207', { avoidStairs: true })
  assert.ok(stepFree207)
  assert.equal(stepFree207.noStepFreeRoute, false)
  assert.equal(stepFree207.isStepFreeDemo, true)
  assert.equal(stepFree207.stepFreeLabel, 'Demo step-free route')
  assert.equal(stepFree207.floorChangeText, 'Lift: Floor G → Floor 2')
  assert.ok(stepFree207.steps.every((s) => !s.toLowerCase().includes('stairs')))

  // Step-free route to Admissions Office uses ramp + Ground corridor
  const stepFreeOffice = findRoute('gate', 'admissions_office', { avoidStairs: true })
  assert.equal(stepFreeOffice.noStepFreeRoute, false)
  assert.equal(stepFreeOffice.stepFreeLabel, 'Demo step-free route')

  // No-route fallback: Floor 4 Lab 407 has no mapped lift or ramp
  const noRoute407 = findRoute('gate', 'lab_407', { avoidStairs: true })
  assert.equal(noRoute407.noStepFreeRoute, true)
  assert.equal(noRoute407.message, 'No mapped step-free route')
  assert.equal(noRoute407.outdoorPoints.length, 0)
  assert.equal(noRoute407.hasIndoorLeg, false)

  // Step-free nearest washroom from Lab 407 stays on Floor 4 corridor
  const stepFreeWashroom = findRoute('lab_407', 'nearest_washroom', { avoidStairs: true })
  assert.equal(stepFreeWashroom.noStepFreeRoute, false)
  assert.equal(stepFreeWashroom.indoorByFloor['blockA:4'].targetDoor.label, 'Washroom (Floor 4) door')
})

test('Flow 5: Football Ground starting from Main Gate stays on outdoor map and connects to entrance', () => {
  assert.ok(destinations.footballGround.aliases.includes('football'))
  assert.ok(destinations.footballGround.aliases.includes('ground'))
  assert.ok(destinations.footballGround.aliases.includes('football ground'))

  const route = findRoute('gate', 'footballGround')
  assert.ok(route)
  assert.equal(route.hasIndoorLeg, false)
  assert.deepEqual(route.outdoorPoints[0], [0, -55.4])
  assert.deepEqual(route.outdoorPoints.at(-1), [87.5, -36])
  assert.ok(route.steps.some((s) => s.includes('Football Ground pedestrian entrance')))
})

test('PU Canteen retains cafeteria alias and endpoint while Cibus Cafe & Cafegram connect cleanly', () => {
  assert.equal(destinations.cafeteria.label, 'PU Canteen')
  assert.ok(destinations.cafeteria.aliases.includes('cafeteria'))

  const canteenRoute = findRoute('gate', 'cafeteria')
  assert.deepEqual(canteenRoute.outdoorPoints.at(-1), [35, -35])

  const cibusRoute = findRoute('gate', 'cibusCafe')
  assert.ok(cibusRoute)
  assert.equal(cibusRoute.hasIndoorLeg, false)
  assert.deepEqual(cibusRoute.outdoorPoints[0], [0, -55.4])
  assert.deepEqual(cibusRoute.outdoorPoints.at(-1), [61, -29])
  assert.ok(cibusRoute.outdoorPoints.some(([x, z]) => x === 61 && z === -49))

  const cafegramRoute = findRoute('cafeteria', 'cafegram')
  assert.ok(cafegramRoute)
  assert.equal(cafegramRoute.hasIndoorLeg, false)
  assert.deepEqual(cafegramRoute.outdoorPoints[0], [35, -35])
  assert.deepEqual(cafegramRoute.outdoorPoints.at(-1), [49, 42.5])
})

test('Football Ground -> Volleyball Court and Basketball Court connect along sports walkways', () => {
  const volleyballRoute = findRoute('footballGround', 'volleyballCourt')
  assert.ok(volleyballRoute)
  assert.equal(volleyballRoute.hasIndoorLeg, false)
  assert.deepEqual(volleyballRoute.outdoorPoints[0], [87.5, -36])
  assert.deepEqual(volleyballRoute.outdoorPoints.at(-1), [125, 32])
  assert.ok(volleyballRoute.outdoorPoints.some(([x, z]) => x === 84 && z === 28))

  const basketballRoute = findRoute('footballGround', 'basketballCourt')
  assert.ok(basketballRoute)
  assert.deepEqual(basketballRoute.outdoorPoints.at(-1), [98, 32])
})

test('Gate No. 4 supports Gate 4 / Gate No. 4 search and routes from front boundary to Basketball Court & Academic Block', () => {
  assert.equal(destinations.gate4.label, 'Gate No. 4')
  assert.ok(destinations.gate4.aliases.includes('gate 4'))
  assert.ok(destinations.gate4.aliases.includes('gate no. 4'))

  const toBasketball = findRoute('gate4', 'basketballCourt')
  assert.ok(toBasketball)
  assert.equal(toBasketball.hasIndoorLeg, false)
  assert.deepEqual(toBasketball.outdoorPoints[0], [84, -55.4])
  assert.deepEqual(toBasketball.outdoorPoints.at(-1), [98, 32])
  assert.ok(toBasketball.steps.some((s) => s.includes('Gate No. 4')))
  assert.ok(toBasketball.steps.some((s) => s.includes('Basketball Court entrance')))

  const toAcademic = findRoute('gate4', 'blockA')
  assert.ok(toAcademic)
  assert.equal(toAcademic.hasIndoorLeg, false)
  assert.deepEqual(toAcademic.outdoorPoints[0], [84, -55.4])
  assert.deepEqual(toAcademic.outdoorPoints.at(-1), [-43.4, 5.5])
  assert.ok(toAcademic.steps.some((s) => s.includes('Gate No. 4')))
  assert.ok(toAcademic.steps.some((s) => s.includes('Academic Block entrance')))
})

test('Landing card URL deep links initialize the expected /map state', () => {
  const labState = resolveInitialMapState('?dest=lab_407')
  assert.equal(labState.destination.id, 'lab_407')
  assert.equal(labState.destination.label, 'Lab 407')
  assert.equal(labState.activeFloor, '4')
  assert.equal(labState.viewRequest, null)

  const washroomState = resolveInitialMapState('?search=washroom')
  assert.equal(washroomState.destination, null)
  assert.equal(washroomState.query, 'washroom')
  assert.equal(washroomState.searchOpen, true)

  const overviewState = resolveInitialMapState('')
  assert.equal(overviewState.destination, null)
  assert.equal(overviewState.query, '')
  assert.equal(overviewState.searchOpen, false)
})
