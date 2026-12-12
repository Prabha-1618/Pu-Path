import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import modelUrl from './assets/PU Path Sample Campus.glb?url'
import puLogoUrl from './assets/poornima-university-logo.png'

import { isDestinationVisibleInFilter } from './campusCategories'
import { destinations } from './campusLocations'
import CategoryIcon from './CategoryIcon'
import { MARKER_META, resolveMarkerModes } from './markerLayout'

const aerial = new THREE.Vector3(0.34, 1.23, -1).normalize()

function makeRoute(ground, waypoints, material) {
  const points = waypoints.map(([x, z]) => ground.localToWorld(new THREE.Vector3(x, .48, z)))
  const route = new THREE.Group()
  points.forEach((point, index) => {
    route.add(new THREE.Mesh(new THREE.SphereGeometry(1.05, 14, 10), material))
    route.children.at(-1).position.copy(point)
    if (index === 0) return
    const previous = points[index - 1]
    const direction = point.clone().sub(previous)
    const segment = new THREE.Mesh(new THREE.CylinderGeometry(.82, .82, direction.length(), 12), material)
    segment.position.copy(previous).lerp(point, .5)
    segment.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize())
    route.add(segment)
  })
  return route
}

function drawGateSign(ctx, canvas, logo) {
  // Deep university navy background with crisp brand-blue header accent
  ctx.fillStyle = '#152440'
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  ctx.fillStyle = '#2457e8'
  ctx.fillRect(14, 14, canvas.width - 28, canvas.height - 28)

  ctx.strokeStyle = '#ffffff'
  ctx.lineWidth = 6
  ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40)

  if (logo) {
    const logoSize = 216
    const logoX = 72
    const logoY = (canvas.height - logoSize) / 2
    ctx.save()
    ctx.fillStyle = '#ffffff'
    ctx.beginPath()
    ctx.arc(logoX + logoSize / 2, logoY + logoSize / 2, logoSize / 2 + 4, 0, Math.PI * 2)
    ctx.fill()
    ctx.drawImage(logo, logoX, logoY, logoSize, logoSize)
    ctx.restore()
  }

  const textCenterX = 638
  ctx.fillStyle = '#ffffff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = '800 148px Inter, system-ui, -apple-system, sans-serif'
  ctx.fillText('PU', textCenterX, 114)

  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)'
  ctx.fillRect(348, 198, 580, 3)

  ctx.fillStyle = '#ffffff'
  ctx.font = '600 54px Inter, system-ui, -apple-system, sans-serif'
  ctx.fillText('Poornima University', textCenterX, 248)
}

function makeGateSignTexture(maxAnisotropy) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 320
  const ctx = canvas.getContext('2d')

  drawGateSign(ctx, canvas, null)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = Math.min(8, maxAnisotropy || 1)
  texture.needsUpdate = true

  const logo = new Image()
  logo.onload = () => {
    drawGateSign(ctx, canvas, logo)
    texture.needsUpdate = true
  }
  logo.src = puLogoUrl

  return texture
}

function makeGateSign(center, pierTopY, spanWidth, maxAnisotropy) {
  const signGroup = new THREE.Group()
  signGroup.name = 'Main_Gate_Sign'

  const postHeight = 1.25
  const boardWidth = spanWidth + 0.8
  const boardHeight = 3.5
  const boardDepth = 0.56

  const frameMaterial = new THREE.MeshStandardMaterial({
    color: '#152440',
    roughness: 0.45,
    metalness: 0.15,
  })
  const signFaceMaterial = new THREE.MeshBasicMaterial({
    map: makeGateSignTexture(maxAnisotropy),
  })

  const postGeometry = new THREE.BoxGeometry(0.42, postHeight, 0.42)
  const postOffsetX = (spanWidth - 0.76) / 2
  for (const side of [-1, 1]) {
    const post = new THREE.Mesh(postGeometry, frameMaterial)
    post.position.set(center.x + side * postOffsetX, pierTopY + postHeight / 2 - 0.08, center.z)
    signGroup.add(post)
  }

  const boardGeometry = new THREE.BoxGeometry(boardWidth, boardHeight, boardDepth)
  const board = new THREE.Mesh(boardGeometry, [
    frameMaterial,
    frameMaterial,
    frameMaterial,
    frameMaterial,
    signFaceMaterial,
    signFaceMaterial,
  ])
  board.position.set(center.x, pierTopY + postHeight + boardHeight / 2 - 0.08, center.z)
  signGroup.add(board)

  return signGroup
}

function makeFootballPitchTexture(maxAnisotropy) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 768
  const ctx = canvas.getContext('2d')

  // Alternating turf mowing stripes
  const stripeCount = 10
  const stripeH = canvas.height / stripeCount
  for (let i = 0; i < stripeCount; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#2f7f38' : '#388e41'
    ctx.fillRect(0, i * stripeH, canvas.width, stripeH)
  }

  // Crisp white pitch lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)'
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)'
  ctx.lineWidth = 6

  const padX = 28
  const padY = 28
  const w = canvas.width - padX * 2
  const h = canvas.height - padY * 2

  ctx.strokeRect(padX, padY, w, h)
  // Halfway line & center circle
  ctx.beginPath()
  ctx.moveTo(padX, canvas.height / 2)
  ctx.lineTo(padX + w, canvas.height / 2)
  ctx.stroke()

  ctx.beginPath()
  ctx.arc(canvas.width / 2, canvas.height / 2, 68, 0, Math.PI * 2)
  ctx.stroke()

  ctx.beginPath()
  ctx.arc(canvas.width / 2, canvas.height / 2, 6, 0, Math.PI * 2)
  ctx.fill()

  // Penalty boxes & goal areas (top and bottom)
  const penW = 240
  const penH = 112
  const goalW = 112
  const goalH = 44
  for (const isTop of [true, false]) {
    const yEdge = isTop ? padY : padY + h
    const dir = isTop ? 1 : -1
    ctx.strokeRect((canvas.width - penW) / 2, isTop ? yEdge : yEdge - penH, penW, penH)
    ctx.strokeRect((canvas.width - goalW) / 2, isTop ? yEdge : yEdge - goalH, goalW, goalH)
    ctx.beginPath()
    ctx.arc(canvas.width / 2, yEdge + dir * 78, 5, 0, Math.PI * 2)
    ctx.fill()
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = Math.min(8, maxAnisotropy || 1)
  texture.needsUpdate = true
  return texture
}

