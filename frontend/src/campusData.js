// Editable campus navigation data: outdoor paths, Academic Block levels (G, 1-5),
// Admin 1 & Admin 2 demo interiors, room/office placements, doors, stairs, and lifts.
// Replace sample floor layouts here when verified Poornima floor plans are available.

export const ACADEMIC_LEVELS = ['G', '1', '2', '3', '4', '5']

export const INDOOR_UNITS_PER_METER = 20
export const STAIR_FLIGHT_METERS = 8
export const LIFT_FLIGHT_METERS = 36

export const OUTDOOR_NODES = {
  gate: { x: 0, z: -55.4, label: 'Main Gate' },
  frontGateOut: { x: 0, z: -59.2, label: 'Main Gate front sidewalk' },
  frontParkingSide: { x: -51, z: -59.2, label: 'Parking front sidewalk' },
  parkingEntrance: { x: -51, z: -55.4, label: 'Parking pedestrian entrance' },
  westFrontSidewalk: { x: -87, z: -59.2, label: 'West campus walkway sidewalk' },
  cricketWalk: { x: -87, z: -18, label: 'Cricket Ground walkway' },
  cricketEntrance: { x: -93.5, z: -18, label: 'Cricket Ground pedestrian entrance' },
  gHostelJunction: { x: -87, z: 23, label: 'G-Hostel promenade corner' },
  g1Walk: { x: -102, z: 23, label: 'G1 Hostel walkway' },
  g1Entrance: { x: -102, z: 31, label: 'G1 Hostel entrance' },
  g2Walk: { x: -134, z: 23, label: 'G2 Hostel walkway' },
  g2Entrance: { x: -134, z: 31, label: 'G2 Hostel entrance' },

  frontEastEnd: { x: 84, z: -59.2, label: 'Sports entrance sidewalk' },
  gate4: { x: 84, z: -55.4, label: 'Gate No. 4' },
  footballPathCorner: { x: 84, z: -36, label: 'Football Ground walkway' },
  footballEntrance: { x: 87.5, z: -36, label: 'Football Ground pedestrian entrance' },
  sportsNorthWest: { x: 84, z: 28, label: 'Sports complex walkway corner' },
  basketballWalk: { x: 98, z: 28, label: 'Basketball Court walkway' },
  basketballEntrance: { x: 98, z: 32, label: 'Basketball Court entrance' },
  courtsMidWalk: { x: 111.5, z: 28, label: 'Sports divider walkway' },
  volleyballWalk: { x: 125, z: 28, label: 'Volleyball Court walkway' },
  volleyballEntrance: { x: 125, z: 32, label: 'Volleyball Court entrance' },
  hostelLaneSouth: { x: 111.5, z: 92, label: 'Hostel lane (H1 / H3)' },
  h1Entrance: { x: 104, z: 92, label: 'H1 Hostel entrance' },
  h3Entrance: { x: 119, z: 92, label: 'H3 Hostel entrance' },
  hostelLaneNorth: { x: 111.5, z: 138, label: 'Hostel lane (H2 / H4)' },
  h2Entrance: { x: 104, z: 138, label: 'H2 Hostel entrance' },
  h4Entrance: { x: 119, z: 138, label: 'H4 Hostel entrance' },

  plazaSouth: { x: 0, z: -27, label: 'Central campus walkway' },
  plazaCenter: { x: 0, z: -3, label: 'Center Point (CP) plaza path' },
  fountainSW: { x: -6, z: -2, label: 'Central plaza west path' },
  fountainSE: { x: 6, z: -2, label: 'Central plaza east path' },
  plazaWest: { x: -8, z: 5.5, label: 'Central plaza west junction' },
  plazaEast: { x: 8, z: 5.5, label: 'Central plaza east junction' },
  fountainNW: { x: -6, z: 12, label: 'Central plaza north-west path' },
  fountainNE: { x: 6, z: 12, label: 'Central plaza north-east path' },
  plazaNorth: { x: 0, z: 13, label: 'Central plaza north path' },
  northSpine: { x: 0, z: 38, label: 'Admin 1 plaza walkway' },
  libraryEntrance: { x: 0, z: 40.5, label: 'Admin 1 entrance' },

  westTurn: { x: -32, z: -27, label: 'Academic Block path corner' },
  westMid: { x: -32, z: 5.5, label: 'Academic Block walkway' },
  blockAEntrance: { x: -43.4, z: 5.5, label: 'Academic Block entrance' },

  eastTurn: { x: 32, z: -27, label: 'Admin 2 path corner' },
  eastMid: { x: 32, z: 5.5, label: 'Admin 2 walkway' },
  eastNorth: { x: 32, z: 36.5, label: 'East campus north walkway' },
  northMidEast: { x: 30, z: 38, label: 'North-east campus path' },
  northEastTurn: { x: 33.5, z: 38, label: 'North-east walkway corner' },
  cafegramWalk: { x: 49, z: 38, label: 'Cafegram walkway' },
  cafegramEntrance: { x: 49, z: 42.5, label: 'Cafegram entrance' },
  blockBEntrance: { x: 43.4, z: 5.5, label: 'Admin 2 entrance' },

  cafeCorner: { x: 35, z: -27, label: 'PU Canteen walkway corner' },
  cafeteriaEntrance: { x: 35, z: -35, label: 'PU Canteen entrance path' },
  cafeSW: { x: 35, z: -49, label: 'PU Canteen south-west path' },
  cafeSE: { x: 61, z: -49, label: 'PU Canteen south-east path' },
  cibusEntrance: { x: 61, z: -29, label: 'Cibus Cafe entrance' },
}

