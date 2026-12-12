import { useState } from 'react'
import {
  ACADEMIC_LEVELS,
  ACADEMIC_SLOTS,
  ADMIN_INTERIOR_PLANS,
  FLOOR_SLOTS,
  INDOOR_FLOOR_PLANS,
} from './campusData'

function DoorWall({ slot }) {
  const gapHalf = 22
  const { x, y, w, h, door, doorEdge } = slot

  if (doorEdge === 'left' || doorEdge === 'right') {
    const wallX = doorEdge === 'left' ? x : x + w
    return (
      <g stroke="#6e8596" strokeWidth="4" strokeLinecap="square">
        <line x1={wallX} y1={y} x2={wallX} y2={door.y - gapHalf} />
        <line x1={wallX} y1={door.y + gapHalf} x2={wallX} y2={y + h} />
      </g>
    )
  }

  const wallY = doorEdge === 'bottom' ? y + h : y
  return (
    <g stroke="#6e8596" strokeWidth="4" strokeLinecap="square">
      <line x1={x} y1={wallY} x2={door.x - gapHalf} y2={wallY} />
      <line x1={door.x + gapHalf} y1={wallY} x2={x + w} y2={wallY} />
    </g>
  )
}

function RoomFill({ room, isTarget, isStart, isActiveVertical, isTapped }) {
  if (isTapped) return '#dce7fd'
  if (isTarget) return '#d4eff8'
  if (isStart) return '#e5f4ea'
  if (isActiveVertical) return '#e6eeff'
  if (room.kind === 'stairs') return '#eef3f8'
  if (room.kind === 'lift') return '#eaf2ff'
  if (room.kind === 'washroom') return '#f2effb'
  if (room.kind === 'entrance') return '#eaf4ef'
  if (room.kind === 'library') return '#fef7e6'
  if (room.kind === 'office') return '#fff4e6'
  return '#f8fafc'
}

function TurnArrowButton({ marker, selected, interactive, onSelect }) {
  if (!marker?.point || !marker?.dir) return null
  const angle = Math.atan2(marker.dir.y, marker.dir.x) * (180 / Math.PI)
  const isExit = marker.id.endsWith('-exit')
  const cx = isExit ? marker.point.x + marker.dir.x * 26 : marker.point.x
  const cy = isExit ? marker.point.y + marker.dir.y * 26 : marker.point.y

  return (
    <g
      className={interactive ? 'floor-turn-arrow' : undefined}
      transform={`translate(${cx}, ${cy}) rotate(${angle})`}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-label={interactive ? `Show turn instruction: ${marker.instruction}` : 'Facing direction'}
      aria-pressed={interactive ? selected : undefined}
      onClick={interactive ? (event) => {
        event.stopPropagation()
        onSelect(marker)
      } : undefined}
      onKeyDown={interactive ? (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          event.stopPropagation()
          onSelect(marker)
        }
      } : undefined}
    >
      <circle
        cx="0"
        cy="0"
        r={selected ? 16 : 13.5}
        fill={selected ? '#2457e8' : '#ffffff'}
        stroke={selected ? '#152440' : '#2457e8'}
        strokeWidth="2.5"
      />
      <path
        d="M-5 0h10M1 -5l5 5-5 5"
        fill="none"
        stroke={selected ? '#ffffff' : '#2457e8'}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  )
}

