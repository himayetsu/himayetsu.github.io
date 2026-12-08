import { useMemo } from 'react'
import * as THREE from 'three'
import { createRng } from '../lib/prng'
import { assets } from '../lib/assets'

const STAR_PALETTE = ['#f5f5f4', '#eef0f3', '#faf7f2', '#dce8f5', '#f8e6d6']

function StarLayer({ count, size, minLight, maxLight, seed }) {
  const { positions, colors } = useMemo(() => {
    const rng = createRng(seed)
    const pos = new Float32Array(count * 3)
    const col = new Float32Array(count * 3)
    const c = new THREE.Color()
    for (let i = 0; i < count; i++) {
      // Evenly distributed directions on a distant shell.
      const u = rng.range(-1, 1)
      const theta = rng.range(0, Math.PI * 2)
      const r = rng.range(600, 720)
      const s = Math.sqrt(1 - u * u)
      pos[i * 3] = s * Math.cos(theta) * r
      pos[i * 3 + 1] = u * r
      pos[i * 3 + 2] = s * Math.sin(theta) * r
      c.set(rng.pick(STAR_PALETTE)).multiplyScalar(rng.range(minLight, maxLight))
      col[i * 3] = c.r
      col[i * 3 + 1] = c.g
      col[i * 3 + 2] = c.b
    }
    return { positions: pos, colors: col }
  }, [count, seed, minLight, maxLight])

  return (
    <points raycast={() => null}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={assets.glow}
        size={size}
        vertexColors
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation={false}
      />
    </points>
  )
}

export default function Starfield() {
  return (
    <group>
      {/* Sizes are in CSS pixels so stars stay pinpoints throughout camera travel. */}
      <StarLayer count={5980} size={2.25} minLight={0.14} maxLight={0.40} seed="faint-stars" />
      <StarLayer count={300} size={3.1} minLight={0.42} maxLight={0.74} seed="bright-a" />
      <StarLayer count={60} size={4.2} minLight={0.76} maxLight={1.05} seed="bright-b" />
    </group>
  )
}
