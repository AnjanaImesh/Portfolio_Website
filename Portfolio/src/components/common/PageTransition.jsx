'use client'

import React, { forwardRef, useImperativeHandle, useRef, useState } from 'react'
import { gsap } from 'gsap'

const ROUTE_LABELS = {
  '/': 'OVERVIEW',
  '/work': 'SELECTED WORK',
  '/photography': 'VISUAL ARCHIVE',
  '/photography/moonory': 'MOONORY',
  '/about': 'ABOUT',
  '/contact': 'CONTACT',
}

/**
 * GSAP Curtain Page Transition controller.
 * Exposes `transitionTo(path, onMidpoint)` via ref.
 */
const PageTransition = forwardRef(function PageTransition(_, ref) {
  const curtainRef = useRef(null)
  const labelRef = useRef(null)
  const isAnimatingRef = useRef(false)
  const [label, setLabel] = useState('')

  useImperativeHandle(ref, () => ({
    transitionTo(targetPath, onMidpoint) {
      if (typeof window === 'undefined' || !curtainRef.current) {
        onMidpoint?.()
        return
      }

      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (prefersReducedMotion || isAnimatingRef.current) {
        onMidpoint?.()
        return
      }

      isAnimatingRef.current = true
      const normalized = targetPath.startsWith('/') ? targetPath : `/${targetPath}`
      setLabel(ROUTE_LABELS[normalized] || 'ANJANA IMESH')

      const curtain = curtainRef.current
      const textEl = labelRef.current

      window.__lenis?.stop()

      const tl = gsap.timeline({
        onComplete: () => {
          isAnimatingRef.current = false
          window.__lenis?.start()
          gsap.set(curtain, { pointerEvents: 'none', visibility: 'hidden' })
        },
      })

      tl.set(curtain, {
        visibility: 'visible',
        pointerEvents: 'all',
        yPercent: 100,
      })

      // Wipe curtain smoothly upward to cover viewport
      tl.to(curtain, {
        yPercent: 0,
        duration: 0.48,
        ease: 'power4.inOut',
      })

      if (textEl) {
        tl.fromTo(
          textEl,
          { yPercent: 70, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.28, ease: 'power3.out' },
          '-=0.18'
        )
      }

      // Swap route while viewport is covered
      tl.call(() => {
        onMidpoint?.()
      })

      if (textEl) {
        tl.to(
          textEl,
          { yPercent: -60, opacity: 0, duration: 0.24, ease: 'power2.in' },
          '+=0.08'
        )
      }

      // Reveal new page by lifting curtain away upward
      tl.to(
        curtain,
        {
          yPercent: -100,
          duration: 0.58,
          ease: 'power4.inOut',
        },
        '-=0.1'
      )
    },
  }))

  return (
    <div
      ref={curtainRef}
      className="page-transition-curtain"
      aria-hidden="true"
    >
      <div className="page-transition-label-mask">
        <span ref={labelRef} className="page-transition-label">
          {label}
        </span>
      </div>
    </div>
  )
})

export default PageTransition
