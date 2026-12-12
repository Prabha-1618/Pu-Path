import {
  ACADEMIC_CORRIDOR_EDGES,
  ACADEMIC_CORRIDOR_NODES,
  ACADEMIC_LEVELS,
  ACADEMIC_SLOTS,
  ADMIN_INTERIOR_PLANS,
  FLOOR_SLOTS,
  INDOOR_FLOOR_PLANS,
  INDOOR_UNITS_PER_METER,
  LIFT_FLIGHT_METERS,
  OUTDOOR_EDGES,
  OUTDOOR_NODES,
  STAIR_FLIGHT_METERS,
} from './campusData.js'
import { destinations } from './campusLocations.js'

function buildGraph() {
  const nodes = new Map()
  const edges = new Map()

  function addNode(id, meta) {
    nodes.set(id, { id, ...meta })
    if (!edges.has(id)) edges.set(id, [])
  }

  function addEdge(a, b, weight, meta = {}) {
    edges.get(a).push({ to: b, weight, stepFree: true, ...meta })
    edges.get(b).push({ to: a, weight, stepFree: true, ...meta })
  }

  for (const [id, data] of Object.entries(OUTDOOR_NODES)) {
    addNode(`outdoor:${id}`, { domain: 'outdoor', nodeId: id, ...data })
  }

  for (const [a, b] of OUTDOOR_EDGES) {
    const na = OUTDOOR_NODES[a]
    const nb = OUTDOOR_NODES[b]
    const dist = Math.hypot(na.x - nb.x, na.z - nb.z)
    addEdge(`outdoor:${a}`, `outdoor:${b}`, dist, { kind: 'outdoor', stepFree: true })
  }

  function registerAcademicLevel(level, plan) {
    for (const [corridorKey, cData] of Object.entries(ACADEMIC_CORRIDOR_NODES)) {
      addNode(`corridor:blockA:${level}:${corridorKey}`, {
        domain: 'corridor',
        buildingKey: 'blockA',
        buildingName: 'Academic Block',
        level,
        corridorKey,
        branch: cData.branch,
        isJunction: Boolean(cData.isJunction),
        landmark: cData.landmark ?? null,
        point: { x: cData.x, y: cData.y },
      })
    }

    for (const [a, b] of ACADEMIC_CORRIDOR_EDGES) {
      const ca = ACADEMIC_CORRIDOR_NODES[a]
      const cb = ACADEMIC_CORRIDOR_NODES[b]
      const dist = Math.hypot(ca.x - cb.x, ca.y - cb.y) / INDOOR_UNITS_PER_METER
      addEdge(
        `corridor:blockA:${level}:${a}`,
        `corridor:blockA:${level}:${b}`,
        dist,
        { kind: 'corridor', buildingKey: 'blockA', level, stepFree: true },
      )
    }

    for (const room of plan.rooms) {
      const slot = ACADEMIC_SLOTS[room.slot]
      const inside = room.insideOverride ?? slot.inside
      const roomNodeId = `indoor:blockA:${level}:${room.id}`
      const corridorNodeId = `corridor:blockA:${level}:${slot.corridorId}`

      addNode(roomNodeId, {
        domain: 'indoor',
        buildingKey: 'blockA',
        buildingName: 'Academic Block',
        level,
        roomId: room.id,
        label: room.label,
        shortLabel: room.shortLabel ?? room.label,
        stairGroup: room.stairGroup ?? null,
        kind: room.kind,
        doorLabel: room.doorLabel ?? `${room.label} door`,
        landingLabel: room.landingLabel ?? room.label,
        doorConfirmed: true,
        point: inside,
        door: slot.door,
      })

      const legUnits =
        Math.hypot(inside.x - slot.door.x, inside.y - slot.door.y) +
        Math.hypot(slot.door.x - ACADEMIC_CORRIDOR_NODES[slot.corridorId].x, slot.door.y - ACADEMIC_CORRIDOR_NODES[slot.corridorId].y)
      addEdge(roomNodeId, corridorNodeId, legUnits / INDOOR_UNITS_PER_METER, {
        kind: 'doorway',
        buildingKey: 'blockA',
        level,
        door: slot.door,
        stepFree: room.stepFree !== false,
      })
    }
  }

  function registerAdminLevel(buildingKey, buildingName, level, plan) {
    const corridorXs = new Set()
    for (const room of plan.rooms) {
      const slot = FLOOR_SLOTS[room.slot]
      const inside = room.insideOverride ?? slot.inside
      const roomNodeId = `indoor:${buildingKey}:${level}:${room.id}`
      const corridorNodeId = `corridor:${buildingKey}:${level}:${slot.corridor.x}`

      addNode(roomNodeId, {
        domain: 'indoor',
        buildingKey,
        buildingName,
        level,
        roomId: room.id,
        label: room.label,
        shortLabel: room.shortLabel ?? room.label,
        kind: room.kind,
        doorLabel: room.doorLabel ?? `${room.label} door`,
        landingLabel: room.landingLabel ?? room.label,
        doorConfirmed: true,
        point: inside,
        door: slot.door,
      })

      if (!nodes.has(corridorNodeId)) {
        addNode(corridorNodeId, {
          domain: 'corridor',
          buildingKey,
          buildingName,
          level,
          branch: `${buildingName} corridor`,
          point: slot.corridor,
        })
      }
      corridorXs.add(slot.corridor.x)

      const legUnits =
        Math.hypot(inside.x - slot.door.x, inside.y - slot.door.y) +
        Math.hypot(slot.door.x - slot.corridor.x, slot.door.y - slot.corridor.y)
      addEdge(roomNodeId, corridorNodeId, legUnits / INDOOR_UNITS_PER_METER, {
        kind: 'doorway',
        buildingKey,
        level,
        door: slot.door,
        stepFree: true,
      })
    }

    const sortedXs = [...corridorXs].sort((a, b) => a - b)
    for (let i = 0; i < sortedXs.length - 1; i++) {
      const x1 = sortedXs[i]
      const x2 = sortedXs[i + 1]
      addEdge(
        `corridor:${buildingKey}:${level}:${x1}`,
        `corridor:${buildingKey}:${level}:${x2}`,
        (x2 - x1) / INDOOR_UNITS_PER_METER,
        { kind: 'corridor', buildingKey, level, stepFree: true },
      )
    }
  }

  for (const level of ACADEMIC_LEVELS) {
    registerAcademicLevel(level, INDOOR_FLOOR_PLANS[level])
  }

  // Named Stair A and Stair B connecting Academic Block levels G..5 (not step-free)
  for (let i = 0; i < ACADEMIC_LEVELS.length - 1; i++) {
    const low = ACADEMIC_LEVELS[i]
    const high = ACADEMIC_LEVELS[i + 1]
    for (const stairGroup of ['A', 'B']) {
      addEdge(
        `indoor:blockA:${low}:stair${stairGroup}_${low}`,
        `indoor:blockA:${high}:stair${stairGroup}_${high}`,
        STAIR_FLIGHT_METERS,
        {
          kind: 'stairs',
          stairGroup,
          buildingKey: 'blockA',
          fromLevel: low,
          toLevel: high,
          stepFree: false,
        },
      )
    }
  }

  // Demo step-free Lift mapped across all six Academic Block levels G..5
  for (let i = 0; i < ACADEMIC_LEVELS.length - 1; i++) {
    const low = ACADEMIC_LEVELS[i]
    const high = ACADEMIC_LEVELS[i + 1]
    addEdge(`indoor:blockA:${low}:lift_${low}`, `indoor:blockA:${high}:lift_${high}`, LIFT_FLIGHT_METERS, {
      kind: 'lift',
      buildingKey: 'blockA',
      fromLevel: low,
      toLevel: high,
      stepFree: true,
    })
  }

  // Connect Academic Block exterior step-free ramp entrance to Floor G Main Entrance
  addEdge('outdoor:blockAEntrance', 'indoor:blockA:G:blockA_entrance', 2, {
    kind: 'portal',
    buildingKey: 'blockA',
    stepFree: true,
  })

  // Admin 1 (library key) & Admin 2 (blockB key) ground-floor interiors
  for (const adminPlan of Object.values(ADMIN_INTERIOR_PLANS)) {
    registerAdminLevel(adminPlan.buildingKey, adminPlan.buildingName, adminPlan.level, adminPlan)
    addEdge(
      `outdoor:${adminPlan.entranceNode}`,
      `indoor:${adminPlan.buildingKey}:${adminPlan.level}:${adminPlan.entranceRoomId}`,
      2,
      { kind: 'portal', buildingKey: adminPlan.buildingKey, stepFree: true },
    )
  }

  return { nodes, edges }
}

