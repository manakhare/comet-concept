import { Suspense, useState } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { Gradient } from './Gradient'
import { StudioLights } from './Studio'
import { InteractiveShoe } from './InteractiveShoe'
import { Candies } from './Candies'
import { HERO_PALETTE } from '../data/products'

function HeroStage() {
  const { width, height } = useThree((s) => s.viewport)
  const px = useThree((s) => s.size)
  // Same breakpoint as the CSS (820px), so copy and shoe never overlap.
  const wide = px.width > 820 && px.width / px.height > 1.05
  // Desktop: the shoe owns the right half, clear of the copy. Mobile: below the copy.
  // Stacked layout: the shoe fits the space under the copy (about the lower 40%).
  const size = wide ? Math.min(width * 0.38, 2.7) : Math.min(width * 0.82, height * 0.45, 2.2)
  const x = wide ? width * 0.23 : 0
  const y = wide ? -0.1 : -height * 0.27
  return (
    <>
      <InteractiveShoe size={size} position={[x, y, 0]} />
      <Candies
        count={wide ? 16 : 10}
        center={[x, y - size * 0.05, 0]}
        spread={[wide ? width * 0.5 : width * 0.95, wide ? height * 0.85 : height * 0.4, 1.6]}
      />
    </>
  )
}

export default function HeroCanvas({ active }: { active: boolean }) {
  const [dpr, setDpr] = useState(1.75)
  return (
    <Canvas
      className="hero__canvas"
      frameloop={active ? 'always' : 'never'}
      dpr={[1, dpr]}
      camera={{ position: [0, 0.25, 5], fov: 32 }}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
    >
      {/* Drop resolution on slow GPUs instead of dropping frames. */}
      <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(1.75)} />
      <Gradient palette={HERO_PALETTE} />
      <StudioLights />
      <Suspense fallback={null}>
        <HeroStage />
      </Suspense>
    </Canvas>
  )
}
