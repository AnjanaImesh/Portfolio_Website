'use client'

import React from 'react'
import { personal } from '../../data/portfolioData.js'
import { scrollToTarget } from '../../hooks/useSmoothScroll.js'
import { useAppNavigation } from '../../context/NavigationContext.jsx'

export default function HeroEditorial({ onNavigate }) {
  const { navigate, activeMode, setManualMode } = useAppNavigation()
  const goTo = onNavigate || navigate

  const isPhoto = activeMode === 'photography'

  const handleScrollTo = (id) => {
    const el = document.getElementById(id)
    if (el) {
      scrollToTarget(el, { offset: -76, duration: 1.3 })
    } else if (id === 'contact') {
      goTo?.('/contact')
    }
  }

  const focusStack = [
    'Next.js',
    'Three.js / WebGL',
    'Spring Boot',
    'React',
    'Node.js',
    'PostgreSQL',
    'Docker',
    'Onex Media',
    'GradPortraits LK',
    'Moonory',
  ]

  return (
    <section id="top" className="hero-3d-stage">
      <div className="container">
        {/* ── Open Asymmetric Hero: Left Glass Copy Card + Right Open 3D Stage for Walking Character ── */}
        <div className="hero-open-layout">
          <div className="hero-3d-glass-panel hero-open-copy-card">
            {/* Compact Real Portrait & Identity Header */}
            <div className="hero-author-row hero-identity-line">
              <div className="hero-avatar-wrap hero-mini-avatar">
                <picture>
                  <source srcSet={personal.heroImageWebp} type="image/webp" />
                  <img
                    src={personal.heroImage}
                    alt="Anjana Imesh"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    loading="eager"
                    fetchPriority="high"
                  />
                </picture>
              </div>
              <div style={{ textAlign: 'left' }}>
                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.76rem',
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    color: 'var(--ink)',
                    fontWeight: 600,
                  }}
                >
                  ANJANA IMESH
                </div>
                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.68rem',
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    color: 'var(--ink-muted)',
                  }}
                >
                  COLOMBO, SRI LANKA • AVAILABLE FOR SELECT WORK
                </div>
              </div>
            </div>

            {/* Interactive 3D Character Discipline Switcher (Switches Real 3D Laptop <-> 3D Camera Live!) */}
            <div
              className="discipline-switcher hero-identity-line"
              role="tablist"
              aria-label="Switch 3D character discipline"
            >
              <button
                type="button"
                role="tab"
                aria-selected={!isPhoto}
                onClick={() => setManualMode('engineering')}
                className={`discipline-tab${!isPhoto ? ' is-active is-engineering' : ''}`}
                data-cursor="CODE 3D"
              >
                <span className="discipline-tab-icon">&lt;/&gt;</span>
                <span className="tab-label-full">Software Engineering</span>
                <span className="tab-label-short">Engineering</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={isPhoto}
                onClick={() => setManualMode('photography')}
                className={`discipline-tab${isPhoto ? ' is-active is-photography' : ''}`}
                data-cursor="LENS 3D"
              >
                <span className="discipline-tab-icon">◉</span>
                <span>Photography</span>
              </button>
            </div>

            {/* Main Statement (Masked Split-Word Reveal) */}
            <h1 className="display-hero hero-split-headline">
              Building resilient software systems & framing authentic stories.
            </h1>

            {/* Dynamic Subheadline Adapting to Active Discipline */}
            <p className="subheadline hero-split-sub">
              {isPhoto
                ? 'Directing commercial visual campaigns, milestone portraiture, and documentary weddings through Onex Media, GradPortraits LK, and Moonory.'
                : 'Architecting dependable full-stack web platforms, Spring Boot & Node.js APIs, normalized databases, and interactive 3D web experiences.'}
            </p>

            {/* Magnetic Primary & Secondary CTAs */}
            <div className="hero-cta-row">
              <button
                type="button"
                onClick={() => handleScrollTo(isPhoto ? 'visual-practice' : 'work')}
                className="btn-pill"
                data-magnetic
                data-cursor="EXPLORE"
              >
                <span>{isPhoto ? 'Explore visual ventures' : 'View engineering work'}</span>
                <span style={{ fontSize: '0.84rem' }}>↓</span>
              </button>

              <button
                type="button"
                onClick={() => handleScrollTo('contact')}
                className="btn-pill-subtle"
                data-magnetic
                data-cursor="CONTACT"
              >
                <span>Start a conversation</span>
                <span style={{ fontSize: '0.84rem' }}>→</span>
              </button>
            </div>

            {/* Seamless Infinite Marquee Inside Bottom Edge */}
            <div className="hero-marquee-wrapper" aria-label="Core stack and ventures">
              <div className="hero-marquee-track">
                {[0, 1].map((dupIdx) => (
                  <div key={dupIdx} className="hero-marquee-group" aria-hidden={dupIdx === 1}>
                    {focusStack.map((tech) => (
                      <span key={`${dupIdx}-${tech}`} className="hero-marquee-item">
                        <span>{tech}</span>
                        <span className="hero-marquee-dot" />
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Open Right 3D Stage Viewport (Desktop: Fixed Floating 3D Character | Mobile/Tablet: Interactive 3D Stage with Orbital Rings) */}
          <div className="hero-open-character-space">
            <button
              type="button"
              onClick={() => setManualMode(isPhoto ? 'engineering' : 'photography')}
              className={`mobile-3d-character-box is-${activeMode}`}
              aria-label={`Switch 3D character to ${isPhoto ? 'Software Engineering' : 'Photography'} mode`}
            >
              <div className="floating-companion-aura" />
              {/* Local 3D Orbital Rings Framing the Character on Mobile/Tablet */}
              <div className="mobile-stage-ring mobile-stage-ring-a" aria-hidden="true" />
              <div className="mobile-stage-ring mobile-stage-ring-b" aria-hidden="true" />
              <div className="floating-companion-ground" aria-hidden="true">
                <div className="floating-companion-ring" />
                <div className="floating-companion-shadow" />
              </div>
              <div className="mobile-3d-character-poses">
                <picture className={`companion-pose${!isPhoto ? ' is-active' : ''}`}>
                  <source srcSet="/images/anjana-3d-code.webp" type="image/webp" />
                  <img
                    src="/images/anjana-3d-code.png"
                    alt="Anjana Imesh 3D Software Engineer"
                    width="680"
                    height="906"
                    className="companion-cutout-img"
                    loading="eager"
                  />
                </picture>
                <picture className={`companion-pose${isPhoto ? ' is-active' : ''}`}>
                  <source srcSet="/images/anjana-3d-photo.webp" type="image/webp" />
                  <img
                    src="/images/anjana-3d-photo.png"
                    alt="Anjana Imesh 3D Photographer"
                    width="680"
                    height="906"
                    className="companion-cutout-img"
                    loading="eager"
                  />
                </picture>
              </div>
            </button>

            <div className="hero-3d-hint-pill" aria-hidden="true">
              <span className={`character-hud-dot is-${activeMode}`} />
              <span>
                {isPhoto
                  ? '3D CAMERA MODE • TAP TO SWITCH'
                  : '3D CODING MODE • TAP TO SWITCH'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