const GRAPH = buildGraph()

export const INDOOR_ROOM_INDEX = Object.fromEntries([
  ...ACADEMIC_LEVELS.flatMap((level) =>
    INDOOR_FLOOR_PLANS[level].rooms.map((room) => [
      room.id,
      {
        ...room,
        buildingKey: 'blockA',
        buildingName: 'Academic Block',
        level,
        floorTitle: INDOOR_FLOOR_PLANS[level].title,
      },
    ]),
  ),
  ...Object.values(ADMIN_INTERIOR_PLANS).flatMap((plan) =>
    plan.rooms.map((room) => [
      room.id,
      {
        ...room,
        buildingKey: plan.buildingKey,
        buildingName: plan.buildingName,
        level: plan.level,
        floorTitle: plan.title,
      },
    ]),
  ),
])

export const WASHROOMS_BY_FLOOR = ACADEMIC_LEVELS.flatMap((level) =>
  INDOOR_FLOOR_PLANS[level].rooms
    .filter((room) => room.kind === 'washroom')
    .map((room) => ({ ...room, buildingKey: 'blockA', level, floorTitle: INDOOR_FLOOR_PLANS[level].title })),
)

export const LIFTS_BY_FLOOR = ACADEMIC_LEVELS.flatMap((level) =>
  INDOOR_FLOOR_PLANS[level].rooms
    .filter((room) => room.kind === 'lift')
    .map((room) => ({ ...room, buildingKey: 'blockA', level, floorTitle: INDOOR_FLOOR_PLANS[level].title })),
)

