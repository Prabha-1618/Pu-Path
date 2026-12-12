import assert from 'node:assert/strict'
import test from 'node:test'
import * as THREE from 'three'
import { isDestinationVisibleInFilter } from './campusCategories.js'
import { destinations } from './campusLocations.js'
import {
  estimateLabelSize,
  MARKER_META,
  OVERVIEW_LABEL_KEYS,
  resolveMarkerModes,
} from './markerLayout.js'

const ANCHORS = {
  gate: new THREE.Vector3(0, 11, -55.4),
  blockA: new THREE.Vector3(-46, 15.6, 6),
  blockB: new THREE.Vector3(46, 15.6, 6),
  library: new THREE.Vector3(0, 24.4, 48.2),
  cafeteria: new THREE.Vector3(48, 7.8, -30.5),
  cibusCafe: new THREE.Vector3(66.25, 6.0, -29.25),
  cafegram: new THREE.Vector3(49, 6.2, 47),
  centerPoint: new THREE.Vector3(0, 6.0, 5),
  parking: new THREE.Vector3(-47, 3.6, -44),
  footballGround: new THREE.Vector3(111, 4.5, -10),
  cricketGround: new THREE.Vector3(-120, 3.5, -18),
  basketballCourt: new THREE.Vector3(98, 5.6, 45),
  volleyballCourt: new THREE.Vector3(125, 5.0, 45),
  gate4: new THREE.Vector3(84, 6.4, -55.4),
  h1Hostel: new THREE.Vector3(94, 13.2, 92),
  h2Hostel: new THREE.Vector3(94, 13.2, 138),
  h3Hostel: new THREE.Vector3(129, 13.2, 92),
  h4Hostel: new THREE.Vector3(129, 13.2, 138),
  g1Hostel: new THREE.Vector3(-102, 13.2, 43),
  g2Hostel: new THREE.Vector3(-134, 13.2, 43),
}

function projectForViewport(width, height, target, distance) {
  const aerial = new THREE.Vector3(0.34, 1.23, -1).normalize()
  const camera = new THREE.PerspectiveCamera(42, width / height, 1.5, 2600)
  camera.position.copy(target).addScaledVector(aerial, distance)
  camera.lookAt(target)
  camera.updateMatrixWorld(true)

  const out = []
  for (const [key, { label }] of Object.entries(destinations)) {
    const p = ANCHORS[key].clone().project(camera)
    if (Math.abs(p.x) > 1 || Math.abs(p.y) > 1 || Math.abs(p.z) > 1) continue
    out.push({
      key,
      label,
      x: (p.x + 1) * 0.5 * width,
      y: (1 - p.y) * 0.5 * height,
    })
  }
  return out
}

function assertNoOverlappingLabels(markers, modes) {
  const labeled = markers.filter((m) => modes[m.key] === 'label')
  for (let i = 0; i < labeled.length; i++) {
    for (let j = i + 1; j < labeled.length; j++) {
      const a = labeled[i]
      const b = labeled[j]
      const sa = estimateLabelSize(a.label)
      const sb = estimateLabelSize(b.label)
      const overlapX = Math.abs(a.x - b.x) < (sa.width + sb.width) / 2
      const overlapY = Math.abs(a.y - b.y) < (sa.height + sb.height) / 2
      assert.ok(!(overlapX && overlapY), `Labels overlapped: ${a.label} and ${b.label}`)
    }
  }
}

test('Every destination in campusLocations has marker metadata', () => {
  for (const key of Object.keys(destinations)) {
    assert.ok(MARKER_META[key], `Missing MARKER_META for ${key}`)
  }
})

test('Default overview shows full labels only for Main Gate, Academic Block, and Center Point (CP)', () => {
  const markers = projectForViewport(1280, 800, new THREE.Vector3(-2, 10, 31), 430)
  const modes = resolveMarkerModes(markers, { zoomRatio: 1.0, selectedKey: null })

  for (const marker of markers) {
    const expected = OVERVIEW_LABEL_KEYS.has(marker.key) ? 'label' : 'icon'
    assert.equal(modes[marker.key], expected, `Unexpected overview mode for ${marker.key}`)
  }
})

test('Selected or searched destination always shows full label even at overview zoom', () => {
  const markers = projectForViewport(390, 844, new THREE.Vector3(32, 0, 1), 760)
  for (const selectedKey of ['volleyballCourt', 'cibusCafe', 'cafegram', 'parking', 'gate4']) {
    const modes = resolveMarkerModes(markers, { zoomRatio: 1.0, selectedKey })
    assert.equal(modes[selectedKey], 'label')
  }
})

