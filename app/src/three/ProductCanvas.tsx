import { Suspense } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { Gradient } from './Gradient'
import { StudioLights } from './Studio'
import { InteractiveShoe } from './InteractiveShoe'
import { ModelBoundary } from './ModelBoundary'
import type { Product } from '../data/products'

function FittedShoe({ product }: { product: Product }) {
  const { width } = useThree((s) => s.viewport)
  const size = Math.min(width * 0.78, 2.8)
  return <InteractiveShoe url={product.model} yaw={product.yaw} hue={product.hue} sat={product.sat} size={size} tilt={0.28} position={[0, 0.05, 0]} />
}

/** Left half of the product view: shoe on a gradient tuned to the colourway. */
export default function ProductCanvas({ product }: { product: Product }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.25, 5], fov: 32 }}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
    >
      <Gradient palette={product.palette} follow={0.05} />
      <StudioLights />
      <ModelBoundary key={product.id}>
        <Suspense fallback={null}>
          <FittedShoe product={product} />
        </Suspense>
      </ModelBoundary>
    </Canvas>
  )
}