export function resolveGraphNodeId(placeId) {
  if (!placeId) return null
  if (GRAPH.nodes.has(placeId)) return placeId
  if (destinations[placeId]?.outdoorNode) {
    return `outdoor:${destinations[placeId].outdoorNode}`
  }
  if (INDOOR_ROOM_INDEX[placeId]) {
    const room = INDOOR_ROOM_INDEX[placeId]
    return `indoor:${room.buildingKey}:${room.level}:${room.id}`
  }
  return null
}

function dijkstra(startNodeId, { avoidStairs = false } = {}) {
  const dist = new Map([[startNodeId, 0]])
  const prev = new Map()
  const unvisited = new Set(GRAPH.nodes.keys())

  while (unvisited.size > 0) {
    let current = null
    let best = Infinity
    for (const candidate of unvisited) {
      const d = dist.get(candidate) ?? Infinity
      if (d < best) {
        best = d
        current = candidate
      }
    }
    if (!current || best === Infinity) break
    unvisited.delete(current)

    for (const edge of GRAPH.edges.get(current) || []) {
      if (avoidStairs && !edge.stepFree) continue
      if (!unvisited.has(edge.to)) continue
      const alt = best + edge.weight
      if (alt < (dist.get(edge.to) ?? Infinity)) {
        dist.set(edge.to, alt)
        prev.set(edge.to, current)
      }
    }
  }

  return { dist, prev }
}

function reconstructPath(prev, startNodeId, endNodeId) {
  const path = []
  let cur = endNodeId
  while (cur) {
    path.push(cur)
    if (cur === startNodeId) break
    cur = prev.get(cur)
  }
  if (path.at(-1) !== startNodeId) return []
  return path.reverse()
}

function formatLevel(level) {
  return level === 'G' ? 'Floor G' : `Floor ${level}`
}

function normalizeVec(from, to) {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const len = Math.hypot(dx, dy)
  if (len < 1e-6) return null
  return { x: dx / len, y: dy / len }
}

function compassDirection(vec) {
  if (!vec) return null
  if (Math.abs(vec.x) >= Math.abs(vec.y)) {
    return vec.x > 0 ? 'East' : 'West'
  }
  return vec.y < 0 ? 'North' : 'South'
}

/**
 * Computes relative turn ('left' | 'right' | 'straight' | 'back') from the user's current
 * facing heading `dirA` into next heading `dirB` on a top-down 2D plan (+x right, +y down).
 */