test('Desktop zoom reveals Basketball Court and Volleyball Court without overlap', () => {
  const markers = projectForViewport(1280, 800, new THREE.Vector3(110, 0, 42), 140)
  const modes = resolveMarkerModes(markers, { zoomRatio: 1.9, selectedKey: null })
  assert.equal(modes.basketballCourt, 'label')
  assert.equal(modes.volleyballCourt, 'label')
  assertNoOverlappingLabels(markers, modes)
})

test('Mobile tight spacing prevents overlap between Volleyball/Basketball and Cibus Cafe/PU Canteen', () => {
  const sportsMarkers = projectForViewport(390, 844, new THREE.Vector3(110, 0, 42), 200)
  const sportsModes = resolveMarkerModes(sportsMarkers, { zoomRatio: 1.6, selectedKey: null })
  assertNoOverlappingLabels(sportsMarkers, sportsModes)

  // Selecting lower-priority neighbor promotes it to label and keeps the neighbor as icon if colliding
  const volleySelected = resolveMarkerModes(sportsMarkers, { zoomRatio: 1.6, selectedKey: 'volleyballCourt' })
  assert.equal(volleySelected.volleyballCourt, 'label')
  assertNoOverlappingLabels(sportsMarkers, volleySelected)

  const cafeMarkers = projectForViewport(390, 844, new THREE.Vector3(56, 0, -30), 190)
  const cafeModes = resolveMarkerModes(cafeMarkers, { zoomRatio: 1.5, selectedKey: null })
  assertNoOverlappingLabels(cafeMarkers, cafeModes)

  const cibusSelected = resolveMarkerModes(cafeMarkers, { zoomRatio: 1.5, selectedKey: 'cibusCafe' })
  assert.equal(cibusSelected.cibusCafe, 'label')
  assertNoOverlappingLabels(cafeMarkers, cibusSelected)
})

test('Overview fit keeps Main Gate, Academic Block, Center Point, Gate 4, Cricket Ground and both hostel zones inside viewports', () => {
  const viewports = [
    [320, 568, 1010],
    [390, 844, 1221],
    [430, 932, 1222],
    [844, 390, 478],
    [1280, 800, 478],
  ]
  for (const [w, h, dist] of viewports) {
    const markers = projectForViewport(w, h, new THREE.Vector3(1, 10, 49), dist)
    const keys = new Set(markers.map((m) => m.key))
    assert.ok(keys.has('gate'), `Missing gate at ${w}x${h}`)
    assert.ok(keys.has('blockA'), `Missing blockA at ${w}x${h}`)
    assert.ok(keys.has('centerPoint'), `Missing centerPoint at ${w}x${h}`)
    assert.ok(keys.has('gate4'), `Missing gate4 at ${w}x${h}`)
    assert.ok(keys.has('cricketGround'), `Missing cricketGround at ${w}x${h}`)
    assert.ok(keys.has('h4Hostel'), `Missing h4Hostel at ${w}x${h}`)
    assert.ok(keys.has('g2Hostel'), `Missing g2Hostel at ${w}x${h}`)

    const modes = resolveMarkerModes(markers, { zoomRatio: 1.0, selectedKey: null })
    assert.equal(modes.gate, 'label')
    assert.equal(modes.gate4, 'icon')
    assert.equal(modes.cricketGround, 'icon')
    assert.equal(modes.h4Hostel, 'icon')
    assert.equal(modes.g2Hostel, 'icon')
    if (w >= 1024) {
      assert.equal(modes.blockA, 'label')
      assert.equal(modes.centerPoint, 'label')
    }
    assertNoOverlappingLabels(markers, modes)
  }
})

test('Hostels filter expands non-overlapping hostel labels on 2D and 3D overviews', () => {
  const markers = projectForViewport(1280, 800, new THREE.Vector3(1, 10, 49), 478)
    .filter((m) => isDestinationVisibleInFilter(m.key, 'hostels', null))
  assert.equal(markers.length, 6)

  const modes = resolveMarkerModes(markers, { zoomRatio: 1.0, selectedKey: null, expandFiltered: true })
  assertNoOverlappingLabels(markers, modes)
  assert.ok(Object.values(modes).includes('label'))
})
