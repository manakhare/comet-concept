import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import * as THREE from 'three'
import { Shoe } from './Shoe'
import { ModelBoundary } from './ModelBoundary'
import { StudioLights, BlobShadow } from './Studio'
import { pointer } from '../lib/pointer'
import type { Product } from '../data/products'

const CELL_W = 2.4
const CELL_H = 1.6
const GAP = 0.18
const DEPTH = 0.75
const PLANK = 0.06
const BASE_Y = 0.35
const FRAME = '#f6f1e4'
const WALL = '#2559f2'

// A vertical light-to-shade gradient, tinted per niche via material colour: reads as a backlit shelf.
let glowTexture: THREE.Texture | null = null
function getGlow() {
  if (glowTexture) return glowTexture
  const c = document.createElement('canvas')
  c.width = 4
  c.height = 128
  const g = c.getContext('2d')!
  const grad = g.createLinearGradient(0, 0, 0, 128)
  grad.addColorStop(0, '#ffffff')
  grad.addColorStop(0.35, '#f4f4f4')
  grad.addColorStop(1, '#b9b9b9')
  g.fillStyle = grad
  g.fillRect(0, 0, 4, 128)
  glowTexture = new THREE.CanvasTexture(c)
  glowTexture.colorSpace = THREE.SRGBColorSpace
  return glowTexture
}

/** Wrap an angle into [-π, π]. */
const wrapAngle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))

type Layout = { cols: number; rows: number; width: number; height: number }

function useLayout(count: number): Layout {
  // Matches the 820px breakpoint in index.css (the stage has a small margin).
  const cols = useThree((s) => s.size.width) > 780 ? 3 : 2
  const rows = Math.ceil(count / cols)
  return {
    cols,
    rows,
    width: cols * CELL_W + (cols - 1) * GAP,
    height: rows * CELL_H + (rows - 1) * GAP,
  }
}

function Niche({
  product,
  position,
  hovered,
  onHover,
  onSelect,
}: {
  product: Product
  position: [number, number, number]
  hovered: boolean
  onHover: (id: string | null) => void
  onSelect: (id: string) => void
}) {
  const shoe = useRef<THREE.Group>(null)
  const glow = useMemo(getGlow, [])
  const tint = useMemo(() => new THREE.Color(product.palette[2]).lerp(new THREE.Color('#ffffff'), 0.35), [product])
  const shoeSize = CELL_W * 0.8
  const baseRotation = -0.5

  useFrame((_, rawDt) => {
    const g = shoe.current
    if (!g) return
    // Clamp: after the loop was paused (product view open), the first delta can be many seconds.
    const dt = Math.min(rawDt, 1 / 30)
    const k = 1 - Math.pow(0.002, dt)
    const lift = hovered ? 0.1 : 0
    g.position.y += (lift - g.position.y) * k
    if (hovered) {
      // Keep the angle bounded so a long hover never has many turns to unwind.
      g.rotation.y = wrapAngle(g.rotation.y + dt * 0.9)
    } else {
      // Ease back along the shortest arc to the resting angle.
      g.rotation.y += wrapAngle(baseRotation - g.rotation.y) * k * 0.5
    }
    const s = hovered ? 1.08 : 1
    g.scale.setScalar(g.scale.x + (s - g.scale.x) * k)
  })

  const w = CELL_W
  const h = CELL_H
  return (
    <group position={position}>
      {/* Backlit panel */}
      <mesh position={[0, 0, -DEPTH / 2]}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={glow} color={tint} toneMapped={false} />
      </mesh>
      {/* Frame: shelf, top, sides */}
      <mesh position={[0, -h / 2 + PLANK / 2, 0]}>
        <boxGeometry args={[w + PLANK, PLANK, DEPTH]} />
        <meshStandardMaterial color={FRAME} roughness={0.7} />
      </mesh>
      <mesh position={[0, h / 2 - PLANK / 2, 0]}>
        <boxGeometry args={[w + PLANK, PLANK, DEPTH]} />
        <meshStandardMaterial color={FRAME} roughness={0.7} />
      </mesh>
      {/* Light strip under the top plank */}
      <mesh position={[0, h / 2 - PLANK - 0.008, DEPTH / 2 - 0.12]}>
        <boxGeometry args={[w * 0.92, 0.012, 0.04]} />
        <meshBasicMaterial color="#fffbe8" toneMapped={false} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[(side * w) / 2, 0, 0]}>
          <boxGeometry args={[PLANK, h, DEPTH]} />
          <meshStandardMaterial color={FRAME} roughness={0.7} />
        </mesh>
      ))}

      {/* The shoe */}
      <group position={[0, -h / 2 + PLANK + shoeSize * 0.22, 0.02]}>
        <group ref={shoe} rotation-y={baseRotation}>
          <ModelBoundary>
            <Suspense fallback={null}>
              <Shoe url={product.rackModel ?? product.model} yaw={product.yaw} hue={product.hue} sat={product.sat} size={shoeSize} />
            </Suspense>
          </ModelBoundary>
        </group>
        <BlobShadow width={shoeSize * 1.05} depth={shoeSize * 0.5} position={[0, -shoeSize * 0.215 + 0.002, 0]} opacity={0.45} />
      </group>

      {/* Invisible hit box: cheap raycasts instead of testing 40k-triangle meshes */}
      <mesh
        position={[0, 0, 0]}
        onPointerOver={(e) => {
          e.stopPropagation()
          onHover(product.id)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          onHover(null)
          document.body.style.cursor = ''
        }}
        onClick={(e) => {
          e.stopPropagation()
          document.body.style.cursor = ''
          // The overlay will cover the canvas, so pointerout never fires: clear hover now.
          onHover(null)
          onSelect(product.id)
        }}
      >
        <boxGeometry args={[w, h, DEPTH]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  )
}