export function getRelativeTurn(dirA, dirB) {
  if (!dirA || !dirB) return 'straight'
  const dot = dirA.x * dirB.x + dirA.y * dirB.y
  const cross = dirA.x * dirB.y - dirA.y * dirB.x
  if (cross < -0.5) return 'left'
  if (cross > 0.5) return 'right'
  if (dot < -0.5) return 'back'
  return 'straight'
}

function buildFloorInstructions(floorNodes, floorData) {
  if (floorNodes.length < 2) return []
  const instructions = []
  const turnMarkers = []
  const points = floorData.points
  if (points.length < 2) return []

  const startRoom = floorNodes[0]
  const endRoom = floorNodes.at(-1)
  const corridorNodes = floorNodes.filter((n) => n.domain === 'corridor')
  const firstCorridor = corridorNodes[0]

  // Direction user faces when exiting start room/landing/entrance into the first corridor
  const initialExitDir = startRoom.domain === 'indoor' && startRoom.door
    ? normalizeVec(startRoom.point, startRoom.door) ?? normalizeVec(points[0], points[1])
    : normalizeVec(points[0], points[1])

  if (initialExitDir) {
    floorData.startArrow = {
      point: startRoom.door ?? points[0],
      dir: initialExitDir,
    }
  }

  const branchName = firstCorridor?.branch ?? 'corridor'
  const exitCompass = compassDirection(initialExitDir)
  let exitText
  if (startRoom.kind === 'stairs' || startRoom.kind === 'lift') {
    exitText = `Exit ${startRoom.landingLabel} facing ${exitCompass} onto ${branchName}`
  } else if (startRoom.kind === 'entrance') {
    exitText = `Enter ${startRoom.buildingName} (${formatLevel(floorData.level)}) via ${startRoom.label} onto ${branchName}`
  } else {
    exitText = `Exit ${startRoom.doorLabel} into ${branchName}`
  }
  instructions.push(exitText)

  if (initialExitDir) {
    const segEnd = points[2] ?? points[1]
    turnMarkers.push({
      id: `${floorData.level}-exit`,
      point: startRoom.door ?? points[0],
      dir: initialExitDir,
      segment: segEnd ? [points[0], startRoom.door ?? points[0], segEnd] : [points[0], points[1]],
      instruction: exitText,
    })
  }

  // Trace corridor movement and detect turns using exact heading vectors
  let currentHeading = initialExitDir
  const startCorridorIndex = points[0] === startRoom.point && startRoom.door && startRoom.door === points[1] ? 2 : 1

  // Walk along corridor polyline points up to the last corridor node before endRoom.door
  const corridorStopIndex = endRoom.domain === 'indoor' && endRoom.door ? points.length - 3 : points.length - 1
  for (let i = startCorridorIndex; i < corridorStopIndex; i++) {
    const pCurr = points[i]
    const pNext = points[i + 1]
    const nextHeading = normalizeVec(pCurr, pNext)
    if (!nextHeading) continue

    const turn = getRelativeTurn(currentHeading, nextHeading)
    const matchingNode = corridorNodes.find((n) => n.point.x === pCurr.x && n.point.y === pCurr.y)
    const nextCorridorNode = corridorNodes.find((n) => n.point.x === pNext.x && n.point.y === pNext.y)
    const junctionName = matchingNode?.landmark ? ` at ${matchingNode.landmark}` : ''
    const ontoBranch = nextCorridorNode?.branch && nextCorridorNode.branch !== matchingNode?.branch
      ? ` onto ${nextCorridorNode.branch}`
      : ''

    if (turn === 'left' || turn === 'right') {
      const turnText = `Turn ${turn}${junctionName}${ontoBranch}`
      instructions.push(turnText)
      turnMarkers.push({
        id: `${floorData.level}-turn-${i}`,
        point: pCurr,
        dir: nextHeading,
        segment: [points[i - 1], pCurr, pNext].filter(Boolean),
        instruction: turnText,
      })
    } else if (matchingNode?.landmark && i > startCorridorIndex) {
      instructions.push(`Continue straight past ${matchingNode.landmark}`)
    }
    currentHeading = nextHeading
  }

  // Final entry toward target door/stair/lift/exit
  if (endRoom.domain === 'indoor') {
    const entryDir = endRoom.door
      ? normalizeVec(endRoom.door, endRoom.point) ?? currentHeading
      : currentHeading
    const finalTurn = getRelativeTurn(currentHeading, entryDir)
    const sideKnown = Boolean(endRoom.doorConfirmed) && (finalTurn === 'left' || finalTurn === 'right')

    let finalText
    if (endRoom.kind === 'stairs' || endRoom.kind === 'lift') {
      finalText = sideKnown
        ? `Walk to ${endRoom.doorLabel} (on your ${finalTurn})`
        : `Walk straight ahead to ${endRoom.doorLabel}`
    } else if (endRoom.kind === 'entrance') {
      finalText = `Walk to ${endRoom.buildingName} exit`
    } else if (sideKnown) {
      finalText = `${endRoom.doorLabel} is on your ${finalTurn}`
    } else {
      finalText = `Continue straight ahead to ${endRoom.doorLabel}`
    }
    instructions.push(finalText)

    if (sideKnown && endRoom.door && points.length >= 3) {
      const lastCorridor = points.at(-3)
      turnMarkers.push({
        id: `${floorData.level}-door`,
        point: lastCorridor,
        dir: entryDir,
        segment: [lastCorridor, endRoom.door, endRoom.point],
        instruction: finalText,
      })
    }
  }

  floorData.instructions = instructions
  floorData.turnMarkers = turnMarkers
  return instructions
}

