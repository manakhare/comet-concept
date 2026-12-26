import { lazy, Suspense, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { type Product, SIZES, formatPrice, products } from '../data/products'
import { useCart } from '../store/cart'
import { closeShoe, switchShoe } from '../lib/route'

const ProductCanvas = lazy(() => import('../three/ProductCanvas'))

// Spec rows per silhouette, written from the product photos. Replace with real spec sheets.
const FEATURES: Record<string, [string, string][]> = {
  'Aeon V2': [
    ['Upper', 'Diamond mesh with brushed suede overlays'],
    ['Sole', 'Chunky lugged rubber outsole'],
    ['Fit', 'True to size. Between sizes? Go up.'],
  ],
  Apex: [
    ['Upper', 'Layered overlays on breathable mesh'],
    ['Sole', 'Layered runner midsole, gum outsole'],
    ['Fit', 'True to size. Between sizes? Go up.'],
  ],
  Astra: [
    ['Upper', 'Peach leather and floral lace over mesh'],
    ['Sole', 'Slim gum outsole with star-stamped studs'],
    ['Fit', 'True to size. Between sizes? Go up.'],
  ],
  Aeres: [
    ['Upper', 'Canvas and leather panels with contrast stitching'],
    ['Sole', 'Gum cupsole with a planetary tread'],
    ['Fit', 'True to size. Between sizes? Go up.'],
  ],
  'X Lows': [
    ['Upper', 'Woven tweed, smooth leather and a corduroy star'],
    ['Sole', 'Two-tone cupsole with a planetary tread'],
    ['Fit', 'True to size. Between sizes? Go up.'],
  ],
}

/** Full-screen product view: 3D shoe on the left, details on the right. */
export default function ProductView({ product }: { product: Product }) {
  const [size, setSize] = useState<number | null>(null)
  const [nudge, setNudge] = useState(false)
  const add = useCart((s) => s.add)

  useEffect(() => {
    setSize(null)
  }, [product.id])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeShoe()
    window.addEventListener('keydown', onKey)
    document.documentElement.classList.add('no-scroll')
    return () => {
      window.removeEventListener('keydown', onKey)
      document.documentElement.classList.remove('no-scroll')
    }
  }, [])

  const handleAdd = () => {
    if (size == null) {
      setNudge(true)
      setTimeout(() => setNudge(false), 600)
      return
    }
    add(product.id, size)
  }

  // Other pairs on the same silhouette (e.g. both X Lows), or the whole line-up if none.
  const sameLine = products.filter((p) => p.colorway === product.colorway)
  const siblings = sameLine.length > 1 ? sameLine : products

  return (
    <motion.div
      className="pv"
      role="dialog"
      aria-modal="true"
      aria-label={`${product.name} ${product.colorway}`}
      style={{ ['--pv-bg' as string]: product.palette[0], ['--pv-ink' as string]: product.ink }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      <motion.div
        className="pv__stage"
        initial={{ x: '-6%', opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: '-6%', opacity: 0 }}
        transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
      >
        <Suspense fallback={null}>
          <ProductCanvas product={product} />
        </Suspense>        <span className="pv__hint">Drag to rotate · 360°</span>
      </motion.div>

      <motion.aside
        className="pv__panel"
        initial={{ x: '8%', opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: '8%', opacity: 0 }}
        transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1], delay: 0.05 }}
      >
        <button className="pv__close" onClick={closeShoe} aria-label="Close">
          ×
        </button>
        {product.badge && <span className="pv__badge">{product.badge}</span>}
        {product.note && <p className="pv__note-top">{product.note}</p>}
        <h2 className="pv__title">
          {product.name}
          <span>{product.colorway}</span>
        </h2>
        <p className="pv__tagline">{product.tagline}</p>
        <p className="pv__price">{formatPrice(product.price)}</p>
        <p className="pv__desc">{product.description}</p>

        <div className="pv__group">
          <div className="pv__label">{siblings === products ? 'More pairs' : 'Colour'}</div>
          <div className="pv__swatches">
            {siblings.map((p) => (
              <button
                key={p.id}
                className={`swatch ${p.id === product.id ? 'is-on' : ''}`}
                style={{ background: `linear-gradient(135deg, ${p.palette[0]}, ${p.palette[1]})` }}
                onClick={() => switchShoe(p.id)}
                aria-label={p.colorway}
                title={p.colorway}
              />
            ))}
          </div>
        </div>

        <div className={`pv__group ${nudge ? 'nudge' : ''}`}>
          <div className="pv__label">
            Size (UK) {size == null && <em>· pick one</em>}
          </div>
          <div className="pv__sizes">
            {(product.sizes ?? SIZES).map((s) => (
              <button key={s} className={`size ${size === s ? 'is-on' : ''}`} onClick={() => setSize(s)}>
                {s}
              </button>
            ))}
          </div>
        </div>

        <button className="btn btn--ink pv__add" onClick={handleAdd}>
          {size == null ? 'Select a size' : `Add to cart · ${formatPrice(product.price)}`}
        </button>
        <p className="pv__note">Concept store: no orders are taken</p>

        <dl className="pv__features">
          {(FEATURES[product.colorway] ?? FEATURES['Aeon V2']).map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </motion.aside>
    </motion.div>
  )
}
