import { useEffect, useMemo, useRef, useState } from 'react'
import CampusMap2D from './CampusMap2D'
import CampusModel from './CampusModel'
import IndoorFloorView from './IndoorFloorView'
import { CATEGORY_FILTERS, matchesCategoryFilter } from './campusCategories'
import { ADMIN_INTERIOR_PLANS } from './campusData'
import { destinations } from './campusLocations'
import { ALL_PLACES, getPlaceById, resolveInitialMapState } from './mapUrlState'
import {
  findNearestWashroom,
  findRoute,
  getWashroomsWithDistances,
  INDOOR_ROOM_INDEX,
} from './navigation'
import appIcon from './assets/PU Path App Icon.svg'
import wordmark from './assets/pupath-wordmark.svg'
import universityLogo from './assets/poornima-university-logo.png'
import './App.css'

const START_OPTIONS = [
  { id: 'gate', label: 'Main Gate' },
  { id: 'gate4', label: 'Gate No. 4' },
  { id: 'blockA', label: 'Academic Block (Entrance)' },
  { id: 'lab_407', label: 'Lab 407 (Floor 4)' },
  { id: 'lab_207', label: 'Lab 207 (Floor 2)' },
  { id: 'room_101', label: 'Classroom 101 (Floor 1)' },
  { id: 'computer_lab', label: 'Computer Lab (Floor 1)' },
  { id: 'library_room', label: 'Library (Floor G)' },
  { id: 'admissions_office', label: 'Admissions Office (Admin 1)' },
  { id: 'accounts_office', label: 'Accounts Office (Admin 2)' },
  { id: 'cafeteria', label: 'PU Canteen' },
  { id: 'cibusCafe', label: 'Cibus Cafe' },
  { id: 'cafegram', label: 'Cafegram' },
  { id: 'centerPoint', label: 'Center Point (CP)' },
  { id: 'parking', label: 'Parking' },
  { id: 'footballGround', label: 'Football Ground' },
  { id: 'cricketGround', label: 'Cricket Ground' },
  { id: 'basketballCourt', label: 'Basketball Court' },
  { id: 'volleyballCourt', label: 'Volleyball Court' },
  { id: 'h1Hostel', label: 'H1 Hostel' },
  { id: 'h2Hostel', label: 'H2 Hostel' },
  { id: 'h3Hostel', label: 'H3 Hostel' },
  { id: 'h4Hostel', label: 'H4 Hostel' },
  { id: 'g1Hostel', label: 'G1 Hostel' },
  { id: 'g2Hostel', label: 'G2 Hostel' },
  { id: 'library', label: 'Admin 1' },
  { id: 'blockB', label: 'Admin 2' },
]

function getStartLabel(startId) {
  return START_OPTIONS.find((opt) => opt.id === startId)?.label
    ?? destinations[startId]?.label
    ?? INDOOR_ROOM_INDEX[startId]?.label
    ?? 'Main Gate'
}

function SlidersIcon() {
  return (
    <svg
      className="filters-icon"
      width="16"
      height="16"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M3 5.5h14M3 10h14M3 14.5h14" />
      <circle cx="7" cy="5.5" r="2" fill="currentColor" />
      <circle cx="13.5" cy="10" r="2" fill="currentColor" />
      <circle cx="8.5" cy="14.5" r="2" fill="currentColor" />
    </svg>
  )
}

