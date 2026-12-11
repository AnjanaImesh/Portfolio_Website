'use client'

import React, { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'

function createBokehTexture() {
  if (typeof document === 'undefined') return null
  const size = 48
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)')
  grad.addColorStop(0.35, 'rgba(255, 255, 255, 0.72)')
  grad.addColorStop(0.7, 'rgba(255, 255, 255, 0.16)')
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)')

  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)

  const texture = new THREE.CanvasTexture(canvas)
  texture.needsUpdate = true
  return texture
}

function BokehDustField({ isDark, pointerRef }) {
  const pointsRef = useRef(null)
  const matRef = useRef(null)
  const count = 260

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const col = new Float32Array(count * 3)

    const cPrimary = new THREE.Color(isDark ? '#ffffff' : '#64748b')
    const cAccent = new THREE.Color('#ff5a36')
    const cCode = new THREE.Color(isDark ? '#60a5fa' : '#3b82f6')

    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      const radius = 3.8 + Math.random() * 11
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)

      pos[i3] = radius * Math.sin(phi) * Math.cos(theta)
      pos[i3 + 1] = (Math.random() - 0.5) * 14
      pos[i3 + 2] = (Math.random() - 0.5) * 9 - 3.2

      const pick = Math.random()
      const chosen = pick > 0.76 ? cAccent : pick > 0.5 ? cCode : cPrimary
      col[i3] = chosen.r
      col[i3 + 1] = chosen.g
      col[i3 + 2] = chosen.b
    }

    return { positions: pos, colors: col }
  }, [count, isDark])

  const sprite = useMemo(() => createBokehTexture(), [])
  const tintCode = useMemo(() => new THREE.Color('#dceeff'), [])
  const tintPhoto = useMemo(() => new THREE.Color('#ffe5cf'), [])

  useFrame((_, delta) => {
    if (!pointsRef.current) return
    const dt = Math.min(delta, 0.05)
    const scrollProgress = window.__scrollProgress || 0
    const scrollVelocity = window.__scrollVelocity || 0
    const isPhoto = window.__portfolioMode === 'photography'

    pointsRef.current.rotation.y += dt * (0.025 + Math.min(Math.abs(scrollVelocity) * 0.002, 0.16))
    pointsRef.current.rotation.x = THREE.MathUtils.lerp(
      pointsRef.current.rotation.x,
      pointerRef.current.y * 0.08 + scrollProgress * 0.35,
      dt * 2.5
    )

    if (matRef.current) {
      matRef.current.color.lerp(isPhoto ? tintPhoto : tintCode, dt * 3)
      matRef.current.size = THREE.MathUtils.lerp(
        matRef.current.size,
        isPhoto ? 0.2 : 0.13,
        dt * 3
      )
    }
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        ref={matRef}
        size={0.13}
        map={sprite || undefined}
        vertexColors
        transparent
        opacity={isDark ? 0.58 : 0.3}
        depthWrite={false}
        blending={isDark ? THREE.AdditiveBlending : THREE.NormalBlending}
        sizeAttenuation
      />
    </points>
  )
}

/**
 * Lightweight, zero-PMREM Dual-World 3D Architectural Rings orbiting directly behind
 * the floating full-body 3D character. Zero heavy cube-map shaders = instant startup!
 */
