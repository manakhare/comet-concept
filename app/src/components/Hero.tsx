import { lazy, Suspense, useRef } from 'react'
import { useInView } from '../lib/useInView'
import { products, formatPrice } from '../data/products'
import { openShoe } from '../lib/route'

// three.js + the hero scene arrive in their own chunk after the headline has painted.
const HeroCanvas = lazy(() => import('../three/HeroCanvas'))

export function Hero({ paused }: { paused: boolean }) {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, '0px')
  const hero = products[0]
  return (
    <section className="hero" id="top" ref={ref}>
      <div className="hero__bg" aria-hidden="true" />
      <Suspense fallback={null}>
        <HeroCanvas active={inView && !paused} />
      </Suspense>

      <div className="hero__content">
        <p className="hero__intro">Introducing</p>
        <h1 className="hero__title" aria-label="Sourbomb">
          <span>Sour</span>
          <span>Bomb</span>
        </h1>
        <p className="hero__sub">
          {hero.colorway} · {formatPrice(hero.price)} · candy-coated suede on a chunky lug sole.
        </p>
        <div className="hero__cta">
          <button className="btn btn--white" onClick={() => openShoe(hero.id)}>
            Shop Men
          </button>
          <button className="btn btn--white" onClick={() => openShoe(hero.id)}>
            Shop Women
          </button>
        </div>
      </div>

      <div className="hero__hint" aria-hidden="true">
        <span className="hero__hint-dot" /> Drag to spin · 360°
      </div>
      <a className="hero__scroll" href="#showroom" aria-label="Scroll to showroom">
        <span />
      </a>
    </section>
  )
}