export default function IndoorFloorView({
  buildingKey = 'blockA',
  level = 'G',
  onSelectLevel,
  onBackToMap,
  activeRoute,
  startId = null,
  startConfirmedByUser = false,
  onDirectionsToRoom,
  onStartFromRoom,
  preview = false,
}) {
  const [selectedRoomId, setSelectedRoomId] = useState(null)
  const [selectedTurnId, setSelectedTurnId] = useState(null)

  const adminPlan = ADMIN_INTERIOR_PLANS[buildingKey]
  const isAcademic = !adminPlan
  const plan = adminPlan ?? INDOOR_FLOOR_PLANS[level] ?? INDOOR_FLOOR_PLANS.G
  const slots = isAcademic ? ACADEMIC_SLOTS : FLOOR_SLOTS
  const buildingName = adminPlan ? adminPlan.buildingName : 'Academic Block'
  const activeLevel = adminPlan ? adminPlan.level : level

  const floorRoute = activeRoute?.indoorByFloor?.[`${buildingKey}:${activeLevel}`] ?? null
  const visitedSet = new Set(activeRoute?.visitedFloors ?? [])

  const targetRoomId = floorRoute?.targetDoor ? (floorRoute.endRoom?.roomId ?? floorRoute.endRoom?.id) : null
  const startRoomIdRaw = floorRoute?.startRoom?.roomId ?? floorRoute?.startRoom?.id
  const startRoomId =
    startRoomIdRaw === activeRoute?.resolvedDestinationId ? null : startRoomIdRaw
  const userConfirmedRoomId = startConfirmedByUser
    ? plan.rooms.find((r) => r.id === startId)?.id ?? null
    : null

  const pointsAttr = floorRoute?.points?.map((p) => `${p.x},${p.y}`).join(' ') ?? ''
  const startPoint = floorRoute?.points?.[0]
  const endPoint = floorRoute?.points?.at(-1)

  const turnMarkers = floorRoute?.turnMarkers ?? []
  const activeTurn = turnMarkers.find((t) => t.id === selectedTurnId) ?? null
  const activeTurnAttr = activeTurn?.segment?.map((p) => `${p.x},${p.y}`).join(' ') ?? ''

  const selectedRoom = !preview
    ? plan.rooms.find((r) => r.id === selectedRoomId) ?? null
    : null
  const interactive = !preview && Boolean(onDirectionsToRoom || onStartFromRoom)

  const floorChange = activeRoute?.floorChange
  const showAdvanceFloorButton = Boolean(
    isAcademic && floorChange && activeLevel === floorChange.fromLevel,
  )
  const arrivedOnDestFloor = Boolean(
    isAcademic && floorChange && activeLevel === floorChange.toLevel,
  )

  function handleRoomTap(room) {
    if (!interactive || room.kind === 'entrance') return
    setSelectedTurnId(null)
    setSelectedRoomId((prev) => (prev === room.id ? null : room.id))
  }

  function handleTurnTap(marker) {
    if (preview) return
    setSelectedRoomId(null)
    setSelectedTurnId((prev) => (prev === marker.id ? null : marker.id))
  }

  return (
    <div className="indoor-layer">
      <div className="indoor-toolbar">
        <div className="indoor-switcher" role="group" aria-label={isAcademic ? 'Floor switcher' : 'Interior navigation'}>
          <button type="button" onClick={onBackToMap}>Campus map</button>
          {isAcademic ? (
            ACADEMIC_LEVELS.map((lvl) => (
              <button
                key={lvl}
                type="button"
                aria-pressed={activeLevel === lvl}
                className={visitedSet.has(lvl) && activeLevel !== lvl ? 'route-floor' : undefined}
                onClick={() => {
                  setSelectedRoomId(null)
                  setSelectedTurnId(null)
                  onSelectLevel(lvl)
                }}
              >
                {lvl}
              </button>
            ))
          ) : (
            <button type="button" aria-pressed="true">{plan.level}</button>
          )}
        </div>
      </div>

      <section
        className="floor-plan"
        aria-label={`${buildingName} ${plan.title}. Sample floor plans.`}
      >
        <div className="floor-header">
          <div>
            <h2>{buildingName} · {plan.title}</h2>
            <p className="floor-subtitle">
              Demo floor plan (sample layout) · Tap any room, lift, stair, or turn arrow
            </p>
          </div>
          <div className="floor-badges">
            {activeRoute?.isStepFreeDemo && (
              <span className="floor-badge is-stepfree">{activeRoute.stepFreeLabel}</span>
            )}
            {isAcademic && activeRoute?.floorChangeText && (
              <span className="floor-badge">{activeRoute.floorChangeText}</span>
            )}
            {showAdvanceFloorButton && (
              <button
                type="button"
                className="floor-advance-btn"
                onClick={() => {
                  setSelectedRoomId(null)
                  setSelectedTurnId(null)
                  onSelectLevel(floorChange.toLevel)
                }}
              >
                {floorChange.buttonLabel}
              </button>
            )}
            {arrivedOnDestFloor && (
              <button
                type="button"
                className="floor-back-btn"
                onClick={() => {
                  setSelectedRoomId(null)
                  setSelectedTurnId(null)
                  onSelectLevel(floorChange.fromLevel)
                }}
              >
                {`Back to Floor ${floorChange.fromLevel}`}
              </button>
            )}
          </div>
        </div>

        {activeTurn && (
          <div className="floor-turn-callout" role="status">
            <span><strong>Selected turn:</strong> {activeTurn.instruction}</span>
            <button type="button" aria-label="Dismiss turn highlight" onClick={() => setSelectedTurnId(null)}>×</button>
          </div>
        )}

        {!activeTurn && floorRoute?.instructions?.length > 0 && (
          <ol className="floor-step-strip" aria-label={`${plan.title} directions`}>
            {floorRoute.instructions.map((step, index) => (
              <li key={`${index}-${step}`}>{step}</li>
            ))}
          </ol>
        )}

        {selectedRoom && (
          <div className="floor-place-card" role="dialog" aria-label={selectedRoom.label}>
            <div className="floor-place-info">
              <strong>{selectedRoom.label}</strong>
              <span>
                {buildingName} · {activeLevel === 'G' ? 'Floor G' : `Floor ${activeLevel}`}
                {selectedRoom.servedFloors ? ` · Serves ${selectedRoom.servedFloors}` : ''}
                {' · Sample'}
              </span>
            </div>
            <div className="floor-place-actions">
              {onDirectionsToRoom && (
                <button
                  type="button"
                  className="floor-place-btn is-primary"
                  onClick={() => {
                    onDirectionsToRoom({
                      id: selectedRoom.id,
                      buildingKey,
                      floor: activeLevel,
                      label: selectedRoom.shortLabel ? `${selectedRoom.shortLabel} (Floor ${activeLevel})` : selectedRoom.label,
                      subtitle: `${buildingName} · ${activeLevel === 'G' ? 'Floor G' : `Floor ${activeLevel}`}${selectedRoom.servedFloors ? ` · Serves ${selectedRoom.servedFloors}` : ''} · Sample`,
                      kind: selectedRoom.kind,
                    })
                    setSelectedRoomId(null)
                  }}
                >
                  Directions
                </button>
              )}
              {onStartFromRoom && (
                <button
                  type="button"
                  className="floor-place-btn"
                  onClick={() => {
                    onStartFromRoom(selectedRoom.id)
                    setSelectedRoomId(null)
                  }}
                >
                  Start here
                </button>
              )}
              <button
                type="button"
                className="floor-place-close"
                aria-label={`Close ${selectedRoom.label}`}
                onClick={() => setSelectedRoomId(null)}
              >
                ×
              </button>
            </div>
          </div>
        )}

        <div className="floor-diagram-wrap">
          <svg
            className="floor-svg"
            viewBox={isAcademic ? '0 0 1000 660' : '0 0 1000 620'}
            role="img"
            aria-label={`${buildingName} ${plan.title} top-down floor plan`}
            onClick={() => {
              if (!preview) {
                setSelectedRoomId(null)
                setSelectedTurnId(null)
              }
            }}
          >
            {isAcademic ? (
              <>
                <rect x="20" y="40" width="960" height="580" rx="10" fill="#eef3f7" stroke="#5b7285" strokeWidth="5" />
                <rect x="120" y="280" width="760" height="80" fill="#dfe8ee" />
                <rect x="120" y="50" width="80" height="440" fill="#dfe8ee" />
                <rect x="800" y="50" width="80" height="440" fill="#dfe8ee" />

                <text x="500" y="325" textAnchor="middle" fill="#5e7487" fontSize="15" fontWeight="700" letterSpacing="1.6">
                  MAIN CORRIDOR
                </text>
                <text x="160" y="264" textAnchor="middle" fill="#5e7487" fontSize="12" fontWeight="700">
                  WEST WING
                </text>
                <text x="840" y="264" textAnchor="middle" fill="#5e7487" fontSize="12" fontWeight="700">
                  EAST WING
                </text>
                <circle cx="160" cy="320" r="4" fill="#8296a8" />
                <circle cx="840" cy="320" r="4" fill="#8296a8" />

                {/* Unmapped lift note on floors 3-5 */}
                {['3', '4', '5'].includes(activeLevel) && (
                  <g>
                    <rect x="230" y="360" width="125" height="130" fill="#eef1f4" stroke="#b6c3ce" strokeWidth="2" strokeDasharray="6 4" />
                    <text x="292" y="420" textAnchor="middle" fill="#6e8091" fontSize="13" fontWeight="600">
                      No mapped
                    </text>
                    <text x="292" y="438" textAnchor="middle" fill="#6e8091" fontSize="13" fontWeight="600">
                      lift/ramp
                    </text>
                  </g>
                )}
              </>
            ) : (
              <>
                <rect x="30" y="30" width="940" height="540" rx="8" fill="#e6edf2" stroke="#5b7285" strokeWidth="5" />
                <rect x="32" y="220" width="936" height="160" fill="#e2eaef" />
                <text x="500" y="306" textAnchor="middle" fill="#64798c" fontSize="19" fontWeight="600" letterSpacing="2">
                  CORRIDOR
                </text>
              </>
            )}

            {/* Tappable rooms, doors, lifts, stairs & landmarks (Ramp Entrance stays non-interactive) */}
            {plan.rooms.map((room) => {
              const slot = slots[room.slot]
              if (!slot) return null
              const roomInteractive = interactive && room.kind !== 'entrance'
              const isTarget = room.id === targetRoomId
              const isStart = room.id === startRoomId || room.id === userConfirmedRoomId
              const isUserHere = room.id === userConfirmedRoomId
              const isActiveVertical = room.id === floorRoute?.activeVerticalId
              const isTapped = roomInteractive && room.id === selectedRoomId
              const fill = RoomFill({ room, isTarget, isStart, isActiveVertical, isTapped })
              const labelLines = room.label.split(' ')
              const isCompactSlot = slot.w <= 165

              return (
                <g
                  key={room.id}
                  className={roomInteractive ? 'floor-room-btn' : undefined}
                  role={roomInteractive ? 'button' : undefined}
                  tabIndex={roomInteractive ? 0 : undefined}
                  aria-label={roomInteractive ? `${room.label}, ${activeLevel === 'G' ? 'Floor G' : `Floor ${activeLevel}`}` : undefined}
                  onClick={roomInteractive ? (event) => {
                    event.stopPropagation()
                    handleRoomTap(room)
                  } : undefined}
                  onKeyDown={roomInteractive ? (event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      event.stopPropagation()
                      handleRoomTap(room)
                    }
                  } : undefined}
                >
                  <rect
                    x={slot.x}
                    y={slot.y}
                    width={slot.w}
                    height={slot.h}
                    fill={fill}
                    stroke={isTapped ? '#152440' : isTarget || isActiveVertical ? '#2457e8' : isUserHere ? '#1b5e34' : '#96aab8'}
                    strokeWidth={isTapped || isTarget || isActiveVertical || isUserHere ? '3' : '2'}
                  />
                  <DoorWall slot={slot} />

                  {/* Exterior entrance opening */}
                  {room.kind === 'entrance' && (
                    <>
                      <line
                        x1={slot.door.x - 42}
                        y1={slot.y + slot.h}
                        x2={slot.door.x + 42}
                        y2={slot.y + slot.h}
                        stroke={isAcademic ? '#eef3f7' : '#e6edf2'}
                        strokeWidth="8"
                      />
                      <text x={slot.door.x} y={slot.y + slot.h + 26} textAnchor="middle" fill="#1b4332" fontSize="15" fontWeight="700">
                        ↑ Exterior Campus Path (Ramp)
                      </text>
                    </>
                  )}

                  {/* Stair treads icon */}
                  {room.kind === 'stairs' && (
                    <g stroke="#7a90a2" strokeWidth="2" opacity="0.55">
                      {[0, 1, 2, 3].map((idx) => (
                        <line
                          key={idx}
                          x1={slot.x + 22}
                          y1={slot.y + 42 + idx * 12}
                          x2={slot.x + 62}
                          y2={slot.y + 42 + idx * 12}
                        />
                      ))}
                    </g>
                  )}

                  {isCompactSlot && labelLines.length >= 2 && !room.shortLabel ? (
                    <text
                      x={slot.x + slot.w / 2}
                      y={slot.y + slot.h / 2 - 10}
                      textAnchor="middle"
                      fill="#152440"
                      fontSize="15"
                      fontWeight={isTarget || isStart || room.kind === 'lab' || room.kind === 'library' ? '700' : '600'}
                    >
                      <tspan x={slot.x + slot.w / 2} dy="0">{labelLines.slice(0, -1).join(' ')}</tspan>
                      <tspan x={slot.x + slot.w / 2} dy="19">{labelLines.at(-1)}</tspan>
                    </text>
                  ) : (
                    <text
                      x={slot.x + slot.w / 2}
                      y={slot.y + slot.h / 2 - (isActiveVertical || isUserHere ? 12 : 0)}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill="#152440"
                      fontSize={isCompactSlot ? '16' : '19'}
                      fontWeight={isTarget || isStart || isActiveVertical || room.kind === 'lab' || room.kind === 'library' || room.kind === 'office' ? '700' : '600'}
                    >
                      {room.shortLabel ?? room.label}
                    </text>
                  )}

                  {isUserHere && (
                    <text
                      x={slot.x + slot.w / 2}
                      y={slot.y + slot.h / 2 + 15}
                      textAnchor="middle"
                      fill="#1b5e34"
                      fontSize="11.5"
                      fontWeight="700"
                    >
                      {isCompactSlot ? (
                        <>
                          <tspan x={slot.x + slot.w / 2} dy="0">You are here</tspan>
                          <tspan x={slot.x + slot.w / 2} dy="13">(user-confirmed)</tspan>
                        </>
                      ) : (
                        'You are here (user-confirmed)'
                      )}
                    </text>
                  )}

                  {!isUserHere && isActiveVertical && (
                    <text
                      x={slot.x + slot.w / 2}
                      y={slot.y + slot.h / 2 + 16}
                      textAnchor="middle"
                      fill="#2457e8"
                      fontSize="13"
                      fontWeight="700"
                    >
                      {floorRoute?.transitionNote ?? activeRoute.floorChangeText}
                    </text>
                  )}
                </g>
              )
            })}

            {/* Active corridor-only route polyline */}
            {pointsAttr && (
              <g>
                <polyline
                  points={pointsAttr}
                  fill="none"
                  stroke="#2457e8"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {activeTurnAttr && (
                  <polyline
                    points={activeTurnAttr}
                    fill="none"
                    stroke="#0f2557"
                    strokeWidth="12"
                    strokeOpacity="0.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
                {startPoint && (
                  <circle cx={startPoint.x} cy={startPoint.y} r="9" fill="#ffffff" stroke="#2457e8" strokeWidth="5" />
                )}
                {endPoint && (
                  <circle cx={endPoint.x} cy={endPoint.y} r="10" fill="#2457e8" />
                )}
              </g>
            )}

            {/* Tappable blue turn arrows along route */}
            {turnMarkers.map((marker) => (
              <TurnArrowButton
                key={marker.id}
                marker={marker}
                selected={marker.id === selectedTurnId}
                interactive={interactive}
                onSelect={handleTurnTap}
              />
            ))}

            {/* Stair/Lift entrance callout on start floor when transitioning floors */}
            {showAdvanceFloorButton && floorRoute?.endRoom?.door && (
              <g transform={`translate(${floorRoute.endRoom.door.x}, ${floorRoute.endRoom.door.y - 26})`}>
                <rect x="-86" y="-14" width="172" height="28" rx="14" fill="#152440" />
                <text x="0" y="1" textAnchor="middle" dominantBaseline="middle" fill="#ffffff" fontSize="13" fontWeight="700">
                  {floorRoute.endRoom.doorLabel}
                </text>
              </g>
            )}

            {/* Target door callout pill */}
            {floorRoute?.targetDoor && (
              <g transform={`translate(${floorRoute.targetDoor.point.x}, ${floorRoute.targetDoor.point.y})`}>
                <rect x="-102" y="-15" width="204" height="30" rx="15" fill="#2457e8" />
                <text x="0" y="1" textAnchor="middle" dominantBaseline="middle" fill="#ffffff" fontSize="14" fontWeight="700">
                  {floorRoute.targetDoor.label}
                </text>
              </g>
            )}
          </svg>
        </div>
      </section>
    </div>
  )
}
