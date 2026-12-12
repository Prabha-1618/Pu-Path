import { useEffect, useMemo, useRef, useState } from 'react'
import CampusMap2D from './CampusMap2D'
import CampusModel from './CampusModel'
import IndoorFloorView from './IndoorFloorView'
import { CATEGORY_FILTERS, matchesCategoryFilter } from './campusCategories'
import { ADMIN_INTERIOR_PLANS, ACADEMIC_LEVELS, INDOOR_FLOOR_PLANS } from './campusData'
import { destinations } from './campusLocations'
import { ALL_PLACES, getPlaceById, resolveInitialMapState } from './mapUrlState'
import {
  findNearestLift,
  findNearestWashroom,
  findRoute,
  getLiftsWithDistances,
  getWashroomsWithDistances,
  INDOOR_ROOM_INDEX,
  suggestOutdoorStartFromCoords,
} from './navigation'
import appIcon from './assets/PU Path App Icon.svg'
import wordmark from './assets/pupath-wordmark.svg'
import universityLogo from './assets/poornima-university-logo.png'
import './App.css'

const START_OPTIONS = [
  { id: 'gate', label: 'Main Gate' },
  { id: 'gate4', label: 'Gate No. 4' },
  { id: 'blockA', label: 'Academic Block (Ramp Entrance)' },
  { id: 'library_room', label: 'Library door (Floor G)' },
  { id: 'reception', label: 'Reception (Floor G)' },
  { id: 'stairA_G', label: 'Stair A landing (Floor G)' },
  { id: 'stairB_G', label: 'Stair B landing (Floor G)' },
  { id: 'stairA_1', label: 'Stair A landing (Floor 1)' },
  { id: 'stairB_1', label: 'Stair B landing (Floor 1)' },
  { id: 'stairA_2', label: 'Stair A landing (Floor 2)' },
  { id: 'stairB_2', label: 'Stair B landing (Floor 2)' },
  { id: 'stairA_3', label: 'Stair A landing (Floor 3)' },
  { id: 'stairB_3', label: 'Stair B landing (Floor 3)' },
  { id: 'stairA_4', label: 'Stair A landing (Floor 4)' },
  { id: 'stairB_4', label: 'Stair B landing (Floor 4)' },
  { id: 'lab_307', label: 'Lab 307 (Floor 3)' },
  { id: 'lab_407', label: 'Lab 407 (Floor 4)' },
  { id: 'room_401', label: 'Classroom 401 (Floor 4)' },
  { id: 'lab_207', label: 'Lab 207 (Floor 2)' },
  { id: 'room_101', label: 'Classroom 101 (Floor 1)' },
  { id: 'computer_lab', label: 'Computer Lab (Floor 1)' },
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
  const [startConfirmedByUser, setStartConfirmedByUser] = useState(false)
  const [locationPrompt, setLocationPrompt] = useState(null)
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
  const liftsByFloor = useMemo(
    () => getLiftsWithDistances(startId, { avoidStairs }),
    [startId, avoidStairs],
  )
  const nearestLift = useMemo(
    () => findNearestLift(startId, { avoidStairs }),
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

  function getManualLocationLandmarks(floorChoice) {
    if (floorChoice === 'outdoor') {
      return ['gate', 'gate4', 'blockA', 'centerPoint', 'cafeteria', 'parking']
        .map((id) => ({ id, label: destinations[id].label }))
    }
    if (ADMIN_INTERIOR_PLANS[floorChoice]) {
      return ADMIN_INTERIOR_PLANS[floorChoice].rooms.map((r) => ({ id: r.id, label: r.label }))
    }
    const plan = INDOOR_FLOOR_PLANS[floorChoice] ?? INDOOR_FLOOR_PLANS.G
    return plan.rooms.map((r) => ({ id: r.id, label: r.shortLabel ? `${r.shortLabel} (${r.label})` : r.label }))
  }

  function applyConfirmedStart(nextStart, { confirmedByUser = false, openIndoorIfApplicable = false } = {}) {
    setStartId(nextStart)
    setStartConfirmedByUser(confirmedByUser)
    setLocationPrompt(null)

    if (destination) {
      const nextRoute = findRoute(nextStart, destination.id, { avoidStairs })
      if (nextRoute?.noStepFreeRoute) {
        setFloorView(false)
      } else if (nextRoute?.hasIndoorLeg && (nextRoute.outdoorPoints.length === 0 || openIndoorIfApplicable || floorView)) {
        setActiveBuildingKey(nextRoute.initialBuildingKey ?? 'blockA')
        if (nextRoute.initialFloor) setActiveFloor(nextRoute.initialFloor)
        setFloorView(true)
        setSheetCollapsed(true)
      }
      return
    }

    if (openIndoorIfApplicable && INDOOR_ROOM_INDEX[nextStart]) {
      const room = INDOOR_ROOM_INDEX[nextStart]
      setActiveBuildingKey(room.buildingKey)
      setActiveFloor(room.level)
      setFloorView(true)
    }
  }

  function handleUseMyLocation() {
    const defaultFloor = floorView ? activeFloor : (INDOOR_ROOM_INDEX[startId]?.level ?? 'G')
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setLocationPrompt({
        status: 'manual',
        message: 'Browser location unavailable — choose your floor and a nearby landmark below.',
        floorChoice: defaultFloor,
      })
      return
    }
    setLocationPrompt({
      status: 'loading',
      message: 'Requesting browser location…',
      floorChoice: defaultFloor,
    })
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        if (floorView || INDOOR_ROOM_INDEX[startId]) {
          setLocationPrompt({
            status: 'manual',
            message: 'Indoors: GPS cannot verify your exact floor or room. Pick your floor and nearby landmark below.',
            floorChoice: defaultFloor,
          })
          return
        }
        const suggestion = suggestOutdoorStartFromCoords(
          pos.coords.latitude,
          pos.coords.longitude,
          pos.coords.accuracy,
        )
        if (suggestion.reliable) {
          setLocationPrompt({
            status: 'confirm-outdoor',
            message: `Nearby outdoor landmark (${suggestion.accuracyMeters} m GPS, demo campus mapping):`,
            suggestedId: suggestion.suggestedId,
            suggestedLabel: suggestion.suggestedLabel,
            floorChoice: 'outdoor',
          })
          return
        }
        const reasonMessage = suggestion.reason === 'poor-accuracy'
          ? `Low GPS accuracy (~${suggestion.accuracyMeters} m) — choose your floor and a nearby landmark below.`
          : 'Outside demo campus bounds — choose your floor and a nearby landmark below.'
        setLocationPrompt({
          status: 'manual',
          message: reasonMessage,
          floorChoice: defaultFloor,
        })
      },
      (error) => {
        setLocationPrompt({
          status: 'manual',
          message: error?.code === 1
            ? 'Location permission denied — choose your floor and a nearby landmark below.'
            : 'Unable to get GPS fix — choose your floor and a nearby landmark below.',
          floorChoice: defaultFloor,
        })
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 },
    )
  }

  function selectPlace(place, { keepCurrentFloor = false } = {}) {
    setDestination(place)
    setSearchOpen(false)
    setFiltersOpen(false)
    setLocationPrompt(null)
    setQuery(place.label)

    const nextRoute = findRoute(startId, place.id, { avoidStairs })
    const startIndoorsOnly = Boolean(
      nextRoute && !nextRoute.noStepFreeRoute && nextRoute.hasIndoorLeg && nextRoute.outdoorPoints.length === 0,
    )
    const stayOnIndoor = Boolean(
      keepCurrentFloor && nextRoute && !nextRoute.noStepFreeRoute && nextRoute.hasIndoorLeg,
    )
    setFloorView(startIndoorsOnly || stayOnIndoor)
    setSheetCollapsed(startIndoorsOnly || stayOnIndoor)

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
        : destination.id === 'nearest_lift'
          ? (nearestLift?.id ?? 'gate')
          : destination.id
    setStartId(nextStart)
    setStartConfirmedByUser(Boolean(INDOOR_ROOM_INDEX[nextStart]))
    setLocationPrompt(null)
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
  const showLiftList = Boolean(
    destination && (destination.kind === 'nearest_lift' || destination.kind === 'lift'),
  )
  const canSetAsStart = Boolean(
    destination &&
    destination.id !== startId &&
    (destination.id !== 'nearest_washroom' || Boolean(nearestWashroom)) &&
    (destination.id !== 'nearest_lift' || Boolean(nearestLift)),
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
          startId={startId}
          startConfirmedByUser={startConfirmedByUser}
          onDirectionsToRoom={(roomPlace) => selectPlace(roomPlace, { keepCurrentFloor: true })}
          onStartFromRoom={(roomId) => applyConfirmedStart(roomId, { confirmedByUser: true, openIndoorIfApplicable: true })}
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
                  } else if (place.kind === 'nearest_lift') {
                    subtitle = nearestLift
                      ? `Academic Block · Floor ${nearestLift.level} · Serves Floors G–2 · ~${nearestLift.distanceMeters} m walking from ${getStartLabel(startId)}`
                      : `No mapped step-free lift route from ${getStartLabel(startId)}`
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
          <span>
            Start: {getStartLabel(startId)}{startConfirmedByUser ? ' (user-confirmed)' : ''}
          </span>
          <button
            type="button"
            onClick={() => {
              setStartId('gate')
              setStartConfirmedByUser(false)
            }}
          >
            Reset
          </button>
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
                {destination.kind === 'nearest_lift' && nearestLift && (
                  <p className="dest-subtitle">
                    Nearest mapped lift: Floor {nearestLift.level} (~{nearestLift.distanceMeters} m · Floors G–2 only)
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
                  setStartConfirmedByUser(false)
                  setLocationPrompt(null)
                  setStartId(nextStart)
                  const nextRoute = findRoute(nextStart, destination.id, { avoidStairs })
                  if (nextRoute?.noStepFreeRoute) {
                    setFloorView(false)
                  } else if (nextRoute?.hasIndoorLeg && nextRoute.outdoorPoints.length === 0) {
                    setActiveBuildingKey(nextRoute.initialBuildingKey ?? 'blockA')
                    if (nextRoute.initialFloor) setActiveFloor(nextRoute.initialFloor)
                    setFloorView(true)
                    setSheetCollapsed(true)
                  } else if (floorView && nextRoute?.initialFloor) {
                    setActiveBuildingKey(nextRoute.initialBuildingKey ?? 'blockA')
                    setActiveFloor(nextRoute.initialFloor)
                  }
                }}
              >
                {!START_OPTIONS.some((opt) => opt.id === startId) && (
                  <option value={startId}>{getStartLabel(startId)}</option>
                )}
                {START_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>{opt.label}</option>
                ))}
              </select>
            </label>

            <div className="location-assist">
              <button
                type="button"
                className="use-location-btn"
                onClick={handleUseMyLocation}
              >
                Use my location
              </button>
              {startConfirmedByUser && (
                <span className="user-confirmed-tag" role="status">
                  User-confirmed start (not live GPS)
                </span>
              )}
            </div>

            {locationPrompt && (
              <div className="location-prompt" role="region" aria-label="Confirm starting location">
                <div className="location-prompt-head">
                  <p>{locationPrompt.message}</p>
                  <button
                    type="button"
                    className="location-prompt-close"
                    aria-label="Dismiss location prompt"
                    onClick={() => setLocationPrompt(null)}
                  >
                    ×
                  </button>
                </div>

                {locationPrompt.status === 'confirm-outdoor' && (
                  <div className="location-confirm-actions">
                    <button
                      type="button"
                      className="location-confirm-btn"
                      onClick={() => applyConfirmedStart(locationPrompt.suggestedId, { confirmedByUser: true })}
                    >
                      {`Confirm ${locationPrompt.suggestedLabel}`}
                    </button>
                    <button
                      type="button"
                      className="location-manual-switch"
                      onClick={() => setLocationPrompt((prev) => ({
                        ...prev,
                        status: 'manual',
                        message: 'Choose your floor or outdoor landmark below:',
                      }))}
                    >
                      Choose floor / landmark instead
                    </button>
                  </div>
                )}

                {locationPrompt.status === 'manual' && (
                  <div className="location-manual-picker">
                    <label className="location-floor-select">
                      <span>Floor / area</span>
                      <select
                        aria-label="Choose your current floor or outdoor area"
                        value={locationPrompt.floorChoice}
                        onChange={(event) => setLocationPrompt((prev) => ({
                          ...prev,
                          floorChoice: event.target.value,
                        }))}
                      >
                        <option value="outdoor">Outdoor Campus</option>
                        {ACADEMIC_LEVELS.map((lvl) => (
                          <option key={lvl} value={lvl}>
                            {`Academic Block · ${lvl === 'G' ? 'Floor G' : `Floor ${lvl}`}`}
                          </option>
                        ))}
                        <option value="library">Admin 1 (Floor G)</option>
                        <option value="blockB">Admin 2 (Floor G)</option>
                      </select>
                    </label>
                    <div className="location-landmark-grid">
                      {getManualLocationLandmarks(locationPrompt.floorChoice).map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => applyConfirmedStart(item.id, {
                            confirmedByUser: true,
                            openIndoorIfApplicable: locationPrompt.floorChoice !== 'outdoor',
                          })}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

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
                  } else if (nextRoute?.hasIndoorLeg && nextRoute.outdoorPoints.length === 0) {
                    setActiveBuildingKey(nextRoute.initialBuildingKey ?? 'blockA')
                    if (nextRoute.initialFloor) setActiveFloor(nextRoute.initialFloor)
                    setFloorView(true)
                    setSheetCollapsed(true)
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

            {showLiftList && (
              <div className="washroom-list" aria-label="Mapped lift landings (Floors G–2)">
                <p className="washroom-heading">Mapped lift landings (Floors G–2 only)</p>
                <div className="washroom-grid">
                  {liftsByFloor.map((l) => {
                    const reachable = Number.isFinite(l.distanceMeters)
                    const isNearest = nearestLift?.id === l.id
                    return (
                      <button
                        key={l.id}
                        type="button"
                        disabled={!reachable}
                        className={isNearest ? 'is-nearest' : undefined}
                        onClick={() => selectPlace(getPlaceById(l.id))}
                      >
                        <span>Floor {l.level}</span>
                        <small>
                          {reachable ? `${l.distanceMeters} m${isNearest ? ' · Nearest' : ''}` : 'No step-free route'}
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
