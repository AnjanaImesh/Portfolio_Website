'use client'

import React, { useEffect, useRef, useState } from 'react'

/**
 * Full-Body Background-Removed Floating 3D Character Companion.
 * Dynamically measures the actual DOM open-stage columns (.hero-open-character-space &
 * .visual-open-character-space) so the character AND Three.js 3D rings stay 100% pixel-aligned
 * on every monitor width — standing right on the open Hero right side and gliding squarely
 * into the open Photography left side when you scroll to Behind the Camera!
 */
export default function Floating3DCharacter({ activeMode = 'engineering', pathname = '/' }) {
  const stageRef = useRef(null)
  const figureRef = useRef(null)
  const shadowRef = useRef(null)
  const [flashActive, setFlashActive] = useState(false)
  const prevModeRef = useRef(activeMode)

  const isPhoto = activeMode === 'photography'

  // Trigger a crisp shutter flash moment whenever character switches into Photography mode
  useEffect(() => {
    if (prevModeRef.current !== 'photography' && activeMode === 'photography') {
      const t1 = setTimeout(() => setFlashActive(true), 220)
      const t2 = setTimeout(() => setFlashActive(false), 500)
      prevModeRef.current = activeMode
      return () => {
        clearTimeout(t1)
        clearTimeout(t2)
      }
    }
    prevModeRef.current = activeMode
  }, [activeMode])

  useEffect(() => {
    if (typeof window === 'undefined') return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) return

    let rafId = 0
    let curPxX = window.innerWidth * 0.22 // pixel offset from viewport center
    let curPxY = 12
    let curScale = 1
    let curTiltZ = 0
    let walkPhase = 0
    let walkAmp = 0
    let pointerX = 0
    let pointerY = 0
    let curMouseX = 0
    let curMouseY = 0

    const onPointerMove = (e) => {
      pointerX = (e.clientX / window.innerWidth) * 2 - 1
      pointerY = (e.clientY / window.innerHeight) * 2 - 1
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })

    let lastTime = performance.now()

    /**
     * Computes exact target (px from center X, px from center Y, scale) from actual live DOM sections.
     */
    const getLiveStageTarget = () => {
      const vw = window.innerWidth
      const vh = window.innerHeight
      const halfW = vw / 2
      const halfH = vh / 2

      if (pathname !== '/') {
        return { x: Math.min(460, vw * 0.34), y: 18, scale: 0.86 }
      }

      const heroSpace = document.querySelector('.hero-open-character-space')
      const visualEl = document.getElementById('visual-practice')
      const visualSpace = document.querySelector('.visual-open-character-space')
      const capEl = document.getElementById('capabilities')
      const workEl = document.getElementById('work')
      const expEl = document.getElementById('experience')
      const footerEl = document.getElementById('contact')

      // 1. Visual Practice (Photography) — Lock squarely into the open LEFT stage!
      if (visualEl) {
        const vr = visualEl.getBoundingClientRect()
        if (vr.top < vh * 0.65 && vr.bottom > vh * 0.22) {
          if (visualSpace) {
            const sr = visualSpace.getBoundingClientRect()
            if (sr.width > 0) {
              const cx = sr.left + sr.width / 2 - halfW
              const cy = Math.max(-45, Math.min(45, (sr.top + sr.height * 0.46) - halfH))
              return { x: cx, y: cy, scale: 1.0 }
            }
          }
          return { x: -Math.min(340, vw * 0.24), y: 12, scale: 1.0 }
        }
      }

      // 2. Hero — Lock squarely into the open RIGHT stage!
      const heroEl = document.getElementById('top')
      if (heroEl) {
        const hr = heroEl.getBoundingClientRect()
        if (hr.bottom > vh * 0.42) {
          if (heroSpace) {
            const sr = heroSpace.getBoundingClientRect()
            if (sr.width > 0) {
              const cx = sr.left + sr.width / 2 - halfW
              const cy = Math.max(-35, Math.min(40, (sr.top + sr.height * 0.46) - halfH))
              return { x: cx, y: cy, scale: 1.02 }
            }
          }
          return { x: Math.min(340, vw * 0.24), y: 10, scale: 1.02 }
        }
      }

      // 3. Capabilities — Strides gracefully across to the left margin
      if (capEl) {
        const cr = capEl.getBoundingClientRect()
        if (cr.top < vh * 0.65 && cr.bottom > vh * 0.25) {
          return { x: -Math.min(460, vw * 0.34), y: 22, scale: 0.84 }
        }
      }

      // 4. Selected Work — Glides cleanly to the right margin
      if (workEl) {
        const wr = workEl.getBoundingClientRect()
        if (wr.top < vh * 0.65 && wr.bottom > vh * 0.25) {
          return { x: Math.min(460, vw * 0.34), y: 20, scale: 0.85 }
        }
      }

      // 5. Experience Timeline — Subtle right margin balance
      if (expEl) {
        const er = expEl.getBoundingClientRect()
        if (er.top < vh * 0.65 && er.bottom > vh * 0.28) {
          return { x: Math.min(450, vw * 0.33), y: 20, scale: 0.86 }
        }
      }

      // 6. Footer / Closing CTA — Stands cleanly beside closing CTA
      if (footerEl) {
        return { x: Math.min(420, vw * 0.31), y: 16, scale: 0.92 }
      }

      return { x: Math.min(360, vw * 0.26), y: 14, scale: 0.94 }
    }

    // Initialize immediately at exact Hero column without jump
    const initial = getLiveStageTarget()
    curPxX = initial.x
    curPxY = initial.y
    curScale = initial.scale

    const tick = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now
      const t = now * 0.001

      const rawVel = window.__scrollVelocity || 0
      const absVel = Math.min(Math.abs(rawVel), 45)
      const target = getLiveStageTarget()

      // Smooth damped glide interpolation
      const lerpFactor = 1 - Math.exp(-dt * 5.2)
      const prevX = curPxX
      curPxX += (target.x - curPxX) * lerpFactor
      curPxY += (target.y - curPxY) * lerpFactor
      curScale += (target.scale - curScale) * lerpFactor

      // Stream normalized screen X (-1..+1) to Three.js DualWorldStageRings so rings lock behind character!
      window.__characterTargetNDCX = curPxX / Math.max(1, window.innerWidth / 2)

      curMouseX += (pointerX - curMouseX) * (1 - Math.exp(-dt * 6))
      curMouseY += (pointerY - curMouseY) * (1 - Math.exp(-dt * 6))

      // Stride bounce & natural lean-into-travel while crossing sections
      const horizPxSpeed = Math.abs(curPxX - prevX) / Math.max(dt, 0.008)
      const targetAmp = Math.min(1, Math.max(absVel / 14, horizPxSpeed / 520))
      walkAmp += (targetAmp - walkAmp) * (1 - Math.exp(-dt * 7))

      if (walkAmp > 0.02) {
        walkPhase += dt * (6 + walkAmp * 7)
      }

      const travelDir = curPxX - prevX
      const desiredTilt = Math.max(-5, Math.min(5, travelDir * 0.14)) * walkAmp
      curTiltZ += (desiredTilt - curTiltZ) * (1 - Math.exp(-dt * 8))

      const strideBobPx = Math.abs(Math.sin(walkPhase)) * 10 * walkAmp
      const idleBreathPx = Math.sin(t * 2.1) * 4 * (1 - walkAmp * 0.6)

      if (stageRef.current) {
        stageRef.current.style.transform = `translate3d(calc(-50% + ${curPxX.toFixed(1)}px), calc(-50% + ${curPxY.toFixed(1)}px), 0) scale(${curScale.toFixed(3)})`
      }

      if (figureRef.current) {
        const rotY = (curMouseX * 10).toFixed(2)
        const rotX = (-curMouseY * 5.5).toFixed(2)
        const totalY = (-strideBobPx + idleBreathPx).toFixed(2)
        figureRef.current.style.transform = `perspective(1100px) translate3d(0, ${totalY}px, 0) rotateY(${rotY}deg) rotateX(${rotX}deg) rotateZ(${curTiltZ.toFixed(2)}deg)`
      }

      if (shadowRef.current) {
        const shadowScale = (1 - strideBobPx / 65).toFixed(3)
        shadowRef.current.style.transform = `translateX(-50%) scale(${shadowScale})`
      }

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('pointermove', onPointerMove)
    }
  }, [pathname])

  return (
    <div
      ref={stageRef}
      className={`floating-3d-companion is-${activeMode}`}
      aria-hidden="true"
    >
      {/* Subtle Ambient Aura Behind Character */}
      <div className="floating-companion-aura" />

      {/* Grounded 3D Studio Shadow & Holographic Floor Ring */}
      <div ref={shadowRef} className="floating-companion-ground">
        <div className="floating-companion-ring" />
        <div className="floating-companion-shadow" />
      </div>

      {/* 3D Perspective Animated Transparent Cutout Figures */}
      <div ref={figureRef} className="floating-companion-figure">
        <picture className={`companion-pose${!isPhoto ? ' is-active' : ''}`}>
          <source srcSet="/images/anjana-3d-code.webp" type="image/webp" />
          <img
            src="/images/anjana-3d-code.png"
            alt="Anjana Imesh 3D Software Engineer"
            className="companion-cutout-img"
            loading="eager"
          />
        </picture>

        <picture className={`companion-pose${isPhoto ? ' is-active' : ''}`}>
          <source srcSet="/images/anjana-3d-photo.webp" type="image/webp" />
          <img
            src="/images/anjana-3d-photo.png"
            alt="Anjana Imesh 3D Photographer"
            className="companion-cutout-img"
            loading="eager"
          />
        </picture>

        {/* Crisp Camera Shutter Flash Flare when switching to Photography Pose */}
        {flashActive && <div className="companion-shutter-flare" />}
      </div>
    </div>
  )
}