export function getWashroomsWithDistances(startPlaceId = 'gate', { avoidStairs = false } = {}) {
  const startNodeId = resolveGraphNodeId(startPlaceId) ?? 'outdoor:gate'
  const { dist } = dijkstra(startNodeId, { avoidStairs })
  return WASHROOMS_BY_FLOOR.map((room) => {
    const nodeId = `indoor:${room.buildingKey}:${room.level}:${room.id}`
    const raw = dist.get(nodeId)
    return {
      ...room,
      distanceMeters: Number.isFinite(raw) ? Math.round(raw) : Infinity,
    }
  })
}

export function findNearestWashroom(startPlaceId = 'gate', { avoidStairs = false } = {}) {
  const list = getWashroomsWithDistances(startPlaceId, { avoidStairs })
  const reachable = list.filter((w) => Number.isFinite(w.distanceMeters))
  if (!reachable.length) return null
  return reachable.reduce((best, item) => (item.distanceMeters < best.distanceMeters ? item : best), reachable[0])
}

export function getLiftsWithDistances(startPlaceId = 'gate', { avoidStairs = false } = {}) {
  const startNodeId = resolveGraphNodeId(startPlaceId) ?? 'outdoor:gate'
  const { dist } = dijkstra(startNodeId, { avoidStairs })
  return LIFTS_BY_FLOOR.map((room) => {
    const nodeId = `indoor:${room.buildingKey}:${room.level}:${room.id}`
    const raw = dist.get(nodeId)
    return {
      ...room,
      distanceMeters: Number.isFinite(raw) ? Math.round(raw) : Infinity,
    }
  })
}

export function findNearestLift(startPlaceId = 'gate', { avoidStairs = false } = {}) {
  const list = getLiftsWithDistances(startPlaceId, { avoidStairs })
  const reachable = list.filter((l) => Number.isFinite(l.distanceMeters))
  if (!reachable.length) return null
  return reachable.reduce((best, item) => (item.distanceMeters < best.distanceMeters ? item : best), reachable[0])
}

// Editable GPS demo reference around Poornima University Jaipur campus entrance
const DEMO_CAMPUS_GPS_ANCHOR = { lat: 26.7677, lng: 75.8507 }
const MAX_RELIABLE_GPS_ACCURACY_M = 45
const MAX_CAMPUS_RADIUS_M = 1500

