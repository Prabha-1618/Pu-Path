import { useEffect, useMemo, useRef, useState } from 'react'
import {
  CATEGORY_STYLES,
  DESTINATION_GROUP,
  isDestinationVisibleInFilter,
} from './campusCategories'
import { OUTDOOR_EDGES, OUTDOOR_NODES } from './campusData'
import { destinations } from './campusLocations'
import { resolveMarkerModes } from './markerLayout'

const toMapX = (x) => -x
const toMapY = (z) => -z

function worldRect(minX, minZ, maxX, maxZ) {
  return {
    x: -maxX,
    y: -maxZ,
    width: maxX - minX,
    height: maxZ - minZ,
  }
}

const CAMPUS_MAP_BOUNDS = { minX: -158, maxX: 156, minY: -168, maxY: 70 }

const QUAD_TREES = [
  [-26, -21], [26, -21], [-26, -12], [26, -12],
  [-26, 12], [26, 12], [-26, 21], [26, 21],
  [-20, -22.5], [20, -22.5], [-10, -22.5], [10, -22.5],
  [-20, 31], [20, 31], [-10, 31], [10, 31],
]

const BUILDING_FOOTPRINTS = [
  { key: 'blockA', label: 'Academic Block', rect: worldRect(-74.15, 3.5, -17.85, 22.15), group: 'academic' },
  { key: 'library', label: 'Admin 1', rect: worldRect(-24.4, 40.52, 24.4, 70.6), group: 'admin' },
  { key: 'blockB', label: 'Admin 2', rect: worldRect(17.85, 3.5, 74.15, 22.15), group: 'admin' },
  { key: 'cafeteria', label: 'PU Canteen', rect: worldRect(37.6, -37.5, 58.4, -23.6), group: 'dining' },
  { key: 'cibusCafe', label: 'Cibus Cafe', rect: worldRect(63, -33, 69.5, -25.5), group: 'dining' },
  { key: 'cafegram', label: 'Cafegram', rect: worldRect(44, 43, 54, 51), group: 'dining' },
  { key: 'h1Hostel', label: 'H1 Hostel', rect: worldRect(85, 76, 103, 108), group: 'hostels' },
  { key: 'h2Hostel', label: 'H2 Hostel', rect: worldRect(85, 122, 103, 154), group: 'hostels' },
  { key: 'h3Hostel', label: 'H3 Hostel', rect: worldRect(120, 76, 138, 108), group: 'hostels' },
  { key: 'h4Hostel', label: 'H4 Hostel', rect: worldRect(120, 122, 138, 154), group: 'hostels' },
  { key: 'g1Hostel', label: 'G1 Hostel', rect: worldRect(-114, 32, -90, 54), group: 'hostels' },
  { key: 'g2Hostel', label: 'G2 Hostel', rect: worldRect(-146, 32, -122, 54), group: 'hostels' },
]

const MARKER_ANCHORS = {
  gate: [0, -55.4],
  gate4: [84, -55.4],
  blockA: [-46, 12.8],
  blockB: [46, 12.8],
  library: [0, 55.5],
  cafeteria: [48, -30.5],
  cibusCafe: [66.25, -29.25],
  cafegram: [49, 47],
  centerPoint: [0, 5],
  parking: [-47, -44],
  footballGround: [111, -10],
  cricketGround: [-120, -18],
  basketballCourt: [98, 45],
  volleyballCourt: [125, 45],
  h1Hostel: [94, 92],
  h2Hostel: [94, 138],
  h3Hostel: [129, 92],
  h4Hostel: [129, 138],
  g1Hostel: [-102, 43],
  g2Hostel: [-134, 43],
}

function getOverviewView(width, height) {
  const padX = width < 640 ? 24 : 68
  const padTop = width < 640 ? 122 : 84
  const padBottom = width < 640 ? 94 : 84
  const usableW = Math.max(120, width - padX * 2)
  const usableH = Math.max(120, height - padTop - padBottom)
  const spanX = CAMPUS_MAP_BOUNDS.maxX - CAMPUS_MAP_BOUNDS.minX
  const spanY = CAMPUS_MAP_BOUNDS.maxY - CAMPUS_MAP_BOUNDS.minY
  const scale = Math.min(usableW / spanX, usableH / spanY)
  const cx = (CAMPUS_MAP_BOUNDS.minX + CAMPUS_MAP_BOUNDS.maxX) / 2
  const cy = (CAMPUS_MAP_BOUNDS.minY + CAMPUS_MAP_BOUNDS.maxY) / 2 - (padTop - padBottom) / (2 * scale)
  return { cx, cy, scale }
}

