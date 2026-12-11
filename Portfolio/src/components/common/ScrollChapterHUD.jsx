'use client'

import React, { useEffect, useState } from 'react'
import { scrollToTarget } from '../../hooks/useSmoothScroll.js'

const CHAPTERS = [
  { id: 'top', index: '01', label: 'Hero' },
  { id: 'capabilities', index: '02', label: 'Systems' },
  { id: 'work', index: '03', label: 'Work' },
  { id: 'visual-practice', index: '04', label: 'Visual' },
  { id: 'experience', index: '05', label: 'Career' },
  { id: 'contact', index: '06', label: 'Connect' },
]

/**
 * Floating minimal right-edge 3D scroll chapter & discipline mode telemetry rail.
 */
export default function ScrollChapterHUD({ visible, activeMode = 'engineering' }) {
  const [activeId, setActiveId] = useState('top')
  const [percent, setPercent] = useState(0)

  useEffect(() => {
    if (!visible) return

    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0
      setPercent(Math.round(progress * 100))

      const viewportMid = window.innerHeight * 0.42
      let current = 'top'
      for (const ch of CHAPTERS) {
        const el = document.getElementById(ch.id)
        if (!el) continue
        const rect = el.getBoundingClientRect()
        if (rect.top <= viewportMid) {
          current = ch.id
        }
      }
      setActiveId(current)
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [visible])

  if (!visible) return null

  const isPhoto = activeMode === 'photography'

  return (
    <aside className="scroll-chapter-hud" aria-label="Page section navigation">
      <div className={`scroll-hud-mode-badge is-${activeMode}`}>
        <span className="scroll-hud-mode-dot" />
        <span>{isPhoto ? 'LENS' : 'CODE'}</span>
      </div>
      <div className="scroll-hud-percent">{String(percent).padStart(2, '0')}%</div>
      <div className="scroll-hud-list">
        {CHAPTERS.map((ch) => {
          const isActive = activeId === ch.id
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => scrollToTarget(`#${ch.id}`, { offset: -72, duration: 1.35 })}
              className={`scroll-hud-item${isActive ? ' is-active' : ''}`}
              title={`Jump to ${ch.label}`}
            >
              <span className="scroll-hud-label">{ch.label}</span>
              <span className="scroll-hud-dot" />
            </button>
          )
        })}
      </div>
    </aside>
  )
}
