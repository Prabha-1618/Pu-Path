import {
  ACADEMIC_LEVELS,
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

  function registerBuildingLevel(buildingKey, buildingName, level, plan) {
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
        kind: room.kind,
        doorLabel: room.doorLabel ?? `${room.label} door`,
        point: inside,
        door: slot.door,
      })

      if (!nodes.has(corridorNodeId)) {
        addNode(corridorNodeId, {
          domain: 'corridor',
          buildingKey,
          buildingName,
          level,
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

  // Academic Block (6 levels: G..5)
  for (const level of ACADEMIC_LEVELS) {
    registerBuildingLevel('blockA', 'Academic Block', level, INDOOR_FLOOR_PLANS[level])
  }

  for (let i = 0; i < ACADEMIC_LEVELS.length - 1; i++) {
    const low = ACADEMIC_LEVELS[i]
    const high = ACADEMIC_LEVELS[i + 1]
    addEdge(`indoor:blockA:${low}:stairs_${low}`, `indoor:blockA:${high}:stairs_${high}`, STAIR_FLIGHT_METERS, {
      kind: 'stairs',
      buildingKey: 'blockA',
      fromLevel: low,
      toLevel: high,
      stepFree: false,
    })
  }

  // Demo step-free Lift mapped on Academic Block G <-> 1 <-> 2 only (Floors 3-5 unmapped)
  const liftLevels = ['G', '1', '2']
  for (let i = 0; i < liftLevels.length - 1; i++) {
    const low = liftLevels[i]
    const high = liftLevels[i + 1]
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
    registerBuildingLevel(adminPlan.buildingKey, adminPlan.buildingName, adminPlan.level, adminPlan)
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
        initialBuildingKey: null,
        floorChangeText: null,
        steps: ['No mapped step-free route to any washroom from this location.'],
        resolvedDestinationId: null,
      }
    }
    targetPlaceId = nearest.id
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
      initialBuildingKey: startNode.buildingKey ?? null,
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
      initialBuildingKey: endNode.buildingKey ?? null,
      floorChangeText: null,
      steps: [`No mapped step-free route from ${startNode.label} to ${endNode.label}.`],
      resolvedDestinationId: targetPlaceId,
    }
  }

  const pathNodes = nodeIds.map((id) => GRAPH.nodes.get(id))
  const outdoorPoints = pathNodes
    .filter((n) => n.domain === 'outdoor')
    .map((n) => [n.x, n.z])

  // Build non-wall-crossing polyline per floor
  const indoorByFloor = {}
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
        transitionNote: null,
      }
      if (buildingKey === endNode.buildingKey || (!endNode.buildingKey && buildingKey === startNode.buildingKey)) {
        visitedFloors.push(level)
      }
    }
    return indoorByFloor[floorKey]
  }

  for (let i = 0; i < pathNodes.length; i++) {
    const node = pathNodes[i]
    if (node.domain === 'outdoor') continue
    const floorData = ensureFloor(node.buildingKey, node.level)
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
      if (i === pathNodes.length - 1) {
        floorData.targetDoor = { label: node.doorLabel, point: node.door }
      }
    } else if (node.domain === 'corridor') {
      floorData.points.push(node.point)
    }
  }

  // Compute vertical transition (stairs or lift) and human-readable text steps
  const steps = [`Start at ${startNode.label}`]
  let floorChangeText = null

  const outdoorNodesVisited = pathNodes.filter((n) => n.domain === 'outdoor')
  if (outdoorNodesVisited.length >= 2) {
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

  if (verticalMode) {
    const fromLevel = verticalNodes[0].level
    const toLevel = verticalNodes.at(-1).level
    const fromIdx = ACADEMIC_LEVELS.indexOf(fromLevel)
    const toIdx = ACADEMIC_LEVELS.indexOf(toLevel)
    const dir = toIdx > fromIdx ? 'up' : 'down'
    floorChangeText = `${verticalMode}: ${formatLevel(fromLevel)} → ${formatLevel(toLevel)}`

    const entryFloor = indoorByFloor[`${verticalNodes[0].buildingKey}:${fromLevel}`]
    if (entryFloor) {
      entryFloor.transitionNote = `${dir === 'up' ? 'Up' : 'Down'} to ${formatLevel(toLevel)}`
    }
    const destFloor = indoorByFloor[`${verticalNodes.at(-1).buildingKey}:${toLevel}`]
    if (destFloor) {
      destFloor.transitionNote = `From ${formatLevel(fromLevel)}`
    }

    const firstIndoor = pathNodes.find((n) => n.domain === 'indoor')
    if (firstIndoor?.kind === 'entrance') {
      steps.push(`Enter ${firstIndoor.buildingName} via step-free ramp (${formatLevel(fromLevel)}) to ${verticalMode}`)
    } else if (firstIndoor && firstIndoor.kind !== 'stairs' && firstIndoor.kind !== 'lift') {
      steps.push(`Exit ${firstIndoor.doorLabel} along ${formatLevel(fromLevel)} corridor to ${verticalMode}`)
    }
    steps.push(`Take ${verticalMode} ${dir} from ${formatLevel(fromLevel)} to ${formatLevel(toLevel)}`)
  } else if (visitedFloors.length === 1) {
    const onlyLevel = visitedFloors[0]
    const firstIndoor = pathNodes.find((n) => n.domain === 'indoor')
    if (firstIndoor?.kind === 'entrance' && endNode.domain === 'indoor') {
      steps.push(`Enter ${firstIndoor.buildingName} (${formatLevel(onlyLevel)} · ramp entrance)`)
    } else if (firstIndoor && startNode.domain === 'indoor' && firstIndoor.id === startNode.id && endNode.domain === 'indoor') {
      steps.push(`Exit ${firstIndoor.doorLabel} onto ${formatLevel(onlyLevel)} corridor`)
    }
  }

  if (endNode.domain === 'indoor') {
    const destLevel = endNode.level
    const corridorLabel = endNode.buildingKey === 'blockA'
      ? `${formatLevel(destLevel)} corridor`
      : `${endNode.buildingName} corridor`
    if (endNode.kind === 'entrance') {
      steps.push(`Walk along ${corridorLabel} to ${endNode.buildingName} entrance`)
    } else {
      steps.push(`Walk along ${corridorLabel} to ${endNode.doorLabel}`)
    }
  } else if (startNode.domain !== 'outdoor' && outdoorNodesVisited.length >= 2) {
    const firstOut = outdoorNodesVisited[0]
    if (firstOut.nodeId === 'blockAEntrance') {
      steps.splice(steps.length - 1, 0, 'Exit Academic Block (Floor G) onto campus path')
    }
  }

  const initialFloor =
    endNode.domain === 'indoor'
      ? endNode.level
      : (startNode.domain === 'indoor' ? startNode.level : null)

  const initialBuildingKey =
    endNode.domain === 'indoor'
      ? endNode.buildingKey
      : (startNode.domain === 'indoor' ? startNode.buildingKey : null)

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
    initialBuildingKey,
    floorChangeText,
    steps,
    resolvedDestinationId: targetPlaceId,
  }
}