function extractCampusMaterials(campus) {
  const byName = {}
  campus.traverse((obj) => {
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
    for (const mat of mats) {
      if (mat?.name && !byName[mat.name]) byName[mat.name] = mat
    }
  })
  return byName
}

function makeBasketballCourtTexture(maxAnisotropy) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 640
  const ctx = canvas.getContext('2d')

  // Outer blue acrylic surround + warm court interior
  ctx.fillStyle = '#2457a8'
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  const pad = 28
  const w = canvas.width - pad * 2
  const h = canvas.height - pad * 2
  ctx.fillStyle = '#c4633a'
  ctx.fillRect(pad, pad, w, h)

  ctx.strokeStyle = '#ffffff'
  ctx.lineWidth = 5
  ctx.strokeRect(pad, pad, w, h)

  // Center line & center circle
  ctx.beginPath()
  ctx.moveTo(pad, canvas.height / 2)
  ctx.lineTo(pad + w, canvas.height / 2)
  ctx.stroke()

  ctx.fillStyle = '#2457a8'
  ctx.beginPath()
  ctx.arc(canvas.width / 2, canvas.height / 2, 54, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()

  // Keys and 3-point arcs at both ends
  const keyW = 148
  const keyH = 140
  for (const isTop of [true, false]) {
    const yEdge = isTop ? pad : pad + h
    const dir = isTop ? 1 : -1
    ctx.fillStyle = '#2457a8'
    ctx.fillRect((canvas.width - keyW) / 2, isTop ? yEdge : yEdge - keyH, keyW, keyH)
    ctx.strokeRect((canvas.width - keyW) / 2, isTop ? yEdge : yEdge - keyH, keyW, keyH)

    ctx.beginPath()
    ctx.arc(canvas.width / 2, yEdge + dir * keyH, 48, 0, Math.PI * 2)
    ctx.stroke()

    ctx.beginPath()
    ctx.arc(
      canvas.width / 2,
      yEdge + dir * 42,
      180,
      isTop ? 0.15 * Math.PI : 1.15 * Math.PI,
      isTop ? 0.85 * Math.PI : 1.85 * Math.PI,
    )
    ctx.stroke()
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = Math.min(8, maxAnisotropy || 1)
  texture.needsUpdate = true
  return texture
}

function makeVolleyballCourtTexture(maxAnisotropy) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 640
  const ctx = canvas.getContext('2d')

  // Outer blue safety border + crisp terracotta/sand court
  ctx.fillStyle = '#2e6f9e'
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  const padX = 56
  const padY = 48
  const w = canvas.width - padX * 2
  const h = canvas.height - padY * 2
  ctx.fillStyle = '#d98c4e'
  ctx.fillRect(padX, padY, w, h)

  ctx.strokeStyle = '#ffffff'
  ctx.lineWidth = 6
  ctx.strokeRect(padX, padY, w, h)

  // Center line & 3m attack lines
  const midY = canvas.height / 2
  ctx.beginPath()
  ctx.moveTo(padX, midY)
  ctx.lineTo(padX + w, midY)
  ctx.stroke()

  ctx.lineWidth = 4
  const attackOffset = Math.round(h / 6)
  for (const dir of [-1, 1]) {
    ctx.beginPath()
    ctx.moveTo(padX, midY + dir * attackOffset)
    ctx.lineTo(padX + w, midY + dir * attackOffset)
    ctx.stroke()
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = Math.min(8, maxAnisotropy || 1)
  texture.needsUpdate = true
  return texture
}

function makeVolleyballNetTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 64
  const ctx = canvas.getContext('2d')

  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, canvas.width, 8)
  ctx.fillRect(0, canvas.height - 4, canvas.width, 4)

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)'
  ctx.lineWidth = 2
  for (let x = 0; x <= canvas.width; x += 12) {
    ctx.beginPath()
    ctx.moveTo(x, 8)
    ctx.lineTo(x, canvas.height - 4)
    ctx.stroke()
  }
  for (let y = 14; y < canvas.height - 4; y += 10) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(canvas.width, y)
    ctx.stroke()
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

