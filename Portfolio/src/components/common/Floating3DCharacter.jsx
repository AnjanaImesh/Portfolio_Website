'use client'

import React, { useEffect, useRef, useState } from 'react'

/**
 * Full-Body Background-Removed Floating 3D Character Companion — Unified Desktop + Mobile!
 * - Desktop (>= 980px): Stands full-scale on Hero right stage, glides behind glass cards across
 *   Capabilities/Work/Career, and locks into Photography left stage with shutter flash.
 * - Mobile/Tablet (< 980px): Stands centered inside Hero top stage, then smoothly glides &
 *   walks down with you as a sleek compact corner companion across Capabilities/Work/Career,
 *   and glides back to full center-stage inside Behind the Camera to morph into Photographer mode!
 * Zero layout thrashing: DOM positions are measured ONLY on scroll/resize events, never in rAF.
 */
export default function Floating3DCharacter({ activeMode = 'engineering', pathname = '/' }) {
  const stageRef = useRef(null)
  const figureRef = useRef(null)
  const shadowRef = useRef(null)
  const [flashActive, setFlashActive] = useState(false)
  const prevModeRef = useRef(activeMode)

  const isPhoto = activeMode === 'photography'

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
    let targetState = { x: 0, y: 0, scale: 1, zIndex: 1 }
    let curPxX = 0
    let curPxY = 0
    let curScale = 1
    let curTiltZ = 0
    let walkPhase = 0
    let walkAmp = 0
    let pointerX = 0
    let pointerY = 0
    let curMouseX = 0
    let curMouseY = 0
    let halfWidth = window.innerWidth / 2
    let lastScrollY = window.scrollY
    let nativeScrollVel = 0

    const computeStageTarget = () => {
      const vw = window.innerWidth
      const vh = window.innerHeight
      halfWidth = vw / 2
      const halfH = vh / 2
      const isMobile = vw < 980

      // Compute native scroll velocity for touch/mobile where Lenis is inactive
      const dyScroll = window.scrollY - lastScrollY
      lastScrollY = window.scrollY
      if (Math.abs(dyScroll) > 0.5) {
        nativeScrollVel = Math.max(-45, Math.min(45, dyScroll * 0.65))
      }

      // ── MOBILE / TABLET (< 980px) SCROLL JOURNEY ────────────────
      if (isMobile) {
        if (pathname !== '/') {
          targetState = { x: vw * 0.33, y: vh * 0.31, scale: 0.44, zIndex: 1 }
          return
        }

        // 1. Photography Section — Glide to full center-stage inside open visual space!
        const visualSpace = document.querySelector('.visual-open-character-space')
        if (visualSpace) {
          const sr = visualSpace.getBoundingClientRect()
          if (sr.top < vh * 0.72 && sr.bottom > vh * 0.14) {
            const cy = sr.top + sr.height * 0.46 - halfH
            targetState = { x: 0, y: cy, scale: 0.9, zIndex: 3 }
            return
          }
        }

        // 2. Hero Section — Lock cleanly inside top open Hero stage!
        const heroSpace = document.querySelector('.hero-open-character-space')
        if (heroSpace) {
          const sr = heroSpace.getBoundingClientRect()
          if (sr.bottom > vh * 0.2) {
            const cy = sr.top + sr.height * 0.46 - halfH
            targetState = { x: 0, y: cy, scale: 0.92, zIndex: 3 }
            return
          }
        }

        // 3. Selected Work — Glide to compact bottom-left floating companion
        const workEl = document.getElementById('work')
        if (workEl) {
          const wr = workEl.getBoundingClientRect()
          if (wr.top < vh * 0.65 && wr.bottom > vh * 0.2) {
            targetState = { x: -vw * 0.32, y: vh * 0.3, scale: 0.45, zIndex: 4 }
            return
          }
        }

        // 4. Capabilities / Career / Footer — Compact bottom-right floating companion
        targetState = { x: vw * 0.32, y: vh * 0.3, scale: 0.45, zIndex: 4 }
        return
      }

      // ── DESKTOP (>= 980px) SCROLL JOURNEY ───────────────────────
      if (pathname !== '/') {
        targetState = { x: Math.min(460, vw * 0.34), y: 18, scale: 0.86, zIndex: 1 }
        return
      }

      const visualEl = document.getElementById('visual-practice')
      if (visualEl) {
        const vr = visualEl.getBoundingClientRect()
        if (vr.top < vh * 0.65 && vr.bottom > vh * 0.22) {
          const visualSpace = document.querySelector('.visual-open-character-space')
          if (visualSpace) {
            const sr = visualSpace.getBoundingClientRect()
            if (sr.width > 0) {
              targetState = {
                x: sr.left + sr.width / 2 - halfWidth,
                y: Math.max(-45, Math.min(45, sr.top + sr.height * 0.46 - halfH)),
                scale: 1.0,
                zIndex: 1,
              }
              return
            }
          }
          targetState = { x: -Math.min(340, vw * 0.24), y: 12, scale: 1.0, zIndex: 1 }
          return
        }
      }

      const heroEl = document.getElementById('top')
      if (heroEl) {
        const hr = heroEl.getBoundingClientRect()
        if (hr.bottom > vh * 0.42) {
          const heroSpace = document.querySelector('.hero-open-character-space')
          if (heroSpace) {
            const sr = heroSpace.getBoundingClientRect()
            if (sr.width > 0) {
              targetState = {
                x: sr.left + sr.width / 2 - halfWidth,
                y: Math.max(-35, Math.min(40, sr.top + sr.height * 0.46 - halfH)),
                scale: 1.02,
                zIndex: 1,
              }
              return
            }
          }
          targetState = { x: Math.min(340, vw * 0.24), y: 10, scale: 1.02, zIndex: 1 }
          return
        }
      }

      const capEl = document.getElementById('capabilities')
      if (capEl) {
        const cr = capEl.getBoundingClientRect()
        if (cr.top < vh * 0.65 && cr.bottom > vh * 0.25) {
          targetState = { x: -Math.min(460, vw * 0.34), y: 22, scale: 0.84, zIndex: 1 }
          return
        }
      }

      const workEl = document.getElementById('work')
      if (workEl) {
        const wr = workEl.getBoundingClientRect()
        if (wr.top < vh * 0.65 && wr.bottom > vh * 0.25) {
          targetState = { x: Math.min(460, vw * 0.34), y: 20, scale: 0.85, zIndex: 1 }
          return
        }
      }

      const expEl = document.getElementById('experience')
      if (expEl) {
        const er = expEl.getBoundingClientRect()
        if (er.top < vh * 0.65 && er.bottom > vh * 0.28) {
          targetState = { x: Math.min(450, vw * 0.33), y: 20, scale: 0.86, zIndex: 1 }
          return
        }
      }

      targetState = { x: Math.min(420, vw * 0.31), y: 16, scale: 0.92, zIndex: 1 }
    }

    computeStageTarget()
    curPxX = targetState.x
    curPxY = targetState.y
    curScale = targetState.scale

    const onPointerMove = (e) => {
      if (window.innerWidth < 980) return
      pointerX = (e.clientX / window.innerWidth) * 2 - 1
      pointerY = (e.clientY / window.innerHeight) * 2 - 1
    }

    window.addEventListener('scroll', computeStageTarget, { passive: true })
    window.addEventListener('resize', computeStageTarget, { passive: true })
    window.addEventListener('pointermove', onPointerMove, { passive: true })

    let lastTime = performance.now()

    const tick = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now
      const t = now * 0.001

      // Decay native mobile scroll velocity smoothly
      nativeScrollVel *= Math.exp(-dt * 8)

      const lenisVel = window.__scrollVelocity || 0
      const absVel = Math.min(Math.max(Math.abs(lenisVel), Math.abs(nativeScrollVel)), 45)

      const lerpFactor = 1 - Math.exp(-dt * 6.0)
      const prevX = curPxX
      curPxX += (targetState.x - curPxX) * lerpFactor
      curPxY += (targetState.y - curPxY) * lerpFactor
      curScale += (targetState.scale - curScale) * lerpFactor

      window.__characterTargetNDCX = curPxX / Math.max(1, halfWidth)

      curMouseX += (pointerX - curMouseX) * (1 - Math.exp(-dt * 6))
      curMouseY += (pointerY - curMouseY) * (1 - Math.exp(-dt * 6))

      const horizPxSpeed = Math.abs(curPxX - prevX) / Math.max(dt, 0.008)
      const targetAmp = Math.min(1, Math.max(absVel / 12, horizPxSpeed / 440))
      walkAmp += (targetAmp - walkAmp) * (1 - Math.exp(-dt * 7))

      if (walkAmp > 0.02) {
        walkPhase += dt * (6.5 + walkAmp * 7.5)
      }

      const travelDir = curPxX - prevX
      const desiredTilt = Math.max(-6, Math.min(6, travelDir * 0.16)) * walkAmp
      curTiltZ += (desiredTilt - curTiltZ) * (1 - Math.exp(-dt * 8))

      const strideBobPx = Math.abs(Math.sin(walkPhase)) * 10 * walkAmp
      const idleBreathPx = Math.sin(t * 2.1) * 4 * (1 - walkAmp * 0.6)

      if (stageRef.current) {
        stageRef.current.style.zIndex = String(targetState.zIndex)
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
      window.removeEventListener('scroll', computeStageTarget)
      window.removeEventListener('resize', computeStageTarget)
      window.removeEventListener('pointermove', onPointerMove)
    }
  }, [pathname])

  return (
    <div
      ref={stageRef}
      className={`floating-3d-companion is-${activeMode}`}
      aria-hidden="true"
    >
      <div className="floating-companion-aura" />

      <div ref={shadowRef} className="floating-companion-ground">
        <div className="floating-companion-ring" />
        <div className="floating-companion-shadow" />
      </div>

      <div ref={figureRef} className="floating-companion-figure">
        <picture className={`companion-pose${!isPhoto ? ' is-active' : ''}`}>
          <source srcSet="/images/anjana-3d-code.webp" type="image/webp" />
          <img
            src="/images/anjana-3d-code.png"
            alt=""
            width="680"
            height="906"
            className="companion-cutout-img"
            decoding="async"
          />
        </picture>

        <picture className={`companion-pose${isPhoto ? ' is-active' : ''}`}>
          <source srcSet="/images/anjana-3d-photo.webp" type="image/webp" />
          <img
            src="/images/anjana-3d-photo.png"
            alt=""
            width="680"
            height="906"
            className="companion-cutout-img"
            decoding="async"
          />
        </picture>

        {flashActive && <div className="companion-shutter-flare" />}
      </div>
    </div>
  )
}