export const OUTDOOR_EDGES = [
  ['gate', 'frontGateOut'],
  ['frontGateOut', 'frontParkingSide'],
  ['frontParkingSide', 'parkingEntrance'],
  ['frontParkingSide', 'westFrontSidewalk'],
  ['westFrontSidewalk', 'cricketWalk'],
  ['cricketWalk', 'cricketEntrance'],
  ['cricketWalk', 'gHostelJunction'],
  ['gHostelJunction', 'g1Walk'],
  ['g1Walk', 'g1Entrance'],
  ['g1Walk', 'g2Walk'],
  ['g2Walk', 'g2Entrance'],
  ['frontGateOut', 'frontEastEnd'],
  ['frontEastEnd', 'gate4'],
  ['gate4', 'footballPathCorner'],
  ['footballPathCorner', 'footballEntrance'],
  ['footballPathCorner', 'sportsNorthWest'],
  ['sportsNorthWest', 'basketballWalk'],
  ['basketballWalk', 'basketballEntrance'],
  ['basketballWalk', 'courtsMidWalk'],
  ['courtsMidWalk', 'volleyballWalk'],
  ['volleyballWalk', 'volleyballEntrance'],
  ['courtsMidWalk', 'hostelLaneSouth'],
  ['hostelLaneSouth', 'h1Entrance'],
  ['hostelLaneSouth', 'h3Entrance'],
  ['hostelLaneSouth', 'hostelLaneNorth'],
  ['hostelLaneNorth', 'h2Entrance'],
  ['hostelLaneNorth', 'h4Entrance'],

  ['gate', 'plazaSouth'],
  ['plazaSouth', 'plazaCenter'],
  ['plazaCenter', 'fountainSW'],
  ['fountainSW', 'plazaWest'],
  ['plazaCenter', 'fountainSE'],
  ['fountainSE', 'plazaEast'],
  ['plazaWest', 'fountainNW'],
  ['fountainNW', 'plazaNorth'],
  ['plazaEast', 'fountainNE'],
  ['fountainNE', 'plazaNorth'],
  ['plazaNorth', 'northSpine'],
  ['northSpine', 'libraryEntrance'],

  ['plazaSouth', 'westTurn'],
  ['westTurn', 'westMid'],
  ['plazaWest', 'westMid'],
  ['westMid', 'blockAEntrance'],

  ['plazaSouth', 'eastTurn'],
  ['eastTurn', 'eastMid'],
  ['eastMid', 'eastNorth'],
  ['eastNorth', 'northMidEast'],
  ['northMidEast', 'northSpine'],
  ['eastNorth', 'northEastTurn'],
  ['northEastTurn', 'cafegramWalk'],
  ['cafegramWalk', 'cafegramEntrance'],
  ['plazaEast', 'eastMid'],
  ['eastMid', 'blockBEntrance'],

  ['eastTurn', 'cafeCorner'],
  ['cafeCorner', 'cafeteriaEntrance'],
  ['cafeteriaEntrance', 'cafeSW'],
  ['cafeSW', 'cafeSE'],
  ['cafeSE', 'cibusEntrance'],
]