function makeSportsArea(mats, maxAnisotropy) {
  const group = new THREE.Group()
  group.name = 'Sports_Campus_Area'

  const earthMat = mats.Base_Earth ?? new THREE.MeshStandardMaterial({ color: '#8f7d68', roughness: 0.95 })
  const lawnMat = mats.Lawn ?? new THREE.MeshStandardMaterial({ color: '#9bc36c', roughness: 0.95 })
  const pathMat = mats.Pavement ?? new THREE.MeshStandardMaterial({ color: '#dbd7cf', roughness: 0.9 })
  const roadMat = mats.Road_Asphalt ?? new THREE.MeshStandardMaterial({ color: '#79797b', roughness: 0.92 })
  const roadEdgeMat = mats.Road_Edge ?? new THREE.MeshStandardMaterial({
    color: '#efefe7',
    roughness: 0.8,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  })
  const postMaterial = new THREE.MeshStandardMaterial({ color: '#f7f9fc', roughness: 0.35 })
  const hoopPostMat = new THREE.MeshStandardMaterial({ color: '#1b2b48', roughness: 0.4, metalness: 0.2 })
  const rimMat = new THREE.MeshStandardMaterial({ color: '#e65c2e', roughness: 0.4 })
  const apronMat = new THREE.MeshStandardMaterial({ color: '#4d7f42', roughness: 0.92 })
  const courtSideMat = new THREE.MeshStandardMaterial({ color: '#274d78', roughness: 0.85 })

  // Edge-to-edge continuous ground slabs joining existing Ground at x=80 (no duplicate overlapping faces)
  const roadSlab = new THREE.Mesh(
    new THREE.BoxGeometry(64, 2.0, 10),
    [earthMat, earthMat, roadMat, earthMat, earthMat, earthMat],
  )
  roadSlab.position.set(112, -1.0, -65)
  group.add(roadSlab)

  const roadEdge = new THREE.Mesh(new THREE.PlaneGeometry(64, 0.4), roadEdgeMat)
  roadEdge.rotation.x = -Math.PI / 2
  roadEdge.position.set(112, 0.02, -60.3)
  group.add(roadEdge)

  const frontSidewalk = new THREE.Mesh(
    new THREE.BoxGeometry(64, 2.15, 4),
    [earthMat, earthMat, pathMat, earthMat, earthMat, earthMat],
  )
  frontSidewalk.position.set(112, -0.925, -58)
  group.add(frontSidewalk)

  const lawnSlab = new THREE.Mesh(
    new THREE.BoxGeometry(64, 2.15, 128),
    [earthMat, earthMat, lawnMat, earthMat, earthMat, earthMat],
  )
  lawnSlab.position.set(112, -0.925, 8)
  group.add(lawnSlab)

  // Non-overlapping pedestrian walkways (y top = 0.19, cleanly above 0.15 lawn)
  const sportsSpine = new THREE.Mesh(new THREE.BoxGeometry(4, 0.04, 86), pathMat)
  sportsSpine.position.set(84, 0.17, -13)
  group.add(sportsSpine)

  const footballPad = new THREE.Mesh(new THREE.BoxGeometry(2, 0.04, 5), pathMat)
  footballPad.position.set(87, 0.17, -36)
  group.add(footballPad)

  const courtsWalkway = new THREE.Mesh(new THREE.BoxGeometry(49, 0.04, 4), pathMat)
  courtsWalkway.position.set(110.5, 0.17, 28)
  group.add(courtsWalkway)

  const courtDivider = new THREE.Mesh(new THREE.BoxGeometry(7, 0.04, 27), pathMat)
  courtDivider.position.set(111.5, 0.17, 43.5)
  group.add(courtDivider)

  const basketballPad = new THREE.Mesh(new THREE.BoxGeometry(5, 0.04, 3), pathMat)
  basketballPad.position.set(98, 0.17, 31.5)
  group.add(basketballPad)

  const volleyballPad = new THREE.Mesh(new THREE.BoxGeometry(5, 0.04, 3), pathMat)
  volleyballPad.position.set(125, 0.17, 31.5)
  group.add(volleyballPad)

  // 1. Football Ground (x: 88..134, z: -44..24, center: 111, -10; top = 0.21)
  const pitchMat = new THREE.MeshStandardMaterial({
    map: makeFootballPitchTexture(maxAnisotropy),
    roughness: 0.85,
  })
  const pitch = new THREE.Mesh(
    new THREE.BoxGeometry(46, 0.06, 68),
    [apronMat, apronMat, pitchMat, apronMat, apronMat, apronMat],
  )
  pitch.position.set(111, 0.18, -10)
  group.add(pitch)

  const postGeo = new THREE.CylinderGeometry(0.16, 0.16, 2.3, 10)
  const barGeo = new THREE.CylinderGeometry(0.16, 0.16, 7.6, 10)
  for (const goalZ of [-41.4, 21.4]) {
    for (const sideX of [107.2, 114.8]) {
      const upright = new THREE.Mesh(postGeo, postMaterial)
      upright.position.set(sideX, 1.35, goalZ)
      group.add(upright)
    }
    const crossbar = new THREE.Mesh(barGeo, postMaterial)
    crossbar.rotation.z = Math.PI / 2
    crossbar.position.set(111, 2.45, goalZ)
    group.add(crossbar)
  }

  // 2. Basketball Court (x: 88..108, z: 33..57, center: 98, 45; top = 0.21)
  const basketMat = new THREE.MeshStandardMaterial({
    map: makeBasketballCourtTexture(maxAnisotropy),
    roughness: 0.8,
  })
  const basketSurface = new THREE.Mesh(
    new THREE.BoxGeometry(20, 0.06, 24),
    [courtSideMat, courtSideMat, basketMat, courtSideMat, courtSideMat, courtSideMat],
  )
  basketSurface.position.set(98, 0.18, 45)
  group.add(basketSurface)

  const stanchionGeo = new THREE.CylinderGeometry(0.14, 0.16, 3.3, 10)
  const boardGeo = new THREE.BoxGeometry(2.2, 1.4, 0.12)
  const rimGeo = new THREE.TorusGeometry(0.36, 0.05, 8, 18)
  for (const dir of [-1, 1]) {
    const hoopZ = 45 + dir * 10.9
    const post = new THREE.Mesh(stanchionGeo, hoopPostMat)
    post.position.set(98, 1.85, hoopZ)
    group.add(post)

    const backboard = new THREE.Mesh(boardGeo, postMaterial)
    backboard.position.set(98, 3.3, hoopZ - dir * 0.35)
    group.add(backboard)

    const rim = new THREE.Mesh(rimGeo, rimMat)
    rim.rotation.x = Math.PI / 2
    rim.position.set(98, 3.0, hoopZ - dir * 0.78)
    group.add(rim)
  }

  // 3. Volleyball Court (x: 115..135, z: 33..57, center: 125, 45; top = 0.21)
  const volleyMat = new THREE.MeshStandardMaterial({
    map: makeVolleyballCourtTexture(maxAnisotropy),
    roughness: 0.85,
  })
  const volleySurface = new THREE.Mesh(
    new THREE.BoxGeometry(20, 0.06, 24),
    [courtSideMat, courtSideMat, volleyMat, courtSideMat, courtSideMat, courtSideMat],
  )
  volleySurface.position.set(125, 0.18, 45)
  group.add(volleySurface)

  const netPostGeo = new THREE.CylinderGeometry(0.12, 0.12, 2.75, 10)
  for (const postX of [116.4, 133.6]) {
    const netPost = new THREE.Mesh(netPostGeo, hoopPostMat)
    netPost.position.set(postX, 1.57, 45)
    group.add(netPost)
  }
  const netMat = new THREE.MeshBasicMaterial({
    map: makeVolleyballNetTexture(),
    transparent: true,
    side: THREE.DoubleSide,
  })
  const netMesh = new THREE.Mesh(new THREE.PlaneGeometry(17.2, 1.25), netMat)
  netMesh.position.set(125, 2.3, 45)
  group.add(netMesh)

  return group
}