export function suggestOutdoorStartFromCoords(lat, lng, accuracyMeters) {
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || !Number.isFinite(accuracyMeters)) {
    return { reliable: false, reason: 'unavailable' }
  }
  if (accuracyMeters > MAX_RELIABLE_GPS_ACCURACY_M) {
    return { reliable: false, reason: 'poor-accuracy', accuracyMeters: Math.round(accuracyMeters) }
  }
  const latScale = 111320
  const lngScale = 111320 * Math.cos((DEMO_CAMPUS_GPS_ANCHOR.lat * Math.PI) / 180)
  const dxEast = (lng - DEMO_CAMPUS_GPS_ANCHOR.lng) * lngScale
  const dzNorth = (lat - DEMO_CAMPUS_GPS_ANCHOR.lat) * latScale
  const distanceFromCampus = Math.hypot(dxEast, dzNorth)
  if (distanceFromCampus > MAX_CAMPUS_RADIUS_M) {
    return { reliable: false, reason: 'outside-campus', accuracyMeters: Math.round(accuracyMeters) }
  }

  // Match nearest primary outdoor landmark entry point
  const candidates = ['gate', 'gate4', 'blockA', 'library', 'blockB', 'cafeteria', 'centerPoint', 'parking', 'footballGround', 'cricketGround']
  let best = { id: 'gate', label: 'Main Gate', dist: Infinity }
  for (const key of candidates) {
    const dest = destinations[key]
    const node = dest?.outdoorNode ? OUTDOOR_NODES[dest.outdoorNode] : null
    if (!node) continue
    const d = Math.hypot(dxEast + node.x, dzNorth - (node.z + 55.4))
    if (d < best.dist) {
      best = { id: key, label: dest.label, dist: d }
    }
  }
  return {
    reliable: true,
    suggestedId: best.id,
    suggestedLabel: best.label,
    accuracyMeters: Math.round(accuracyMeters),
  }
}

