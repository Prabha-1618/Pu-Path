import assert from 'node:assert/strict'
import test from 'node:test'
import { ACADEMIC_LEVELS, ADMIN_INTERIOR_PLANS, INDOOR_FLOOR_PLANS } from './campusData.js'
import {
  CATEGORY_FILTERS,
  isDestinationVisibleInFilter,
  matchesCategoryFilter,
} from './campusCategories.js'
import { destinations } from './campusLocations.js'
import { ALL_PLACES, resolveInitialMapState } from './mapUrlState.js'
import {
  findNearestLift,
  findNearestWashroom,
  findRoute,
  getRelativeTurn,
  getWashroomsWithDistances,
  suggestOutdoorStartFromCoords,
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

test('Classroom flow: Main Gate -> Classroom 101 door opens start floor G first then Floor 1', () => {
  const room101 = INDOOR_FLOOR_PLANS[1].rooms.find((r) => r.id === 'room_101')
  assert.ok(room101.aliases.includes('101'))

  const route = findRoute('gate', 'room_101')
  assert.ok(route)
  assert.equal(route.initialBuildingKey, 'blockA')
  assert.equal(route.initialFloor, 'G')
  assert.equal(route.destinationFloor, '1')
  assert.equal(route.floorChangeText, 'Stair A: Floor G → Floor 1')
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

test('Flow 1: 407 routes Main Gate -> Academic Block entrance -> Stair A (G -> 4) -> Lab 407 door', () => {
  const route = findRoute('gate', 'lab_407')
  assert.ok(route)
  assert.ok(route.outdoorPoints.length >= 2)
  assert.deepEqual(route.outdoorPoints[0], [0, -55.4])
  assert.deepEqual(route.outdoorPoints.at(-1), [-43.4, 5.5])
  assert.equal(route.hasIndoorLeg, true)
  assert.equal(route.initialFloor, 'G')
  assert.equal(route.destinationFloor, '4')
  assert.match(route.floorChangeText, /^Stair [AB]: Floor G → Floor 4$/)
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
  assert.equal(route.initialFloor, 'G')
  assert.equal(route.destinationFloor, '2')
  assert.match(route.floorChangeText, /^Stair [AB]: Floor G → Floor 2$/)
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

test('Step-free route avoids stairs via ramp/corridor/lift across G-5 and falls back when disconnected', () => {
  // Normal routing (Avoid stairs OFF) still prefers stairs for Lab 307 & Lab 407
  assert.equal(findRoute('gate', 'lab_307').floorChange.mode, 'Stairs')
  assert.equal(findRoute('gate', 'lab_407').floorChange.mode, 'Stairs')

  // Step-free routes to Floors 2, 3, 4, 5 use Ramp Entrance + Lift (G -> target), never stairs
  for (const [destId, targetLevel, doorLabel] of [
    ['lab_207', '2', 'Lab 207 door'],
    ['lab_307', '3', 'Lab 307 door'],
    ['lab_407', '4', 'Lab 407 door'],
    ['lab_505', '5', 'Lab 505 door'],
  ]) {
    const route = findRoute('gate', destId, { avoidStairs: true })
    assert.ok(route, `Expected step-free route for ${destId}`)
    assert.equal(route.noStepFreeRoute, false)
    assert.equal(route.isStepFreeDemo, true)
    assert.equal(route.stepFreeLabel, 'Demo step-free route')
    assert.equal(route.initialFloor, 'G')
    assert.equal(route.destinationFloor, targetLevel)
    assert.equal(route.indoorByFloor['blockA:G'].startRoom.roomId, 'blockA_entrance')
    assert.equal(route.indoorByFloor['blockA:G'].activeVerticalId, 'lift_G')
    assert.ok(route.indoorByFloor['blockA:G'].instructions.some((s) => s.includes(`Take the lift to Floor ${targetLevel}`)))
    assert.equal(route.floorChangeText, `Lift: Floor G → Floor ${targetLevel}`)
    assert.equal(route.indoorByFloor[`blockA:${targetLevel}`].startRoom.roomId, `lift_${targetLevel}`)
    assert.equal(route.indoorByFloor[`blockA:${targetLevel}`].activeVerticalId, `lift_${targetLevel}`)
    assert.equal(route.indoorByFloor[`blockA:${targetLevel}`].targetDoor.label, doorLabel)
    assert.ok(route.indoorByFloor[`blockA:${targetLevel}`].instructions.some((s) => s.includes('Turn')))
    assert.ok(route.steps.some((s) => s.includes(`Take the lift to Floor ${targetLevel}`)))
    assert.ok(route.steps.every((s) => !s.toLowerCase().includes('stair')))
  }

  // Step-free route from Library (G) -> Lab 307 (3) uses Lift (G -> 3) and post-lift corridor turns
  const libTo307 = findRoute('library_room', 'lab_307', { avoidStairs: true })
  assert.equal(libTo307.noStepFreeRoute, false)
  assert.equal(libTo307.floorChangeText, 'Lift: Floor G → Floor 3')
  assert.equal(libTo307.indoorByFloor['blockA:3'].startRoom.roomId, 'lift_3')

  // Step-free route to Admissions Office uses ramp + Ground corridor
  const stepFreeOffice = findRoute('gate', 'admissions_office', { avoidStairs: true })
  assert.equal(stepFreeOffice.noStepFreeRoute, false)
  assert.equal(stepFreeOffice.stepFreeLabel, 'Demo step-free route')

  // Same-floor step-free route stays on Floor 4 without taking the lift
  const sameFloor407 = findRoute('room_401', 'lab_407', { avoidStairs: true })
  assert.equal(sameFloor407.noStepFreeRoute, false)
  assert.equal(sameFloor407.floorChange, null)
  assert.deepEqual(sameFloor407.visitedFloors, ['4'])
  assert.equal(sameFloor407.indoorByFloor['blockA:4'].targetDoor.label, 'Lab 407 door')
  assert.equal(sameFloor407.indoorByFloor['blockA:4'].activeVerticalId, null)
  assert.ok(sameFloor407.steps.every((s) => !s.toLowerCase().includes('take the lift') && !s.toLowerCase().includes('stair')))

  // Disconnected destination: Floor 5 Terrace Annex 506 has stairs-only doorway
  const noStepFreeAnnex = findRoute('gate', 'annex_506', { avoidStairs: true })
  assert.equal(noStepFreeAnnex.noStepFreeRoute, true)
  assert.equal(noStepFreeAnnex.message, 'No mapped step-free route')
  assert.equal(noStepFreeAnnex.outdoorPoints.length, 0)
  assert.equal(noStepFreeAnnex.hasIndoorLeg, false)

  // Normal routing (Avoid stairs OFF) still reaches Terrace Annex 506 via stairs
  const normalAnnex = findRoute('gate', 'annex_506')
  assert.equal(normalAnnex.noStepFreeRoute, false)
  assert.equal(normalAnnex.floorChange.mode, 'Stairs')
  assert.equal(normalAnnex.indoorByFloor['blockA:5'].targetDoor.label, 'Terrace Annex 506 door')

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

test('All six hostels (H1-H4, G1-G2) are searchable by short code and full name and route to lane entrances', () => {
  const shortCodes = [
    ['h1', 'h1Hostel', 'H1 Hostel'],
    ['h2', 'h2Hostel', 'H2 Hostel'],
    ['h3', 'h3Hostel', 'H3 Hostel'],
    ['h4', 'h4Hostel', 'H4 Hostel'],
    ['g1', 'g1Hostel', 'G1 Hostel'],
    ['g2', 'g2Hostel', 'G2 Hostel'],
  ]

  for (const [code, id, fullLabel] of shortCodes) {
    const matchesCode = ALL_PLACES.filter((p) => (
      p.label.toLowerCase().includes(code) ||
      p.aliases?.some((a) => a.toLowerCase().includes(code))
    ))
    assert.ok(matchesCode.some((p) => p.id === id), `Short code ${code} should match ${id}`)

    const matchesFull = ALL_PLACES.filter((p) => p.label.toLowerCase().includes(fullLabel.toLowerCase()))
    assert.ok(matchesFull.some((p) => p.id === id), `Full name ${fullLabel} should match ${id}`)
  }

  // Main Gate -> H3 Hostel ends at H3 entrance [119, 92] behind the courts, not building center [129, 92]
  const toH3 = findRoute('gate', 'h3Hostel')
  assert.ok(toH3)
  assert.equal(toH3.hasIndoorLeg, false)
  assert.deepEqual(toH3.outdoorPoints[0], [0, -55.4])
  assert.deepEqual(toH3.outdoorPoints.at(-1), [119, 92])
  assert.ok(toH3.steps.some((s) => s.includes('H3 Hostel entrance')))

  // H1 faces H3 directly across the Hostel Lane behind the courts
  const h1ToH3 = findRoute('h1Hostel', 'h3Hostel')
  assert.deepEqual(h1ToH3.outdoorPoints, [[104, 92], [111.5, 92], [119, 92]])

  // Main Gate -> G2 Hostel ends at G2 entrance [-134, 31] behind Cricket Ground
  const toG2 = findRoute('gate', 'g2Hostel')
  assert.ok(toG2)
  assert.equal(toG2.hasIndoorLeg, false)
  assert.deepEqual(toG2.outdoorPoints[0], [0, -55.4])
  assert.deepEqual(toG2.outdoorPoints.at(-1), [-134, 31])
  assert.ok(toG2.steps.some((s) => s.includes('G2 Hostel entrance')))

  // G1 -> Cricket Ground routes along the west spine to Cricket Ground pedestrian entrance [-93.5, -18]
  const g1ToCricket = findRoute('g1Hostel', 'cricketGround')
  assert.ok(g1ToCricket)
  assert.equal(g1ToCricket.hasIndoorLeg, false)
  assert.deepEqual(g1ToCricket.outdoorPoints[0], [-102, 31])
  assert.deepEqual(g1ToCricket.outdoorPoints.at(-1), [-93.5, -18])
  assert.ok(g1ToCricket.steps.some((s) => s.includes('Cricket Ground pedestrian entrance')))
})

test('Category filters group Academic, Hostels, Food & Dining, Sports, and Admin cleanly', () => {
  assert.deepEqual(
    CATEGORY_FILTERS.map((c) => c.label),
    ['All', 'Academic', 'Hostels', 'Food & Dining', 'Sports', 'Admin'],
  )

  const hostelSearch = ALL_PLACES.filter((p) => (
    matchesCategoryFilter(p, 'hostels') &&
    (p.label.toLowerCase().includes('h3') || p.aliases?.some((a) => a.toLowerCase().includes('h3')))
  ))
  assert.deepEqual(hostelSearch.map((p) => p.id), ['h3Hostel'])

  const hostelVisible = Object.keys(destinations).filter((key) => isDestinationVisibleInFilter(key, 'hostels', null))
  assert.deepEqual(hostelVisible, ['h1Hostel', 'h2Hostel', 'h3Hostel', 'h4Hostel', 'g1Hostel', 'g2Hostel'])

  const diningVisible = Object.keys(destinations).filter((key) => isDestinationVisibleInFilter(key, 'dining', null))
  assert.deepEqual(diningVisible, ['cafeteria', 'cibusCafe', 'cafegram'])

  const sportsVisible = Object.keys(destinations).filter((key) => isDestinationVisibleInFilter(key, 'sports', null))
  assert.deepEqual(sportsVisible, ['footballGround', 'cricketGround', 'basketballCourt', 'volleyballCourt'])

  const adminPlaces = ALL_PLACES.filter((p) => matchesCategoryFilter(p, 'admin')).map((p) => p.id)
  assert.ok(adminPlaces.includes('library'))
  assert.ok(adminPlaces.includes('blockB'))
  assert.ok(adminPlaces.includes('admissions_office'))
  assert.ok(adminPlaces.includes('accounts_office'))

  const academicPlaces = ALL_PLACES.filter((p) => matchesCategoryFilter(p, 'academic')).map((p) => p.id)
  assert.ok(academicPlaces.includes('blockA'))
  assert.ok(academicPlaces.includes('lab_307'))
  assert.ok(academicPlaces.includes('lab_407'))
  assert.ok(academicPlaces.includes('library_room'))
})

test('Indoor navigation: Library (G) -> Lab 307 (Floor 3) & Classroom 401 (Floor 4) start on G with facing-relative turns', () => {
  // Searchability of 307 -> Lab 307 on Floor 3
  const lab307Matches = ALL_PLACES.filter((p) => (
    p.label.toLowerCase().includes('307') || p.aliases?.some((a) => a.toLowerCase().includes('307'))
  ))
  assert.ok(lab307Matches.some((p) => p.id === 'lab_307' && p.floor === '3'))

  // Library (G) -> Lab 307 (Floor 3)
  const libTo307 = findRoute('library_room', 'lab_307')
  assert.ok(libTo307)
  assert.equal(libTo307.outdoorPoints.length, 0)
  assert.equal(libTo307.initialFloor, 'G')
  assert.equal(libTo307.destinationFloor, '3')
  assert.equal(libTo307.floorChange?.buttonLabel, 'I’m on Floor 3')
  assert.equal(libTo307.indoorByFloor['blockA:G'].activeVerticalId, 'stairA_G')
  assert.ok(libTo307.indoorByFloor['blockA:G'].instructions.some((s) => s.includes('Stair A entrance')))
  assert.equal(libTo307.indoorByFloor['blockA:3'].activeVerticalId, 'stairA_3')
  assert.deepEqual(libTo307.indoorByFloor['blockA:3'].startArrow.dir, { x: 0, y: -1 })
  assert.ok(libTo307.indoorByFloor['blockA:3'].instructions.some((s) => s.includes('Turn right at West Junction')))
  assert.ok(libTo307.indoorByFloor['blockA:3'].instructions.some((s) => s.includes('Turn left at East Junction')))
  assert.equal(libTo307.indoorByFloor['blockA:3'].instructions.at(-1), 'Lab 307 door is on your left')

  // Library (G) -> Classroom 401 (Floor 4)
  const libTo401 = findRoute('library_room', 'room_401')
  assert.ok(libTo401)
  assert.equal(libTo401.initialFloor, 'G')
  assert.equal(libTo401.destinationFloor, '4')
  assert.equal(libTo401.floorChange?.buttonLabel, 'I’m on Floor 4')
  assert.equal(libTo401.indoorByFloor['blockA:4'].activeVerticalId, 'stairA_4')
  assert.equal(libTo401.indoorByFloor['blockA:4'].instructions.at(-1), 'Classroom 401 door is on your right')
})

test('Routes from two different stair landings (Stair A vs Stair B) compute layout-relative turns and sides', () => {
  // Stair A landing (Floor 3) -> Lab 307 crosses West -> Main -> East Wing
  const fromA = findRoute('stairA_3', 'lab_307')
  assert.equal(fromA.initialFloor, '3')
  assert.equal(fromA.indoorByFloor['blockA:3'].activeVerticalId, 'stairA_3')
  assert.ok(fromA.indoorByFloor['blockA:3'].instructions[0].includes('Exit Stair A landing facing North'))
  assert.equal(fromA.indoorByFloor['blockA:3'].instructions.at(-1), 'Lab 307 door is on your left')

  // Stair B landing (Floor 3) -> Lab 307 walks straight up East Wing; Lab 305 is on right wall
  const fromBto307 = findRoute('stairB_3', 'lab_307')
  assert.equal(fromBto307.initialFloor, '3')
  assert.equal(fromBto307.indoorByFloor['blockA:3'].activeVerticalId, 'stairB_3')
  assert.ok(fromBto307.indoorByFloor['blockA:3'].instructions[0].includes('Exit Stair B landing facing North'))
  assert.equal(fromBto307.indoorByFloor['blockA:3'].instructions.at(-1), 'Lab 307 door is on your left')

  const fromBto305 = findRoute('stairB_3', 'lab_305')
  assert.equal(fromBto305.indoorByFloor['blockA:3'].instructions.at(-1), 'Lab 305 door is on your right')

  // Opposite walking heading reverses left/right cleanly (not hardcoded)
  assert.equal(getRelativeTurn({ x: 0, y: -1 }, { x: -1, y: 0 }), 'left')
  assert.equal(getRelativeTurn({ x: 0, y: 1 }, { x: -1, y: 0 }), 'right')
})

test('Lifts and stairs are searchable (lift & elevator match same lifts) with mapped floors served and Nearest mapped lift', () => {
  const search = (q) => ALL_PLACES.filter((p) => (
    p.label.toLowerCase().includes(q) || p.aliases?.some((a) => a.toLowerCase().includes(q))
  )).map((p) => p.id)

  const byLift = search('lift')
  const byElevator = search('elevator')
  assert.deepEqual(byLift, ['nearest_lift', 'lift_G', 'lift_1', 'lift_2', 'lift_3', 'lift_4', 'lift_5'])
  assert.deepEqual(byElevator, byLift)

  const nearestLiftMeta = ALL_PLACES.find((p) => p.id === 'nearest_lift')
  assert.ok(nearestLiftMeta.subtitle.includes('Academic Block'))
  assert.ok(nearestLiftMeta.subtitle.includes('Floors G–5'))

  const byStairs = search('stairs')
  assert.ok(byStairs.includes('stairA_G') && byStairs.includes('stairB_5'))
  const byStairA = search('stair a')
  assert.deepEqual(byStairA, ['stairA_G', 'stairA_1', 'stairA_2', 'stairA_3', 'stairA_4', 'stairA_5'])
  const byStairB = search('stair b')
  assert.deepEqual(byStairB, ['stairB_G', 'stairB_1', 'stairB_2', 'stairB_3', 'stairB_4', 'stairB_5'])

  // Nearest mapped lift from Floor G Reception and Floor 4 Lab 407 selects that floor's lift landing
  const liftFromReception = findNearestLift('reception', { avoidStairs: true })
  assert.equal(liftFromReception.id, 'lift_G')
  const liftFrom407 = findNearestLift('lab_407', { avoidStairs: true })
  assert.equal(liftFrom407.id, 'lift_4')

  // Disconnected stairs-only start falls back cleanly with No mapped step-free route
  assert.equal(findNearestLift('annex_506', { avoidStairs: true }), null)
  const blockedLiftRoute = findRoute('annex_506', 'nearest_lift', { avoidStairs: true })
  assert.equal(blockedLiftRoute.noStepFreeRoute, true)
  assert.equal(blockedLiftRoute.message, 'No mapped step-free route')
})

test('Reception -> Lab 407 and turn marker segments match route instructions', () => {
  const recTo407 = findRoute('reception', 'lab_407')
  assert.ok(recTo407)
  assert.equal(recTo407.initialFloor, 'G')
  assert.equal(recTo407.destinationFloor, '4')
  const floorG = recTo407.indoorByFloor['blockA:G']
  assert.equal(floorG.startRoom.roomId, 'reception')
  assert.equal(floorG.activeVerticalId, 'stairB_G')
  assert.ok(floorG.turnMarkers.some((m) => m.instruction.includes('Turn')))
  assert.ok(floorG.turnMarkers.every((m) => m.segment.length >= 2))
  assert.equal(recTo407.indoorByFloor['blockA:4'].activeVerticalId, 'stairB_4')
  assert.ok(recTo407.indoorByFloor['blockA:4'].turnMarkers.some((m) => m.instruction.includes('Exit Stair B')))
  assert.equal(recTo407.indoorByFloor['blockA:4'].instructions.at(-1), 'Lab 407 door is on your left')
})

test('Outdoor GPS location suggestion checks accuracy and never guesses indoor rooms', () => {
  const reliable = suggestOutdoorStartFromCoords(26.7677, 75.8507, 15)
  assert.equal(reliable.reliable, true)
  assert.equal(reliable.suggestedId, 'gate')

  const poorAccuracy = suggestOutdoorStartFromCoords(26.7677, 75.8507, 120)
  assert.equal(poorAccuracy.reliable, false)
  assert.equal(poorAccuracy.reason, 'poor-accuracy')

  const outsideCampus = suggestOutdoorStartFromCoords(28.6139, 77.209, 10)
  assert.equal(outsideCampus.reliable, false)
  assert.equal(outsideCampus.reason, 'outside-campus')
})
