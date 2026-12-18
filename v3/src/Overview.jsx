import { useState } from 'react'
import { PLANETS } from './config/solarSystem'
import StarChart from './StarChart'

const atlas = {
  about: { type: 'Volcanic world', summary: 'Bio & skills', color: '#de9678' },
  experience: { type: 'Ocean world', summary: 'Roles & internships', color: '#70b1ad' },
  projects: { type: 'Gas giant', summary: 'Software & experiments', color: '#cba577' },
  education: { type: 'Ringed ice world', summary: 'Studies & coursework', color: '#d5b89e' },
  contact: { type: 'Beacon world', summary: 'Email & GitHub', color: '#aaa2c2' },
}
const initialPlanet = PLANETS.findIndex((planet) => planet.id === 'education')
const imageDir = `${import.meta.env.BASE_URL}atlas/`

function PlanetViewer() {
  const [index, setIndex] = useState(initialPlanet)
  const planet = PLANETS[index]
  const select = (step) => setIndex((i) => (i + step + PLANETS.length) % PLANETS.length)

  return (
    <figure className="planet-viewer" aria-label="Browse the planets" aria-roledescription="carousel">
      <div className="planet-mount">
        <div className="chart-orbits" aria-hidden="true"><i /><i /><i /></div>
        <a key={planet.id} className={`plate-image plate-${planet.id}`} href={`#${planet.id}`} aria-label={`Explore ${planet.section.title} on ${planet.name}`}>
          <img src={`${imageDir}${planet.id}.webp`} alt="" fetchPriority="high" />
        </a>
      </div>
      <figcaption className="plate-controls">
        <span className="plate-indicator" aria-hidden="true" />
        <div className="plate-info" aria-live="polite" aria-atomic="true">
          <span className="plate-number">Planet {String(index + 1).padStart(2, '0')} / {String(PLANETS.length).padStart(2, '0')}</span>
          <a href={`#${planet.id}`}>{planet.name} <span className="plate-type">· {atlas[planet.id].type}</span></a>
        </div>
        <div className="plate-paging">
          <button type="button" onClick={() => select(-1)} aria-label="Previous planet"><span className="chevron previous" aria-hidden="true" /></button>
          <button type="button" onClick={() => select(1)} aria-label="Next planet"><span className="chevron" aria-hidden="true" /></button>
        </div>
      </figcaption>
    </figure>
  )
}

function SystemIndex() {
  return (
    <section className="system-index frame" aria-labelledby="index-title">
      <header className="index-heading">
        <h2 id="index-title">System index</h2>
        <span className="index-count">{String(PLANETS.length).padStart(2, '0')} destinations</span>
      </header>
      <div className="destination-grid">
        {PLANETS.map((planet) => (
          <a className={`destination destination-${planet.id}`} key={planet.id} href={`#${planet.id}`} style={{ '--planet-tone': atlas[planet.id].color }}>
            <div className="tile-visual" aria-hidden="true"><i /><img src={`${imageDir}${planet.id}-small.webp`} alt="" /></div>
            <span className="tile-arrow arrow north-east" aria-hidden="true" />
            <div className="destination-copy">
              <span className="planet-name">{planet.name}</span>
              <h3>{planet.id === 'about' ? 'About me' : planet.section.title}</h3>
              <p>{atlas[planet.id].summary}</p>
            </div>
          </a>
        ))}
      </div>
    </section>
  )
}

export default function Overview() {
  return (
    <>
      <section className="atlas-hero" aria-labelledby="overview-title">
        <StarChart />
        <div className="hero-layout frame">
          <div className="hero-copy">
            <p className="hero-eyebrow"><span className="spark" aria-hidden="true">✦</span> Software developer</p>
            <h1 id="overview-title" tabIndex={-1}>Henry <em>Li</em><span>.</span></h1>
            <p className="hero-description">I study Computer Engineering at the University of Waterloo and build full-stack software, graphics, and simulations.</p>
            <div className="hero-actions">
              <a className="launch-link" href="#explorer"><span className="launch-symbol" aria-hidden="true" />Explore in 3D</a>
              <a className="projects-link" href="#projects">View projects <span className="arrow" aria-hidden="true" /></a>
            </div>
          </div>
          <PlanetViewer />
        </div>
      </section>
      <SystemIndex />
    </>
  )
}
