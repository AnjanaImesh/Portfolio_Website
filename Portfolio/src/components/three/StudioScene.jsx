'use client'

import React, { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { Environment, Float, Lightformer, MeshDistortMaterial } from '@react-three/drei'

/**
 * Generates a soft circular bokeh sprite texture procedurally on an offscreen canvas.
 */
function createBokehTexture() {
  if (typeof document === 'undefined') return null
  const size = 64
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)')
  grad.addColorStop(0.32, 'rgba(255, 255, 255, 0.72)')
  grad.addColorStop(0.68, 'rgba(255, 255, 255, 0.16)')
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)')

  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)

  const texture = new THREE.CanvasTexture(canvas)
  texture.needsUpdate = true
  return texture
}

function BokehDustField({ isDark, isMobile, pointerRef }) {
  const pointsRef = useRef(null)
  const count = isMobile ? 220 : 520

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const col = new Float32Array(count * 3)

    const cPrimary = new THREE.Color(isDark ? '#ffffff' : '#1b1b20')
    const cAccent = new THREE.Color('#ff5233')
    const cCool = new THREE.Color(isDark ? '#60a5fa' : '#4f46e5')

    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      const radius = 3.2 + Math.random() * 11
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)

      pos[i3] = radius * Math.sin(phi) * Math.cos(theta)
      pos[i3 + 1] = (Math.random() - 0.5) * 14
      pos[i3 + 2] = (Math.random() - 0.5) * 10 - 2.5

      const pick = Math.random()
      const chosen = pick > 0.84 ? cAccent : pick > 0.68 ? cCool : cPrimary
      col[i3] = chosen.r
      col[i3 + 1] = chosen.g
      col[i3 + 2] = chosen.b
    }

    return { positions: pos, colors: col }
  }, [count, isDark])

  const sprite = useMemo(() => createBokehTexture(), [])

  useFrame((state, delta) => {
    if (!pointsRef.current) return
    const dt = Math.min(delta, 0.05)
    const scrollProgress = window.__scrollProgress || 0
    const scrollVelocity = window.__scrollVelocity || 0

    pointsRef.current.rotation.y += dt * (0.032 + Math.min(Math.abs(scrollVelocity) * 0.0025, 0.22))
    pointsRef.current.rotation.x = THREE.MathUtils.lerp(
      pointsRef.current.rotation.x,
      pointerRef.current.y * 0.12 + scrollProgress * 0.45,
      dt * 2.5
    )
    pointsRef.current.position.y = THREE.MathUtils.lerp(
      pointsRef.current.position.y,
      scrollProgress * 2.6 - 1.0,
      dt * 3
    )
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={isMobile ? 0.14 : 0.13}
        map={sprite || undefined}
        vertexColors
        transparent
        opacity={isDark ? 0.68 : 0.38}
        depthWrite={false}
        blending={isDark ? THREE.AdditiveBlending : THREE.NormalBlending}
        sizeAttenuation
      />
    </points>
  )
}

/**
 * Centerpiece 3D Optical Aperture × Architectural Core sculpture.
 * Morphs position, scale, ring separation, and lighting smoothly with page scroll and cursor gravity.
 */