function App({ onNavigate }) {
  const [initial] = useState(() =>
    resolveInitialMapState(typeof window !== 'undefined' ? window.location.search : ''),
  )
  const [startId, setStartId] = useState('gate')
  const [avoidStairs, setAvoidStairs] = useState(false)
  const [mapMode, setMapMode] = useState('3d')
  const [activeCategory, setActiveCategory] = useState('all')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const filtersRef = useRef(null)
  const [destination, setDestination] = useState(initial.destination)
  const [viewRequest, setViewRequest] = useState(initial.viewRequest)
  const [query, setQuery] = useState(initial.query)
  const [searchOpen, setSearchOpen] = useState(initial.searchOpen)
  const [floorView, setFloorView] = useState(false)
  const [sheetCollapsed, setSheetCollapsed] = useState(false)
  const [activeFloor, setActiveFloor] = useState(initial.activeFloor)
  const [activeBuildingKey, setActiveBuildingKey] = useState(initial.activeBuildingKey)

  useEffect(() => {
    if (!filtersOpen) return undefined
    function onPointerDown(event) {
      if (filtersRef.current && !filtersRef.current.contains(event.target)) {
        setFiltersOpen(false)
      }
    }
    function onKeyDown(event) {
      if (event.key === 'Escape') setFiltersOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [filtersOpen])

  const activeFilter = CATEGORY_FILTERS.find((c) => c.id === activeCategory) ?? CATEGORY_FILTERS[0]
  const hasActiveFilter = activeCategory !== 'all'

  const washroomsByFloor = useMemo(
    () => getWashroomsWithDistances(startId, { avoidStairs }),
    [startId, avoidStairs],
  )
  const nearestWashroom = useMemo(
    () => findNearestWashroom(startId, { avoidStairs }),
    [startId, avoidStairs],
  )

  const activeRoute = useMemo(() => {
    if (!destination) return null
    return findRoute(startId, destination.id, { avoidStairs })
  }, [startId, destination, avoidStairs])

  const term = query.trim().toLowerCase()
  const results = ALL_PLACES.filter((place) => (
    matchesCategoryFilter(place, activeCategory) &&
    (
      place.label.toLowerCase().includes(term) ||
      place.aliases?.some((alias) => alias.toLowerCase().includes(term))
    )
  ))

  function selectPlace(place) {
    setDestination(place)
    setSearchOpen(false)
    setFiltersOpen(false)
    setQuery(place.label)
    setFloorView(false)
    setSheetCollapsed(false)

    const nextRoute = findRoute(startId, place.id, { avoidStairs })
    setActiveBuildingKey(nextRoute?.initialBuildingKey ?? (ADMIN_INTERIOR_PLANS[place.buildingKey] ? place.buildingKey : 'blockA'))
    if (nextRoute?.initialFloor) {
      setActiveFloor(nextRoute.initialFloor)
    } else if (place.floor) {
      setActiveFloor(place.floor)
    }
  }

  function closeDirections() {
    setDestination(null)
    setQuery('')
    setFloorView(false)
    setSheetCollapsed(false)
  }

  function handleEnterBuilding() {
    const targetBuilding =
      activeRoute?.initialBuildingKey
      ?? (ADMIN_INTERIOR_PLANS[destination?.buildingKey] ? destination.buildingKey : 'blockA')
    const targetFloor = activeRoute?.initialFloor ?? destination?.floor ?? 'G'
    setActiveBuildingKey(targetBuilding)
    setActiveFloor(targetFloor)
    setFiltersOpen(false)
    setFloorView(true)
    setSheetCollapsed(true)
  }

  function handleSetAsStart() {
    if (!destination) return
    const nextStart =
      destination.id === 'nearest_washroom'
        ? (nearestWashroom?.id ?? 'gate')
        : destination.id
    setStartId(nextStart)
    setDestination(null)
    setQuery('')
    setFloorView(false)
    setSheetCollapsed(false)
  }

  const canInspectInterior = Boolean(
    destination &&
    !activeRoute?.noStepFreeRoute &&
    (activeRoute?.hasIndoorLeg || destination.buildingKey === 'blockA' || Boolean(ADMIN_INTERIOR_PLANS[destination.buildingKey])),
  )
  const showWashroomList = Boolean(
    destination && (destination.kind === 'nearest_washroom' || destination.kind === 'washroom'),
  )
  const canSetAsStart = Boolean(
    destination &&
    destination.id !== startId &&
    (destination.id !== 'nearest_washroom' || Boolean(nearestWashroom)),
  )

  return (
    <main
      className="campus"
      aria-label="PU Path · Sample Campus"
      data-map-mode={mapMode}
      data-floor-view={floorView ? 'true' : undefined}
    >
      <div className="map-layer" hidden={floorView || mapMode !== '3d'}>
        <CampusModel
          selected={destination?.buildingKey}
          outdoorPoints={activeRoute?.outdoorPoints}
          viewRequest={!viewRequest?.mode || viewRequest.mode === '3d' ? viewRequest : null}
          activeCategory={activeCategory}
          onSelect={(key) => {
            const place = getPlaceById(key)
            if (place) selectPlace(place)
          }}
        />
      </div>

      {mapMode === '2d' && (
        <div className="map-layer" hidden={floorView}>
          <CampusMap2D
            selected={destination?.buildingKey}
            outdoorPoints={activeRoute?.outdoorPoints}
            viewRequest={!viewRequest?.mode || viewRequest.mode === '2d' ? viewRequest : null}
            activeCategory={activeCategory}
            onSelect={(key) => {
              const place = getPlaceById(key)
              if (place) selectPlace(place)
            }}
          />
        </div>
      )}

      {floorView && (
        <IndoorFloorView
          buildingKey={activeBuildingKey}
          level={activeFloor}
          onSelectLevel={setActiveFloor}
          onBackToMap={() => setFloorView(false)}
          activeRoute={activeRoute}
        />
      )}

      <div className="map-top">
        <a
          href="/"
          className="map-brand"
          aria-label="PU Path home"
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
            if (onNavigate) {
              event.preventDefault()
              onNavigate('/')
            }
          }}
        >
          <img className="map-brand-icon" src={appIcon} alt="" width={28} height={28} />
          <img className="map-brand-wordmark" src={wordmark} alt="PU Path" width={77} height={24} />
        </a>
        <div className="map-search-bar">
          <form
            className="map-search"
            role="search"
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setSearchOpen(false)
            }}
            onKeyDown={(event) => {
              if (event.key === 'Escape') setSearchOpen(false)
            }}
            onSubmit={(event) => {
              event.preventDefault()
              if (results.length) selectPlace(results[0])
              else setSearchOpen(true)
            }}
          >
            <div className="search-field">
              <button type="submit" aria-label="Search">
                <span className="search-icon" aria-hidden="true" />
              </button>
              <input
                aria-label="Search a classroom, lab, office, washroom, or landmark"
                placeholder="Search 101, 407, Admissions, Accounts, Gate 4..."
                value={query}
                onFocus={() => {
                  setFiltersOpen(false)
                  setSearchOpen(true)
                }}
                onChange={(event) => {
                  setQuery(event.target.value)
                  setSearchOpen(true)
                }}
              />
              {(query || searchOpen) && (
                <button
                  type="button"
                  className="search-clear"
                  aria-label="Clear or close search"
                  onClick={() => {
                    setQuery('')
                    setSearchOpen(false)
                  }}
                >
                  ×
                </button>
              )}
            </div>
            {searchOpen && (
              <div className="search-results" aria-label="Search results">
                {results.length ? results.map((place) => {
                  let subtitle = place.subtitle
                  if (place.kind === 'nearest_washroom') {
                    subtitle = nearestWashroom
                      ? `Floor ${nearestWashroom.level} · ~${nearestWashroom.distanceMeters} m walking from ${getStartLabel(startId)}`
                      : `No mapped step-free washroom from ${getStartLabel(startId)}`
                  } else if (place.kind === 'washroom') {
                    const match = washroomsByFloor.find((w) => w.id === place.id)
                    const distText = Number.isFinite(match?.distanceMeters)
                      ? `~${match.distanceMeters} m walking`
                      : 'No mapped step-free route'
                    subtitle = `Academic Block · ${place.floor === 'G' ? 'Floor G' : `Floor ${place.floor}`} · ${distText}`
                  }
                  return (
                    <button type="button" key={place.id} onClick={() => selectPlace(place)}>
                      {place.label}
                      {subtitle && <small>{subtitle}</small>}
                    </button>
                  )
                }) : <p>No matching destinations.</p>}
              </div>
            )}
          </form>

          {!floorView && (
            <div className="filters-control" ref={filtersRef}>
              <button
                type="button"
                className="filters-trigger"
                data-active={hasActiveFilter ? 'true' : undefined}
                data-category={activeCategory}
                aria-expanded={filtersOpen}
                aria-haspopup="dialog"
                aria-label={hasActiveFilter ? `Filters: ${activeFilter.label}` : 'Filters'}
                onClick={() => {
                  setSearchOpen(false)
                  setFiltersOpen((prev) => !prev)
                }}
              >
                <SlidersIcon />
                <span className="filters-trigger-label">
                  {hasActiveFilter ? activeFilter.label : 'Filters'}
                </span>
              </button>

              {filtersOpen && (
                <>
                  <div
                    className="filters-backdrop"
                    aria-hidden="true"
                    onClick={() => setFiltersOpen(false)}
                  />
                  <div
                    className="filters-menu"
                    role="dialog"
                    aria-label="Filter campus destinations"
                  >
                    <div className="sheet-handle" aria-hidden="true" />
                    <div className="filters-menu-header">
                      <span>Filter by category</span>
                      <button
                        type="button"
                        className="filters-menu-close"
                        aria-label="Close filters"
                        onClick={() => setFiltersOpen(false)}
                      >
                        ×
                      </button>
                    </div>
                    <div className="filters-menu-list" role="group" aria-label="Category options">
                      {CATEGORY_FILTERS.map((cat) => {
                        const pressed = activeCategory === cat.id
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            className="filters-option"
                            data-category={cat.id}
                            aria-pressed={pressed}
                            onClick={() => {
                              setActiveCategory(cat.id)
                              setFiltersOpen(false)
                            }}
                          >
                            <span className="filters-option-dot" aria-hidden="true" />
                            <span className="filters-option-label">{cat.label}</span>
                            {pressed && <span className="filters-option-check" aria-hidden="true">✓</span>}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
        <span className="sample-badge">
          <img className="sample-badge-logo" src={universityLogo} alt="" width={22} height={22} />
          <span>Poornima University</span>
        </span>
      </div>

      {!destination && startId !== 'gate' && (
        <div className="start-pill" role="status">
          <span>Start: {getStartLabel(startId)}</span>
          <button type="button" onClick={() => setStartId('gate')}>Reset</button>
        </div>
      )}

      <div className="map-dock">
        {!floorView && (
          <div className="map-controls-bar">
            <div className="map-controls" role="group" aria-label="Map controls">
              <button type="button" aria-label="Zoom in" onClick={() => setViewRequest({ zoom: .8, mode: mapMode })}>+</button>
              <button type="button" aria-label="Zoom out" onClick={() => setViewRequest({ zoom: 1.25, mode: mapMode })}>−</button>
              <button type="button" onClick={() => setViewRequest({ key: null, mode: mapMode })}>Reset View</button>
            </div>
            <div className="map-view-toggle" role="group" aria-label="Map view mode">
              <button
                type="button"
                aria-pressed={mapMode === '2d'}
                onClick={() => setMapMode('2d')}
              >
                2D
              </button>
              <button
                type="button"
                aria-pressed={mapMode === '3d'}
                onClick={() => setMapMode('3d')}
              >
                3D
              </button>
            </div>
          </div>
        )}

        {destination && (
          <aside
            className="directions"
            aria-label="Directions"
            data-collapsed={sheetCollapsed ? 'true' : undefined}
          >
            <div className="sheet-handle" aria-hidden="true" />
            <div className="sheet-header">
              <div className="sheet-title-group">
                <h1>{destination.label}</h1>
                {destination.subtitle && <p className="dest-subtitle">{destination.subtitle}</p>}
                {destination.kind === 'nearest_washroom' && nearestWashroom && (
                  <p className="dest-subtitle">
                    Nearest by walking: Floor {nearestWashroom.level} (~{nearestWashroom.distanceMeters} m)
                  </p>
                )}
              </div>
              <div className="sheet-header-actions">
                <button
                  className="sheet-toggle"
                  type="button"
                  aria-expanded={!sheetCollapsed}
                  aria-label={sheetCollapsed ? 'Expand directions' : 'Collapse directions'}
                  onClick={() => setSheetCollapsed((prev) => !prev)}
                >
                  {sheetCollapsed ? '▴' : '▾'}
                </button>
                <button className="close-directions" type="button" aria-label="Close directions" onClick={closeDirections}>×</button>
              </div>
            </div>

            <div className="sheet-body">

            <label className="route-start">
              <span>From</span>
              <select
                aria-label="Starting location"
                value={startId}
                onChange={(event) => {
                  const nextStart = event.target.value
                  setStartId(nextStart)
                  const nextRoute = findRoute(nextStart, destination.id, { avoidStairs })
                  if (nextRoute?.noStepFreeRoute) {
                    setFloorView(false)
                  } else if (floorView && nextRoute?.initialFloor) {
                    setActiveBuildingKey(nextRoute.initialBuildingKey ?? 'blockA')
                    setActiveFloor(nextRoute.initialFloor)
                  }
                }}
              >
                {START_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>{opt.label}</option>
                ))}
              </select>
            </label>

            <label className="step-free-toggle">
              <input
                type="checkbox"
                checked={avoidStairs}
                onChange={(event) => {
                  const nextAvoid = event.target.checked
                  setAvoidStairs(nextAvoid)
                  const nextRoute = findRoute(startId, destination.id, { avoidStairs: nextAvoid })
                  if (nextRoute?.noStepFreeRoute) {
                    setFloorView(false)
                  } else if (floorView && nextRoute?.initialFloor) {
                    setActiveBuildingKey(nextRoute.initialBuildingKey ?? 'blockA')
                    setActiveFloor(nextRoute.initialFloor)
                  }
                }}
              />
              <span>Avoid stairs</span>
            </label>

            {activeRoute?.noStepFreeRoute ? (
              <div className="no-route-alert" role="alert">
                <strong>{activeRoute.message}</strong>
                <p>No mapped ramp or lift connects these locations in the sample layout.</p>
              </div>
            ) : activeRoute && (
              <div className="route-summary">
                {activeRoute.isStepFreeDemo && (
                  <p className="step-free-badge" role="status">
                    {activeRoute.stepFreeLabel} (not verified on real campus)
                  </p>
                )}
                <div className="route-meta">
                  <span>{activeRoute.endLabel}</span>
                  <span>~{activeRoute.totalMeters} m walk</span>
                </div>
                <ol className="route-steps" aria-label="Route steps">
                  {activeRoute.steps.map((step, index) => (
                    <li key={`${index}-${step}`}>{step}</li>
                  ))}
                </ol>
              </div>
            )}

            {showWashroomList && (
              <div className="washroom-list" aria-label="Mapped washrooms by floor">
                <p className="washroom-heading">Mapped washrooms by floor</p>
                <div className="washroom-grid">
                  {washroomsByFloor.map((w) => {
                    const reachable = Number.isFinite(w.distanceMeters)
                    const isNearest = nearestWashroom?.id === w.id
                    return (
                      <button
                        key={w.id}
                        type="button"
                        disabled={!reachable}
                        className={isNearest ? 'is-nearest' : undefined}
                        onClick={() => selectPlace(getPlaceById(w.id))}
                      >
                        <span>Floor {w.level}</span>
                        <small>
                          {reachable ? `${w.distanceMeters} m${isNearest ? ' · Nearest' : ''}` : 'No step-free route'}
                        </small>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            <div className="directions-actions">
              {canInspectInterior && !floorView && (
                <button className="primary" type="button" onClick={handleEnterBuilding}>
                  Enter building
                </button>
              )}
              {canInspectInterior && floorView && (
                <button className="primary" type="button" onClick={() => setFloorView(false)}>
                  {`Back to ${mapMode === '2d' ? '2D' : '3D'} map`}
                </button>
              )}
              {canSetAsStart && (
                <button className="secondary" type="button" onClick={handleSetAsStart}>
                  Set as start
                </button>
              )}
            </div>
          </div>
          </aside>
        )}
      </div>
    </main>
  )
}

export default App
