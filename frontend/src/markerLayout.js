// Priority & screen-space overlap rules for 3D campus map pins.
// Keeps the overview map uncluttered while revealing labels on zoom when space allows.

export const OVERVIEW_LABEL_KEYS = new Set(['gate', 'blockA', 'centerPoint'])

export const MARKER_META = {
  gate: { category: 'gate', priority: 100, minZoom: 0 },
  blockA: { category: 'building', priority: 100, minZoom: 0 },
  centerPoint: { category: 'plaza', priority: 100, minZoom: 0 },

  blockB: { category: 'building', priority: 75, minZoom: 1.2 },
  library: { category: 'building', priority: 75, minZoom: 1.2 },
  cafeteria: { category: 'cafe', priority: 72, minZoom: 1.2 },
  footballGround: { category: 'football', priority: 70, minZoom: 1.2 },
  cricketGround: { category: 'cricket', priority: 68, minZoom: 1.2 },
  parking: { category: 'parking', priority: 68, minZoom: 1.2 },
  gate4: { category: 'gate', priority: 66, minZoom: 1.45 },

  cibusCafe: { category: 'cafe', priority: 45, minZoom: 1.45 },
  cafegram: { category: 'cafe', priority: 45, minZoom: 1.45 },
  basketballCourt: { category: 'basketball', priority: 42, minZoom: 1.45 },
  volleyballCourt: { category: 'volleyball', priority: 40, minZoom: 1.45 },

  h1Hostel: { category: 'hostel', priority: 52, minZoom: 1.35 },
  h2Hostel: { category: 'hostel', priority: 52, minZoom: 1.35 },
  h3Hostel: { category: 'hostel', priority: 50, minZoom: 1.35 },
  h4Hostel: { category: 'hostel', priority: 50, minZoom: 1.35 },
  g1Hostel: { category: 'hostel', priority: 52, minZoom: 1.35 },
  g2Hostel: { category: 'hostel', priority: 52, minZoom: 1.35 },
}

export function estimateLabelSize(label) {
  return {
    width: Math.max(76, Math.round(label.length * 7.2 + 38)),
    height: 28,
  }
}

function getMarkerBox(x, y, width, height, padding = 4) {
  return {
    left: x - width / 2 - padding,
    right: x + width / 2 + padding,
    top: y - height * 1.1 - padding,
    bottom: y - height * 0.1 + padding,
  }
}

function boxesOverlap(a, b) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
}

/**
 * Given projected 2D screen positions for visible pins, returns a map of key -> 'label' | 'icon'.
 * - At overview zoom (zoomRatio <= 1.2), only Main Gate, Academic Block, Center Point (CP), and any
 *   selected destination show full labels.
 * - At closer zoom levels, higher-priority pins expand to full labels only if their label boxes do
 *   not overlap already-placed labels or higher-priority icons.
 */
export function resolveMarkerModes(projectedMarkers, { zoomRatio = 1, selectedKey = null, expandFiltered = false } = {}) {
  const modes = {}
  const ranked = [...projectedMarkers].sort((a, b) => {
    if (a.key === selectedKey) return -1
    if (b.key === selectedKey) return 1
    const pa = MARKER_META[a.key]?.priority ?? 0
    const pb = MARKER_META[b.key]?.priority ?? 0
    return pb - pa
  })

  const occupiedLabelBoxes = []
  const occupiedIconBoxes = []

  for (const marker of ranked) {
    const meta = MARKER_META[marker.key] ?? { priority: 0, minZoom: 1.5 }
    const isSelected = marker.key === selectedKey
    const isOverviewPin = OVERVIEW_LABEL_KEYS.has(marker.key)
    const eligibleByZoom = isSelected || isOverviewPin || expandFiltered || zoomRatio >= meta.minZoom
    const iconBox = getMarkerBox(marker.x, marker.y, 32, 32, 3)

    if (!eligibleByZoom) {
      modes[marker.key] = 'icon'
      occupiedIconBoxes.push(iconBox)
      continue
    }

    const { width, height } = estimateLabelSize(marker.label)
    const labelBox = getMarkerBox(marker.x, marker.y, width, height, 6)

    if (isSelected) {
      modes[marker.key] = 'label'
      occupiedLabelBoxes.push(labelBox)
      continue
    }

    const collidesWithLabel = occupiedLabelBoxes.some((box) => boxesOverlap(labelBox, box))
    const collidesWithIcon = occupiedIconBoxes.some((box) => boxesOverlap(labelBox, box))

    if (collidesWithLabel || collidesWithIcon) {
      modes[marker.key] = 'icon'
      occupiedIconBoxes.push(iconBox)
    } else {
      modes[marker.key] = 'label'
      occupiedLabelBoxes.push(labelBox)
    }
  }

  return modes
}
