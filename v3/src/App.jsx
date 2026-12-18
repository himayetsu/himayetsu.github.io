import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { PLANET_BY_ID } from './config/solarSystem'
import { contact } from './data/content'
import Overview from './Overview'
import SectionReader from './SectionReader'

const Explorer = lazy(() => import('./Explorer'))

function currentRoute() {
  const hash = window.location.hash.slice(1)
  // Preserve existing links to a specific procedural solar system.
  if (!hash && new URLSearchParams(window.location.search).get('seed')) return 'explorer'
  return hash === 'explorer' || Object.hasOwn(PLANET_BY_ID, hash) ? hash : 'overview'
}

function Header({ route }) {
  return (
    <header className="masthead">
      <div className="frame masthead-inner">
        <a className="brand" href="#overview" aria-label="Solar Atlas overview">
          <span className="atlas-mark" aria-hidden="true"><i /></span>
          Solar Atlas
        </a>
        <nav className="masthead-nav" aria-label="Portfolio">
          {['overview', 'projects', 'experience'].map((id) => (
            <a key={id} aria-current={route === id ? 'page' : undefined} href={`#${id}`}>
              {id[0].toUpperCase() + id.slice(1)}
            </a>
          ))}
        </nav>
        <a className="contact-shortcut" href="#contact" aria-current={route === 'contact' ? 'page' : undefined}>
          Get in touch <span className="arrow north-east" aria-hidden="true" />
        </a>
      </div>
    </header>
  )
}

function Footer() {
  return (
    <footer className="site-colophon frame">
      <span>© {new Date().getFullYear()} Henry Li</span>
      <div>
        <a href={contact.socials[0].href} target="_blank" rel="noreferrer">GitHub <span aria-hidden="true">↗</span></a>
        <a href={`mailto:${contact.email}`}>Email <span aria-hidden="true">↗</span></a>
      </div>
    </footer>
  )
}

export default function App() {
  const [route, setRoute] = useState(currentRoute)
  const previousRoute = useRef(route)

  useEffect(() => {
    const syncRoute = () => setRoute(currentRoute())
    window.addEventListener('hashchange', syncRoute)
    return () => window.removeEventListener('hashchange', syncRoute)
  }, [])

  useEffect(() => {
    const title = PLANET_BY_ID[route]?.section.title
    document.title = `${title ? `${title} · ` : ''}Henry Li — ${route === 'explorer' ? '3D Explorer' : 'Solar Atlas'}`
    if (previousRoute.current !== route) {
      window.scrollTo(0, 0)
      document.querySelector('main h1')?.focus({ preventScroll: true })
    }
    previousRoute.current = route
  }, [route])

  if (route === 'explorer') {
    return (
      <Suspense fallback={<main className="explorer-pending"><h1 tabIndex={-1}>Opening 3D view…</h1><a href="#overview">Return to overview</a></main>}>
        <Explorer onExit={() => { window.location.hash = 'overview' }} />
      </Suspense>
    )
  }

  return (
    <>
      <a className="skip-link" href="#main-content" onClick={(e) => {
        e.preventDefault()
        document.getElementById('main-content').focus()
      }}>Skip to content</a>
      <Header route={route} />
      <main id="main-content" tabIndex={-1}>
        {route === 'overview' ? <Overview /> : <SectionReader key={route} sectionId={route} />}
      </main>
      <Footer />
    </>
  )
}
