import {
  ACADEMIC_LEVELS,
  ADMIN_INTERIOR_PLANS,
  FLOOR_SLOTS,
  INDOOR_FLOOR_PLANS,
} from './campusData'

function DoorWall({ slot, isTopRow }) {
  const wallY = isTopRow ? slot.y + slot.h : slot.y
  const gapHalf = 26
  const xStart = slot.x
  const xEnd = slot.x + slot.w
  const doorX = slot.door.x

  return (
    <g stroke="#6e8596" strokeWidth="4" strokeLinecap="square">
      <line x1={xStart} y1={wallY} x2={doorX - gapHalf} y2={wallY} />
      <line x1={doorX + gapHalf} y1={wallY} x2={xEnd} y2={wallY} />
    </g>
  )
}

function RoomFill({ room, isTarget, isStart }) {
  if (isTarget) return '#d4eff8'
  if (isStart) return '#e5f4ea'
  if (room.kind === 'stairs') return '#eef3f8'
  if (room.kind === 'lift') return '#eaf2ff'
  if (room.kind === 'washroom') return '#f2effb'
  if (room.kind === 'entrance') return '#eaf4ef'
  if (room.kind === 'library') return '#fef7e6'
  if (room.kind === 'office') return '#fff4e6'
  return '#f8fafc'
}

export default function IndoorFloorView({
  buildingKey = 'blockA',
  level = 'G',
  onSelectLevel,
  onBackToMap,
  activeRoute,
}) {
  const adminPlan = ADMIN_INTERIOR_PLANS[buildingKey]
  const isAcademic = !adminPlan
  const plan = adminPlan ?? INDOOR_FLOOR_PLANS[level] ?? INDOOR_FLOOR_PLANS.G
  const buildingName = adminPlan ? adminPlan.buildingName : 'Academic Block'
  const activeLevel = adminPlan ? adminPlan.level : level

  const floorRoute = activeRoute?.indoorByFloor?.[`${buildingKey}:${activeLevel}`] ?? null
  const visitedSet = new Set(activeRoute?.visitedFloors ?? [])

  const targetRoomId = floorRoute?.targetDoor ? floorRoute.endRoom?.id : null
  const startRoomId =
    floorRoute?.startRoom?.id === activeRoute?.resolvedDestinationId ? null : floorRoute?.startRoom?.id

  const pointsAttr = floorRoute?.points?.map((p) => `${p.x},${p.y}`).join(' ') ?? ''
  const startPoint = floorRoute?.points?.[0]
  const endPoint = floorRoute?.points?.at(-1)

  const usesLift = activeRoute?.floorChangeText?.startsWith('Lift:')
  const usesStairs = activeRoute?.floorChangeText?.startsWith('Stairs:')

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
                onClick={() => onSelectLevel(lvl)}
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
              Sample floor plans · Corridors, doors{isAcademic ? ', stairs & demo lift (G–2)' : ' & step-free entrance'}
            </p>
          </div>
          <div className="floor-badges">
            {activeRoute?.isStepFreeDemo && (
              <span className="floor-badge is-stepfree">{activeRoute.stepFreeLabel}</span>
            )}
            {isAcademic && activeRoute?.floorChangeText && (
              <span className="floor-badge">{activeRoute.floorChangeText}</span>
            )}
          </div>
        </div>

        <div className="floor-diagram-wrap">
          <svg
            className="floor-svg"
            viewBox="0 0 1000 620"
            role="img"
            aria-label={`${buildingName} ${plan.title} top-down floor plan`}
          >
            {/* Outer floor footprint */}
            <rect x="30" y="30" width="940" height="540" rx="8" fill="#e6edf2" stroke="#5b7285" strokeWidth="5" />

            {/* Main horizontal corridor */}
            <rect x="32" y="220" width="936" height="160" fill="#e2eaef" />
            <text x="500" y="306" textAnchor="middle" fill="#64798c" fontSize="19" fontWeight="600" letterSpacing="2">
              CORRIDOR
            </text>

            {/* Unmapped lift note on floors 3-5 */}
            {isAcademic && ['3', '4', '5'].includes(activeLevel) && (
              <g>
                <rect x="180" y="380" width="105" height="190" fill="#eef1f4" stroke="#b6c3ce" strokeWidth="2" strokeDasharray="6 4" />
                <text x="232" y="470" textAnchor="middle" fill="#6e8091" fontSize="14" fontWeight="600">
                  No mapped
                </text>
                <text x="232" y="490" textAnchor="middle" fill="#6e8091" fontSize="14" fontWeight="600">
                  lift/ramp
                </text>
              </g>
            )}

            {/* Rooms */}
            {plan.rooms.map((room) => {
              const slot = FLOOR_SLOTS[room.slot]
              const isTopRow = room.slot.startsWith('top')
              const isTarget = room.id === targetRoomId
              const isStart = room.id === startRoomId
              const isStairsActive = room.kind === 'stairs' && usesStairs && visitedSet.has(activeLevel)
              const isLiftActive = room.kind === 'lift' && usesLift && visitedSet.has(activeLevel)
              const isVerticalActive = isStairsActive || isLiftActive
              const fill = RoomFill({ room, isTarget, isStart })

              return (
                <g key={room.id}>
                  <rect
                    x={slot.x}
                    y={slot.y}
                    width={slot.w}
                    height={slot.h}
                    fill={fill}
                    stroke="#96aab8"
                    strokeWidth="2"
                  />
                  <DoorWall slot={slot} isTopRow={isTopRow} />

                  {/* Exterior entrance opening */}
                  {room.kind === 'entrance' && (
                    <>
                      <line x1={slot.door.x - 42} y1={570} x2={slot.door.x + 42} y2={570} stroke="#e6edf2" strokeWidth="8" />
                      <text x={slot.door.x} y={598} textAnchor="middle" fill="#1b4332" fontSize="16" fontWeight="700">
                        ↑ Exterior Campus Path (Ramp)
                      </text>
                    </>
                  )}

                  {/* Stair treads icon */}
                  {room.kind === 'stairs' && (
                    <g stroke="#7a90a2" strokeWidth="2" opacity="0.6">
                      {[0, 1, 2, 3, 4].map((idx) => (
                        <line key={idx} x1={48} y1={412 + idx * 12} x2={92} y2={412 + idx * 12} />
                      ))}
                    </g>
                  )}

                  <text
                    x={slot.x + slot.w / 2}
                    y={slot.y + slot.h / 2 - (isVerticalActive ? 12 : 0)}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="#152440"
                    fontSize={room.slot === 'bottomLift' || room.slot === 'bottomStairs' ? '17' : '20'}
                    fontWeight={isTarget || isStart || room.kind === 'lab' || room.kind === 'library' || room.kind === 'office' ? '700' : '600'}
                  >
                    {room.label}
                  </text>

                  {isVerticalActive && (
                    <text
                      x={slot.x + slot.w / 2}
                      y={slot.y + slot.h / 2 + 16}
                      textAnchor="middle"
                      fill="#2457e8"
                      fontSize="14"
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
                {startPoint && (
                  <circle cx={startPoint.x} cy={startPoint.y} r="9" fill="#ffffff" stroke="#2457e8" strokeWidth="5" />
                )}
                {endPoint && (
                  <circle cx={endPoint.x} cy={endPoint.y} r="10" fill="#2457e8" />
                )}
              </g>
            )}

            {/* Door callout pill */}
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
