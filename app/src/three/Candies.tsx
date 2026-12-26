import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { pointer, prefersReducedMotion } from '../lib/pointer'

type Candy = { pos: THREE.Vector3; rot: THREE.Euler; spin: THREE.Vector3; scale: number; depth: number }

/**
 * Sour-candy drops drifting around the hero shoe (a nod to the Sourbomb shoot).
 * One InstancedMesh = one draw call for all of them.
 */
export function Candies({
  count = 16,
  spread = [4, 2.4, 1.6],
  center = [0, 0, 0],
  color = '#62d64a',
}: {
  count?: number
  spread?: [number, number, number]
  center?: [number, number, number]
  color?: string
}) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const candies = useMemo<Candy[]>(() => {
    // Seeded so the layout is the same on every visit.
    let seed = 7
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    return Array.from({ length: count }, () => {
      const depth = rand()
      return {
        pos: new THREE.Vector3(
          center[0] + (rand() - 0.5) * spread[0],
          center[1] + (rand() - 0.5) * spread[1],
          center[2] - 0.4 - depth * spread[2],
        ),
        rot: new THREE.Euler(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI),
        spin: new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).multiplyScalar(0.8),
        scale: 0.45 + rand() * 0.35,
        depth,
      }
    })
  }, [count, spread, center])

  const geometry = useMemo(() => {
    // A squat, bevelled disc reads as a sugar-coated sweet.
    const g = new THREE.CylinderGeometry(0.11, 0.11, 0.075, 24, 1)
    return g
  }, [])

  useFrame((state, dt) => {
    const m = mesh.current
    if (!m) return
    const t = state.clock.elapsedTime
    candies.forEach((c, i) => {
      if (!prefersReducedMotion) {
        c.rot.x += c.spin.x * dt
        c.rot.y += c.spin.y * dt
      }
      // Nearer candies move more with the cursor: cheap parallax depth.
      const par = 0.5 - c.depth * 0.35
      dummy.position.set(
        c.pos.x + pointer.x * par,
        c.pos.y + pointer.y * par * 0.6 + (prefersReducedMotion ? 0 : Math.sin(t * 0.8 + i) * 0.04),
        c.pos.z,
      )
      dummy.rotation.copy(c.rot)
      dummy.scale.setScalar(c.scale)
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
    })
    m.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={mesh} args={[geometry, undefined, count]} frustumCulled={false}>
      <meshStandardMaterial color={color} roughness={0.85} metalness={0} emissive={color} emissiveIntensity={0.08} />
    </instancedMesh>
  )
}
