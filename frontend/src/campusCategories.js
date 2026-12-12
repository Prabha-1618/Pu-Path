export const CATEGORY_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'academic', label: 'Academic' },
  { id: 'hostels', label: 'Hostels' },
  { id: 'dining', label: 'Food & Dining' },
  { id: 'sports', label: 'Sports' },
  { id: 'admin', label: 'Admin' },
]

export const CATEGORY_STYLES = {
  academic: {
    fill: '#e6eeff',
    stroke: '#4b73d6',
    activeFill: '#d2e0fe',
    pinBg: '#4b73d6',
    pinBorder: '#ffffff',
    pinText: '#1e3a8a',
  },
  admin: {
    fill: '#eeebfd',
    stroke: '#7669cb',
    activeFill: '#ddd6fb',
    pinBg: '#7669cb',
    pinBorder: '#ffffff',
    pinText: '#3e3382',
  },
  hostels: {
    fill: '#faece4',
    stroke: '#c47551',
    activeFill: '#f4d9ca',
    pinBg: '#c47551',
    pinBorder: '#ffffff',
    pinText: '#7a3b1e',
  },
  dining: {
    fill: '#fef2e2',
    stroke: '#cf8236',
    activeFill: '#fce2c0',
    pinBg: '#cf8236',
    pinBorder: '#ffffff',
    pinText: '#7d4612',
  },
  sports: {
    fill: '#dff2e4',
    stroke: '#3c8d55',
    activeFill: '#c6ebd0',
    pinBg: '#3c8d55',
    pinBorder: '#ffffff',
    pinText: '#1a5a30',
  },
  campus: {
    fill: '#e5ebf2',
    stroke: '#647791',
    activeFill: '#d3ddec',
    pinBg: '#41536e',
    pinBorder: '#ffffff',
    pinText: '#152440',
  },
}

export const DESTINATION_GROUP = {
  gate: 'campus',
  gate4: 'campus',
  centerPoint: 'campus',
  parking: 'campus',
  blockA: 'academic',
  library: 'admin',
  blockB: 'admin',
  cafeteria: 'dining',
  cibusCafe: 'dining',
  cafegram: 'dining',
  footballGround: 'sports',
  cricketGround: 'sports',
  basketballCourt: 'sports',
  volleyballCourt: 'sports',
  h1Hostel: 'hostels',
  h2Hostel: 'hostels',
  h3Hostel: 'hostels',
  h4Hostel: 'hostels',
  g1Hostel: 'hostels',
  g2Hostel: 'hostels',
}

export function getPlaceCategoryGroup(place) {
  if (!place) return 'campus'
  if (place.isOutdoor) return DESTINATION_GROUP[place.id] ?? 'campus'
  if (place.kind === 'office') return 'admin'
  if (
    place.buildingKey === 'blockA' &&
    ['lab', 'classroom', 'library', 'room', 'stairs', 'lift'].includes(place.kind)
  ) {
    return 'academic'
  }
  return DESTINATION_GROUP[place.buildingKey] ?? 'campus'
}

export function matchesCategoryFilter(place, filterId) {
  if (!filterId || filterId === 'all') return true
  return getPlaceCategoryGroup(place) === filterId
}

export function isDestinationVisibleInFilter(key, filterId, selectedKey) {
  if (!filterId || filterId === 'all') return true
  return key === selectedKey || DESTINATION_GROUP[key] === filterId
}
