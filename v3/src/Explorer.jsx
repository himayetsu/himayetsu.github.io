import { Component, useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import Scene from './three/Scene'
import Effects from './three/Effects'
import LoadingScreen from './ui/LoadingScreen'
import HUD from './ui/HUD'
import SectionPanel from './ui/SectionPanel'
import MoonDetailCard from './ui/MoonDetailCard'
import { generateAllAssets, releaseAssets } from './lib/assets'
import { PLANETS } from './config/solarSystem'
import { useExperience } from './store/useExperience'
import './styles/explorer-base.css'
import './styles/explorer.css'

const glOptions = { antialias: false, powerPreference: 'high-performance', stencil: false }

function ViewerError({ message }) {
  return (
    <div className="explorer-error" role="alert">
      <h1>3D view unavailable</h1>
      <p>{message} You can explore every section from the portfolio.</p>
    </div>
  )
}

class SceneBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed
      ? <ViewerError message="The solar system couldn’t finish rendering." />
      : this.props.children
  }
}

function SolarSystem() {
  const assetsReady = useExperience((s) => s.assetsReady)
  const phase = useExperience((s) => s.phase)
  const [error, setError] = useState('')
  const canvasWrap = useRef(null)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    const { setProgress, setAssetsReady } = useExperience.getState()
    const wrap = canvasWrap.current
    const onContextLost = () => setError('The graphics connection was interrupted.')
    const onContextError = () => setError('The browser couldn’t open the graphics renderer.')

    async function prepare() {
      try {
        const probe = document.createElement('canvas').getContext('webgl2', glOptions)
        if (!probe) {
          setError('This view needs a browser with WebGL 2 graphics enabled.')
          return
        }
        probe.getExtension('WEBGL_lose_context')?.loseContext()
        await generateAllAssets(PLANETS, (fraction, label) => {
          signal.throwIfAborted()
          setProgress(fraction, label)
        })
        if (!signal.aborted) setAssetsReady()
      } catch {
        if (!signal.aborted) setError('The planetary textures couldn’t be prepared.')
      }
    }

    const startTimer = window.setTimeout(prepare, 0)
    wrap.addEventListener('webglcontextlost', onContextLost, true)
    wrap.addEventListener('webglcontextcreationerror', onContextError, true)
    return () => {
      window.clearTimeout(startTimer)
      wrap.removeEventListener('webglcontextlost', onContextLost, true)
      wrap.removeEventListener('webglcontextcreationerror', onContextError, true)
      controller.abort()
      releaseAssets()
      useExperience.setState(useExperience.getInitialState())
      document.body.style.removeProperty('cursor')
    }
  }, [])

  if (error) return <ViewerError message={error} />

  return (
    <>
      <div ref={canvasWrap} className={`canvas-wrap ${phase === 'loading' ? '' : 'is-live'}`}>
        {assetsReady && (
          <Canvas
            flat
            dpr={[1, 2]}
            gl={glOptions}
            camera={{ fov: 52, near: 0.5, far: 1500, position: [-250, 175, 360] }}
          >
            <Scene />
            <Effects />
          </Canvas>
        )}
      </div>
      <LoadingScreen />
      <HUD />
      <SectionPanel />
      <MoonDetailCard />
    </>
  )
}

export default function Explorer({ onExit }) {
  const exitRef = useRef(null)
  useEffect(() => {
    exitRef.current?.focus({ preventScroll: true })
    const onKey = (event) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      const state = useExperience.getState()
      if (state.focusId) state.back()
      else onExit()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onExit])

  return (
    <main className="app explorer" aria-label="Interactive solar system">
      <button ref={exitRef} type="button" className="explorer-exit" onClick={onExit}>
        <span aria-hidden="true">←</span> Exit 3D view
      </button>
      <SceneBoundary>
        <SolarSystem />
      </SceneBoundary>
    </main>
  )
}
