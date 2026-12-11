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
 * Initializes Lenis inertial smooth scrolling on fine-pointer desktop devices while
 * preserving 100% native touch scrolling on mobile/tablet and DevTools touch emulation.
 */
export function useSmoothScroll() {
  useEffect(() => {
    if (typeof window === 'undefined') return

    // Always clear any stale scroll lock left over from HMR or modal unmount
    document.body.style.overflow = ''
    document.documentElement.style.overflow = ''
    document.documentElement.classList.remove('lenis-stopped')

    window.__scrollProgress = 0
    window.__scrollVelocity = 0

    const updateNativeScrollMetrics = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      window.__scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll))
    }

    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const mqCoarse = window.matchMedia('(pointer: coarse)')

    let lenis = null
    let rafCallback = null
    let refreshTimer = null

    const stopLenis = () => {
      if (refreshTimer) {
        clearTimeout(refreshTimer)
        refreshTimer = null
      }
      if (rafCallback) {
        gsap.ticker.remove(rafCallback)
        rafCallback = null
      }
      if (lenis) {
        lenis.destroy()
        if (window.__lenis === lenis) {
          delete window.__lenis
        }
        lenis = null
      }
      document.documentElement.classList.remove('lenis', 'lenis-smooth', 'lenis-stopped')
    }

    const setupScrollEngine = () => {
      stopLenis()

      if (mqReduced.matches || mqCoarse.matches || window.innerWidth < 980) {
        window.addEventListener('scroll', updateNativeScrollMetrics, { passive: true })
        updateNativeScrollMetrics()
        return
      }

      window.removeEventListener('scroll', updateNativeScrollMetrics)

      lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        syncTouch: false,
        wheelMultiplier: 0.92,
        infinite: false,
      })

      window.__lenis = lenis

      lenis.on('scroll', (e) => {
        window.__scrollProgress = typeof e.progress === 'number' ? e.progress : 0
        window.__scrollVelocity = typeof e.velocity === 'number' ? e.velocity : 0
        ScrollTrigger.update()
      })

      rafCallback = (time) => {
        lenis?.raf(time * 1000)
      }
      gsap.ticker.add(rafCallback)
      gsap.ticker.lagSmoothing(0)

      refreshTimer = setTimeout(() => {
        updateNativeScrollMetrics()
        ScrollTrigger.refresh()
      }, 260)
    }

    setupScrollEngine()

    const onMediaChange = () => setupScrollEngine()
    mqCoarse.addEventListener?.('change', onMediaChange)
    mqReduced.addEventListener?.('change', onMediaChange)

    return () => {
      mqCoarse.removeEventListener?.('change', onMediaChange)
      mqReduced.removeEventListener?.('change', onMediaChange)
      window.removeEventListener('scroll', updateNativeScrollMetrics)
      stopLenis()
    }
  }, [])
}