function makeCibusCafe(mats) {
  const group = new THREE.Group()
  group.name = 'Cibus_Cafe'

  const pathMat = mats.Pavement ?? new THREE.MeshStandardMaterial({ color: '#dbd7cf', roughness: 0.9 })
  const wallMat = mats.Uni_Brick ?? new THREE.MeshStandardMaterial({ color: '#a7644b', roughness: 0.85 })
  const roofMat = mats.Roof_White ?? new THREE.MeshStandardMaterial({ color: '#ededeb', roughness: 0.75 })
  const glassMat = mats.Glass_Wall ?? new THREE.MeshStandardMaterial({ color: '#7ea5be', roughness: 0.25 })
  const doorMat = mats.Front_Glass ?? new THREE.MeshStandardMaterial({ color: '#2e3d46', roughness: 0.2 })

  // Entrance pad connecting x=60..62 walkway at [61, -29] to building door at x=63 (top = 0.19)
  const pad = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.04, 3.6), pathMat)
  pad.position.set(62.5, 0.17, -29.25)
  group.add(pad)

  // Compact building behind PU Canteen (x: 63..69.5, z: -33..-25.5, height ~3.6)
  const body = new THREE.Mesh(new THREE.BoxGeometry(6.5, 3.4, 7.5), wallMat)
  body.position.set(66.25, 1.85, -29.25)
  group.add(body)

  const roof = new THREE.Mesh(new THREE.BoxGeometry(7.3, 0.35, 8.3), roofMat)
  roof.position.set(66.25, 3.72, -29.25)
  group.add(roof)

  const frontDoor = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.3, 2.4), doorMat)
  frontDoor.position.set(62.98, 1.3, -29.25)
  group.add(frontDoor)

  const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.6, 0.14), glassMat)
  sideGlass.position.set(66.25, 1.9, -33.02)
  group.add(sideGlass)

  return group
}

function makeCafegram(mats) {
  const group = new THREE.Group()
  group.name = 'Cafegram'

  const pathMat = mats.Pavement ?? new THREE.MeshStandardMaterial({ color: '#dbd7cf', roughness: 0.9 })
  const wallMat = mats.Uni_Brick ?? new THREE.MeshStandardMaterial({ color: '#a7644b', roughness: 0.85 })
  const roofMat = mats.Roof_White ?? new THREE.MeshStandardMaterial({ color: '#ededeb', roughness: 0.75 })
  const trimMat = mats.Roof_Slate ?? new THREE.MeshStandardMaterial({ color: '#57606a', roughness: 0.65 })
  const glassMat = mats.Glass_Wall ?? new THREE.MeshStandardMaterial({ color: '#7ea5be', roughness: 0.25 })
  const doorMat = mats.Front_Glass ?? new THREE.MeshStandardMaterial({ color: '#2e3d46', roughness: 0.2 })

  // Walkway extending existing north path (x=34, z=36..40) east to x=51 and north to entrance z=43 (top = 0.19)
  const walkExt = new THREE.Mesh(new THREE.BoxGeometry(17, 0.04, 4), pathMat)
  walkExt.position.set(42.5, 0.17, 38)
  group.add(walkExt)

  const entryPad = new THREE.Mesh(new THREE.BoxGeometry(4, 0.04, 3.0), pathMat)
  entryPad.position.set(49, 0.17, 41.5)
  group.add(entryPad)

  // Cafegram building (x: 44..54, z: 43..51)
  const body = new THREE.Mesh(new THREE.BoxGeometry(10, 3.6, 8), wallMat)
  body.position.set(49, 1.95, 47)
  group.add(body)

  const fascia = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.35, 8.4), trimMat)
  fascia.position.set(49, 3.85, 47)
  group.add(fascia)

  const roof = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.25, 8.8), roofMat)
  roof.position.set(49, 4.12, 47)
  group.add(roof)

  const glassFront = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.2, 0.14), glassMat)
  glassFront.position.set(49, 1.55, 42.98)
  group.add(glassFront)

  const door = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.4, 0.18), doorMat)
  door.position.set(49, 1.35, 42.95)
  group.add(door)

  return group
}

function makeGate4SignTexture(maxAnisotropy) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 160
  const ctx = canvas.getContext('2d')

  ctx.fillStyle = '#152440'
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  ctx.fillStyle = '#2457e8'
  ctx.fillRect(10, 10, canvas.width - 20, canvas.height - 20)

  ctx.strokeStyle = '#ffffff'
  ctx.lineWidth = 4
  ctx.strokeRect(16, 16, canvas.width - 32, canvas.height - 32)

  ctx.fillStyle = '#ffffff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = '800 72px Inter, system-ui, -apple-system, sans-serif'
  ctx.fillText('GATE 4', canvas.width / 2, canvas.height / 2 + 2)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = Math.min(8, maxAnisotropy || 1)
  texture.needsUpdate = true
  return texture
}

