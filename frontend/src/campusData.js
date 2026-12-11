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
  frontEastEnd: { x: 84, z: -59.2, label: 'Sports entrance sidewalk' },
  gate4: { x: 84, z: -55.4, label: 'Gate No. 4' },
  footballPathCorner: { x: 84, z: -36, label: 'Football Ground walkway' },
  footballEntrance: { x: 87.5, z: -36, label: 'Football Ground pedestrian entrance' },
  sportsNorthWest: { x: 84, z: 28, label: 'Sports complex walkway corner' },
  basketballWalk: { x: 98, z: 28, label: 'Basketball Court walkway' },
  basketballEntrance: { x: 98, z: 32, label: 'Basketball Court entrance' },
  volleyballWalk: { x: 125, z: 28, label: 'Volleyball Court walkway' },
  volleyballEntrance: { x: 125, z: 32, label: 'Volleyball Court entrance' },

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
  ['frontGateOut', 'frontEastEnd'],
  ['frontEastEnd', 'gate4'],
  ['gate4', 'footballPathCorner'],
  ['footballPathCorner', 'footballEntrance'],
  ['footballPathCorner', 'sportsNorthWest'],
  ['sportsNorthWest', 'basketballWalk'],
  ['basketballWalk', 'basketballEntrance'],
  ['basketballWalk', 'volleyballWalk'],
  ['volleyballWalk', 'volleyballEntrance'],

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
  topLeft: { x: 30, y: 30, w: 310, h: 190, door: { x: 185, y: 220 }, corridor: { x: 185, y: 300 }, inside: { x: 185, y: 145 } },
  topCenter: { x: 350, y: 30, w: 300, h: 190, door: { x: 500, y: 220 }, corridor: { x: 500, y: 300 }, inside: { x: 500, y: 145 } },
  topRight: { x: 660, y: 30, w: 310, h: 190, door: { x: 815, y: 220 }, corridor: { x: 815, y: 300 }, inside: { x: 815, y: 145 } },
  bottomLeft: { x: 30, y: 380, w: 250, h: 190, door: { x: 155, y: 380 }, corridor: { x: 155, y: 300 }, inside: { x: 155, y: 465 } },
  bottomStairs: { x: 30, y: 380, w: 140, h: 190, door: { x: 100, y: 380 }, corridor: { x: 100, y: 300 }, inside: { x: 100, y: 465 } },
  bottomLift: { x: 180, y: 380, w: 105, h: 190, door: { x: 232, y: 380 }, corridor: { x: 232, y: 300 }, inside: { x: 232, y: 465 } },
  bottomCenter: { x: 295, y: 380, w: 395, h: 190, door: { x: 492, y: 380 }, corridor: { x: 492, y: 300 }, inside: { x: 492, y: 465 } },
  bottomRight: { x: 700, y: 380, w: 270, h: 190, door: { x: 835, y: 380 }, corridor: { x: 835, y: 300 }, inside: { x: 835, y: 465 } },
}