function Room({
  products,
  hovered,
  onHover,
  onSelect,
}: {
  products: Product[]
  hovered: string | null
  onHover: (id: string | null) => void
  onSelect: (id: string) => void
}) {
  const layout = useLayout(products.length)
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const aspect = useThree((s) => s.size.width / s.size.height)
  const centerY = BASE_Y + layout.height / 2
  const look = useMemo(() => new THREE.Vector3(), [])

  // Distance that fits the whole shelving unit, plus a little breathing room.
  const dist = useMemo(() => {
    const vFov = THREE.MathUtils.degToRad(camera.fov)
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect)
    const byW = (layout.width / 2 + 0.22) / Math.tan(hFov / 2)
    const byH = (layout.height / 2 + 0.28) / Math.tan(vFov / 2)
    return Math.max(byW, byH) + DEPTH / 2
  }, [camera.fov, aspect, layout])

  // Look around the room with the cursor: the camera drifts and peers into the niches.
  useFrame((_, rawDt) => {
    const k = 1 - Math.pow(0.02, Math.min(rawDt, 1 / 30))
    const tx = pointer.x * layout.width * 0.12
    const ty = centerY + pointer.y * 0.35
    camera.position.x += (tx - camera.position.x) * k
    camera.position.y += (ty + 0.15 - camera.position.y) * k
    camera.position.z += (dist - camera.position.z) * k
    look.set(pointer.x * layout.width * 0.08, centerY + pointer.y * 0.12, 0)
    camera.lookAt(look)
  })

  return (
    <>
      {/* Brand-blue wall behind the shelving and a warm floor */}
      <mesh position={[0, centerY, -DEPTH / 2 - 0.02]}>
        <planeGeometry args={[layout.width + 30, layout.height + 20]} />
        <meshStandardMaterial color={WALL} roughness={0.9} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 4]}>
        <planeGeometry args={[layout.width + 30, 20]} />
        <meshStandardMaterial color="#e8e2cf" roughness={0.95} />
      </mesh>
      {/* Plinth under the unit */}
      <mesh position={[0, BASE_Y / 2, 0]}>
        <boxGeometry args={[layout.width + 0.2, BASE_Y, DEPTH + 0.1]} />
        <meshStandardMaterial color="#e8ee2a" roughness={0.6} />
      </mesh>
      {products.map((p, i) => {
        // An uneven count puts the short row on top, centred, so the rack never has gaps below.
        const topCount = products.length % layout.cols || layout.cols
        const slot = i + layout.cols - topCount
        const row = i < topCount ? 0 : Math.floor(slot / layout.cols)
        const col = i < topCount ? i : slot % layout.cols
        const inRow = row === 0 ? topCount : layout.cols
        const x = (col - (inRow - 1) / 2) * (CELL_W + GAP)
        const y = BASE_Y + layout.height - CELL_H / 2 - row * (CELL_H + GAP)
        return (
          <Niche
            key={p.id}
            product={p}
            position={[x, y, 0]}
            hovered={hovered === p.id}
            onHover={onHover}
            onSelect={onSelect}
          />
        )
      })}
    </>
  )
}

export default function ShowroomCanvas({
  products,
  active,
  onHover,
  onSelect,
}: {
  products: Product[]
  active: boolean
  onHover: (id: string | null) => void
  onSelect: (id: string) => void
}) {
  const [hovered, setHovered] = useState<string | null>(null)
  const [dpr, setDpr] = useState(1.5)
  const handleHover = useCallback(
    (id: string | null) => {
      setHovered(id)
      onHover(id)
    },
    [onHover],
  )
  // Leaving the section (or opening a product) drops any hover.
  useEffect(() => {
    if (!active) handleHover(null)
  }, [active, handleHover])
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={[1, dpr]}
      camera={{ position: [0, 2, 9], fov: 38 }}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      onPointerMissed={() => handleHover(null)}
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(1.5)} />
      <color attach="background" args={[WALL]} />
      <fog attach="fog" args={[WALL, 14, 30]} />
      <StudioLights intensity={0.9} />
      <Suspense fallback={null}>
        <Room products={products} hovered={hovered} onHover={handleHover} onSelect={onSelect} />
      </Suspense>
    </Canvas>
  )
}
