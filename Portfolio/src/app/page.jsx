import React from 'react'
import HeroEditorial from '../components/home/HeroEditorial.jsx'
import CapabilitiesGrid from '../components/home/CapabilitiesGrid.jsx'
import SelectedWork from '../components/home/SelectedWork.jsx'
import PhotographyPreview from '../components/home/PhotographyPreview.jsx'
import ExperienceTimeline from '../components/home/ExperienceTimeline.jsx'

export default function HomePage() {
  return (
    <>
      <HeroEditorial />
      <CapabilitiesGrid />
      <SelectedWork />
      <PhotographyPreview />
      <ExperienceTimeline />
    </>
  )
}
