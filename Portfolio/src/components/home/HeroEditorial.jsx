'use client'

import React from 'react'
import { personal } from '../../data/portfolioData.js'
import { scrollToTarget } from '../../hooks/useSmoothScroll.js'
import { useAppNavigation } from '../../context/NavigationContext.jsx'

export default function HeroEditorial({ onNavigate }) {
  const { navigate } = useAppNavigation()
  const goTo = onNavigate || navigate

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
        {/* ── Translucent Glass Hero Stage Letting Live 3D Sculpture Shine Through ── */}
        <div className="hero-3d-glass-panel">
          {/* Live Interactive 3D Status Pill */}
          <div className="hero-3d-badge-row hero-identity-line">
            <span className="hero-live-pulse" />
            <span>INTERACTIVE 3D STUDIO • COLOMBO, LK</span>
          </div>

          <br />

          {/* Centered Compact Avatar with Friendly Speech Bubble */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              marginBottom: '1.6rem',
            }}
          >
            <div
              className="hero-avatar-wrap"
              style={{
                width: '78px',
                height: '78px',
                borderRadius: '50%',
                overflow: 'hidden',
                border: '2px solid rgba(255, 255, 255, 0.22)',
                boxShadow: '0 8px 28px rgba(0, 0, 0, 0.28)',
                backgroundColor: 'var(--border)',
              }}
            >
              <picture>
                <source srcSet={personal.heroImageWebp} type="image/webp" />
                <img
                  src={personal.heroImage}
                  alt="Anjana Imesh"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                  }}
                  loading="eager"
                  fetchPriority="high"
                />
              </picture>
            </div>

            {/* Small speech badge next to portrait */}
            <div
              style={{
                position: 'absolute',
                top: '-4px',
                right: '-84px',
                backgroundColor: 'var(--surface-elevated)',
                border: '1px solid var(--border)',
                padding: '0.28rem 0.7rem',
                borderRadius: 'var(--radius-pill)',
                fontFamily: 'var(--font-sans)',
                fontSize: '0.74rem',
                fontWeight: 500,
                color: 'var(--ink)',
                whiteSpace: 'nowrap',
                boxShadow: '0 6px 18px rgba(0, 0, 0, 0.16)',
              }}
              className="hero-avatar-badge"
            >
              Hello there! 👋
            </div>
          </div>

          {/* Identity & Career Position */}
          <div style={{ marginBottom: '1.2rem' }}>
            <div
              className="hero-identity-line"
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.78rem',
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                color: 'var(--ink-muted)',
                marginBottom: '0.4rem',
              }}
            >
              ANJANA IMESH
            </div>
            <div
              className="hero-identity-line"
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '0.88rem',
                fontWeight: 600,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: 'var(--accent)',
              }}
            >
              ASSOCIATE SOFTWARE ENGINEER × PHOTOGRAPHER
            </div>
          </div>

          {/* Centered Main Statement (Split-Word Masked Reveal) */}
          <h1
            className="display-hero"
            style={{
              maxWidth: '860px',
              margin: '0 auto 1.4rem auto',
            }}
          >
            Building resilient software systems & framing authentic stories.
          </h1>

          <p
            className="subheadline"
            style={{
              maxWidth: '600px',
              margin: '0 auto 2.3rem auto',
            }}
          >
            Focused on reliable full-stack architectures, clean database systems, and human-centered visual media. Move cursor & scroll to interact with the 3D studio.
          </p>

          {/* Compact Centered Magnetic CTAs */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '1rem',
              flexWrap: 'wrap',
            }}
          >
            <button
              type="button"
              onClick={() => handleScrollTo('work')}
              className="btn-pill"
              data-magnetic
              data-cursor="EXPLORE"
            >
              <span>View my work</span>
              <span style={{ fontSize: '0.84rem' }}>↓</span>
            </button>

            <button
              type="button"
              onClick={() => handleScrollTo('contact')}
              className="btn-pill-subtle"
              data-magnetic
              data-cursor="CONTACT"
            >
              <span>Contact me</span>
              <span style={{ fontSize: '0.84rem' }}>→</span>
            </button>
          </div>

          {/* Seamless Infinite Smooth Marquee Strip */}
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
      </div>

      <style>{`
        @media (max-width: 580px) {
          .hero-avatar-badge {
            display: none !important;
          }
        }
      `}</style>
    </section>
  )
}
