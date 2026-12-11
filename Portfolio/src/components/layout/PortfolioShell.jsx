'use client'

import React, { useRef, useEffect, useState, useCallback, useMemo } from 'react'
import dynamic from 'next/dynamic'
import { usePathname, useRouter } from 'next/navigation'
import { useTheme } from '../../hooks/useTheme.js'
import { useSmoothScroll, scrollToTarget } from '../../hooks/useSmoothScroll.js'
import { useGsapAnimations } from '../../hooks/useGsapAnimations.js'
import { NavigationProvider } from '../../context/NavigationContext.jsx'

import Navbar from '../common/Navbar.jsx'
import Footer from '../common/Footer.jsx'
import Preloader from '../common/Preloader.jsx'
import CustomCursor from '../common/CustomCursor.jsx'
import ScrollProgressBar from '../common/ScrollProgressBar.jsx'
import PageTransition from '../common/PageTransition.jsx'
import ScrollChapterHUD from '../common/ScrollChapterHUD.jsx'
import Floating3DCharacter from '../common/Floating3DCharacter.jsx'

// Load Three.js WebGL 3D scene client-side only for zero SSR overhead
const ExperienceCanvas = dynamic(() => import('../three/ExperienceCanvas.jsx'), {
  ssr: false,
})

function pathnameToRouteId(pathname) {
  if (!pathname || pathname === '/') return 'home'
  if (pathname.startsWith('/work')) return 'work'
  if (pathname.startsWith('/photography/moonory')) return 'moonory'
  if (pathname.startsWith('/photography')) return 'photography'
  if (pathname.startsWith('/about')) return 'about'
  if (pathname.startsWith('/contact')) return 'contact'
  return 'home'
}

export default function PortfolioShell({ children }) {
  const pathname = usePathname() || '/'
  const router = useRouter()
  const { theme, toggleTheme } = useTheme()
  const mainRef = useRef(null)
  const transitionRef = useRef(null)
  const [introReady, setIntroReady] = useState(false)

  // Live Dual-Discipline Mode: 'engineering' | 'photography'
  const [heroMode, setHeroMode] = useState('engineering')
  const [scrollMode, setScrollMode] = useState(null)

  const currentRoute = pathnameToRouteId(pathname)
  const isPhotoRoute = currentRoute === 'photography' || currentRoute === 'moonory'
  const activeMode = isPhotoRoute ? 'photography' : (scrollMode || heroMode)

  // Keep Three.js WebGL scene synced with active discipline mode without re-rendering Canvas
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.__portfolioMode = activeMode
    }
  }, [activeMode])

  // Auto-switch 3D world & UI accent between Code World and Camera World as user scrolls Home
  useEffect(() => {
    if (typeof window === 'undefined') return
    if (pathname !== '/') {
      setScrollMode(null)
      return
    }

    const detectSectionMode = () => {
      const y = window.scrollY
      const heroEl = document.getElementById('top')
      const visualEl = document.getElementById('visual-practice')

      // While in Hero zone, respect user's interactive Hero switcher
      if (heroEl && y < heroEl.offsetHeight * 0.55) {
        setScrollMode(null)
        return
      }

      if (visualEl) {
        const rect = visualEl.getBoundingClientRect()
        const vh = window.innerHeight
        const inVisualZone = rect.top < vh * 0.62 && rect.bottom > vh * 0.25
        setScrollMode(inVisualZone ? 'photography' : 'engineering')
        return
      }

      setScrollMode('engineering')
    }

    detectSectionMode()
    window.addEventListener('scroll', detectSectionMode, { passive: true })
    return () => window.removeEventListener('scroll', detectSectionMode)
  }, [pathname])

  // Inertial Lenis Smooth Scroll synced with GSAP + 3D Three.js Scene
  useSmoothScroll()

  // Studio-grade GSAP scroll choreography & magnetic physics
  useGsapAnimations(mainRef, [pathname, introReady], { introReady })

  // Animated Next.js route navigation via GSAP curtain transition
  const handleAnimatedNavigate = useCallback(
    (path) => {
      const targetPath = path.startsWith('/') ? path : `/${path}`
      if (pathname === targetPath) {
        scrollToTarget(0, { duration: 1.2 })
        return
      }

      if (transitionRef.current) {
        transitionRef.current.transitionTo(targetPath, () => {
          router.push(targetPath)
          if (window.__lenis) {
            window.__lenis.scrollTo(0, { immediate: true })
          } else {
            window.scrollTo({ top: 0, behavior: 'auto' })
          }
          window.__scrollProgress = 0
        })
      } else {
        router.push(targetPath)
      }
    },
    [pathname, router]
  )

  const handleIntroComplete = useCallback(() => {
    setIntroReady(true)
  }, [])

  const setManualMode = useCallback((mode) => {
    setHeroMode(mode)
    setScrollMode(null)
  }, [])

  // Handle hash scrolling via Lenis on route load
  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.hash) {
      const hashTarget = window.location.hash
      const timer = setTimeout(() => {
        scrollToTarget(hashTarget, { offset: -76 })
      }, 180)
      return () => clearTimeout(timer)
    }
  }, [pathname])

  const navContextValue = useMemo(
    () => ({
      navigate: handleAnimatedNavigate,
      pathname,
      theme,
      activeMode,
      setManualMode,
    }),
    [handleAnimatedNavigate, pathname, theme, activeMode, setManualMode]
  )

  return (
    <NavigationProvider value={navContextValue}>
      {/* Fixed Full-Viewport Interactive Dual-World 3D WebGL Stage */}
      <ExperienceCanvas theme={theme} route={pathname} />

      {/* Floating Full-Body Transparent 3D Character Companion (Above WebGL, Below Frosted Glass) */}
      <Floating3DCharacter activeMode={activeMode} pathname={pathname} />

      {/* Studio Intro Preloader Curtain */}
      <Preloader onComplete={handleIntroComplete} />

      {/* GSAP Route Transition Curtain */}
      <PageTransition ref={transitionRef} />

      {/* Top Scroll Progress Rail */}
      <ScrollProgressBar routeKey={pathname} />

      {/* Desktop Right-Edge 3D Scroll Chapter & Live Mode Telemetry HUD */}
      <ScrollChapterHUD visible={pathname === '/'} activeMode={activeMode} />

      {/* Desktop Contextual Magnetic Cursor */}
      <CustomCursor />

      {/* Subtle Analog Film Grain Overlay */}
      <div className="editorial-grain" aria-hidden="true" />

      {/* Global Smart Navbar */}
      <Navbar
        currentRoute={currentRoute}
        onNavigate={handleAnimatedNavigate}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {/* Scrollable Glass-Editorial Foreground Content Layer */}
      <main ref={mainRef} className="portfolio-foreground" data-mode={activeMode}>
        {children}
        <Footer onNavigate={handleAnimatedNavigate} />
      </main>
    </NavigationProvider>
  )
}