function makeGate4(maxAnisotropy) {
  const group = new THREE.Group()
  group.name = 'Gate_4'

  const pierMat = new THREE.MeshStandardMaterial({ color: '#7a7266', roughness: 0.8 })
  const capMat = new THREE.MeshStandardMaterial({ color: '#b5a894', roughness: 0.7 })
  const frameMat = new THREE.MeshStandardMaterial({ color: '#152440', roughness: 0.45, metalness: 0.15 })
  const fenceMat = new THREE.MeshStandardMaterial({ color: '#2b323a', roughness: 0.5, metalness: 0.3 })
  const signFaceMat = new THREE.MeshBasicMaterial({ map: makeGate4SignTexture(maxAnisotropy) })

  // Two entrance piers straddling the front end of sportsSpine (x=82..86) at z=-55.4
  const pierGeo = new THREE.BoxGeometry(0.6, 2.3, 0.6)
  const capGeo = new THREE.BoxGeometry(0.76, 0.25, 0.76)
  for (const pierX of [81.4, 86.6]) {
    const pier = new THREE.Mesh(pierGeo, pierMat)
    pier.position.set(pierX, 1.3, -55.4)
    group.add(pier)

    const cap = new THREE.Mesh(capGeo, capMat)
    cap.position.set(pierX, 2.57, -55.4)
    group.add(cap)
  }

  // Front road-facing boundary fence wings aligned with main campus fence (z=-55.8)
  const westWing = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.05, 0.14), fenceMat)
  westWing.position.set(80.1, 0.68, -55.8)
  group.add(westWing)

  const eastWing = new THREE.Mesh(new THREE.BoxGeometry(48.0, 1.05, 0.14), fenceMat)
  eastWing.position.set(110.9, 0.68, -55.8)
  group.add(eastWing)

  // Double-sided "GATE 4" signboard spanning above the piers
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(5.8, 1.55, 0.34),
    [frameMat, frameMat, frameMat, frameMat, signFaceMat, signFaceMat],
  )
  board.position.set(84, 3.45, -55.4)
  group.add(board)

  return group
}

function makeHostelBlock({ name, x, z, width, depth, facing, mats }) {
  const group = new THREE.Group()
  group.name = name

  const wallMat = mats.Uni_Brick ?? new THREE.MeshStandardMaterial({ color: '#a7644b', roughness: 0.85 })
  const roofMat = mats.Roof_White ?? new THREE.MeshStandardMaterial({ color: '#ededeb', roughness: 0.75 })
  const trimMat = mats.Roof_Slate ?? new THREE.MeshStandardMaterial({ color: '#57606a', roughness: 0.65 })
  const glassMat = mats.Glass_Wall ?? new THREE.MeshStandardMaterial({ color: '#7ea5be', roughness: 0.25 })
  const doorMat = mats.Front_Glass ?? new THREE.MeshStandardMaterial({ color: '#2e3d46', roughness: 0.2 })

  const height = 9.6
  const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), wallMat)
  body.position.set(x, 0.15 + height / 2, z)
  group.add(body)

  const parapet = new THREE.Mesh(new THREE.BoxGeometry(width + 0.5, 0.45, depth + 0.5), trimMat)
  parapet.position.set(x, 0.15 + height + 0.22, z)
  group.add(parapet)

  const roof = new THREE.Mesh(new THREE.BoxGeometry(width + 0.9, 0.3, depth + 0.9), roofMat)
  roof.position.set(x, 0.15 + height + 0.58, z)
  group.add(roof)

  // Three-floor window bands offset cleanly from wall faces (zero z-fighting)
  const isXFacing = facing === '-x' || facing === '+x'
  const bandYLevels = [2.4, 5.2, 8.0]
  if (isXFacing) {
    const bandGeo = new THREE.BoxGeometry(0.12, 1.3, depth - 5)
    for (const side of [-1, 1]) {
      for (const by of bandYLevels) {
        const band = new THREE.Mesh(bandGeo, glassMat)
        band.position.set(x + side * (width / 2 + 0.06), by, z)
        group.add(band)
      }
    }
    const dir = facing === '-x' ? -1 : 1
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.8, 3.6), doorMat)
    door.position.set(x + dir * (width / 2 + 0.09), 1.55, z)
    group.add(door)

    const canopy = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.26, 5.4), roofMat)
    canopy.position.set(x + dir * (width / 2 + 1.1), 3.35, z)
    group.add(canopy)
  } else {
    const bandGeo = new THREE.BoxGeometry(width - 5, 1.3, 0.12)
    for (const side of [-1, 1]) {
      for (const by of bandYLevels) {
        const band = new THREE.Mesh(bandGeo, glassMat)
        band.position.set(x, by, z + side * (depth / 2 + 0.06))
        group.add(band)
      }
    }
    const door = new THREE.Mesh(new THREE.BoxGeometry(4.0, 2.8, 0.18), doorMat)
    door.position.set(x, 1.55, z - depth / 2 - 0.09)
    group.add(door)

    const canopy = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.26, 2.2), roofMat)
    canopy.position.set(x, 3.35, z - depth / 2 - 1.1)
    group.add(canopy)
  }

  return group
}