function DualWorldStageRings({ isDark, pointerRef }) {
  const rigRef = useRef(null)
  const codeGroupRef = useRef(null)
  const lensGroupRef = useRef(null)
  const blendRef = useRef(0)

  const bladeAngles = useMemo(
    () => Array.from({ length: 8 }, (_, idx) => (idx / 8) * Math.PI * 2),
    []
  )

  const { viewport } = useThree()

  useFrame((state, delta) => {
    if (!rigRef.current) return
    const dt = Math.min(delta, 0.05)
    const elapsed = state.clock.getElapsedTime()
    const p = window.__scrollProgress || 0
    const isPhoto = window.__portfolioMode === 'photography'

    blendRef.current = THREE.MathUtils.lerp(blendRef.current, isPhoto ? 1 : 0, dt * 3.2)
    const b = blendRef.current

    const isMobileScreen = typeof window !== 'undefined' && window.innerWidth < 980
    const ndcX = isMobileScreen
      ? 0
      : (typeof window.__characterTargetNDCX === 'number' ? window.__characterTargetNDCX : 0.44)
    const targetX = ndcX * (viewport.width * 0.67)

    rigRef.current.position.x = THREE.MathUtils.lerp(
      rigRef.current.position.x,
      targetX + pointerRef.current.x * 0.28,
      dt * 4.5
    )
    rigRef.current.position.y = THREE.MathUtils.lerp(
      rigRef.current.position.y,
      0.08 + Math.sin(elapsed * 1.2) * 0.1 + pointerRef.current.y * 0.22,
      dt * 3.5
    )

    if (codeGroupRef.current) {
      const sc = Math.max(0.0001, 1 - b)
      codeGroupRef.current.scale.setScalar(sc)
      codeGroupRef.current.visible = sc > 0.02
      codeGroupRef.current.rotation.y = elapsed * 0.22 + p * 2.1
      codeGroupRef.current.rotation.x = Math.sin(elapsed * 0.3) * 0.2
    }

    if (lensGroupRef.current) {
      const sc = Math.max(0.0001, b)
      lensGroupRef.current.scale.setScalar(sc)
      lensGroupRef.current.visible = sc > 0.02
      lensGroupRef.current.rotation.z = elapsed * 0.18 + p * 2.4
      lensGroupRef.current.rotation.y = Math.sin(elapsed * 0.35) * 0.22
    }
  })

  const codeAccent = isDark ? '#3b82f6' : '#2563eb'
  const photoAccent = isDark ? '#ff5a36' : '#ff6b4a'
  const ringTone = isDark ? '#cbd5e1' : '#94a3b8'

  return (
    <group ref={rigRef} position={[2.6, 0.08, -2.5]}>
      {/* Engineering Code Halo & Wireframe Architecture */}
      <group ref={codeGroupRef}>
        <mesh>
          <boxGeometry args={[2.3, 2.3, 2.3]} />
          <meshBasicMaterial
            color={codeAccent}
            wireframe
            transparent
            opacity={isDark ? 0.36 : 0.3}
          />
        </mesh>
        <mesh rotation={[0.55, 0.2, 0]}>
          <torusGeometry args={[2.35, 0.024, 12, 84]} />
          <meshStandardMaterial
            color={codeAccent}
            emissive={codeAccent}
            emissiveIntensity={isDark ? 0.72 : 0.24}
            roughness={0.28}
            metalness={0.45}
          />
        </mesh>
        <mesh rotation={[-0.45, -0.3, 0]}>
          <torusGeometry args={[1.85, 0.015, 12, 72]} />
          <meshStandardMaterial
            color={ringTone}
            roughness={0.3}
            metalness={0.5}
            transparent
            opacity={0.52}
          />
        </mesh>
      </group>

      {/* Photography Prime Lens Halo & Mechanical Aperture Blades */}
      <group ref={lensGroupRef}>
        <mesh>
          <torusGeometry args={[2.35, 0.05, 16, 92]} />
          <meshStandardMaterial
            color={photoAccent}
            emissive={photoAccent}
            emissiveIntensity={isDark ? 0.8 : 0.26}
            roughness={0.28}
            metalness={0.45}
          />
        </mesh>
        <mesh>
          <torusGeometry args={[1.9, 0.018, 12, 72]} />
          <meshStandardMaterial
            color={ringTone}
            roughness={0.25}
            metalness={0.55}
            transparent
            opacity={0.55}
          />
        </mesh>
        {bladeAngles.map((angle, idx) => (
          <mesh
            key={idx}
            position={[Math.cos(angle) * 1.48, Math.sin(angle) * 1.48, 0]}
            rotation={[0, 0, angle + 0.55]}
          >
            <boxGeometry args={[0.85, 0.14, 0.03]} />
            <meshStandardMaterial
              color={isDark ? '#1e222e' : '#d8dde8'}
              roughness={0.35}
              metalness={0.45}
              transparent
              opacity={0.75}
            />
          </mesh>
        ))}
      </group>
    </group>
  )
}

export default function StudioScene({ isDark, pointerRef }) {
  const bgHex = isDark ? '#070709' : '#f7f7f5'

  return (
    <>
      <color attach="background" args={[bgHex]} />
      <fog attach="fog" args={[bgHex, 9, 22]} />

      <ambientLight intensity={isDark ? 0.6 : 0.95} />
      <directionalLight position={[5, 6, 6]} intensity={isDark ? 1.6 : 1.8} color="#fff6ee" />
      <directionalLight position={[-6, -3, -4]} intensity={isDark ? 1.0 : 0.7} color="#4f8cff" />

      <DualWorldStageRings isDark={isDark} pointerRef={pointerRef} />
      <BokehDustField isDark={isDark} pointerRef={pointerRef} />
    </>
  )
}
