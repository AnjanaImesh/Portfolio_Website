'use client'

import React from 'react'
import { useAppNavigation } from '../../context/NavigationContext.jsx'

export default function PhotographyPreview({ onNavigate }) {
  const { navigate } = useAppNavigation()
  const goTo = onNavigate || navigate

  const practices = [
    {
      id: 'onex',
      index: '01',
      name: 'ONEX MEDIA',
      category: 'Creative / Visual Media',
      description:
        'High-impact commercial visual campaigns, cinematic video productions, brand identity direction, and concert stage coverage across Sri Lanka.',
      url: 'https://onexmedia.online',
      isInternal: false,
      cta: 'Visit official website ↗',
    },
    {
      id: 'gradportraits',
      index: '02',
      name: 'GRADPORTRAITS LK',
      category: 'Graduation & Milestone Portraiture',
      description:
        'A dedicated portraiture brand capturing university convocation milestones with directional studio lighting and archival color grading.',
      url: 'https://gradportraitslk.vercel.app/',
      isInternal: false,
      cta: 'Visit official website ↗',
    },
    {
      id: 'moonory',
      index: '03',
      name: 'MOONORY',
      category: 'Lifestyle & Wedding Photography',
      description:
        'Intimate, unscripted lifestyle sessions and natural wedding storytelling. Guided by environmental light and genuine human connection.',
      url: '/photography/moonory',
      isInternal: true,
      cta: 'View Moonory practice →',
    },
  ]

  return (
    <section
      id="visual-practice"
      style={{
        paddingTop: 'clamp(4rem, 7vw, 7rem)',
        paddingBottom: 'clamp(4rem, 7vw, 7rem)',
      }}
    >
      <div className="container">
        {/* Asymmetric Open Stage: Left Open Space for Live 3D Photographer Character + Right Glass Card */}
        <div className="visual-open-layout">
          <div className="visual-open-character-space">
            {/* Inline Mobile/Tablet Transparent 3D Photographer Character with Orbital Aperture Rings */}
            <div className="mobile-3d-character-box is-photography" aria-hidden="true">
              <div className="floating-companion-aura" />
              <div className="mobile-stage-ring mobile-stage-ring-a" />
              <div className="mobile-stage-ring mobile-stage-ring-b" />
              <div className="floating-companion-ground">
                <div className="floating-companion-ring" />
                <div className="floating-companion-shadow" />
              </div>
              <div className="mobile-3d-character-poses">
                <picture className="companion-pose is-active">
                  <source srcSet="/images/anjana-3d-photo.webp" type="image/webp" />
                  <img
                    src="/images/anjana-3d-photo.png"
                    alt="Anjana Imesh 3D Photographer"
                    width="680"
                    height="906"
                    className="companion-cutout-img"
                    loading="lazy"
                  />
                </picture>
              </div>
            </div>

            <div className="hero-3d-hint-pill" aria-hidden="true">
              <span className="character-hud-dot is-photography" />
              <span>3D CAMERA MODE • f/1.4 • AUTO SHUTTER</span>
            </div>
          </div>

          <div className="glass-content-stage">
            {/* Section Header */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                marginBottom: 'clamp(2rem, 3.5vw, 3rem)',
                borderBottom: '1px solid var(--border)',
                paddingBottom: '1.2rem',
                flexWrap: 'wrap',
                gap: '1rem',
              }}
            >
              <div>
                <div className="section-pill-tag" style={{ marginBottom: '0.6rem' }}>
                  <span style={{ color: 'var(--accent)' }}>◉</span>
                  <span>Behind the Camera • Photography Mode</span>
                </div>
                <h2 className="display-section" style={{ margin: 0 }}>
                  Independent visual practices.
                </h2>
              </div>

              <button
                type="button"
                onClick={() => goTo?.('/photography')}
                className="link-text-arrow"
              >
                <span>Explore visual ventures</span>
                <span>→</span>
              </button>
            </div>

            {/* 3 Clean Editorial Practice Rows */}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {practices.map((p) => (
                <div
                  key={p.id}
                  className="minimal-practice-row"
                  data-cursor={p.isInternal ? 'EXPLORE' : 'VISIT ↗'}
                >
                  <div style={{ flex: '1 1 260px' }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'baseline',
                        gap: '0.75rem',
                        marginBottom: '0.25rem',
                      }}
                    >
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.78rem',
                          color: 'var(--accent)',
                          fontWeight: 650,
                        }}
                      >
                        {p.index}
                      </span>
                      <h3
                        style={{
                          fontFamily: 'var(--font-sans)',
                          fontSize: 'clamp(1.3rem, 2.2vw, 1.7rem)',
                          fontWeight: 750,
                          letterSpacing: '-0.02em',
                          color: 'var(--ink)',
                          margin: 0,
                          transition: 'color var(--duration-fast) ease',
                        }}
                      >
                        {p.name}
                      </h3>
                    </div>

                    <div
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.72rem',
                        letterSpacing: '0.06em',
                        color: 'var(--ink-muted)',
                        textTransform: 'uppercase',
                        marginBottom: '0.65rem',
                      }}
                    >
                      {p.category}
                    </div>

                    <p
                      className="body-text"
                      style={{
                        margin: '0 0 0.9rem 0',
                        fontSize: '0.92rem',
                      }}
                    >
                      {p.description}
                    </p>

                    <div>
                      {p.isInternal ? (
                        <button
                          type="button"
                          onClick={() => goTo?.(p.url)}
                          className="link-text-arrow"
                        >
                          <span>{p.cta}</span>
                        </button>
                      ) : (
                        <a
                          href={p.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="link-text-arrow"
                        >
                          <span>{p.cta}</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
