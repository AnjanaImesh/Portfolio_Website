'use client'

import { useEffect } from 'react'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger)
}

/**
 * Smoothly scrolls to a selector, DOM element, or numeric Y offset using Lenis when active.
 */
export function scrollToTarget(target, options = {}) {
  if (typeof window === 'undefined') return
  const lenis = window.__lenis

  if (lenis) {
    lenis.scrollTo(target, {
      offset: options.offset ?? -72,
      duration: options.immediate ? 0 : (options.duration ?? 1.25),
      immediate: Boolean(options.immediate),
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    })
    return
  }

  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: options.immediate ? 'auto' : 'smooth' })
  } else {
    const el = typeof target === 'string' ? document.querySelector(target) : target
    if (el) {
      el.scrollIntoView({ behavior: options.immediate ? 'auto' : 'smooth' })
    }
  }
}

/**
 * Initializes Lenis inertial smooth scrolling, binds it to GSAP's ticker & ScrollTrigger,
 * and streams normalized scroll progress & velocity to the 3D Three.js scene.
 */
export function useSmoothScroll() {
  useEffect(() => {
    if (typeof window === 'undefined') return

    window.__scrollProgress = 0
    window.__scrollVelocity = 0

    const updateNativeScrollMetrics = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      window.__scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll))
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) {
      window.addEventListener('scroll', updateNativeScrollMetrics, { passive: true })
      updateNativeScrollMetrics()
      return () => window.removeEventListener('scroll', updateNativeScrollMetrics)
    }

    const lenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 0.92,
      touchMultiplier: 1.55,
      infinite: false,
    })

    window.__lenis = lenis

    const onLenisScroll = (e) => {
      window.__scrollProgress = typeof e.progress === 'number' ? e.progress : 0
      window.__scrollVelocity = typeof e.velocity === 'number' ? e.velocity : 0
      ScrollTrigger.update()
    }

    lenis.on('scroll', onLenisScroll)

    const rafCallback = (time) => {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(rafCallback)
    gsap.ticker.lagSmoothing(0)

    const refreshTimer = setTimeout(() => {
      updateNativeScrollMetrics()
      ScrollTrigger.refresh()
    }, 280)

    return () => {
      clearTimeout(refreshTimer)
      gsap.ticker.remove(rafCallback)
      lenis.off('scroll', onLenisScroll)
      lenis.destroy()
      if (window.__lenis === lenis) {
        delete window.__lenis
      }
    }
  }, [])
}
