import { AnimatePresence } from 'framer-motion'
import type { Product } from '../data/products'
import ProductView from './ProductView'
import { CartDrawer } from './CartDrawer'

/** Product view + cart. Loaded on first use so framer-motion stays out of the first paint. */
export default function Overlays({ product }: { product: Product | null }) {
  return (
    <>
      <AnimatePresence>{product && <ProductView key="pv" product={product} />}</AnimatePresence>
      <CartDrawer />
    </>
  )
}
