'use client'

import React, { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'

export default function Preloader({ onComplete }) {
  const overlayRef = useRef(null)
  const counterRef = useRef(null)
  const barRef = useRef(null)
  const brandRef = useRef(null)
  const subRef = useRef(null)
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const alreadyPlayed = sessionStorage.getItem('portfolio_intro_played') === '1'

    if (prefersReducedMotion || alreadyPlayed) {
      setDone(true)
      onComplete?.()
      return
    }

    // Temporarily pause Lenis during intro curtain
    window.__lenis?.stop()
    document.body.style.overflow = 'hidden'

    const progress = { value: 0 }

    const tl = gsap.timeline({
      onComplete: () => {
        sessionStorage.setItem('portfolio_intro_played', '1')
        document.body.style.overflow = ''
        window.__lenis?.start()
        setDone(true)
      },
    })

    // Reveal brand & tagline cleanly
    tl.fromTo(
      [brandRef.current, subRef.current],
      { yPercent: 110, opacity: 0 },
      {
        yPercent: 0,
        opacity: 1,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power4.out',
      }
    )

    // Smoothly ramp counter 0 -> 100 and fill hairline bar
    tl.to(
      progress,
      {
        value: 100,
        duration: 0.95,
        ease: 'power2.inOut',
        onUpdate: () => {
          const val = Math.round(progress.value)
          if (counterRef.current) {
            counterRef.current.textContent = String(val).padStart(2, '0')
          }
          if (barRef.current) {
            barRef.current.style.transform = `scaleX(${progress.value / 100})`
          }
        },
      },
      '-=0.35'
    )

    // Subtle lift of inner text right before curtain exit
    tl.to(
      [brandRef.current, subRef.current, counterRef.current],
      {
        yPercent: -60,
        opacity: 0,
        duration: 0.4,
        stagger: 0.04,
        ease: 'power3.in',
      },
      '+=0.08'
    )

    // Notify hero to begin right as curtain starts lifting
    tl.call(() => {
      onComplete?.()
    }, [], '-=0.12')

    // Studio-grade curtain wipe upward
    tl.to(
      overlayRef.current,
      {
        yPercent: -100,
        duration: 0.85,
        ease: 'power4.inOut',
      },
      '-=0.1'
    )

    return () => {
      tl.kill()
      document.body.style.overflow = ''
      window.__lenis?.start()
    }
  }, [onComplete])

  if (done) return null

  return (
    <div
      ref={overlayRef}
      className="site-preloader"
      aria-hidden="true"
    >
      <div className="preloader-inner">
        <div className="preloader-top">
          <div className="preloader-mask">
            <span ref={brandRef} className="preloader-brand">
              ANJANA IMESH
            </span>
          </div>
          <div className="preloader-mask">
            <span ref={subRef} className="preloader-sub">
              SOFTWARE ENGINEER × PHOTOGRAPHER
            </span>
          </div>
        </div>

        <div className="preloader-bottom">
          <div className="preloader-bar-track">
            <div ref={barRef} className="preloader-bar-fill" />
          </div>
          <div className="preloader-counter-row">
            <span className="preloader-status">INITIALIZING PORTFOLIO</span>
            <span className="preloader-counter">
              <span ref={counterRef}>00</span>
              <span className="preloader-pct">%</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
