import {
  ACADEMIC_LEVELS,
  ADMIN_INTERIOR_PLANS,
  INDOOR_FLOOR_PLANS,
} from './campusData.js'
import { destinations } from './campusLocations.js'

export const OUTDOOR_PLACES = Object.entries(destinations).map(([key, place]) => ({
  id: key,
  buildingKey: key,
  label: place.label,
  aliases: place.aliases ?? [],
  isOutdoor: true,
}))

export const ACADEMIC_INDOOR_PLACES = ACADEMIC_LEVELS.flatMap((level) =>
  INDOOR_FLOOR_PLANS[level].rooms
    .filter((room) => room.kind !== 'entrance')
    .map((room) => {
      const floorLabel = level === 'G' ? 'Floor G' : `Floor ${level}`
      const servedText = room.servedFloors ? ` · Serves ${room.servedFloors}` : ''
      const baseLabel = room.kind === 'stairs' || room.kind === 'lift'
        ? `${room.shortLabel ?? room.label} (${floorLabel})`
        : room.label
      return {
        id: room.id,
        buildingKey: 'blockA',
        floor: level,
        label: baseLabel,
        subtitle: `Academic Block · ${floorLabel}${servedText} · Sample`,
        servedFloors: room.servedFloors ?? null,
        aliases: room.aliases ?? [],
        kind: room.kind,
      }
    }),
)

export const ADMIN_INDOOR_PLACES = Object.values(ADMIN_INTERIOR_PLANS).flatMap((plan) =>
  plan.rooms
    .filter((room) => room.kind !== 'entrance')
    .map((room) => ({
      id: room.id,
      buildingKey: plan.buildingKey,
      floor: plan.level,
      label: room.label,
      subtitle: `${plan.buildingName} · Floor ${plan.level} · Sample`,
      aliases: room.aliases ?? [],
      kind: room.kind,
    })),
)

export const NEAREST_WASHROOM_OPTION = {
  id: 'nearest_washroom',
  buildingKey: 'blockA',
  label: 'Nearest washroom',
  aliases: ['washroom', 'nearest washroom', 'restroom', 'toilet'],
  kind: 'nearest_washroom',
}

export const NEAREST_LIFT_OPTION = {
  id: 'nearest_lift',
  buildingKey: 'blockA',
  label: 'Nearest mapped lift',
  subtitle: 'Academic Block · Serves Floors G–2 · Sample',
  aliases: ['lift', 'elevator', 'nearest lift', 'nearest mapped lift', 'nearest elevator'],
  kind: 'nearest_lift',
}

export const ALL_PLACES = [
  NEAREST_WASHROOM_OPTION,
  NEAREST_LIFT_OPTION,
  ...ACADEMIC_INDOOR_PLACES,
  ...ADMIN_INDOOR_PLACES,
  ...OUTDOOR_PLACES,
]

export function getPlaceById(id) {
  return ALL_PLACES.find((place) => place.id === id) ?? null
}

export function resolveInitialMapState(search = '') {
  const params = new URLSearchParams(search)
  const destId = params.get('dest')
  const searchParam = params.get('search')
  if (destId) {
    const place = getPlaceById(destId)
    if (place) {
      return {
        destination: place,
        query: place.label,
        searchOpen: false,
        viewRequest: null,
        activeFloor: place.floor ?? 'G',
        activeBuildingKey: ADMIN_INTERIOR_PLANS[place.buildingKey] ? place.buildingKey : 'blockA',
      }
    }
  }
  if (searchParam) {
    return {
      destination: null,
      query: searchParam,
      searchOpen: true,
      viewRequest: null,
      activeFloor: 'G',
      activeBuildingKey: 'blockA',
    }
  }
  return {
    destination: null,
    query: '',
    searchOpen: false,
    viewRequest: null,
    activeFloor: 'G',
    activeBuildingKey: 'blockA',
  }
}
