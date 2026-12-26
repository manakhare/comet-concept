import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { PresentationControls, Float } from '@react-three/drei'
import type * as THREE from 'three'
import { Shoe } from './Shoe'
import { BlobShadow } from './Studio'
import { pointer, prefersReducedMotion } from '../lib/pointer'

const coarsePointer = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches

type Props = {
  url?: string
  yaw?: number
  hue?: number
  sat?: number
  size?: number
  /** How strongly the shoe leans towards the cursor. */
  tilt?: number
  position?: [number, number, number]
}

/**
 * A shoe you can drag to any angle (PresentationControls) that also leans towards
 * the cursor and idles in a slow float. Rotation is applied on refs in the render
 * loop, so pointer movement never re-renders React.
 */
export function InteractiveShoe({ url, yaw, hue, sat, size = 2.2, tilt = 0.35, position = [0, 0, 0] }: Props) {
  const lean = useRef<THREE.Group>(null)

  useFrame((_, dt) => {
    const g = lean.current
    if (!g) return
    const k = 1 - Math.pow(0.0025, dt)
    g.rotation.y += (pointer.x * tilt * 1.4 - g.rotation.y) * k
    g.rotation.x += (-pointer.y * tilt * 0.6 - g.rotation.x) * k
  })

  return (
    <group position={position}>
      <PresentationControls
        // Mouse: drag anywhere. Touch: drag the shoe itself, so swiping still scrolls the page.
        global={!coarsePointer}
        cursor
        snap={false}
        speed={1.4}
        zoom={1}
        rotation={[0.18, -0.6, 0]}
        polar={[-0.5, 0.9]}
        azimuth={[-Infinity, Infinity]}
        damping={0.25}
      >
        <Float
          speed={prefersReducedMotion ? 0 : 1.6}
          rotationIntensity={0.25}
          floatIntensity={0.6}
          floatingRange={[-0.05, 0.08]}
        >
          <group ref={lean}>
            <Shoe url={url} yaw={yaw} hue={hue} sat={sat} size={size} rotation={[0, 0, 0.12]} />
          </group>
        </Float>
      </PresentationControls>
      <BlobShadow width={size * 1.1} depth={size * 0.42} position={[0, -size * 0.32, 0]} opacity={0.6} />
    </group>
  )
}