export const INDOOR_FLOOR_PLANS = {
  G: {
    level: 'G',
    title: 'Ground Floor (G)',
    isSample: true,
    rooms: [
      { id: 'library_room', slot: 'topLeft', label: 'Library', kind: 'library', aliases: ['library', 'ground library'], doorLabel: 'Library door' },
      { id: 'reception', slot: 'topCenter', label: 'Reception', kind: 'room', aliases: ['help desk'], doorLabel: 'Reception door' },
      { id: 'room_g1', slot: 'topRight', label: 'Lecture Hall G1', kind: 'room', aliases: ['g1', 'lecture hall g1'], doorLabel: 'Lecture Hall G1 door' },
      { id: 'stairs_G', slot: 'bottomStairs', label: 'Stairs (G–5)', kind: 'stairs' },
      { id: 'lift_G', slot: 'bottomLift', label: 'Lift (G–2)', kind: 'lift' },
      { id: 'blockA_entrance', slot: 'bottomCenter', label: 'Ramp Entrance', kind: 'entrance', insideOverride: { x: 492, y: 535 }, doorLabel: 'Academic Block entrance' },
      { id: 'washroom_G', slot: 'bottomRight', label: 'Washroom (G)', kind: 'washroom', aliases: ['washroom', 'restroom', 'toilet'], doorLabel: 'Washroom (G) door' },
    ],
  },
  1: {
    level: '1',
    title: 'Floor 1',
    isSample: true,
    rooms: [
      { id: 'room_101', slot: 'topLeft', label: 'Classroom 101', kind: 'room', aliases: ['101', 'classroom 101', 'room 101'], doorLabel: 'Classroom 101 door' },
      { id: 'room_102', slot: 'topCenter', label: 'Classroom 102', kind: 'room', aliases: ['102', 'classroom 102', 'room 102'], doorLabel: 'Classroom 102 door' },
      { id: 'computer_lab', slot: 'topRight', label: 'Computer Lab', kind: 'lab', aliases: ['computer lab', 'lab 1'], doorLabel: 'Computer Lab door' },
      { id: 'stairs_1', slot: 'bottomStairs', label: 'Stairs (G–5)', kind: 'stairs' },
      { id: 'lift_1', slot: 'bottomLift', label: 'Lift (G–2)', kind: 'lift' },
      { id: 'room_103', slot: 'bottomCenter', label: 'Seminar Room 103', kind: 'room', aliases: ['103', 'seminar room 103'], doorLabel: 'Seminar Room 103 door' },
      { id: 'washroom_1', slot: 'bottomRight', label: 'Washroom (1)', kind: 'washroom', aliases: ['washroom', 'restroom', 'toilet'], doorLabel: 'Washroom (Floor 1) door' },
    ],
  },
  2: {
    level: '2',
    title: 'Floor 2',
    isSample: true,
    rooms: [
      { id: 'room_201', slot: 'topLeft', label: 'Classroom 201', kind: 'room', aliases: ['201', 'classroom 201', 'room 201'], doorLabel: 'Classroom 201 door' },
      { id: 'room_205', slot: 'topCenter', label: 'Classroom 205', kind: 'room', aliases: ['205', 'classroom 205', 'room 205'], doorLabel: 'Classroom 205 door' },
      { id: 'lab_207', slot: 'topRight', label: 'Lab 207', kind: 'lab', aliases: ['207', 'lab 207'], doorLabel: 'Lab 207 door' },
      { id: 'stairs_2', slot: 'bottomStairs', label: 'Stairs (G–5)', kind: 'stairs' },
      { id: 'lift_2', slot: 'bottomLift', label: 'Lift (G–2)', kind: 'lift' },
      { id: 'room_203', slot: 'bottomCenter', label: 'Classroom 203', kind: 'room', aliases: ['203', 'classroom 203', 'room 203'], doorLabel: 'Classroom 203 door' },
      { id: 'washroom_2', slot: 'bottomRight', label: 'Washroom (2)', kind: 'washroom', aliases: ['washroom', 'restroom', 'toilet'], doorLabel: 'Washroom (Floor 2) door' },
    ],
  },
  3: {
    level: '3',
    title: 'Floor 3',
    isSample: true,
    rooms: [
      { id: 'room_301', slot: 'topLeft', label: 'Classroom 301', kind: 'room', aliases: ['301', 'classroom 301', 'room 301'], doorLabel: 'Classroom 301 door' },
      { id: 'room_303', slot: 'topCenter', label: 'Classroom 303', kind: 'room', aliases: ['303', 'classroom 303', 'room 303'], doorLabel: 'Classroom 303 door' },
      { id: 'lab_305', slot: 'topRight', label: 'Lab 305', kind: 'lab', aliases: ['305', 'lab 305'], doorLabel: 'Lab 305 door' },
      { id: 'stairs_3', slot: 'bottomStairs', label: 'Stairs (G–5)', kind: 'stairs' },
      { id: 'room_302', slot: 'bottomCenter', label: 'Faculty Room 302', kind: 'room', aliases: ['302', 'faculty room 302'], doorLabel: 'Faculty Room 302 door' },
      { id: 'washroom_3', slot: 'bottomRight', label: 'Washroom (3)', kind: 'washroom', aliases: ['washroom', 'restroom', 'toilet'], doorLabel: 'Washroom (Floor 3) door' },
    ],
  },
  4: {
    level: '4',
    title: 'Floor 4',
    isSample: true,
    rooms: [
      { id: 'room_401', slot: 'topLeft', label: 'Classroom 401', kind: 'room', aliases: ['401', 'classroom 401', 'room 401'], doorLabel: 'Classroom 401 door' },
      { id: 'room_405', slot: 'topCenter', label: 'Classroom 405', kind: 'room', aliases: ['405', 'classroom 405', 'room 405'], doorLabel: 'Classroom 405 door' },
      { id: 'lab_407', slot: 'topRight', label: 'Lab 407', kind: 'lab', aliases: ['407', 'lab 407'], doorLabel: 'Lab 407 door' },
      { id: 'stairs_4', slot: 'bottomStairs', label: 'Stairs (G–5)', kind: 'stairs' },
      { id: 'room_403', slot: 'bottomCenter', label: 'Project Room 403', kind: 'room', aliases: ['403', 'project room 403'], doorLabel: 'Project Room 403 door' },
      { id: 'washroom_4', slot: 'bottomRight', label: 'Washroom (4)', kind: 'washroom', aliases: ['washroom', 'restroom', 'toilet'], doorLabel: 'Washroom (Floor 4) door' },
    ],
  },
  5: {
    level: '5',
    title: 'Floor 5',
    isSample: true,
    rooms: [
      { id: 'room_501', slot: 'topLeft', label: 'Classroom 501', kind: 'room', aliases: ['501', 'classroom 501', 'room 501'], doorLabel: 'Classroom 501 door' },
      { id: 'room_503', slot: 'topCenter', label: 'Studio 503', kind: 'room', aliases: ['503', 'studio 503'], doorLabel: 'Studio 503 door' },
      { id: 'lab_505', slot: 'topRight', label: 'Lab 505', kind: 'lab', aliases: ['505', 'lab 505'], doorLabel: 'Lab 505 door' },
      { id: 'stairs_5', slot: 'bottomStairs', label: 'Stairs (G–5)', kind: 'stairs' },
      { id: 'room_502', slot: 'bottomCenter', label: 'Reading Room 502', kind: 'room', aliases: ['502', 'reading room 502'], doorLabel: 'Reading Room 502 door' },
      { id: 'washroom_5', slot: 'bottomRight', label: 'Washroom (5)', kind: 'washroom', aliases: ['washroom', 'restroom', 'toilet'], doorLabel: 'Washroom (Floor 5) door' },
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