export const FLOOR_SLOTS = {
  topLeft: { x: 30, y: 30, w: 310, h: 190, door: { x: 185, y: 220 }, doorEdge: 'bottom', corridor: { x: 185, y: 300 }, inside: { x: 185, y: 145 } },
  topCenter: { x: 350, y: 30, w: 300, h: 190, door: { x: 500, y: 220 }, doorEdge: 'bottom', corridor: { x: 500, y: 300 }, inside: { x: 500, y: 145 } },
  topRight: { x: 660, y: 30, w: 310, h: 190, door: { x: 815, y: 220 }, doorEdge: 'bottom', corridor: { x: 815, y: 300 }, inside: { x: 815, y: 145 } },
  bottomLeft: { x: 30, y: 380, w: 250, h: 190, door: { x: 155, y: 380 }, doorEdge: 'top', corridor: { x: 155, y: 300 }, inside: { x: 155, y: 465 } },
  bottomCenter: { x: 295, y: 380, w: 395, h: 190, door: { x: 492, y: 380 }, doorEdge: 'top', corridor: { x: 492, y: 300 }, inside: { x: 492, y: 465 } },
  bottomRight: { x: 700, y: 380, w: 270, h: 190, door: { x: 835, y: 380 }, doorEdge: 'top', corridor: { x: 835, y: 300 }, inside: { x: 835, y: 465 } },
}

export const ACADEMIC_CORRIDOR_NODES = {
  wNorth: { x: 160, y: 145, branch: 'West Wing' },
  wJct: { x: 160, y: 320, branch: 'West Junction', isJunction: true, landmark: 'West Junction' },
  wSouth: { x: 160, y: 480, branch: 'West Wing' },
  lMid: { x: 300, y: 320, branch: 'Main Corridor', landmark: 'Lift Lobby' },
  cMid: { x: 480, y: 320, branch: 'Main Corridor', landmark: 'Central Lobby' },
  eMid: { x: 680, y: 320, branch: 'Main Corridor' },
  eJct: { x: 840, y: 320, branch: 'East Junction', isJunction: true, landmark: 'East Junction' },
  eNorth: { x: 840, y: 145, branch: 'East Wing' },
  eSouth: { x: 840, y: 480, branch: 'East Wing' },
}

export const ACADEMIC_CORRIDOR_EDGES = [
  ['wNorth', 'wJct'],
  ['wJct', 'wSouth'],
  ['wJct', 'lMid'],
  ['lMid', 'cMid'],
  ['cMid', 'eMid'],
  ['eMid', 'eJct'],
  ['eNorth', 'eJct'],
  ['eJct', 'eSouth'],
]

export const ACADEMIC_SLOTS = {
  westWingNorthOuter: {
    x: 20, y: 50, w: 100, h: 190,
    door: { x: 120, y: 145 }, doorEdge: 'right', corridorId: 'wNorth', inside: { x: 70, y: 145 },
  },
  westWingNorthInner: {
    x: 200, y: 50, w: 135, h: 190,
    door: { x: 200, y: 145 }, doorEdge: 'left', corridorId: 'wNorth', inside: { x: 268, y: 145 },
  },
  centerNorth: {
    x: 365, y: 80, w: 230, h: 200,
    door: { x: 480, y: 280 }, doorEdge: 'bottom', corridorId: 'cMid', inside: { x: 480, y: 180 },
  },
  eastWingNorthInner: {
    x: 645, y: 50, w: 155, h: 190,
    door: { x: 800, y: 145 }, doorEdge: 'right', corridorId: 'eNorth', inside: { x: 722, y: 145 },
  },
  eastWingNorthOuter: {
    x: 880, y: 50, w: 100, h: 190,
    door: { x: 880, y: 145 }, doorEdge: 'left', corridorId: 'eNorth', inside: { x: 930, y: 145 },
  },
  westStairA: {
    x: 40, y: 490, w: 160, h: 130,
    door: { x: 160, y: 490 }, doorEdge: 'top', corridorId: 'wSouth', inside: { x: 160, y: 555 },
  },
  centralLift: {
    x: 230, y: 360, w: 125, h: 130,
    door: { x: 300, y: 360 }, doorEdge: 'top', corridorId: 'lMid', inside: { x: 300, y: 425 },
  },
  centerSouth: {
    x: 380, y: 360, w: 200, h: 220,
    door: { x: 480, y: 360 }, doorEdge: 'top', corridorId: 'cMid', inside: { x: 480, y: 470 },
  },
  centralSouthEast: {
    x: 605, y: 360, w: 165, h: 140,
    door: { x: 680, y: 360 }, doorEdge: 'top', corridorId: 'eMid', inside: { x: 680, y: 430 },
  },
  eastStairB: {
    x: 800, y: 490, w: 160, h: 130,
    door: { x: 840, y: 490 }, doorEdge: 'top', corridorId: 'eSouth', inside: { x: 840, y: 555 },
  },
}

