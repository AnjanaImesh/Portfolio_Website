'use client'

import React from 'react'
import Tilt3DCard from '../common/Tilt3DCard.jsx'

export default function CapabilitiesGrid() {
  const capabilityColumns = [
    {
      index: '01',
      discipline: 'engineering',
      badge: '</> CODE',
      title: 'Frontend Systems',
      subtitle: 'React & Next.js',
      description:
        'Engineering responsive, accessible interfaces with Next.js, React, 3D WebGL interactions, strict design tokens, and optimized Core Web Vitals.',
      tags: ['Next.js', 'React', 'Three.js', 'WCAG 2.1'],
    },
    {
      index: '02',
      discipline: 'engineering',
      badge: '</> CODE',
      title: 'Backend & APIs',
      subtitle: 'Spring Boot & Node.js',
      description:
        'Developing resilient RESTful microservices, normalized relational schemas in PostgreSQL/MySQL, and secure JWT authentication.',
      tags: ['Java / Spring Boot', 'Node.js', 'PostgreSQL', 'Docker'],
    },
    {
      index: '03',
      discipline: 'photography',
      badge: '◉ CAMERA',
      title: 'Commercial Media',
      subtitle: 'Onex Media Direction',
      description:
        'Directing high-impact commercial visual campaigns, event coverage, and brand cinematography with deliberate color grading.',
      tags: ['Commercial Video', 'Live Stage', 'Brand Direction'],
    },
    {
      index: '04',
      discipline: 'photography',
      badge: '◉ CAMERA',
      title: 'Portraiture & Wedding',
      subtitle: 'GradPortraits & Moonory',
      description:
        'Capturing university milestones and unscripted natural-light weddings with directional lighting and documentary truth.',
      tags: ['Convocation', 'Documentary Wedding', 'Natural Light'],
    },
  ]

  return (
    <section
      id="capabilities"
      style={{
        paddingTop: 'clamp(3.5rem, 7vw, 6.5rem)',
        paddingBottom: 'clamp(3.5rem, 7vw, 6.5rem)',
      }}
    >
      <div className="container">
        {/* Centered Heading */}
        <div className="section-header-centered">
          <div className="section-pill-tag">Capabilities</div>
          <h2 className="display-section" style={{ margin: '0 auto 1rem auto' }}>
            Disciplined execution across code and camera.
          </h2>
          <p className="body-text" style={{ maxWidth: '620px', margin: '0 auto' }}>
            Two distinct disciplines sharing one high standard: clean architecture, mathematical rigor, and visual empathy.
          </p>
        </div>

        {/* ── Interactive 3D Glass Tilt Pillars ── */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))',
            gap: 'clamp(1.1rem, 2.5vw, 1.85rem)',
          }}
          className="capabilities-flat-grid"
        >
          {capabilityColumns.map((col) => (
            <Tilt3DCard
              key={col.title}
              maxTilt={7}
              className={`capability-col glass-3d-pillar is-${col.discipline}`}
              style={{ display: 'flex', flexDirection: 'column' }}
              data-cursor={col.discipline === 'engineering' ? 'CODE </>' : 'LENS ◉'}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '0.85rem',
                }}
              >
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.74rem',
                    letterSpacing: '0.1em',
                    color: col.discipline === 'engineering' ? 'var(--accent-blue)' : 'var(--accent)',
                    fontWeight: 650,
                  }}
                >
                  [{col.index}]
                </span>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.64rem',
                    letterSpacing: '0.1em',
                    padding: '0.2rem 0.55rem',
                    borderRadius: 'var(--radius-pill)',
                    border: '1px solid var(--border)',
                    color: col.discipline === 'engineering' ? 'var(--accent-blue)' : 'var(--accent)',
                    backgroundColor: 'var(--surface)',
                  }}
                >
                  {col.badge}
                </span>
              </div>

              <h3
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '1.25rem',
                  fontWeight: 700,
                  color: 'var(--ink)',
                  marginBottom: '0.25rem',
                }}
              >
                {col.title}
              </h3>

              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.74rem',
                  letterSpacing: '0.04em',
                  color: 'var(--ink-muted)',
                  textTransform: 'uppercase',
                  marginBottom: '0.85rem',
                }}
              >
                {col.subtitle}
              </div>

              <p
                className="body-sm"
                style={{
                  color: 'var(--ink-secondary)',
                  lineHeight: 1.6,
                  marginBottom: '1.2rem',
                }}
              >
                {col.description}
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginTop: 'auto' }}>
                {col.tags.map((t) => (
                  <span
                    key={t}
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.68rem',
                      color: 'var(--ink-muted)',
                    }}
                  >
                    • {t}
                  </span>
                ))}
              </div>
            </Tilt3DCard>
          ))}
        </div>
      </div>
    </section>
  )
}
