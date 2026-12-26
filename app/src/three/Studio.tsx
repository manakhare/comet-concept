import { useMemo } from 'react'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'

/**
 * Studio lighting built from in-scene light panels and rendered once into an env map.
 * No HDR download, no per-frame cost.
 */
export function StudioLights({ intensity = 1 }: { intensity?: number }) {
  return (
    <>
      <ambientLight intensity={0.35 * intensity} />
      <directionalLight position={[3, 5, 4]} intensity={1.6 * intensity} />
      <directionalLight position={[-4, 2, -3]} intensity={0.5 * intensity} />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={3} position={[0, 4, 2]} scale={[6, 2, 1]} rotation-x={Math.PI / 2} />
        <Lightformer form="rect" intensity={1.5} position={[-4, 1, 2]} scale={[2, 4, 1]} rotation-y={Math.PI / 2} />
        <Lightformer form="rect" intensity={1.5} position={[4, 1, 2]} scale={[2, 4, 1]} rotation-y={-Math.PI / 2} />
        <Lightformer form="ring" intensity={1} position={[0, 0, -5]} scale={3} />
      </Environment>
    </>
  )
}

let blobTexture: THREE.Texture | null = null
function getBlobTexture() {
  if (blobTexture) return blobTexture
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  grad.addColorStop(0, 'rgba(0,0,0,0.55)')
  grad.addColorStop(0.5, 'rgba(0,0,0,0.2)')
  grad.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 128, 128)
  blobTexture = new THREE.CanvasTexture(c)
  return blobTexture
}

/** A soft fake contact shadow: one textured quad instead of a shadow-map pass. */
export function BlobShadow({ width = 1.1, depth = 0.45, opacity = 1, ...props }: { width?: number; depth?: number; opacity?: number } & Record<string, unknown>) {
  const map = useMemo(getBlobTexture, [])
  return (
    <mesh rotation-x={-Math.PI / 2} {...props}>
      <planeGeometry args={[width, depth]} />
      <meshBasicMaterial map={map} transparent opacity={opacity} depthWrite={false} toneMapped={false} />
    </mesh>
  )
}