function makeHostelZones(mats) {
  const group = new THREE.Group()
  group.name = 'Hostel_Zones'

  const earthMat = mats.Base_Earth ?? new THREE.MeshStandardMaterial({ color: '#8f7d68', roughness: 0.95 })
  const lawnMat = mats.Lawn ?? new THREE.MeshStandardMaterial({ color: '#9bc36c', roughness: 0.95 })
  const pathMat = mats.Pavement ?? new THREE.MeshStandardMaterial({ color: '#dbd7cf', roughness: 0.9 })
  const roadMat = mats.Road_Asphalt ?? new THREE.MeshStandardMaterial({ color: '#79797b', roughness: 0.92 })
  const roadEdgeMat = mats.Road_Edge ?? new THREE.MeshStandardMaterial({
    color: '#efefe7',
    roughness: 0.8,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  })

  // 1. West extension (x: -156..-80, z: -70..72): Cricket Ground in front, G1 & G2 behind
  const westRoadSlab = new THREE.Mesh(
    new THREE.BoxGeometry(76, 2.0, 10),
    [earthMat, earthMat, roadMat, earthMat, earthMat, earthMat],
  )
  westRoadSlab.position.set(-118, -1.0, -65)
  group.add(westRoadSlab)

  const westRoadEdge = new THREE.Mesh(new THREE.PlaneGeometry(76, 0.4), roadEdgeMat)
  westRoadEdge.rotation.x = -Math.PI / 2
  westRoadEdge.position.set(-118, 0.02, -60.3)
  group.add(westRoadEdge)

  const westFrontSidewalk = new THREE.Mesh(
    new THREE.BoxGeometry(76, 2.15, 4),
    [earthMat, earthMat, pathMat, earthMat, earthMat, earthMat],
  )
  westFrontSidewalk.position.set(-118, -0.925, -58)
  group.add(westFrontSidewalk)

  const westLawnSlab = new THREE.Mesh(
    new THREE.BoxGeometry(76, 2.15, 128),
    [earthMat, earthMat, lawnMat, earthMat, earthMat, earthMat],
  )
  westLawnSlab.position.set(-118, -0.925, 8)
  group.add(westLawnSlab)

  // West spine walkway (x: -89.5..-84.5, z: -56..25; top=0.19) + G-hostel promenade (z: 21..25)
  const westSpine = new THREE.Mesh(new THREE.BoxGeometry(5, 0.04, 81), pathMat)
  westSpine.position.set(-87, 0.17, -15.5)
  group.add(westSpine)

  const cricketPad = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.04, 6), pathMat)
  cricketPad.position.set(-91.75, 0.17, -18)
  group.add(cricketPad)

  const gPromenade = new THREE.Mesh(new THREE.BoxGeometry(50.5, 0.04, 4), pathMat)
  gPromenade.position.set(-114.75, 0.17, 23)
  group.add(gPromenade)

  for (const px of [-102, -134]) {
    const pad = new THREE.Mesh(new THREE.BoxGeometry(6, 0.04, 7), pathMat)
    pad.position.set(px, 0.17, 28.5)
    group.add(pad)
  }

  // Front Oval Cricket Ground (center: -120, -18; x: -146..-94, z: -48..12)
  const cricketApronMat = new THREE.MeshStandardMaterial({ color: '#477b3d', roughness: 0.92 })
  const cricketOutfieldMat = new THREE.MeshStandardMaterial({ color: '#4f9c4b', roughness: 0.88 })
  const cricketBoundaryMat = new THREE.MeshBasicMaterial({ color: '#f7f9fc' })
  const cricketPitchMat = new THREE.MeshStandardMaterial({ color: '#d7ba8c', roughness: 0.9 })
  const stumpMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4 })

  const cricketOutfield = new THREE.Mesh(
    new THREE.CylinderGeometry(1, 1, 0.06, 56),
    [cricketApronMat, cricketOutfieldMat, cricketApronMat],
  )
  cricketOutfield.scale.set(26, 1, 30)
  cricketOutfield.position.set(-120, 0.18, -18)
  group.add(cricketOutfield)

  const boundaryRing = new THREE.Mesh(new THREE.RingGeometry(0.9, 0.935, 56), cricketBoundaryMat)
  boundaryRing.rotation.x = -Math.PI / 2
  boundaryRing.scale.set(26, 30, 1)
  boundaryRing.position.set(-120, 0.22, -18)
  group.add(boundaryRing)

  const innerRing = new THREE.Mesh(new THREE.RingGeometry(0.56, 0.585, 48), cricketBoundaryMat)
  innerRing.rotation.x = -Math.PI / 2
  innerRing.scale.set(26, 30, 1)
  innerRing.position.set(-120, 0.22, -18)
  group.add(innerRing)

  const cricketPitch = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.025, 18), cricketPitchMat)
  cricketPitch.position.set(-120, 0.215, -18)
  group.add(cricketPitch)

  const creaseGeo = new THREE.BoxGeometry(3.6, 0.01, 0.24)
  const stumpGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.85, 8)
  for (const creaseZ of [-25.0, -11.0]) {
    const crease = new THREE.Mesh(creaseGeo, cricketBoundaryMat)
    crease.position.set(-120, 0.23, creaseZ)
    group.add(crease)

    for (const sx of [-0.28, 0, 0.28]) {
      const stump = new THREE.Mesh(stumpGeo, stumpMat)
      stump.position.set(-120 + sx, 0.65, creaseZ + (creaseZ < -18 ? -0.9 : 0.9))
      group.add(stump)
    }
  }

  // G1 & G2 Hostels behind Cricket Ground, facing promenade (-z)
  group.add(makeHostelBlock({ name: 'G1_Hostel', x: -102, z: 43, width: 24, depth: 22, facing: '-z', mats }))
  group.add(makeHostelBlock({ name: 'G2_Hostel', x: -134, z: 43, width: 24, depth: 22, facing: '-z', mats }))

  // 2. North-east hostel zone behind courts (x: 64..158, z: 72..168) for H1-H4 across Hostel Lane
  const northHostelLawnSlab = new THREE.Mesh(
    new THREE.BoxGeometry(94, 2.15, 96),
    [earthMat, earthMat, lawnMat, earthMat, earthMat, earthMat],
  )
  northHostelLawnSlab.position.set(111, -0.925, 120)
  group.add(northHostelLawnSlab)

  // Hostel lane extending seamlessly from courtDivider (z=57) to z=158 (top=0.19)
  const hHostelLane = new THREE.Mesh(new THREE.BoxGeometry(6, 0.04, 101), pathMat)
  hHostelLane.position.set(111.5, 0.17, 107.5)
  group.add(hHostelLane)

  for (const pz of [92, 138]) {
    const leftPad = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.04, 6), pathMat)
    leftPad.position.set(105.75, 0.17, pz)
    group.add(leftPad)

    const rightPad = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.04, 6), pathMat)
    rightPad.position.set(117.25, 0.17, pz)
    group.add(rightPad)
  }

  group.add(makeHostelBlock({ name: 'H1_Hostel', x: 94, z: 92, width: 18, depth: 32, facing: '+x', mats }))
  group.add(makeHostelBlock({ name: 'H2_Hostel', x: 94, z: 138, width: 18, depth: 32, facing: '+x', mats }))
  group.add(makeHostelBlock({ name: 'H3_Hostel', x: 129, z: 92, width: 18, depth: 32, facing: '-x', mats }))
  group.add(makeHostelBlock({ name: 'H4_Hostel', x: 129, z: 138, width: 18, depth: 32, facing: '-x', mats }))

  return group
}

