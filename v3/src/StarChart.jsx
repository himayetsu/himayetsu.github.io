import { useEffect, useRef } from 'react'
import { createRng } from './lib/prng'

// One static field for the whole plate. Only a resize requires another draw.
export default function StarChart() {
  const canvasRef = useRef(null)
  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas.getContext('2d')
    if (!context) return

    function paint() {
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      const scale = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(w * scale)
      canvas.height = Math.round(h * scale)
      context.setTransform(scale, 0, 0, scale, 0, 0)
      const rng = createRng('solar-atlas-star-plate')
      const count = Math.round(w * h / 1400)
      for (let i = 0; i < count; i++) {
        const x = rng.range(0, w)
        const y = rng.range(0, h)
        const radius = rng.range(0.35, 1)
        const alpha = rng.range(0.22, 0.77) * (x < w * 0.43 && w > 700 ? 0.66 : 1)
        context.fillStyle = `rgba(208, 218, 224, ${alpha})`
        context.beginPath()
        context.arc(x, y, radius, 0, Math.PI * 2)
        context.fill()
        if (i % 45 === 1) {
          context.fillStyle = `rgba(234, 213, 187, ${alpha * 0.56})`
          context.fillRect(x - 3.2, y - 0.45, 6.4, 0.9)
          context.fillRect(x - 0.45, y - 3.2, 0.9, 6.4)
        }
      }
    }
    paint()
    const observer = new ResizeObserver(paint)
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [])
  return <canvas className="chart-stars" ref={canvasRef} aria-hidden="true" />
}
