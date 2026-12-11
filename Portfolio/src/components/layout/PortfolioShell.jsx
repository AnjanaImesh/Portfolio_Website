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

  const currentRoute = pathnameToRouteId(pathname)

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
    }),
    [handleAnimatedNavigate, pathname, theme]
  )

  return (
    <NavigationProvider value={navContextValue}>
      {/* Fixed Full-Viewport Interactive 3D Three.js WebGL Stage */}
      <ExperienceCanvas theme={theme} route={pathname} />

      {/* Studio Intro Preloader Curtain */}
      <Preloader onComplete={handleIntroComplete} />

      {/* GSAP Route Transition Curtain */}
      <PageTransition ref={transitionRef} />

      {/* Top Scroll Progress Rail */}
      <ScrollProgressBar routeKey={pathname} />

      {/* Desktop Right-Edge 3D Scroll Chapter Telemetry HUD */}
      <ScrollChapterHUD visible={pathname === '/'} />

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
      <main ref={mainRef} className="portfolio-foreground">
        {children}
        <Footer onNavigate={handleAnimatedNavigate} />
      </main>
    </NavigationProvider>
  )
}