function disposeScene(scene) {
  const resources = new Set()
  scene.traverse((object) => {
    if (object.geometry) resources.add(object.geometry)
    const materials = Array.isArray(object.material) ? object.material : [object.material]
    for (const material of materials) {
      if (!material) continue
      resources.add(material)
      for (const value of Object.values(material)) if (value?.isTexture) resources.add(value)
    }
  })
  resources.forEach((resource) => resource.dispose())
}

export default function CampusModel({ selected, outdoorPoints, viewRequest, onSelect, activeCategory = 'all', preview = false }) {
  const viewport = useRef(null)
  const pins = useRef({})
  const engine = useRef(null)
  const controlsRef = useRef(null)
  const previewRef = useRef(preview)
  const selectedRef = useRef(selected)
  const activeCategoryRef = useRef(activeCategory)
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    selectedRef.current = selected
  }, [selected])

  useEffect(() => {
    activeCategoryRef.current = activeCategory
  }, [activeCategory])

  useEffect(() => {
    previewRef.current = preview
    if (controlsRef.current) controlsRef.current.enabled = !preview
  }, [preview])

  useEffect(() => {
    const host = viewport.current
    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true })
    } catch {
      const reportError = setTimeout(() => setStatus('webgl-error'), 0)
      return () => clearTimeout(reportError)
    }
    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#e8edf3')
    const camera = new THREE.PerspectiveCamera(42, 1, 1.5, 2600)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.domElement.setAttribute('aria-label', 'Interactive sample campus 3D model')
    host.prepend(renderer.domElement)

    const controls = new OrbitControls(camera, renderer.domElement)
    controlsRef.current = controls
    controls.enabled = !previewRef.current
    controls.enableDamping = true
    controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN }
    renderer.domElement.style.touchAction = 'none'
    controls.maxPolarAngle = Math.PI / 2 - .07
    controls.minDistance = 14
    controls.maxDistance = 1600
    controls.target.set(0, 0, 0)
    camera.position.copy(aerial).multiplyScalar(320)
    controls.update()
    scene.add(new THREE.HemisphereLight('#f5faff', '#b3a58c', 2.25))
    const sun = new THREE.DirectionalLight('#fff4df', 2)
    sun.position.set(-60, 110, -65)
    scene.add(sun)
    const bounds = new THREE.Box3()
    const highlight = new THREE.Box3Helper(bounds, '#1ab3e3')
    highlight.visible = false
    scene.add(highlight)
    const locations = {}
    const lastModes = {}
    const routeMaterial = new THREE.MeshBasicMaterial({
      color: '#2457E8',
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
    let activeRouteGroup = null
    let campusBounds
    let overviewDistance = 0
    let transition
    let closed = false
    const projected = new THREE.Vector3()

    function frame(box, immediate = false) {
      const target = box.getCenter(new THREE.Vector3())
      const right = new THREE.Vector3(0, 1, 0).cross(aerial).normalize()
      const up = aerial.clone().cross(right)
      const vertical = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * .9
      const horizontal = vertical * camera.aspect
      let distance = 18
      for (const x of [box.min.x, box.max.x]) {
        for (const y of [box.min.y, box.max.y]) {
          for (const z of [box.min.z, box.max.z]) {
            const corner = new THREE.Vector3(x, y, z).sub(target)
            const span = Math.max(Math.abs(corner.dot(right)) / horizontal, Math.abs(corner.dot(up)) / vertical)
            distance = Math.max(distance, corner.dot(aerial) + span)
          }
        }
      }
      const position = target.clone().addScaledVector(aerial, distance)
      if (immediate) {
        camera.position.copy(position)
        controls.target.copy(target)
        controls.update()
      } else {
        transition = { target, position, from: camera.position.clone(), previousTarget: controls.target.clone(), start: performance.now() }
      }
    }

    function resize() {
      const { clientWidth, clientHeight } = host
      if (!clientWidth || !clientHeight) return
      renderer.setSize(clientWidth, clientHeight)
      camera.aspect = clientWidth / clientHeight
      camera.updateProjectionMatrix()
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(host)
    controls.addEventListener('start', () => { transition = undefined })

    new GLTFLoader().loadAsync(modelUrl).then(({ scene: campus }) => {
      if (closed) {
        disposeScene(campus)
        return
      }
      const ground = campus.getObjectByName('Ground')
      if (!ground) throw new Error('Missing campus ground mesh')
      scene.add(campus)
      campus.updateMatrixWorld(true)
      const mats = extractCampusMaterials(campus)
      const maxAnisotropy = renderer.capabilities.getMaxAnisotropy()
      campus.add(makeSportsArea(mats, maxAnisotropy))
      campus.add(makeHostelZones(mats))
      campus.add(makeGate4(maxAnisotropy))
      campus.add(makeCibusCafe(mats))
      campus.add(makeCafegram(mats))
      campus.updateMatrixWorld(true)
      for (const [key, { names, bounds: localBounds }] of Object.entries(destinations)) {
        const box = new THREE.Box3()
        if (names) {
          for (const name of names) {
            const object = campus.getObjectByName(name)
            if (!object) throw new Error(`Missing campus object: ${name}`)
            box.expandByObject(object)
          }
        } else if (localBounds) {
          box.expandByPoint(ground.localToWorld(new THREE.Vector3(...localBounds.min)))
          box.expandByPoint(ground.localToWorld(new THREE.Vector3(...localBounds.max)))
        }
        const anchor = box.getCenter(new THREE.Vector3())
        anchor.y = box.max.y + 2
        locations[key] = { box, anchor }
      }
      campusBounds = new THREE.Box3().setFromObject(campus)
      const gateBox = locations.gate.box
      const gateCenter = campus.worldToLocal(gateBox.getCenter(new THREE.Vector3()))
      const gatePierTopY = gateCenter.y + (gateBox.max.y - gateBox.min.y) / 2
      const gateSpanWidth = Math.max(10, gateBox.max.x - gateBox.min.x)
      const gateSign = makeGateSign(gateCenter, gatePierTopY, gateSpanWidth, renderer.capabilities.getMaxAnisotropy())
      campus.add(gateSign)
      gateSign.updateMatrixWorld(true)
      gateBox.expandByObject(gateSign)
      locations.gate.anchor.y = gateBox.max.y + 2
      frame(campusBounds, true)
      overviewDistance = camera.position.distanceTo(controls.target)
      engine.current = {
        setSelection(key, waypoints) {
          if (activeRouteGroup) {
            scene.remove(activeRouteGroup)
            activeRouteGroup.traverse((obj) => {
              if (obj.geometry) obj.geometry.dispose()
            })
            activeRouteGroup = null
          }
          if (waypoints?.length >= 2) {
            activeRouteGroup = makeRoute(ground, waypoints, routeMaterial)
            scene.add(activeRouteGroup)
          }
          highlight.visible = Boolean(key && locations[key])
          if (key && locations[key]) bounds.copy(locations[key].box).expandByScalar(.45)
        },
        show({ key, zoom }) {
          if (!zoom) {
            frame(key ? locations[key].box : campusBounds)
            return
          }
          const target = controls.target.clone()
          const offset = camera.position.clone().sub(target)
          const distance = THREE.MathUtils.clamp(offset.length() * zoom, controls.minDistance, controls.maxDistance)
          const position = offset.setLength(distance).add(target)
          transition = { target, position, from: camera.position.clone(), previousTarget: target.clone(), start: performance.now() }
        },
      }
      setStatus('ready')
    }).catch((error) => {
      if (!closed) {
        console.error('Unable to load the sample campus', error)
        setStatus('load-error')
      }
    })

    renderer.setAnimationLoop((time) => {
      if (transition) {
        const progress = THREE.MathUtils.clamp((time - transition.start) / 680, 0, 1)
        const eased = progress * progress * (3 - 2 * progress)
        camera.position.lerpVectors(transition.from, transition.position, eased)
        controls.target.lerpVectors(transition.previousTarget, transition.target, eased)
        if (progress === 1) transition = undefined
      }
      controls.update()
      renderer.render(scene, camera)
      const visibleMarkers = []
      const viewWidth = host.clientWidth || 1
      const viewHeight = host.clientHeight || 1
      const currentCategory = activeCategoryRef.current
      for (const [key, { anchor }] of Object.entries(locations)) {
        const pin = pins.current[key]
        if (!pin) continue
        if (!isDestinationVisibleInFilter(key, currentCategory, selectedRef.current)) {
          pin.hidden = true
          continue
        }
        projected.copy(anchor).project(camera)
        const isHidden = Math.abs(projected.x) > 1 || Math.abs(projected.y) > 1 || Math.abs(projected.z) > 1
        pin.hidden = isHidden
        const px = (projected.x + 1) * 0.5 * viewWidth
        const py = (1 - projected.y) * 0.5 * viewHeight
        pin.style.left = `${(projected.x + 1) * 50}%`
        pin.style.top = `${(1 - projected.y) * 50}%`
        if (!isHidden) {
          visibleMarkers.push({ key, label: destinations[key].label, x: px, y: py })
        }
      }
      const currentDistance = camera.position.distanceTo(controls.target)
      const zoomRatio = overviewDistance > 0 && currentDistance > 0 ? overviewDistance / currentDistance : 1
      const modes = resolveMarkerModes(visibleMarkers, {
        zoomRatio,
        selectedKey: selectedRef.current,
        expandFiltered: currentCategory !== 'all',
      })
      for (const { key } of visibleMarkers) {
        const pin = pins.current[key]
        const nextMode = modes[key]
        if (pin && lastModes[key] !== nextMode) {
          pin.dataset.mode = nextMode
          lastModes[key] = nextMode
        }
      }
    })

    return () => {
      closed = true
      engine.current = null
      observer.disconnect()
      renderer.setAnimationLoop(null)
      controlsRef.current = null
      controls.dispose()
      routeMaterial.dispose()
      disposeScene(scene)
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  useEffect(() => {
    engine.current?.setSelection(selected, outdoorPoints)
  }, [status, selected, outdoorPoints])

  useEffect(() => {
    if (viewRequest) engine.current?.show(viewRequest)
  }, [status, viewRequest])

  const isNavigating = Boolean(selected || outdoorPoints?.length >= 2)

  return (
    <div
      className="model"
      ref={viewport}
      data-navigating={isNavigating ? 'true' : undefined}
      data-preview={preview ? 'true' : undefined}
    >
      {status === 'loading' && !preview && <p className="model-status" role="status">Loading sample campus…</p>}
      {status === 'webgl-error' && !preview && <p className="model-status" role="alert">The 3D view needs WebGL. Try a browser with hardware acceleration enabled.</p>}
      {status === 'load-error' && !preview && <p className="model-status" role="alert">The campus model could not load. Reload to try again.</p>}
      {status === 'ready' && Object.entries(destinations).map(([key, { label }]) => (
        <button
          key={key}
          ref={(node) => { pins.current[key] = node }}
          className="map-pin"
          data-mode="icon"
          type="button"
          tabIndex={preview ? -1 : undefined}
          aria-label={label}
          aria-pressed={selected === key}
          onClick={preview ? undefined : () => onSelect(key)}
        >
          <CategoryIcon category={MARKER_META[key]?.category} />
          <span className="pin-label">{label}</span>
        </button>
      ))}
    </div>
  )
}
