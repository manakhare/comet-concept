import { lazy, Suspense, useEffect, useState } from 'react'
import { Nav } from './components/Nav'
import { Hero } from './components/Hero'
import { Showroom } from './components/Showroom'
import { Footer, NeverShyBanner } from './components/Footer'
import { useOpenShoe } from './lib/route'
import { getProduct } from './data/products'
import { useCart } from './store/cart'

const Overlays = lazy(() => import('./components/Overlays'))

export default function App() {
  const product = getProduct(useOpenShoe())
  const cartOpen = useCart((s) => s.open)
  // While the product view covers the page, the scenes behind it stop rendering.
  const paused = product != null

  // Load the overlay code the first time it's needed, or when the browser is idle.
  const [overlaysWanted, setOverlaysWanted] = useState(false)
  useEffect(() => {
    if (product || cartOpen) setOverlaysWanted(true)
  }, [product, cartOpen])
  useEffect(() => {
    const id = window.setTimeout(() => setOverlaysWanted(true), 3000)
    return () => window.clearTimeout(id)
  }, [])

  return (
    <>
      <Nav />
      <main>
        <Hero paused={paused} />
        <section className="band" aria-hidden="true">
          <div className="band__track">
            {Array.from({ length: 2 }).map((_, i) => (
              <span key={i}>
                Sourbomb ✦ Aeon V2 ✦ New In ✦ Limited Pairs ✦ Sourbomb ✦ Aeon V2 ✦ New In ✦ Limited Pairs ✦{' '}
              </span>
            ))}
          </div>
        </section>
        <Showroom paused={paused} />
        <section className="about" id="about">
          <div className="about__inner">
            <h2 className="section-title section-title--xl">Share the Comet love!</h2>
            <p>Refer a friend and you both get exclusive prices on your pairs.</p>
            <a className="btn btn--yellow" href="#showroom">
              Explore
            </a>
          </div>
        </section>
        <NeverShyBanner />
      </main>
      <Footer />

      {overlaysWanted && (
        <Suspense fallback={null}>
          <Overlays product={product} />
        </Suspense>
      )}
    </>
  )
}
