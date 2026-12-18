import { useExperience } from '../store/useExperience'
import { randomSeedString } from '../lib/prng'
import { PLANETS, PLANET_BY_ID, SYSTEM_SEED, findMoon } from '../config/solarSystem'

function hint({ phase, focusId, moonId }) {
  if (phase === 'travel') {
    const dest = findMoon(moonId)?.label || PLANET_BY_ID[focusId]?.section.title || 'overview'
    return `En route to ${dest}…`
  }
  if (phase === 'system') return 'Drag to orbit · Select a planet to explore'
  if (phase === 'planet' && PLANET_BY_ID[focusId]?.moons.length) return 'Choose an entry or select a moon'
  if (phase === 'moon') return 'Esc to return to planet'
  return ''
}

export default function HUD() {
  const phase = useExperience((s) => s.phase)
  const focusId = useExperience((s) => s.focusId)
  const moonId = useExperience((s) => s.moonId)
  const focusPlanet = useExperience((s) => s.focusPlanet)
  const goHome = useExperience((s) => s.goHome)

  if (phase === 'loading' || phase === 'intro') return null
  const hintText = hint({ phase, focusId, moonId })

  return (
    <div className="hud is-visible">
      <nav className="hud-nav" aria-label="Solar system destinations">
        <button
          className={`hud-nav-btn ${!focusId ? 'is-active' : ''}`}
          aria-current={!focusId ? 'location' : undefined}
          onClick={goHome}
          disabled={phase === 'travel' && !focusId}
        >
          Overview
        </button>
        {PLANETS.map((p) => (
          <button
            key={p.id}
            className={`hud-nav-btn ${focusId === p.id ? 'is-active' : ''}`}
            aria-current={focusId === p.id ? 'location' : undefined}
            onClick={() => focusPlanet(p.id)}
            disabled={phase === 'travel' && focusId === p.id && !moonId}
          >
            {p.section.title}
          </button>
        ))}
      </nav>
      <select
        className="explorer-destinations"
        aria-label="Solar system destination"
        value={focusId || ''}
        onChange={(e) => e.target.value ? focusPlanet(e.target.value) : goHome()}
      >
        <option value="">Overview</option>
        {PLANETS.map((p) => <option key={p.id} value={p.id}>{p.section.title}</option>)}
      </select>

      {hintText && (
        <div className="hud-hint" key={hintText}>{hintText}</div>
      )}

      <div className={`hud-seed ${focusId ? 'is-focused' : ''}`}>
        <span title={`System seed ${SYSTEM_SEED}`}>Seed {SYSTEM_SEED}</span>
        <button
          className="hud-seed-btn"
          aria-label="Generate a new solar system"
          title="Generate a new solar system"
          onClick={() => {
            const url = new URL(window.location.href)
            url.searchParams.set('seed', randomSeedString())
            window.location.assign(url)
          }}
        >
          ⟳
        </button>
      </div>
    </div>
  )
}