function OpticalCoreSculpture({ isDark, isMobile, pointerRef, route }) {
  const rigRef = useRef(null)
  const coreRef = useRef(null)
  const outerRingRef = useRef(null)
  const midRingRef = useRef(null)
  const innerRingRef = useRef(null)
  const satellitesRef = useRef(null)
  const accentLightRef = useRef(null)

  const satelliteSpecs = useMemo(
    () => [
      { angle: 0.0, radius: 2.65, y: 0.55, scale: 0.16, speed: 0.45 },
      { angle: 1.05, radius: 2.95, y: -0.65, scale: 0.12, speed: -0.35 },
      { angle: 2.1, radius: 2.45, y: 0.9, scale: 0.14, speed: 0.52 },
      { angle: 3.2, radius: 3.1, y: -0.3, scale: 0.11, speed: -0.4 },
      { angle: 4.3, radius: 2.75, y: 0.25, scale: 0.15, speed: 0.38 },
      { angle: 5.35, radius: 2.5, y: -0.85, scale: 0.13, speed: -0.48 },
    ],
    []
  )

  const { viewport } = useThree()

  useFrame((state, delta) => {
    if (!rigRef.current) return
    const dt = Math.min(delta, 0.05)
    const elapsed = state.clock.getElapsedTime()
    const p = window.__scrollProgress || 0
    const velocity = THREE.MathUtils.clamp(window.__scrollVelocity || 0, -40, 40)

    const isHome = route === '/'
    const responsiveScale = isMobile ? 0.62 : Math.min(1.06, Math.max(0.76, viewport.width / 12.2))

    // ── Scroll-Driven Choreography Keyframes ──────────────────────
    let targetX = 0
    let targetY = 0.08
    let targetZ = 0
    let ringSpread = 0
    let scaleBoost = 1

    if (!isHome) {
      // Subpages: sleek ambient floating centerpiece shifted gracefully to right margin
      targetX = isMobile ? 0 : viewport.width * 0.34
      targetY = 0.25 - p * 0.55
      targetZ = -2.2
      ringSpread = 0.35 + p * 0.55
      scaleBoost = 0.78
    } else if (p < 0.18) {
      // Act 1: Hero - Majestic optical centerpiece framing the glass hero
      const t = p / 0.18
      targetX = THREE.MathUtils.lerp(isMobile ? 0 : 0.15, isMobile ? 0 : -viewport.width * 0.32, t * t)
      targetY = THREE.MathUtils.lerp(0.14, -0.05, t)
      targetZ = THREE.MathUtils.lerp(0.1, -1.65, t)
      ringSpread = THREE.MathUtils.lerp(0.05, 0.78, t)
      scaleBoost = THREE.MathUtils.lerp(1.02, 0.84, t)
    } else if (p < 0.45) {
      // Act 2: Capabilities - Exploded architectural aperture gliding across margins
      const t = (p - 0.18) / 0.27
      targetX = isMobile ? 0 : THREE.MathUtils.lerp(-viewport.width * 0.32, viewport.width * 0.34, t)
      targetY = THREE.MathUtils.lerp(-0.05, 0.18, t)
      targetZ = THREE.MathUtils.lerp(-1.65, -2.25, Math.sin(t * Math.PI))
      ringSpread = THREE.MathUtils.lerp(0.78, 1.2, Math.sin(t * Math.PI))
      scaleBoost = 0.82
    } else if (p < 0.74) {
      // Act 3: Selected Work & Visual Practice - Peripheral framing so text stays crystal clear
      const t = (p - 0.45) / 0.29
      targetX = isMobile ? 0 : THREE.MathUtils.lerp(viewport.width * 0.34, -viewport.width * 0.33, t)
      targetY = THREE.MathUtils.lerp(0.18, -0.14, t)
      targetZ = THREE.MathUtils.lerp(-2.0, -2.35, Math.sin(t * Math.PI))
      ringSpread = THREE.MathUtils.lerp(0.75, 0.28, t)
      scaleBoost = 0.82
    } else {
      // Act 4 & 5: Career & Closing CTA - Gently returns behind the frosted CTA shell
      const t = (p - 0.74) / 0.26
      targetX = isMobile ? 0 : THREE.MathUtils.lerp(-viewport.width * 0.33, 0, t)
      targetY = THREE.MathUtils.lerp(-0.14, 0.06, t)
      targetZ = THREE.MathUtils.lerp(-2.1, -0.45, t)
      ringSpread = THREE.MathUtils.lerp(0.28, 0.1, t)
      scaleBoost = THREE.MathUtils.lerp(0.82, 0.98, t)
    }

    // Smoothly damp overall rig transform + pointer parallax
    const px = pointerRef.current.x
    const py = pointerRef.current.y

    rigRef.current.position.x = THREE.MathUtils.lerp(rigRef.current.position.x, targetX + px * 0.45, dt * 3.2)
    rigRef.current.position.y = THREE.MathUtils.lerp(rigRef.current.position.y, targetY + py * 0.32, dt * 3.2)
    rigRef.current.position.z = THREE.MathUtils.lerp(rigRef.current.position.z, targetZ, dt * 3.0)

    const finalScale = responsiveScale * scaleBoost
    rigRef.current.scale.x = THREE.MathUtils.lerp(rigRef.current.scale.x, finalScale, dt * 3.5)
    rigRef.current.scale.y = THREE.MathUtils.lerp(rigRef.current.scale.y, finalScale, dt * 3.5)
    rigRef.current.scale.z = THREE.MathUtils.lerp(rigRef.current.scale.z, finalScale, dt * 3.5)

    // Pointer-reactive 3D tilt + scroll pitch
    rigRef.current.rotation.y = THREE.MathUtils.lerp(
      rigRef.current.rotation.y,
      px * 0.55 + p * Math.PI * 1.65,
      dt * 3.0
    )
    rigRef.current.rotation.x = THREE.MathUtils.lerp(
      rigRef.current.rotation.x,
      -py * 0.4 + Math.sin(p * Math.PI * 2) * 0.28,
      dt * 3.0
    )

    // Animate organic liquid-metal core
    if (coreRef.current) {
      coreRef.current.rotation.y += dt * (0.28 + Math.abs(velocity) * 0.015)
      coreRef.current.rotation.z += dt * 0.16
    }

    // Concentric aperture rings explode & counter-rotate on scroll
    if (outerRingRef.current) {
      outerRingRef.current.rotation.x = Math.PI * 0.36 + elapsed * 0.18 + p * 2.2
      outerRingRef.current.rotation.y = elapsed * 0.14
      outerRingRef.current.position.z = THREE.MathUtils.lerp(outerRingRef.current.position.z, ringSpread * 0.7, dt * 4)
    }

    if (midRingRef.current) {
      midRingRef.current.rotation.x = -Math.PI * 0.28 - elapsed * 0.24 - p * 3.1
      midRingRef.current.rotation.z = elapsed * 0.2
      midRingRef.current.position.z = THREE.MathUtils.lerp(midRingRef.current.position.z, -ringSpread * 0.65, dt * 4)
    }

    if (innerRingRef.current) {
      innerRingRef.current.rotation.y = elapsed * 0.35 + p * 4.0
      innerRingRef.current.rotation.x = Math.PI * 0.5 + Math.sin(elapsed * 0.5) * 0.25
    }

    // Orbiting glass/metallic satellites
    if (satellitesRef.current) {
      satellitesRef.current.rotation.y = elapsed * 0.18 + p * 2.4
      satellitesRef.current.rotation.z = Math.sin(elapsed * 0.3) * 0.15
    }

    // Dynamic accent rim light intensifies subtly on Visual & CTA acts
    if (accentLightRef.current) {
      const targetIntensity = p > 0.65 ? 5.5 : 3.6
      accentLightRef.current.intensity = THREE.MathUtils.lerp(
        accentLightRef.current.intensity,
        targetIntensity,
        dt * 2.5
      )
    }
  })

  // Theme-adaptive studio materials:
  // Dark mode = glossy obsidian metal; Light mode = bright pearl-ceramic / frosted silver so dark text always stays 100% readable
  const metalBase = isDark ? '#14151c' : '#c6cbd4'
  const ringSilver = isDark ? '#d8dce8' : '#b7bec9'
  const coreColor = isDark ? '#1a1c26' : '#e6e8ee'

  return (
    <group ref={rigRef}>
      <Float speed={1.5} rotationIntensity={0.22} floatIntensity={0.35}>
        {/* Inner Liquid Core (Obsidian in Dark Mode / Pearl-Ceramic in Light Mode) */}
        <mesh ref={coreRef}>
          <icosahedronGeometry args={[1.08, isMobile ? 12 : 28]} />
          <MeshDistortMaterial
            color={coreColor}
            emissive={isDark ? '#1e0b08' : '#ffffff'}
            emissiveIntensity={isDark ? 0.55 : 0.22}
            metalness={isDark ? 0.94 : 0.32}
            roughness={isDark ? 0.14 : 0.24}
            clearcoat={1}
            clearcoatRoughness={0.12}
            distort={0.24}
            speed={1.85}
          />
        </mesh>

        {/* Outer Brushed Titanium / Silver Aperture Ring */}
        <mesh ref={outerRingRef}>
          <torusGeometry args={[2.12, 0.026, 20, 128]} />
          <meshPhysicalMaterial
            color={ringSilver}
            metalness={isDark ? 0.95 : 0.45}
            roughness={isDark ? 0.16 : 0.25}
            clearcoat={1}
          />
        </mesh>

        {/* Signature Vermilion Focal Ring */}
        <mesh ref={midRingRef}>
          <torusGeometry args={[1.68, 0.044, 24, 112]} />
          <meshPhysicalMaterial
            color={isDark ? '#ff5233' : '#ff6b4a'}
            emissive="#ff3b1f"
            emissiveIntensity={isDark ? 0.72 : 0.16}
            metalness={isDark ? 0.68 : 0.28}
            roughness={0.26}
            clearcoat={1}
          />
        </mesh>

        {/* Inner Precision Shutter Hairline */}
        <mesh ref={innerRingRef}>
          <torusGeometry args={[1.38, 0.015, 16, 96]} />
          <meshStandardMaterial
            color={metalBase}
            metalness={isDark ? 0.96 : 0.4}
            roughness={isDark ? 0.12 : 0.28}
          />
        </mesh>

        {/* Orbiting Faceted Satellites */}
        <group ref={satellitesRef}>
          {satelliteSpecs.map((sat, idx) => {
            const x = Math.cos(sat.angle) * sat.radius
            const z = Math.sin(sat.angle) * sat.radius
            const isAccent = idx % 2 === 0
            return (
              <mesh
                key={idx}
                position={[x, sat.y, z]}
                rotation={[idx * 0.7, idx * 1.1, 0]}
                scale={sat.scale}
              >
                <octahedronGeometry args={[1, 0]} />
                <meshPhysicalMaterial
                  color={isAccent ? (isDark ? '#ff5233' : '#ff7b5c') : ringSilver}
                  emissive={isAccent ? '#ff3b1f' : (isDark ? '#1d4ed8' : '#cbd5e1')}
                  emissiveIntensity={isDark ? (isAccent ? 0.6 : 0.25) : 0.1}
                  metalness={isDark ? 0.85 : 0.35}
                  roughness={0.2}
                  clearcoat={1}
                />
              </mesh>
            )
          })}
        </group>
      </Float>

      {/* Local Studio Accent Light attached to sculpture rig */}
      <pointLight
        ref={accentLightRef}
        position={[2.4, 1.5, 2.2]}
        color="#ff5a36"
        intensity={3.6}
        distance={10}
      />
    </group>
  )
}