export function findRoute(startPlaceId = 'gate', destinationPlaceId, { avoidStairs = false } = {}) {
  const startNodeId = resolveGraphNodeId(startPlaceId)
  let targetPlaceId = destinationPlaceId
  if (destinationPlaceId === 'nearest_washroom') {
    const nearest = findNearestWashroom(startPlaceId, { avoidStairs })
    if (!nearest) {
      const startNode = GRAPH.nodes.get(startNodeId)
      return {
        noStepFreeRoute: true,
        message: 'No mapped step-free route',
        startLabel: startNode?.label ?? 'Start',
        endLabel: 'Nearest washroom',
        totalMeters: null,
        outdoorPoints: [],
        hasIndoorLeg: false,
        indoorByFloor: {},
        visitedFloors: [],
        initialFloor: null,
        destinationFloor: null,
        initialBuildingKey: null,
        floorChange: null,
        floorChangeText: null,
        steps: ['No mapped step-free route to any washroom from this location.'],
        resolvedDestinationId: null,
      }
    }
    targetPlaceId = nearest.id
  } else if (destinationPlaceId === 'nearest_lift') {
    const nearestLift = findNearestLift(startPlaceId, { avoidStairs })
    if (!nearestLift) {
      const startNode = GRAPH.nodes.get(startNodeId)
      return {
        noStepFreeRoute: true,
        message: 'No mapped step-free route',
        startLabel: startNode?.label ?? 'Start',
        endLabel: 'Nearest mapped lift',
        totalMeters: null,
        outdoorPoints: [],
        hasIndoorLeg: false,
        indoorByFloor: {},
        visitedFloors: [],
        initialFloor: null,
        destinationFloor: null,
        initialBuildingKey: null,
        floorChange: null,
        floorChangeText: null,
        steps: ['No mapped step-free lift route from this location.'],
        resolvedDestinationId: null,
      }
    }
    targetPlaceId = nearestLift.id
  }

  const endNodeId = resolveGraphNodeId(targetPlaceId)
  if (!startNodeId || !endNodeId) return null

  const startNode = GRAPH.nodes.get(startNodeId)
  const endNode = GRAPH.nodes.get(endNodeId)

  if (startNodeId === endNodeId) {
    return {
      noStepFreeRoute: false,
      isStepFreeDemo: avoidStairs,
      stepFreeLabel: avoidStairs ? 'Demo step-free route' : null,
      startLabel: startNode.label,
      endLabel: endNode.label,
      totalMeters: 0,
      outdoorPoints: [],
      hasIndoorLeg: startNode.domain !== 'outdoor',
      indoorByFloor: {},
      visitedFloors: startNode.level ? [startNode.level] : [],
      initialFloor: startNode.level ?? null,
      destinationFloor: startNode.level ?? null,
      initialBuildingKey: startNode.buildingKey ?? null,
      floorChange: null,
      floorChangeText: null,
      steps: [`Already at ${endNode.label}`],
      resolvedDestinationId: targetPlaceId,
    }
  }

  const { dist, prev } = dijkstra(startNodeId, { avoidStairs })
  const nodeIds = reconstructPath(prev, startNodeId, endNodeId)

  if (!nodeIds.length) {
    return {
      noStepFreeRoute: true,
      message: 'No mapped step-free route',
      startLabel: startNode.label,
      endLabel: endNode.label,
      totalMeters: null,
      outdoorPoints: [],
      hasIndoorLeg: false,
      indoorByFloor: {},
      visitedFloors: [],
      initialFloor: null,
      destinationFloor: null,
      initialBuildingKey: endNode.buildingKey ?? null,
      floorChange: null,
      floorChangeText: null,
      steps: [`No mapped step-free route from ${startNode.label} to ${endNode.label}.`],
      resolvedDestinationId: targetPlaceId,
    }
  }

  const pathNodes = nodeIds.map((id) => GRAPH.nodes.get(id))
  const outdoorPoints = pathNodes
    .filter((n) => n.domain === 'outdoor')
    .map((n) => [n.x, n.z])

  // Group indoor nodes cleanly by floor segment
  const indoorByFloor = {}
  const floorNodeLists = {}
  const visitedFloors = []

  function ensureFloor(buildingKey, level) {
    const floorKey = `${buildingKey}:${level}`
    if (!indoorByFloor[floorKey]) {
      indoorByFloor[floorKey] = {
        level,
        buildingKey,
        points: [],
        startRoom: null,
        endRoom: null,
        targetDoor: null,
        activeVerticalId: null,
        startArrow: null,
        turnMarkers: [],
        transitionNote: null,
        instructions: [],
      }
      floorNodeLists[floorKey] = []
      if (buildingKey === endNode.buildingKey || (!endNode.buildingKey && buildingKey === startNode.buildingKey)) {
        visitedFloors.push(level)
      }
    }
    return { floorKey, floorData: indoorByFloor[floorKey] }
  }

  for (let i = 0; i < pathNodes.length; i++) {
    const node = pathNodes[i]
    if (node.domain === 'outdoor') continue
    const { floorKey, floorData } = ensureFloor(node.buildingKey, node.level)
    floorNodeLists[floorKey].push(node)

    const prevNode = pathNodes[i - 1]
    const nextNode = pathNodes[i + 1]

    if (node.domain === 'indoor') {
      if (!floorData.startRoom) floorData.startRoom = node
      floorData.endRoom = node

      if (prevNode?.domain === 'corridor') {
        floorData.points.push(node.door)
      }
      floorData.points.push(node.point)
      if (nextNode?.domain === 'corridor') {
        floorData.points.push(node.door)
      }
      if (node.kind === 'stairs' || node.kind === 'lift') {
        floorData.activeVerticalId = node.roomId
      }
      if (i === pathNodes.length - 1) {
        floorData.targetDoor = { label: node.doorLabel, point: node.door }
      }
    } else if (node.domain === 'corridor') {
      floorData.points.push(node.point)
    }
  }

  // Generate turn-by-turn facing-relative instructions per floor
  const floorStepsByKey = {}
  for (const [floorKey, floorData] of Object.entries(indoorByFloor)) {
    floorStepsByKey[floorKey] = buildFloorInstructions(floorNodeLists[floorKey], floorData)
  }

  // Compute vertical transition & complete ordered text steps
  const steps = [`Start at ${startNode.label}`]
  let floorChangeText = null
  let floorChange = null

  const outdoorNodesVisited = pathNodes.filter((n) => n.domain === 'outdoor')
  const startIsIndoor = startNode.domain !== 'outdoor'

  if (!startIsIndoor && outdoorNodesVisited.length >= 2) {
    const firstOut = outdoorNodesVisited[0]
    const lastOut = outdoorNodesVisited.at(-1)
    let outMeters = 0
    for (let i = 0; i < outdoorNodesVisited.length - 1; i++) {
      outMeters += Math.hypot(
        outdoorNodesVisited[i + 1].x - outdoorNodesVisited[i].x,
        outdoorNodesVisited[i + 1].z - outdoorNodesVisited[i].z,
      )
    }
    if (firstOut.nodeId === 'gate' && lastOut.nodeId === 'blockAEntrance') {
      steps.push(`Walk along campus paths to Academic Block entrance (~${Math.round(outMeters)} m)`)
    } else if (lastOut.nodeId === 'blockAEntrance') {
      steps.push(`Walk from ${firstOut.label} to Academic Block entrance (~${Math.round(outMeters)} m)`)
    } else {
      steps.push(`Walk along outdoor paths to ${lastOut.label} (~${Math.round(outMeters)} m)`)
    }
  }

  const stairNodes = pathNodes.filter((n) => n.kind === 'stairs')
  const liftNodes = pathNodes.filter((n) => n.kind === 'lift')
  const verticalNodes = liftNodes.length >= 2 ? liftNodes : stairNodes
  const verticalMode = liftNodes.length >= 2 ? 'Lift' : (stairNodes.length >= 2 ? 'Stairs' : null)
  const verticalName = verticalNodes[0]?.shortLabel ?? verticalMode

  if (verticalMode) {
    const fromLevel = verticalNodes[0].level
    const toLevel = verticalNodes.at(-1).level
    const fromIdx = ACADEMIC_LEVELS.indexOf(fromLevel)
    const toIdx = ACADEMIC_LEVELS.indexOf(toLevel)
    const dir = toIdx > fromIdx ? 'up' : 'down'
    floorChangeText = `${verticalName}: ${formatLevel(fromLevel)} → ${formatLevel(toLevel)}`
    floorChange = {
      mode: verticalMode,
      label: verticalName,
      fromLevel,
      toLevel,
      dir,
      buttonLabel: `I’m on ${formatLevel(toLevel)}`,
    }

    const fromKey = `${verticalNodes[0].buildingKey}:${fromLevel}`
    const toKey = `${verticalNodes.at(-1).buildingKey}:${toLevel}`

    const verticalStep = verticalMode === 'Lift'
      ? `Take the lift to ${formatLevel(toLevel)} (from ${formatLevel(fromLevel)})`
      : `Take ${verticalName} ${dir} from ${formatLevel(fromLevel)} to ${formatLevel(toLevel)}`

    const entryFloor = indoorByFloor[fromKey]
    if (entryFloor) {
      entryFloor.transitionNote = `${dir === 'up' ? 'Up' : 'Down'} to ${formatLevel(toLevel)}`
      for (const s of floorStepsByKey[fromKey] ?? []) steps.push(s)
      entryFloor.instructions.push(verticalStep)
    }

    steps.push(verticalStep)

    const destFloor = indoorByFloor[toKey]
    if (destFloor) {
      destFloor.transitionNote = `From ${formatLevel(fromLevel)}`
      for (const s of floorStepsByKey[toKey] ?? []) steps.push(s)
    }
  } else {
    for (const floorKey of Object.keys(indoorByFloor)) {
      for (const s of floorStepsByKey[floorKey] ?? []) steps.push(s)
    }
  }

  if (startIsIndoor && outdoorNodesVisited.length >= 2) {
    const lastOut = outdoorNodesVisited.at(-1)
    let outMeters = 0
    for (let i = 0; i < outdoorNodesVisited.length - 1; i++) {
      outMeters += Math.hypot(
        outdoorNodesVisited[i + 1].x - outdoorNodesVisited[i].x,
        outdoorNodesVisited[i + 1].z - outdoorNodesVisited[i].z,
      )
    }
    steps.push(`Walk along campus paths to ${lastOut.label} (~${Math.round(outMeters)} m)`)
  }

  // Always open the START floor first when entering or starting indoors (never skip straight to destination floor)
  const initialFloor = visitedFloors[0] ?? null
  const destinationFloor = endNode.domain === 'indoor' ? endNode.level : null
  const initialBuildingKey =
    (startNode.domain === 'indoor' ? startNode.buildingKey : endNode.buildingKey) ?? null

  return {
    noStepFreeRoute: false,
    isStepFreeDemo: avoidStairs,
    stepFreeLabel: avoidStairs ? 'Demo step-free route' : null,
    startLabel: startNode.label,
    endLabel: endNode.label,
    totalMeters: Math.round(dist.get(endNodeId) ?? 0),
    outdoorPoints: outdoorPoints.length >= 2 ? outdoorPoints : [],
    hasIndoorLeg: visitedFloors.length > 0,
    indoorByFloor,
    visitedFloors,
    initialFloor,
    destinationFloor,
    initialBuildingKey,
    floorChange,
    floorChangeText,
    steps,
    resolvedDestinationId: targetPlaceId,
  }
}
