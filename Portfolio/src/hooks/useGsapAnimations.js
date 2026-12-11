'use client'

import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger)
}

/**
 * Safely wraps plain-text words in overflow-hidden masks for studio-grade upward text reveals.
 * Returns the inner word spans and tracks original text so cleanup restores clean DOM nodes.
 */
function splitElementWords(el, restoreMap) {
  if (!el || el.children.length > 0) return []
  const rawText = el.textContent
  if (!rawText || !rawText.trim()) return []

  restoreMap.set(el, rawText)

  const words = rawText.trim().split(/\s+/)
  el.textContent = ''

  const innerSpans = []
  words.forEach((word, index) => {
    const mask = document.createElement('span')
    mask.className = 'gsap-word-mask'

    const inner = document.createElement('span')
    inner.className = 'gsap-word'
    inner.textContent = word

    mask.appendChild(inner)
    el.appendChild(mask)

    if (index < words.length - 1) {
      el.appendChild(document.createTextNode(' '))
    }

    innerSpans.push(inner)
  })

  return innerSpans
}

/**
 * Attaches smooth GSAP quickTo magnetic pull on fine-pointer desktop devices.
 */
function attachMagneticHover(elements) {
  if (typeof window === 'undefined') return () => {}
  const isFinePointer = window.matchMedia('(pointer: fine)').matches
  if (!isFinePointer) return () => {}

  const cleanups = []

  elements.forEach((el) => {
    const strength = parseFloat(el.getAttribute('data-magnetic-strength') || '0.26')
    const xTo = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3.out' })

    const onMove = (e) => {
      const rect = el.getBoundingClientRect()
      const relX = (e.clientX - (rect.left + rect.width / 2)) * strength
      const relY = (e.clientY - (rect.top + rect.height / 2)) * strength
      xTo(gsap.utils.clamp(-14, 14, relX))
      yTo(gsap.utils.clamp(-10, 10, relY))
    }

    const onLeave = () => {
      gsap.to(el, {
        x: 0,
        y: 0,
        duration: 0.65,
        ease: 'elastic.out(1, 0.42)',
        overwrite: 'auto',
      })
    }

    el.addEventListener('mousemove', onMove)
    el.addEventListener('mouseleave', onLeave)
    cleanups.push(() => {
      el.removeEventListener('mousemove', onMove)
      el.removeEventListener('mouseleave', onLeave)
      gsap.set(el, { clearProps: 'x,y' })
    })
  })

  return () => cleanups.forEach((fn) => fn())
}