export default function StudioScene({ isDark, isMobile, pointerRef, route }) {
  const bgHex = isDark ? '#070709' : '#f7f7f5'

  return (
    <>
      <color attach="background" args={[bgHex]} />
      <fog attach="fog" args={[bgHex, 7.5, 19]} />

      {/* Balanced Studio Key, Fill & Rim Lighting */}
      <ambientLight intensity={isDark ? 0.35 : 0.75} />
      <directionalLight
        position={[5, 6, 6]}
        intensity={isDark ? 1.85 : 2.2}
        color={isDark ? '#fff4ee' : '#ffffff'}
      />
      <directionalLight
        position={[-6, -3, -4]}
        intensity={isDark ? 1.15 : 0.85}
        color="#5b8cff"
      />

      {/* Procedural Studio Lightbox Reflections (No External HDR Fetch) */}
      <Environment resolution={256} frames={1}>
        <group rotation={[-Math.PI / 3, 0, 1]}>
          <Lightformer
            form="rect"
            intensity={isDark ? 3.2 : 2.6}
            position={[0, 5, -4]}
            scale={[10, 2.5, 1]}
            color="#ffffff"
          />
          <Lightformer
            form="ring"
            intensity={isDark ? 4.2 : 2.2}
            position={[5, 2, 3]}
            scale={4}
            color="#ff5a36"
          />
          <Lightformer
            form="rect"
            intensity={isDark ? 2.4 : 1.8}
            position={[-6, -2, 2]}
            scale={[8, 3, 1]}
            color="#4f7cff"
          />
          <Lightformer
            form="circle"
            intensity={1.8}
            position={[0, -5, 4]}
            scale={5}
            color={isDark ? '#2a2d3a' : '#ffffff'}
          />
        </group>
      </Environment>

      {/* Centerpiece Scroll-Reactive Optical Core */}
      <OpticalCoreSculpture
        isDark={isDark}
        isMobile={isMobile}
        pointerRef={pointerRef}
        route={route}
      />

      {/* Floating 3D Bokeh Depth Particles */}
      <BokehDustField
        isDark={isDark}
        isMobile={isMobile}
        pointerRef={pointerRef}
      />
    </>
  )
}