export const INDOOR_FLOOR_PLANS = {
  G: {
    level: 'G',
    title: 'Ground Floor (G)',
    isSample: true,
    rooms: [
      { id: 'library_room', slot: 'westWingNorthOuter', label: 'Library', kind: 'library', aliases: ['library', 'ground library'], doorLabel: 'Library door' },
      { id: 'reception', slot: 'centerNorth', label: 'Reception', kind: 'room', aliases: ['help desk', 'reception'], doorLabel: 'Reception door' },
      { id: 'room_g1', slot: 'eastWingNorthOuter', label: 'Lecture Hall G1', kind: 'room', aliases: ['lecture hall g1'], doorLabel: 'Lecture Hall G1 door' },
      { id: 'stairA_G', slot: 'westStairA', label: 'Stair A (G–5)', shortLabel: 'Stair A', stairGroup: 'A', kind: 'stairs', servedFloors: 'Floors G–5', aliases: ['stairs', 'stair a', 'stair a floor g'], doorLabel: 'Stair A entrance', landingLabel: 'Stair A landing' },
      { id: 'lift_G', slot: 'centralLift', label: 'Lift (G–5)', shortLabel: 'Lift', kind: 'lift', servedFloors: 'Floors G–5', aliases: ['lift', 'elevator', 'lift floor g', 'elevator floor g'], doorLabel: 'Lift entrance', landingLabel: 'Lift landing' },
      { id: 'blockA_entrance', slot: 'centerSouth', label: 'Ramp Entrance', kind: 'entrance', insideOverride: { x: 480, y: 545 }, doorLabel: 'Academic Block entrance' },
      { id: 'washroom_G', slot: 'centralSouthEast', label: 'Washroom (G)', kind: 'washroom', aliases: ['washroom', 'restroom', 'toilet'], doorLabel: 'Washroom (G) door' },
      { id: 'stairB_G', slot: 'eastStairB', label: 'Stair B (G–5)', shortLabel: 'Stair B', stairGroup: 'B', kind: 'stairs', servedFloors: 'Floors G–5', aliases: ['stairs', 'stair b', 'stair b floor g'], doorLabel: 'Stair B entrance', landingLabel: 'Stair B landing' },
    ],
  },
  1: {
    level: '1',
    title: 'Floor 1',
    isSample: true,
    rooms: [
      { id: 'room_101', slot: 'westWingNorthInner', label: 'Classroom 101', kind: 'room', aliases: ['101', 'classroom 101', 'room 101'], doorLabel: 'Classroom 101 door' },
      { id: 'room_102', slot: 'centerNorth', label: 'Classroom 102', kind: 'room', aliases: ['102', 'classroom 102', 'room 102'], doorLabel: 'Classroom 102 door' },
      { id: 'computer_lab', slot: 'eastWingNorthInner', label: 'Computer Lab', kind: 'lab', aliases: ['computer lab', 'lab 1'], doorLabel: 'Computer Lab door' },
      { id: 'stairA_1', slot: 'westStairA', label: 'Stair A (G–5)', shortLabel: 'Stair A', stairGroup: 'A', kind: 'stairs', servedFloors: 'Floors G–5', aliases: ['stairs', 'stair a', 'stair a floor 1'], doorLabel: 'Stair A entrance', landingLabel: 'Stair A landing' },
      { id: 'lift_1', slot: 'centralLift', label: 'Lift (G–5)', shortLabel: 'Lift', kind: 'lift', servedFloors: 'Floors G–5', aliases: ['lift', 'elevator', 'lift floor 1', 'elevator floor 1'], doorLabel: 'Lift entrance', landingLabel: 'Lift landing' },
      { id: 'room_103', slot: 'centerSouth', label: 'Seminar Room 103', kind: 'room', aliases: ['103', 'seminar room 103'], doorLabel: 'Seminar Room 103 door' },
      { id: 'washroom_1', slot: 'centralSouthEast', label: 'Washroom (1)', kind: 'washroom', aliases: ['washroom', 'restroom', 'toilet'], doorLabel: 'Washroom (Floor 1) door' },
      { id: 'stairB_1', slot: 'eastStairB', label: 'Stair B (G–5)', shortLabel: 'Stair B', stairGroup: 'B', kind: 'stairs', servedFloors: 'Floors G–5', aliases: ['stairs', 'stair b', 'stair b floor 1'], doorLabel: 'Stair B entrance', landingLabel: 'Stair B landing' },
    ],
  },
  2: {
    level: '2',
    title: 'Floor 2',
    isSample: true,
    rooms: [
      { id: 'room_201', slot: 'westWingNorthInner', label: 'Classroom 201', kind: 'room', aliases: ['201', 'classroom 201', 'room 201'], doorLabel: 'Classroom 201 door' },
      { id: 'room_205', slot: 'centerNorth', label: 'Classroom 205', kind: 'room', aliases: ['205', 'classroom 205', 'room 205'], doorLabel: 'Classroom 205 door' },
      { id: 'lab_207', slot: 'eastWingNorthInner', label: 'Lab 207', kind: 'lab', aliases: ['207', 'lab 207'], doorLabel: 'Lab 207 door' },
      { id: 'stairA_2', slot: 'westStairA', label: 'Stair A (G–5)', shortLabel: 'Stair A', stairGroup: 'A', kind: 'stairs', servedFloors: 'Floors G–5', aliases: ['stairs', 'stair a', 'stair a floor 2'], doorLabel: 'Stair A entrance', landingLabel: 'Stair A landing' },
      { id: 'lift_2', slot: 'centralLift', label: 'Lift (G–5)', shortLabel: 'Lift', kind: 'lift', servedFloors: 'Floors G–5', aliases: ['lift', 'elevator', 'lift floor 2', 'elevator floor 2'], doorLabel: 'Lift entrance', landingLabel: 'Lift landing' },
      { id: 'room_203', slot: 'centerSouth', label: 'Classroom 203', kind: 'room', aliases: ['203', 'classroom 203', 'room 203'], doorLabel: 'Classroom 203 door' },
      { id: 'washroom_2', slot: 'centralSouthEast', label: 'Washroom (2)', kind: 'washroom', aliases: ['washroom', 'restroom', 'toilet'], doorLabel: 'Washroom (Floor 2) door' },
      { id: 'stairB_2', slot: 'eastStairB', label: 'Stair B (G–5)', shortLabel: 'Stair B', stairGroup: 'B', kind: 'stairs', servedFloors: 'Floors G–5', aliases: ['stairs', 'stair b', 'stair b floor 2'], doorLabel: 'Stair B entrance', landingLabel: 'Stair B landing' },
    ],
  },
  3: {
    level: '3',
    title: 'Floor 3',
    isSample: true,
    rooms: [
      { id: 'room_301', slot: 'westWingNorthOuter', label: 'Classroom 301', kind: 'room', aliases: ['301', 'classroom 301', 'room 301'], doorLabel: 'Classroom 301 door' },
      { id: 'room_303', slot: 'centerNorth', label: 'Classroom 303', kind: 'room', aliases: ['303', 'classroom 303', 'room 303'], doorLabel: 'Classroom 303 door' },
      { id: 'lab_307', slot: 'eastWingNorthInner', label: 'Lab 307', kind: 'lab', aliases: ['307', 'lab 307'], doorLabel: 'Lab 307 door' },
      { id: 'lab_305', slot: 'eastWingNorthOuter', label: 'Lab 305', kind: 'lab', aliases: ['305', 'lab 305'], doorLabel: 'Lab 305 door' },
      { id: 'stairA_3', slot: 'westStairA', label: 'Stair A (G–5)', shortLabel: 'Stair A', stairGroup: 'A', kind: 'stairs', servedFloors: 'Floors G–5', aliases: ['stairs', 'stair a', 'stair a floor 3'], doorLabel: 'Stair A entrance', landingLabel: 'Stair A landing' },
      { id: 'lift_3', slot: 'centralLift', label: 'Lift (G–5)', shortLabel: 'Lift', kind: 'lift', servedFloors: 'Floors G–5', aliases: ['lift', 'elevator', 'lift floor 3', 'elevator floor 3'], doorLabel: 'Lift entrance', landingLabel: 'Lift landing' },
      { id: 'room_302', slot: 'centerSouth', label: 'Faculty Room 302', kind: 'room', aliases: ['302', 'faculty room 302'], doorLabel: 'Faculty Room 302 door' },
      { id: 'washroom_3', slot: 'centralSouthEast', label: 'Washroom (3)', kind: 'washroom', aliases: ['washroom', 'restroom', 'toilet'], doorLabel: 'Washroom (Floor 3) door' },
      { id: 'stairB_3', slot: 'eastStairB', label: 'Stair B (G–5)', shortLabel: 'Stair B', stairGroup: 'B', kind: 'stairs', servedFloors: 'Floors G–5', aliases: ['stairs', 'stair b', 'stair b floor 3'], doorLabel: 'Stair B entrance', landingLabel: 'Stair B landing' },
    ],
  },
  4: {
    level: '4',
    title: 'Floor 4',
    isSample: true,
    rooms: [
      { id: 'room_401', slot: 'westWingNorthInner', label: 'Classroom 401', kind: 'room', aliases: ['401', 'classroom 401', 'room 401'], doorLabel: 'Classroom 401 door' },
      { id: 'room_405', slot: 'centerNorth', label: 'Classroom 405', kind: 'room', aliases: ['405', 'classroom 405', 'room 405'], doorLabel: 'Classroom 405 door' },
      { id: 'lab_407', slot: 'eastWingNorthInner', label: 'Lab 407', kind: 'lab', aliases: ['407', 'lab 407'], doorLabel: 'Lab 407 door' },
      { id: 'stairA_4', slot: 'westStairA', label: 'Stair A (G–5)', shortLabel: 'Stair A', stairGroup: 'A', kind: 'stairs', servedFloors: 'Floors G–5', aliases: ['stairs', 'stair a', 'stair a floor 4'], doorLabel: 'Stair A entrance', landingLabel: 'Stair A landing' },
      { id: 'lift_4', slot: 'centralLift', label: 'Lift (G–5)', shortLabel: 'Lift', kind: 'lift', servedFloors: 'Floors G–5', aliases: ['lift', 'elevator', 'lift floor 4', 'elevator floor 4'], doorLabel: 'Lift entrance', landingLabel: 'Lift landing' },
      { id: 'room_403', slot: 'centerSouth', label: 'Project Room 403', kind: 'room', aliases: ['403', 'project room 403'], doorLabel: 'Project Room 403 door' },
      { id: 'washroom_4', slot: 'centralSouthEast', label: 'Washroom (4)', kind: 'washroom', aliases: ['washroom', 'restroom', 'toilet'], doorLabel: 'Washroom (Floor 4) door' },
      { id: 'stairB_4', slot: 'eastStairB', label: 'Stair B (G–5)', shortLabel: 'Stair B', stairGroup: 'B', kind: 'stairs', servedFloors: 'Floors G–5', aliases: ['stairs', 'stair b', 'stair b floor 4'], doorLabel: 'Stair B entrance', landingLabel: 'Stair B landing' },
    ],
  },
  5: {
    level: '5',
    title: 'Floor 5',
    isSample: true,
    rooms: [
      { id: 'room_501', slot: 'westWingNorthInner', label: 'Classroom 501', kind: 'room', aliases: ['501', 'classroom 501', 'room 501'], doorLabel: 'Classroom 501 door' },
      { id: 'room_503', slot: 'centerNorth', label: 'Studio 503', kind: 'room', aliases: ['503', 'studio 503'], doorLabel: 'Studio 503 door' },
      { id: 'lab_505', slot: 'eastWingNorthInner', label: 'Lab 505', kind: 'lab', aliases: ['505', 'lab 505'], doorLabel: 'Lab 505 door' },
      { id: 'annex_506', slot: 'eastWingNorthOuter', label: 'Terrace Annex 506', shortLabel: 'Annex 506', kind: 'room', aliases: ['506', 'annex 506', 'terrace annex 506'], doorLabel: 'Terrace Annex 506 door', stepFree: false },
      { id: 'stairA_5', slot: 'westStairA', label: 'Stair A (G–5)', shortLabel: 'Stair A', stairGroup: 'A', kind: 'stairs', servedFloors: 'Floors G–5', aliases: ['stairs', 'stair a', 'stair a floor 5'], doorLabel: 'Stair A entrance', landingLabel: 'Stair A landing' },
      { id: 'lift_5', slot: 'centralLift', label: 'Lift (G–5)', shortLabel: 'Lift', kind: 'lift', servedFloors: 'Floors G–5', aliases: ['lift', 'elevator', 'lift floor 5', 'elevator floor 5'], doorLabel: 'Lift entrance', landingLabel: 'Lift landing' },
      { id: 'room_502', slot: 'centerSouth', label: 'Reading Room 502', kind: 'room', aliases: ['502', 'reading room 502'], doorLabel: 'Reading Room 502 door' },
      { id: 'washroom_5', slot: 'centralSouthEast', label: 'Washroom (5)', kind: 'washroom', aliases: ['washroom', 'restroom', 'toilet'], doorLabel: 'Washroom (Floor 5) door' },
      { id: 'stairB_5', slot: 'eastStairB', label: 'Stair B (G–5)', shortLabel: 'Stair B', stairGroup: 'B', kind: 'stairs', servedFloors: 'Floors G–5', aliases: ['stairs', 'stair b', 'stair b floor 5'], doorLabel: 'Stair B entrance', landingLabel: 'Stair B landing' },
    ],
  },
}

