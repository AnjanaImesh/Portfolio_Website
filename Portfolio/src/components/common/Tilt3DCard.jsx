'use client'

import React, { useRef } from 'react'

/**
 * Interactive 3D perspective tilt surface with specular pointer glare.
 */
export default function Tilt3DCard({
  children,
  className = '',
  style = {},
  maxTilt = 8,
  glare = true,
  ...rest
}) {
  const cardRef = useRef(null)
  const glareRef = useRef(null)

  const handleMouseMove = (e) => {
    if (!cardRef.current) return
    if (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches) return
    const rect = cardRef.current.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height

    const rotateY = (px - 0.5) * (maxTilt * 2)
    const rotateX = (0.5 - py) * (maxTilt * 2)

    cardRef.current.style.transform = `perspective(1100px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(8px)`

    if (glare && glareRef.current) {
      glareRef.current.style.opacity = '1'
      glareRef.current.style.background = `radial-gradient(circle at ${Math.round(px * 100)}% ${Math.round(py * 100)}%, rgba(255, 115, 75, 0.16), rgba(255, 255, 255, 0.05) 38%, transparent 72%)`
    }
  }

  const handleMouseLeave = () => {
    if (!cardRef.current) return
    cardRef.current.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg) translateZ(0px)'
    if (glare && glareRef.current) {
      glareRef.current.style.opacity = '0'
    }
  }

  return (
    <div
      ref={cardRef}
      className={`tilt-3d-card ${className}`}
      style={style}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      {...rest}
    >
      {children}
      {glare && <div ref={glareRef} className="tilt-3d-glare" aria-hidden="true" />}
    </div>
  )
}