function clampScale(scale, fitScale) {
  const minScale = Math.max(0.6, fitScale * 0.68)
  const maxScale = Math.max(18, fitScale * 7.5)
  return Math.min(maxScale, Math.max(minScale, scale))
}

function getBuildingBoxForKey(key) {
  const building = BUILDING_FOOTPRINTS.find((b) => b.key === key)
  if (building) return building.rect
  const bounds = destinations[key]?.bounds
  if (bounds) return worldRect(bounds.min[0], bounds.min[2], bounds.max[0], bounds.max[2])
  const anchor = MARKER_ANCHORS[key]
  if (anchor) return worldRect(anchor[0] - 12, anchor[1] - 12, anchor[0] + 12, anchor[1] + 12)
  return null
}

export default function CampusMap2D({
  selected,
  outdoorPoints,
  viewRequest,
  onSelect,
  activeCategory = 'all',
}) {
  const hostRef = useRef(null)
  const [size, setSize] = useState({ width: 1280, height: 800 })
  const [view, setView] = useState(() => getOverviewView(1280, 800))
  const viewRef = useRef(view)
  const animRef = useRef(null)
  const pointersRef = useRef(new Map())
  const dragRef = useRef({ moved: false, startX: 0, startY: 0, lastCenter: null, lastDist: 0 })
  const suppressClickRef = useRef(false)
  const didInitialFitRef = useRef(false)

  const fitView = useMemo(() => getOverviewView(size.width, size.height), [size.width, size.height])

  useEffect(() => {
    viewRef.current = view
  }, [view])

  function stopAnimation() {
    if (animRef.current) {
      cancelAnimationFrame(animRef.current)
      animRef.current = null
    }
  }

  function animateTo(targetView) {
    stopAnimation()
    const from = { ...viewRef.current }
    const start = performance.now()
    const duration = 360

    function tick(now) {
      const progress = Math.min(1, (now - start) / duration)
      const eased = progress * progress * (3 - 2 * progress)
      const next = {
        cx: from.cx + (targetView.cx - from.cx) * eased,
        cy: from.cy + (targetView.cy - from.cy) * eased,
        scale: from.scale + (targetView.scale - from.scale) * eased,
      }
      viewRef.current = next
      setView(next)
      if (progress < 1) {
        animRef.current = requestAnimationFrame(tick)
      } else {
        animRef.current = null
      }
    }

    animRef.current = requestAnimationFrame(tick)
  }

  useEffect(() => {
    const host = hostRef.current
    if (!host) return undefined

    function measure() {
      const { clientWidth, clientHeight } = host
      if (!clientWidth || !clientHeight) return
      setSize({ width: clientWidth, height: clientHeight })
      if (!didInitialFitRef.current) {
        didInitialFitRef.current = true
        const next = getOverviewView(clientWidth, clientHeight)
        viewRef.current = next
        setView(next)
      }
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(host)
    return () => {
      observer.disconnect()
      stopAnimation()
    }
  }, [])

  useEffect(() => {
    if (!viewRequest) return
    const current = viewRef.current
    if (viewRequest.zoom) {
      const nextScale = clampScale(current.scale / viewRequest.zoom, fitView.scale)
      animateTo({ cx: current.cx, cy: current.cy, scale: nextScale })
      return
    }
    if (!viewRequest.key) {
      animateTo(fitView)
      return
    }
    const box = getBuildingBoxForKey(viewRequest.key)
    if (box) {
      const pad = 90
      const targetScale = clampScale(
        Math.min((size.width - pad * 2) / Math.max(box.width, 20), (size.height - pad * 2) / Math.max(box.height, 20)),
        fitView.scale,
      )
      animateTo({
        cx: box.x + box.width / 2,
        cy: box.y + box.height / 2,
        scale: targetScale,
      })
    }
  }, [viewRequest, fitView, size.width, size.height])

  useEffect(() => {
    const host = hostRef.current
    if (!host) return undefined

    function onWheel(event) {
      event.preventDefault()
      stopAnimation()
      const rect = host.getBoundingClientRect()
      const px = event.clientX - rect.left
      const py = event.clientY - rect.top
      const current = viewRef.current
      const worldX = current.cx + (px - rect.width / 2) / current.scale
      const worldY = current.cy + (py - rect.height / 2) / current.scale
      const factor = Math.exp(-event.deltaY * 0.0018)
      const nextScale = clampScale(current.scale * factor, fitView.scale)
      const nextCx = worldX - (px - rect.width / 2) / nextScale
      const nextCy = worldY - (py - rect.height / 2) / nextScale
      const next = { cx: nextCx, cy: nextCy, scale: nextScale }
      viewRef.current = next
      setView(next)
    }

    host.addEventListener('wheel', onWheel, { passive: false })
    return () => host.removeEventListener('wheel', onWheel)
  }, [fitView.scale])

  function getPointerSummary(map) {
    const pts = [...map.values()]
    const center = {
      x: pts.reduce((sum, p) => sum + p.x, 0) / pts.length,
      y: pts.reduce((sum, p) => sum + p.y, 0) / pts.length,
    }
    let dist = 0
    if (pts.length >= 2) {
      dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y)
    }
    return { center, dist }
  }

  function handlePointerDown(event) {
    if (event.target.closest('button')) return
    stopAnimation()
    event.currentTarget.setPointerCapture?.(event.pointerId)
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    const summary = getPointerSummary(pointersRef.current)
    dragRef.current = {
      moved: false,
      startX: summary.center.x,
      startY: summary.center.y,
      lastCenter: summary.center,
      lastDist: summary.dist,
    }
  }

  function handlePointerMove(event) {
    if (!pointersRef.current.has(event.pointerId)) return
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    const summary = getPointerSummary(pointersRef.current)
    const drag = dragRef.current
    if (!drag.lastCenter) return

    const dx = summary.center.x - drag.lastCenter.x
    const dy = summary.center.y - drag.lastCenter.y
    if (Math.hypot(summary.center.x - drag.startX, summary.center.y - drag.startY) > 5) {
      drag.moved = true
    }

    const current = viewRef.current
    let nextScale = current.scale
    if (pointersRef.current.size >= 2 && drag.lastDist > 0 && summary.dist > 0) {
      nextScale = clampScale(current.scale * (summary.dist / drag.lastDist), fitView.scale)
    }

    const rect = hostRef.current?.getBoundingClientRect()
    let nextCx = current.cx - dx / nextScale
    let nextCy = current.cy - dy / nextScale
    if (pointersRef.current.size >= 2 && rect && nextScale !== current.scale) {
      const px = summary.center.x - rect.left
      const py = summary.center.y - rect.top
      const worldX = current.cx + (px - rect.width / 2) / current.scale
      const worldY = current.cy + (py - rect.height / 2) / current.scale
      nextCx = worldX - (px - rect.width / 2) / nextScale - dx / nextScale
      nextCy = worldY - (py - rect.height / 2) / nextScale - dy / nextScale
    }

    drag.lastCenter = summary.center
    drag.lastDist = summary.dist

    const next = { cx: nextCx, cy: nextCy, scale: nextScale }
    viewRef.current = next
    setView(next)
  }

  function handlePointerUp(event) {
    if (!pointersRef.current.has(event.pointerId)) return
    if (dragRef.current.moved) {
      suppressClickRef.current = true
      setTimeout(() => {
        suppressClickRef.current = false
      }, 60)
    }
    pointersRef.current.delete(event.pointerId)
    if (pointersRef.current.size > 0) {
      const summary = getPointerSummary(pointersRef.current)
      dragRef.current.lastCenter = summary.center
      dragRef.current.lastDist = summary.dist
    } else {
      dragRef.current.lastCenter = null
      dragRef.current.lastDist = 0
    }
  }

  function handleLandmarkClick(key) {
    if (suppressClickRef.current) return
    onSelect(key)
  }

  const worldLeft = view.cx - size.width / (2 * view.scale)
  const worldTop = view.cy - size.height / (2 * view.scale)
  const worldWidth = size.width / view.scale
  const worldHeight = size.height / view.scale
  const strokeUnit = 1 / Math.max(0.8, view.scale)
  const zoomRatio = fitView.scale > 0 ? view.scale / fitView.scale : 1
  const isFiltered = activeCategory !== 'all'

  const projectedMarkers = useMemo(() => {
    const visible = []
    for (const [key, { label }] of Object.entries(destinations)) {
      if (!isDestinationVisibleInFilter(key, activeCategory, selected)) continue
      const anchor = MARKER_ANCHORS[key]
      if (!anchor) continue
      const mx = toMapX(anchor[0])
      const my = toMapY(anchor[1])
      const px = (mx - view.cx) * view.scale + size.width / 2
      const py = (my - view.cy) * view.scale + size.height / 2
      if (px < -40 || px > size.width + 40 || py < -40 || py > size.height + 40) continue
      visible.push({ key, label, x: px, y: py })
    }
    return visible
  }, [activeCategory, selected, view, size.width, size.height])

  const markerModes = useMemo(
    () => resolveMarkerModes(projectedMarkers, {
      zoomRatio,
      selectedKey: selected,
      expandFiltered: isFiltered,
    }),
    [projectedMarkers, zoomRatio, selected, isFiltered],
  )

  const routeSvgPoints = useMemo(() => {
    if (!outdoorPoints || outdoorPoints.length < 2) return []
    return outdoorPoints.map(([x, z]) => ({ x: toMapX(x), y: toMapY(z) }))
  }, [outdoorPoints])

  const routeAttr = routeSvgPoints.map((p) => `${p.x},${p.y}`).join(' ')
  const selectedDest = selected ? destinations[selected] : null
  const selectedEntrance = selectedDest?.outdoorNode ? OUTDOOR_NODES[selectedDest.outdoorNode] : null
  const endEntrancePoint = routeSvgPoints.at(-1) ?? (
    selectedEntrance ? { x: toMapX(selectedEntrance.x), y: toMapY(selectedEntrance.z) } : null
  )
  const startRoutePoint = routeSvgPoints[0] ?? null
  const isNavigating = Boolean(selected || outdoorPoints?.length >= 2)

  return (
    <div
      ref={hostRef}
      className="map-2d"
      data-navigating={isNavigating ? 'true' : undefined}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      role="region"
      aria-label="Interactive 2D campus map"
    >
      <svg
        className="map-2d-svg"
        viewBox={`${worldLeft} ${worldTop} ${worldWidth} ${worldHeight}`}
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Campus lawn grounds */}
        <g className="map-2d-grounds">
          <rect {...worldRect(-156, -56, -80, 72)} fill="#e3eed9" stroke="#ceddc1" strokeWidth={strokeUnit} />
          <rect {...worldRect(-80, -56, 80, 72)} fill="#e3eed9" stroke="#ceddc1" strokeWidth={strokeUnit} />
          <rect {...worldRect(80, -56, 144, 72)} fill="#e3eed9" stroke="#ceddc1" strokeWidth={strokeUnit} />
          <rect {...worldRect(64, 72, 158, 168)} rx="2" fill="#e3eed9" stroke="#ceddc1" strokeWidth={strokeUnit} />
        </g>

        {/* Gray access road & light sidewalk */}
        <g className="map-2d-roads">
          <rect {...worldRect(-156, -70, 144, -60)} fill="#d4d9e1" />
          <line
            x1={toMapX(144)}
            y1={toMapY(-65)}
            x2={toMapX(-156)}
            y2={toMapY(-65)}
            stroke="#eff2f6"
            strokeWidth={0.45}
            strokeDasharray="3.2 2.8"
          />
          <line
            x1={toMapX(144)}
            y1={toMapY(-60.2)}
            x2={toMapX(-156)}
            y2={toMapY(-60.2)}
            stroke="#f7f8fa"
            strokeWidth={0.5}
          />
          <rect {...worldRect(-156, -60, 144, -56)} fill="#f1f3f6" stroke="#d8dee7" strokeWidth={strokeUnit * 0.8} />
          {/* Campus perimeter boundary with Main Gate & Gate No. 4 openings */}
          <g stroke="#8e99aa" strokeWidth={0.5}>
            <line x1={toMapX(-5)} y1={toMapY(-55.8)} x2={toMapX(-156)} y2={toMapY(-55.8)} />
            <line x1={toMapX(81)} y1={toMapY(-55.8)} x2={toMapX(5)} y2={toMapY(-55.8)} />
            <line x1={toMapX(144)} y1={toMapY(-55.8)} x2={toMapX(87)} y2={toMapY(-55.8)} />
          </g>
        </g>

        {/* Lighter pedestrian walking paths & plazas */}
        <g className="map-2d-walkways">
          <rect {...worldRect(-89.5, -56, -84.5, 25)} fill="#fdfefe" stroke="#d8dee7" strokeWidth={strokeUnit * 0.8} />
          <rect {...worldRect(-140, 21, -89.5, 25)} fill="#fdfefe" stroke="#d8dee7" strokeWidth={strokeUnit * 0.8} />
          <rect {...worldRect(82, -56, 86, 30)} fill="#fdfefe" stroke="#d8dee7" strokeWidth={strokeUnit * 0.8} />
          <rect {...worldRect(86, 26, 135, 30)} fill="#fdfefe" stroke="#d8dee7" strokeWidth={strokeUnit * 0.8} />
          <rect {...worldRect(108, 30, 115, 57)} fill="#fdfefe" stroke="#d8dee7" strokeWidth={strokeUnit * 0.8} />
          <rect {...worldRect(108.5, 57, 114.5, 158)} fill="#fdfefe" stroke="#d8dee7" strokeWidth={strokeUnit * 0.8} />
          <rect {...worldRect(-10, -6, 10, 16)} rx="2" fill="#fdfefe" stroke="#d8dee7" strokeWidth={strokeUnit * 0.8} />

          {/* Walkway borders */}
          <g fill="none" stroke="#d8dee7" strokeWidth={3.8} strokeLinecap="round" strokeLinejoin="round">
            {OUTDOOR_EDGES.map(([a, b]) => {
              const na = OUTDOOR_NODES[a]
              const nb = OUTDOOR_NODES[b]
              return (
                <line
                  key={`border-${a}-${b}`}
                  x1={toMapX(na.x)}
                  y1={toMapY(na.z)}
                  x2={toMapX(nb.x)}
                  y2={toMapY(nb.z)}
                />
              )
            })}
          </g>
          {/* Lighter walkway interior */}
          <g fill="none" stroke="#fdfefe" strokeWidth={3.0} strokeLinecap="round" strokeLinejoin="round">
            {OUTDOOR_EDGES.map(([a, b]) => {
              const na = OUTDOOR_NODES[a]
              const nb = OUTDOOR_NODES[b]
              return (
                <line
                  key={`fill-${a}-${b}`}
                  x1={toMapX(na.x)}
                  y1={toMapY(na.z)}
                  x2={toMapX(nb.x)}
                  y2={toMapY(nb.z)}
                />
              )
            })}
          </g>
        </g>

        {/* Parking lot */}
        <g
          className="map-2d-clickable"
          opacity={isFiltered && !isDestinationVisibleInFilter('parking', activeCategory, selected) ? 0.55 : 1}
          onClick={() => handleLandmarkClick('parking')}
        >
          <rect
            {...worldRect(-74, -54, -20, -34)}
            rx="1.5"
            fill={selected === 'parking' ? '#d4e2f7' : '#e3e8f0'}
            stroke={selected === 'parking' ? '#2457E8' : '#b8c3d2'}
            strokeWidth={selected === 'parking' ? strokeUnit * 2.2 : strokeUnit}
          />
          {[-68, -60, -52, -44, -36, -28].map((sx) => (
            <line
              key={`stall-top-${sx}`}
              x1={toMapX(sx)}
              y1={toMapY(-53)}
              x2={toMapX(sx)}
              y2={toMapY(-46.5)}
              stroke="#c4cedb"
              strokeWidth={0.35}
            />
          ))}
          {[-68, -60, -52, -44, -36, -28].map((sx) => (
            <line
              key={`stall-bot-${sx}`}
              x1={toMapX(sx)}
              y1={toMapY(-41.5)}
              x2={toMapX(sx)}
              y2={toMapY(-35)}
              stroke="#c4cedb"
              strokeWidth={0.35}
            />
          ))}
          <line
            x1={toMapX(-71)}
            y1={toMapY(-44)}
            x2={toMapX(-23)}
            y2={toMapY(-44)}
            stroke="#c4cedb"
            strokeWidth={0.45}
            strokeDasharray="2.2 1.8"
          />
        </g>

        {/* Sports Grounds */}
        <g className="map-2d-sports">
          {/* Front Oval Cricket Ground in front of G1/G2 */}
          <g
            className="map-2d-clickable"
            opacity={isFiltered && activeCategory !== 'sports' && selected !== 'cricketGround' ? 0.55 : 1}
            onClick={() => handleLandmarkClick('cricketGround')}
          >
            <ellipse
              cx={toMapX(-120)}
              cy={toMapY(-18)}
              rx={26}
              ry={30}
              fill={selected === 'cricketGround' ? '#c2e4af' : '#d0e8bf'}
              stroke={selected === 'cricketGround' ? '#2457E8' : '#7ea86e'}
              strokeWidth={selected === 'cricketGround' ? strokeUnit * 2.4 : strokeUnit}
            />
            <ellipse
              cx={toMapX(-120)}
              cy={toMapY(-18)}
              rx={23.4}
              ry={27.1}
              fill="none"
              stroke="rgba(255,255,255,0.9)"
              strokeWidth={0.55}
            />
            <ellipse
              cx={toMapX(-120)}
              cy={toMapY(-18)}
              rx={14.8}
              ry={17.1}
              fill="none"
              stroke="rgba(255,255,255,0.78)"
              strokeWidth={0.45}
              strokeDasharray="2 1.8"
            />
            <rect
              x={toMapX(-120) - 2.1}
              y={toMapY(-18) - 9}
              width={4.2}
              height={18}
              rx={0.6}
              fill="#e2c89c"
              stroke="#c4a673"
              strokeWidth={0.35}
            />
            <line x1={toMapX(-120) - 1.8} y1={toMapY(-25)} x2={toMapX(-120) + 1.8} y2={toMapY(-25)} stroke="#ffffff" strokeWidth={0.45} />
            <line x1={toMapX(-120) - 1.8} y1={toMapY(-11)} x2={toMapX(-120) + 1.8} y2={toMapY(-11)} stroke="#ffffff" strokeWidth={0.45} />
          </g>

          {/* Football Ground */}
          <g
            className="map-2d-clickable"
            opacity={isFiltered && activeCategory !== 'sports' && selected !== 'footballGround' ? 0.55 : 1}
            onClick={() => handleLandmarkClick('footballGround')}
          >
            <rect
              {...worldRect(88, -44, 134, 24)}
              rx="1.5"
              fill={selected === 'footballGround' ? '#bee0aa' : '#cce4bc'}
              stroke={selected === 'footballGround' ? '#2457E8' : '#7ea86e'}
              strokeWidth={selected === 'footballGround' ? strokeUnit * 2.4 : strokeUnit}
            />
            <rect {...worldRect(91, -41, 131, 21)} fill="none" stroke="rgba(255,255,255,0.88)" strokeWidth={0.55} />
            <line x1={toMapX(131)} y1={toMapY(-10)} x2={toMapX(91)} y2={toMapY(-10)} stroke="rgba(255,255,255,0.88)" strokeWidth={0.55} />
            <circle cx={toMapX(111)} cy={toMapY(-10)} r={6.4} fill="none" stroke="rgba(255,255,255,0.88)" strokeWidth={0.55} />
            <rect {...worldRect(101, -41, 121, -31.5)} fill="none" stroke="rgba(255,255,255,0.82)" strokeWidth={0.5} />
            <rect {...worldRect(101, 11.5, 121, 21)} fill="none" stroke="rgba(255,255,255,0.82)" strokeWidth={0.5} />
          </g>

          {/* Basketball Court */}
          <g
            className="map-2d-clickable"
            opacity={isFiltered && activeCategory !== 'sports' && selected !== 'basketballCourt' ? 0.55 : 1}
            onClick={() => handleLandmarkClick('basketballCourt')}
          >
            <rect
              {...worldRect(88, 33, 108, 57)}
              rx="1.2"
              fill="#d5e2f5"
              stroke={selected === 'basketballCourt' ? '#2457E8' : '#7092c2'}
              strokeWidth={selected === 'basketballCourt' ? strokeUnit * 2.4 : strokeUnit}
            />
            <rect {...worldRect(90, 35, 106, 55)} fill="#e7baa0" stroke="#ffffff" strokeWidth={0.45} />
            <line x1={toMapX(106)} y1={toMapY(45)} x2={toMapX(90)} y2={toMapY(45)} stroke="#ffffff" strokeWidth={0.45} />
            <circle cx={toMapX(98)} cy={toMapY(45)} r={2.4} fill="#d5e2f5" stroke="#ffffff" strokeWidth={0.45} />
          </g>

          {/* Volleyball Court */}
          <g
            className="map-2d-clickable"
            opacity={isFiltered && activeCategory !== 'sports' && selected !== 'volleyballCourt' ? 0.55 : 1}
            onClick={() => handleLandmarkClick('volleyballCourt')}
          >
            <rect
              {...worldRect(115, 33, 135, 57)}
              rx="1.2"
              fill="#d4e4ef"
              stroke={selected === 'volleyballCourt' ? '#2457E8' : '#729bb8'}
              strokeWidth={selected === 'volleyballCourt' ? strokeUnit * 2.4 : strokeUnit}
            />
            <rect {...worldRect(117.5, 35.5, 132.5, 54.5)} fill="#ecd0b1" stroke="#ffffff" strokeWidth={0.45} />
            <line x1={toMapX(133.5)} y1={toMapY(45)} x2={toMapX(116.5)} y2={toMapY(45)} stroke="#4c647d" strokeWidth={0.6} />
            <line x1={toMapX(132.5)} y1={toMapY(41.5)} x2={toMapX(117.5)} y2={toMapY(41.5)} stroke="#ffffff" strokeWidth={0.35} />
            <line x1={toMapX(132.5)} y1={toMapY(48.5)} x2={toMapX(117.5)} y2={toMapY(48.5)} stroke="#ffffff" strokeWidth={0.35} />
          </g>
        </g>

        {/* PU Canteen terrace patio */}
        <g opacity={isFiltered && activeCategory !== 'dining' && selected !== 'cafeteria' ? 0.5 : 1}>
          <rect {...worldRect(37.6, -48, 58.4, -37.5)} rx="1" fill="#edf1f6" stroke="#ced6e2" strokeWidth={0.4} />
          {[40, 45.5, 51, 56.5].map((tx) =>
            [-40, -45].map((tz) => (
              <circle key={`patio-${tx}-${tz}`} cx={toMapX(tx)} cy={toMapY(tz)} r={1.05} fill="#ffffff" stroke="#b9c5d4" strokeWidth={0.35} />
            )),
          )}
        </g>

        {/* Quad landscape trees */}
        <g className="map-2d-trees" pointerEvents="none">
          {QUAD_TREES.map(([tx, tz], i) => (
            <circle
              key={`tree-${i}`}
              cx={toMapX(tx)}
              cy={toMapY(tz)}
              r={2.15}
              fill="#c5dec0"
              stroke="#abca9f"
              strokeWidth={0.4}
            />
          ))}
        </g>

        {/* Flat building footprints with distinct category outlines */}
        <g className="map-2d-buildings">
          {BUILDING_FOOTPRINTS.map(({ key, rect, group }) => {
            const palette = CATEGORY_STYLES[group] ?? CATEGORY_STYLES.campus
            const isSelected = selected === key
            const isDimmed = isFiltered && !isDestinationVisibleInFilter(key, activeCategory, selected)
            return (
              <g
                key={key}
                className="map-2d-clickable"
                opacity={isDimmed ? 0.42 : 1}
                onClick={() => handleLandmarkClick(key)}
              >
                <rect
                  x={rect.x}
                  y={rect.y}
                  width={rect.width}
                  height={rect.height}
                  rx="2.0"
                  fill={isSelected ? palette.activeFill : palette.fill}
                  stroke={isSelected ? '#2457E8' : palette.stroke}
                  strokeWidth={isSelected ? strokeUnit * 2.8 : strokeUnit * 1.65}
                />
              </g>
            )
          })}
        </g>

        {/* Center Point (CP) Fountain */}
        <g
          className="map-2d-clickable"
          opacity={isFiltered && selected !== 'centerPoint' ? 0.65 : 1}
          onClick={() => handleLandmarkClick('centerPoint')}
        >
          <circle
            cx={toMapX(0)}
            cy={toMapY(5)}
            r={5.8}
            fill="#f5f8fc"
            stroke={selected === 'centerPoint' ? '#2457E8' : '#b7c6d8'}
            strokeWidth={selected === 'centerPoint' ? strokeUnit * 2.2 : strokeUnit}
          />
          <circle cx={toMapX(0)} cy={toMapY(5)} r={3.9} fill="#cce6f8" stroke="#75b4df" strokeWidth={0.45} />
          <circle cx={toMapX(0)} cy={toMapY(5)} r={1.3} fill="#93ccf2" />
        </g>

        {/* Main Gate & Gate No. 4 architectural piers */}
        <g className="map-2d-gates">
          <g className="map-2d-clickable" onClick={() => handleLandmarkClick('gate')}>
            <rect {...worldRect(-6.2, -56.4, -4.0, -54.4)} rx="0.5" fill="#152440" />
            <rect {...worldRect(4.0, -56.4, 6.2, -54.4)} rx="0.5" fill="#152440" />
            <rect
              {...worldRect(-5.2, -56.1, 5.2, -54.7)}
              rx="0.6"
              fill={selected === 'gate' ? '#2457E8' : '#ffffff'}
              fillOpacity={selected === 'gate' ? 0.35 : 0.85}
              stroke="#2457E8"
              strokeWidth={selected === 'gate' ? strokeUnit * 2 : strokeUnit * 0.9}
            />
          </g>
          <g className="map-2d-clickable" onClick={() => handleLandmarkClick('gate4')}>
            <rect {...worldRect(81.0, -56.2, 82.2, -54.6)} rx="0.4" fill="#152440" />
            <rect {...worldRect(85.8, -56.2, 87.0, -54.6)} rx="0.4" fill="#152440" />
            <rect
              {...worldRect(81.4, -56.0, 86.6, -54.8)}
              rx="0.5"
              fill={selected === 'gate4' ? '#2457E8' : '#ffffff'}
              fillOpacity={selected === 'gate4' ? 0.35 : 0.85}
              stroke="#2457E8"
              strokeWidth={selected === 'gate4' ? strokeUnit * 2 : strokeUnit * 0.9}
            />
          </g>
        </g>

        {/* Subtle entrance ticks for all campus buildings */}
        <g className="map-2d-entrances" pointerEvents="none">
          {Object.entries(destinations).map(([key, dest]) => {
            const node = OUTDOOR_NODES[dest.outdoorNode]
            if (!node) return null
            const isActiveEntrance = selected === key
            return (
              <circle
                key={`ent-${key}`}
                cx={toMapX(node.x)}
                cy={toMapY(node.z)}
                r={isActiveEntrance ? 1.85 : 1.05}
                fill={isActiveEntrance ? '#2457E8' : '#ffffff'}
                stroke="#2457E8"
                strokeWidth={isActiveEntrance ? 0.65 : 0.45}
                opacity={isActiveEntrance || zoomRatio >= 1.2 ? 1 : 0.45}
              />
            )
          })}
        </g>

        {/* Active route path rendered over walkways + highlighted destination entrance */}
        {routeSvgPoints.length >= 2 && (
          <g className="map-2d-route" pointerEvents="none">
            <polyline
              points={routeAttr}
              fill="none"
              stroke="#ffffff"
              strokeWidth={Math.max(2.6, strokeUnit * 6.5)}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polyline
              points={routeAttr}
              fill="none"
              stroke="#2457E8"
              strokeWidth={Math.max(1.5, strokeUnit * 3.8)}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polyline
              points={routeAttr}
              fill="none"
              stroke="#93b7ff"
              strokeWidth={Math.max(0.7, strokeUnit * 1.6)}
              strokeLinecap="round"
              strokeDasharray={`${Math.max(1.6, strokeUnit * 4)} ${Math.max(2.2, strokeUnit * 5)}`}
            />
            {startRoutePoint && (
              <circle
                cx={startRoutePoint.x}
                cy={startRoutePoint.y}
                r={Math.max(1.6, strokeUnit * 4.2)}
                fill="#ffffff"
                stroke="#152440"
                strokeWidth={Math.max(0.7, strokeUnit * 1.8)}
              />
            )}
          </g>
        )}

        {/* Highlighted entrance beacon for active destination / route endpoint */}
        {endEntrancePoint && (
          <g className="map-2d-entrance-beacon" pointerEvents="none">
            <circle
              cx={endEntrancePoint.x}
              cy={endEntrancePoint.y}
              r={Math.max(3.6, strokeUnit * 9)}
              fill="#2457E8"
              fillOpacity="0.16"
            />
            <circle
              cx={endEntrancePoint.x}
              cy={endEntrancePoint.y}
              r={Math.max(2.0, strokeUnit * 4.8)}
              fill="#2457E8"
              stroke="#ffffff"
              strokeWidth={Math.max(0.7, strokeUnit * 1.8)}
            />
          </g>
        )}
      </svg>

      {/* Projected cartographic labels with light halo (selected stays above other layers) */}
      <div className="map-2d-pins">
        {projectedMarkers.map(({ key, label, x, y }) => {
          const group = DESTINATION_GROUP[key] ?? 'campus'
          const style = CATEGORY_STYLES[group] ?? CATEGORY_STYLES.campus
          return (
            <button
              key={key}
              className="map2d-marker"
              data-mode={markerModes[key] ?? 'icon'}
              data-category={group}
              type="button"
              style={{
                left: `${x}px`,
                top: `${y}px`,
                '--dot-color': style.pinBg,
                '--label-color': style.pinText,
              }}
              aria-label={label}
              aria-pressed={selected === key}
              onClick={() => handleLandmarkClick(key)}
            >
              <span className="map2d-dot" aria-hidden="true" />
              <span className="map2d-label">{label}</span>
            </button>
          )
        })}
      </div>

      <p className="campus-credit">Demo map · Approximate locations</p>
    </div>
  )
}