// Demo interior layouts for Admin 1 (library key) and Admin 2 (blockB key).
// Replace with verified Poornima office room locations when available.
export const ADMIN_INTERIOR_PLANS = {
  library: {
    buildingKey: 'library',
    buildingName: 'Admin 1',
    level: 'G',
    title: 'Ground Floor (G)',
    isSample: true,
    entranceNode: 'libraryEntrance',
    entranceRoomId: 'admin1_entrance',
    rooms: [
      { id: 'admissions_office', slot: 'topLeft', label: 'Admissions Office', kind: 'office', aliases: ['admissions', 'admissions office', 'admission'], doorLabel: 'Admissions Office door' },
      { id: 'admin1_helpdesk', slot: 'topCenter', label: 'Student Help Desk', kind: 'room', aliases: ['student help desk'], doorLabel: 'Student Help Desk door' },
      { id: 'admin1_registrar', slot: 'topRight', label: 'Registrar Office', kind: 'office', aliases: ['registrar', 'registrar office'], doorLabel: 'Registrar Office door' },
      { id: 'admin1_waiting', slot: 'bottomLeft', label: 'Waiting Lounge', kind: 'room' },
      { id: 'admin1_entrance', slot: 'bottomCenter', label: 'Ramp Entrance', kind: 'entrance', insideOverride: { x: 492, y: 535 }, doorLabel: 'Admin 1 entrance' },
      { id: 'admin1_records', slot: 'bottomRight', label: 'Records Room', kind: 'room' },
    ],
  },
  blockB: {
    buildingKey: 'blockB',
    buildingName: 'Admin 2',
    level: 'G',
    title: 'Ground Floor (G)',
    isSample: true,
    entranceNode: 'blockBEntrance',
    entranceRoomId: 'admin2_entrance',
    rooms: [
      { id: 'accounts_office', slot: 'topLeft', label: 'Accounts Office', kind: 'office', aliases: ['accounts', 'accounts office', 'fees', 'fee counter'], doorLabel: 'Accounts Office door' },
      { id: 'admin2_counter', slot: 'topCenter', label: 'Fee Counter', kind: 'room', aliases: ['fee counter', 'counter'], doorLabel: 'Fee Counter door' },
      { id: 'admin2_exam', slot: 'topRight', label: 'Exam Cell', kind: 'office', aliases: ['exam cell'], doorLabel: 'Exam Cell door' },
      { id: 'admin2_waiting', slot: 'bottomLeft', label: 'Waiting Area', kind: 'room' },
      { id: 'admin2_entrance', slot: 'bottomCenter', label: 'Ramp Entrance', kind: 'entrance', insideOverride: { x: 492, y: 535 }, doorLabel: 'Admin 2 entrance' },
      { id: 'admin2_staff', slot: 'bottomRight', label: 'Admin Staff Room', kind: 'room' },
    ],
  },
}
