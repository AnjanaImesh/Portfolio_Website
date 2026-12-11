'use client'

import React, { Component, Suspense, useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import StudioScene from './StudioScene.jsx'

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(err) {
    console.warn('WebGL fallback triggered:', err)
  }

  render() {
    if (this.state.hasError) {
      return <div className="webgl-fallback-glow" aria-hidden="true" />
    }
    return this.props.children
  }
}

export default function ExperienceCanvas({ theme, route }) {
  const pointerRef = useRef({ x: 0, y: 0 })
  const [mounted, setMounted] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    setMounted(true)

    const mqMobile = window.matchMedia('(max-width: 820px)')
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)')

    setIsMobile(mqMobile.matches)
    setReducedMotion(mqReduced.matches)

    const onMobileChange = (e) => setIsMobile(e.matches)
    const onReducedChange = (e) => setReducedMotion(e.matches)

    mqMobile.addEventListener?.('change', onMobileChange)
    mqReduced.addEventListener?.('change', onReducedChange)

    const onPointerMove = (e) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointerRef.current.y = -((e.clientY / window.innerHeight) * 2 - 1)
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })

    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      mqMobile.removeEventListener?.('change', onMobileChange)
      mqReduced.removeEventListener?.('change', onReducedChange)
    }
  }, [])

  if (!mounted || reducedMotion) {
    return <div className="webgl-fallback-glow" aria-hidden="true" />
  }

  const isDark = theme === 'dark'

  return (
    <div className="webgl-canvas-stage" aria-hidden="true">
      <WebGLErrorBoundary>
        <Canvas
          dpr={isMobile ? [1, 1.35] : [1, 1.75]}
          camera={{ position: [0, 0, 7.2], fov: 42, near: 0.1, far: 45 }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            alpha: false,
          }}
        >
          <Suspense fallback={null}>
            <StudioScene
              isDark={isDark}
              isMobile={isMobile}
              pointerRef={pointerRef}
              route={route}
            />
          </Suspense>
        </Canvas>
      </WebGLErrorBoundary>
      {/* Subtle Vignette Gradient for High Text Readability Over 3D Scene */}
      <div className="webgl-readability-vignette" />
    </div>
  )
}
