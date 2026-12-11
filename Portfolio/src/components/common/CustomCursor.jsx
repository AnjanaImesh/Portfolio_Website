'use client'

import React, { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'

/**
 * Studio-grade GSAP quickTo custom cursor with contextual hover pill labels.
 * Automatically disabled on touch devices and prefers-reduced-motion.
 */
export default function CustomCursor() {
  const dotRef = useRef(null)
  const ringRef = useRef(null)
  const [label, setLabel] = useState('')
  const [cursorState, setCursorState] = useState('default') // 'default' | 'pointer' | 'label'
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return

    const isFinePointer = window.matchMedia('(pointer: fine)').matches
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!isFinePointer || prefersReducedMotion) return

    setEnabled(true)
  }, [])

  useEffect(() => {
    if (!enabled || !dotRef.current || !ringRef.current) return

    const dot = dotRef.current
    const ring = ringRef.current

    // Initial off-screen placement until first pointer move
    gsap.set([dot, ring], { xPercent: -50, yPercent: -50, opacity: 0 })

    const xDot = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power3.out' })
    const yDot = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power3.out' })
    const xRing = gsap.quickTo(ring, 'x', { duration: 0.42, ease: 'power3.out' })
    const yRing = gsap.quickTo(ring, 'y', { duration: 0.42, ease: 'power3.out' })

    let hasMoved = false

    const onMouseMove = (e) => {
      if (!hasMoved) {
        hasMoved = true
        gsap.to([dot, ring], { opacity: 1, duration: 0.3, ease: 'power2.out' })
      }
      xDot(e.clientX)
      yDot(e.clientY)
      xRing(e.clientX)
      yRing(e.clientY)
    }

    const onMouseLeave = () => {
      gsap.to([dot, ring], { opacity: 0, duration: 0.25 })
    }

    const onMouseEnter = () => {
      if (hasMoved) {
        gsap.to([dot, ring], { opacity: 1, duration: 0.25 })
      }
    }

    const onMouseDown = () => {
      gsap.to(ring, { scale: 0.86, duration: 0.16, ease: 'power2.out' })
    }

    const onMouseUp = () => {
      gsap.to(ring, { scale: 1, duration: 0.28, ease: 'back.out(2)' })
    }

    const onPointerOver = (e) => {
      const target = e.target
      if (!target || typeof target.closest !== 'function') return

      const labeledEl = target.closest('[data-cursor]')
      if (labeledEl) {
        const text = labeledEl.getAttribute('data-cursor') || ''
        if (text) {
          setLabel(text)
          setCursorState('label')
          return
        }
      }

      const interactiveEl = target.closest('a, button, [role="button"], input, textarea, select')
      if (interactiveEl) {
        setLabel('')
        setCursorState('pointer')
        return
      }

      setLabel('')
      setCursorState('default')
    }

    window.addEventListener('mousemove', onMouseMove, { passive: true })
    document.addEventListener('mouseleave', onMouseLeave)
    document.addEventListener('mouseenter', onMouseEnter)
    window.addEventListener('mousedown', onMouseDown)
    window.addEventListener('mouseup', onMouseUp)
    document.addEventListener('mouseover', onPointerOver, { passive: true })

    return () => {
      window.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('mouseleave', onMouseLeave)
      document.removeEventListener('mouseenter', onMouseEnter)
      window.removeEventListener('mousedown', onMouseDown)
      window.removeEventListener('mouseup', onMouseUp)
      document.removeEventListener('mouseover', onPointerOver)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <>
      <div
        ref={dotRef}
        className={`custom-cursor-dot is-${cursorState}`}
        aria-hidden="true"
      />
      <div
        ref={ringRef}
        className={`custom-cursor-ring is-${cursorState}`}
        aria-hidden="true"
      >
        {label && <span className="custom-cursor-label">{label}</span>}
      </div>
    </>
  )
}