export function useGsapAnimations(containerRef, dependencies = [], options = {}) {
  const { introReady = true } = options

  useEffect(() => {
    if (typeof window === 'undefined' || !containerRef?.current) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) return

    const root = containerRef.current
    const restoreMap = new Map()
    let cleanupMagnetic = () => {}

    const mm = gsap.matchMedia()

    const ctx = gsap.context(() => {
      // ── 1. HERO CHOREOGRAPHY & MASKED SPLIT-TEXT REVEAL ───────────
      const heroShell = root.querySelector('#top .hero-3d-glass-panel, #top .section-shell')
      if (heroShell) {
        const avatarWrap = heroShell.querySelector('.hero-avatar-wrap')
        const avatarBadge = heroShell.querySelector('.hero-avatar-badge')
        const identityItems = heroShell.querySelectorAll('.hero-identity-line')
        const headline = heroShell.querySelector('.display-hero')
        const subheadline = heroShell.querySelector('.subheadline')
        const ctaButtons = heroShell.querySelectorAll('.btn-pill, .btn-pill-subtle')
        const heroVisual = heroShell.querySelector('.hero-split-visual')
        const marquee = heroShell.querySelector('.hero-marquee-wrapper')

        const heroWords = headline ? splitElementWords(headline, restoreMap) : []

        if (introReady) {
          const heroTl = gsap.timeline({
            defaults: { ease: 'power4.out' },
            delay: 0.05,
          })

          heroTl.fromTo(
            heroShell,
            { opacity: 0, y: 26, scale: 0.985 },
            { opacity: 1, y: 0, scale: 1, duration: 0.85 }
          )

          if (avatarWrap) {
            heroTl.fromTo(
              avatarWrap,
              { scale: 0.78, opacity: 0, y: 12 },
              { scale: 1, opacity: 1, y: 0, duration: 0.65, ease: 'back.out(1.6)' },
              '-=0.55'
            )
          }

          if (avatarBadge) {
            heroTl.fromTo(
              avatarBadge,
              { scale: 0.65, opacity: 0, x: -10, rotate: -6 },
              { scale: 1, opacity: 1, x: 0, rotate: 0, duration: 0.55, ease: 'back.out(2)' },
              '-=0.4'
            )
          }

          if (identityItems.length) {
            heroTl.fromTo(
              identityItems,
              { y: 14, opacity: 0 },
              { y: 0, opacity: 1, duration: 0.55, stagger: 0.08, ease: 'power3.out' },
              '-=0.42'
            )
          }

          if (heroWords.length) {
            heroTl.fromTo(
              heroWords,
              { yPercent: 118, rotate: 2.2 },
              {
                yPercent: 0,
                rotate: 0,
                duration: 0.92,
                stagger: 0.042,
                ease: 'power4.out',
              },
              '-=0.42'
            )
          } else if (headline) {
            heroTl.fromTo(
              headline,
              { opacity: 0, y: 24 },
              { opacity: 1, y: 0, duration: 0.75 },
              '-=0.42'
            )
          }

          if (subheadline) {
            heroTl.fromTo(
              subheadline,
              { opacity: 0, y: 18 },
              { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out' },
              '-=0.55'
            )
          }

          if (ctaButtons.length) {
            heroTl.fromTo(
              ctaButtons,
              { opacity: 0, y: 16, scale: 0.96 },
              {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: 0.55,
                stagger: 0.09,
                ease: 'power3.out',
              },
              '-=0.42'
            )
          }

          if (heroVisual) {
            heroTl.fromTo(
              heroVisual,
              { opacity: 0, y: 28, scale: 0.92 },
              {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: 0.9,
                ease: 'power4.out',
              },
              '-=0.72'
            )
          }

          if (marquee) {
            heroTl.fromTo(
              marquee,
              { opacity: 0, y: 12 },
              { opacity: 1, y: 0, duration: 0.65, ease: 'power2.out' },
              '-=0.35'
            )
          }
        } else {
          // Keep hero poised while preloader curtain is visible
          gsap.set(heroShell, { opacity: 0, y: 26, scale: 0.985 })
        }

        // Scroll-scrubbed subtle hero depth recede on desktop
        mm.add('(min-width: 769px)', () => {
          gsap.to(heroShell, {
            scale: 0.965,
            y: 26,
            ease: 'none',
            scrollTrigger: {
              trigger: '#top',
              start: 'top top',
              end: 'bottom top',
              scrub: 0.65,
            },
          })
        })
      }

      // ── 2. MASKED SPLIT-TEXT FOR ALL SECTION HEADINGS ─────────────
      const sectionHeadings = root.querySelectorAll('.display-section')
      sectionHeadings.forEach((heading) => {
        const words = splitElementWords(heading, restoreMap)
        if (!words.length) return

        gsap.fromTo(
          words,
          { yPercent: 115, rotate: 1.8 },
          {
            yPercent: 0,
            rotate: 0,
            duration: 0.85,
            stagger: 0.036,
            ease: 'power4.out',
            scrollTrigger: {
              trigger: heading,
              start: 'top 88%',
              toggleActions: 'play none none none',
            },
          }
        )
      })

      // Pill Tags Soft Pop Reveal
      const pillTags = root.querySelectorAll('.section-pill-tag')
      pillTags.forEach((tag) => {
        gsap.fromTo(
          tag,
          { opacity: 0, y: 12, scale: 0.94 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.55,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: tag,
              start: 'top 90%',
              toggleActions: 'play none none none',
            },
          }
        )
      })

      // ── 3. CAPABILITIES 4-COLUMN STAGGER REVEAL ───────────────────
      const capabilityCols = root.querySelectorAll('.capability-col')
      if (capabilityCols.length) {
        gsap.fromTo(
          capabilityCols,
          { opacity: 0, y: 42 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '#capabilities .capabilities-flat-grid',
              start: 'top 84%',
              toggleActions: 'play none none none',
            },
          }
        )
      }

      // ── 4. SELECTED WORK: ROWS + CLIP-PATH PREVIEW & PARALLAX ─────
      const projectRows = root.querySelectorAll('.project-list-entry')
      if (projectRows.length) {
        gsap.fromTo(
          projectRows,
          { opacity: 0, y: 28, x: -12 },
          {
            opacity: 1,
            y: 0,
            x: 0,
            duration: 0.72,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '#work .work-dual-layout',
              start: 'top 82%',
              toggleActions: 'play none none none',
            },
          }
        )
      }

      const workPreviewFrame = root.querySelector('.work-preview-frame')
      if (workPreviewFrame) {
        gsap.fromTo(
          workPreviewFrame,
          {
            clipPath: 'inset(12% 0% 12% 0% round 20px)',
            opacity: 0,
            scale: 0.96,
          },
          {
            clipPath: 'inset(0% 0% 0% 0% round 20px)',
            opacity: 1,
            scale: 1,
            duration: 0.95,
            ease: 'power4.out',
            scrollTrigger: {
              trigger: workPreviewFrame,
              start: 'top 84%',
              toggleActions: 'play none none none',
            },
          }
        )

        // Subtle scrubbed vertical parallax on desktop preview column
        mm.add('(min-width: 960px)', () => {
          const previewCol = root.querySelector('.work-preview-column')
          if (!previewCol) return
          gsap.fromTo(
            previewCol,
            { y: 24 },
            {
              y: -24,
              ease: 'none',
              scrollTrigger: {
                trigger: '#work',
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.8,
              },
            }
          )
        })
      }

      // ── 5. VISUAL PRACTICES & 3D PHOTOGRAPHER STAGE REVEAL ────────
      const visualCharCol = root.querySelector('.visual-character-col')
      if (visualCharCol) {
        gsap.fromTo(
          visualCharCol,
          { opacity: 0, y: 36, scale: 0.93 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.9,
            ease: 'power4.out',
            scrollTrigger: {
              trigger: visualCharCol,
              start: 'top 84%',
              toggleActions: 'play none none none',
            },
          }
        )
      }

      const practiceRows = root.querySelectorAll('.minimal-practice-row')
      if (practiceRows.length) {
        gsap.fromTo(
          practiceRows,
          { opacity: 0, y: 36 },
          {
            opacity: 1,
            y: 0,
            duration: 0.78,
            stagger: 0.12,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: practiceRows[0].parentElement,
              start: 'top 84%',
              toggleActions: 'play none none none',
            },
          }
        )
      }

      // ── 6. EXPERIENCE TIMELINE STAGGER REVEAL ─────────────────────
      const timelineRows = root.querySelectorAll('.timeline-flat-row')
      if (timelineRows.length) {
        gsap.fromTo(
          timelineRows,
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 0.72,
            stagger: 0.12,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '#experience',
              start: 'top 78%',
              toggleActions: 'play none none none',
            },
          }
        )
      }

      // ── 7. SUBPAGE ARTICLES & MEDIA CLIP-PATH PARALLAX ────────────
      const articles = root.querySelectorAll('article')
      articles.forEach((article) => {
        gsap.fromTo(
          article,
          { opacity: 0, y: 34 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: article,
              start: 'top 86%',
              toggleActions: 'play none none none',
            },
          }
        )

        const mediaImg = article.querySelector('img')
        if (mediaImg) {
          gsap.fromTo(
            mediaImg,
            { scale: 1.09, yPercent: -3 },
            {
              scale: 1.03,
              yPercent: 3,
              ease: 'none',
              scrollTrigger: {
                trigger: article,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.8,
              },
            }
          )
        }
      })

      // ── 8. GENERAL SECTION SHELLS (SUBPAGES) ──────────────────────
      const subpageShells = root.querySelectorAll(
        '.section-shell:not(#top .section-shell):not(footer .section-shell), .section-shell-white'
      )
      subpageShells.forEach((shell) => {
        gsap.fromTo(
          shell,
          { opacity: 0, y: 32, scale: 0.985 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: shell,
              start: 'top 86%',
              toggleActions: 'play none none none',
            },
          }
        )
      })

      // ── 9. FOOTER CLOSING CTA SCRUBBED SCALE-IN ───────────────────
      const footerShell = root.querySelector('footer .section-shell')
      if (footerShell) {
        gsap.fromTo(
          footerShell,
          { scale: 0.94, y: 40, opacity: 0.55 },
          {
            scale: 1,
            y: 0,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: footerShell,
              start: 'top 95%',
              end: 'top 55%',
              scrub: 0.7,
            },
          }
        )

        const footerBadge = footerShell.querySelector('.footer-badge-icon')
        if (footerBadge) {
          gsap.to(footerBadge, {
            y: -6,
            duration: 2.2,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
          })
        }
      }

      // ── 10. MAGNETIC BUTTON PHYSICS ───────────────────────────────
      const magneticEls = document.querySelectorAll('[data-magnetic], .btn-pill, .btn-pill-subtle')
      cleanupMagnetic = attachMagneticHover(magneticEls)
    }, containerRef)

    // Ensure ScrollTrigger positions recalculate cleanly after DOM split
    const rafId = requestAnimationFrame(() => {
      ScrollTrigger.refresh()
    })

    return () => {
      cancelAnimationFrame(rafId)
      cleanupMagnetic()
      ctx.revert()
      mm.revert()
      restoreMap.forEach((originalText, el) => {
        if (el && el.isConnected) {
          el.textContent = originalText
        }
      })
      restoreMap.clear()
    }
  }, [containerRef, ...dependencies])
}
