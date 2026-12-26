import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useInView } from '../lib/useInView'
import { products, formatPrice, getProduct } from '../data/products'
import { openShoe } from '../lib/route'

const ShowroomCanvas = lazy(() => import('../three/ShowroomCanvas'))

export function Showroom({ paused }: { paused: boolean }) {
  const ref = useRef<HTMLElement>(null)
  // Mount the 3D room shortly before it scrolls in; only render frames while visible.
  const near = useInView(ref, '600px')
  const visible = useInView(ref, '0px')
  const [mounted, setMounted] = useState(false)
  const [hovered, setHovered] = useState<string | null>(null)
  useEffect(() => {
    if (near) setMounted(true)
  }, [near])
  const hp = getProduct(hovered)

  return (
    <section className="showroom" id="showroom" ref={ref}>
      <div className="showroom__head">
        <p className="eyebrow eyebrow--dark">The Showroom</p>
        <h2 className="section-title">Every pair, on the wall.</h2>
        <p className="showroom__sub">Move your cursor to look around. Click a pair to pick it up.</p>
      </div>

      <div
        className="showroom__stage"
        // On wide screens the stage grows with the number of rows, so shoes stay large.
        style={{ ['--rows' as string]: Math.ceil(products.length / 3) }}
      >
        {mounted && (
          <Suspense fallback={<div className="stage-loading">Stocking the shelves…</div>}>
            <ShowroomCanvas
              products={products}
              active={visible && !paused}
              onHover={setHovered}
              onSelect={openShoe}
            />
          </Suspense>
        )}
        <div className={`showroom__tag ${hp ? 'is-on' : ''}`} aria-live="polite">
          {hp && (
            <>
              <strong>
                {hp.name} <span>{hp.colorway}</span>
              </strong>
              <em>{formatPrice(hp.price)} · click to view</em>
            </>
          )}
        </div>
      </div>

      {/* Same catalogue as plain buttons: keyboard, screen readers, search engines and touch. */}
      <ul className="showroom__list" aria-label="All pairs">
        {products.map((p) => (
          <li key={p.id}>
            <button
              className="chip"
              onClick={() => openShoe(p.id)}
              onMouseEnter={() => setHovered(p.id)}
              onMouseLeave={() => setHovered(null)}
              style={{ ['--swatch' as string]: p.palette[1] }}
            >
              <span className="chip__swatch" aria-hidden="true" />
              {p.name} {p.colorway}
              <span className="chip__price">{formatPrice(p.price)}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
