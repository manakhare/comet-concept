import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useCart } from '../store/cart'
import { formatPrice, getProduct } from '../data/products'

export function CartDrawer() {
  const { lines, open, setOpen, setQty } = useCart()
  const items = lines
    .map((l) => ({ ...l, product: getProduct(l.productId) }))
    .filter((l) => l.product)
  const subtotal = items.reduce((n, l) => n + l.qty * l.product!.price, 0)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, setOpen])

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="scrim"
            onClick={() => setOpen(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.aside
            className="cart"
            role="dialog"
            aria-label="Cart"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 320 }}
          >
            <header className="cart__head">
              <h2>Your cart</h2>
              <button onClick={() => setOpen(false)} aria-label="Close cart">
                ×
              </button>
            </header>
            {items.length === 0 ? (
              <p className="cart__empty">Nothing here yet. Go find a pair that never says sorry.</p>
            ) : (
              <ul className="cart__lines">
                {items.map(({ product, size, qty }) => (
                  <li key={product!.id + size}>
                    <span
                      className="cart__thumb"
                      style={{ background: `linear-gradient(135deg, ${product!.palette[0]}, ${product!.palette[1]})` }}
                    />
                    <div className="cart__info">
                      <strong>
                        {product!.name} {product!.colorway}
                      </strong>
                      <span>UK {size}</span>
                      <div className="qty">
                        <button onClick={() => setQty(product!.id, size, qty - 1)} aria-label="Decrease">
                          −
                        </button>
                        <span>{qty}</span>
                        <button onClick={() => setQty(product!.id, size, qty + 1)} aria-label="Increase">
                          +
                        </button>
                      </div>
                    </div>
                    <span className="cart__price">{formatPrice(product!.price * qty)}</span>
                  </li>
                ))}
              </ul>
            )}
            <footer className="cart__foot">
              <div className="cart__total">
                <span>Subtotal</span>
                <strong>{formatPrice(subtotal)}</strong>
              </div>
              <button className="btn btn--blue" disabled={!items.length} title="Payments coming soon">
                Checkout (coming soon)
              </button>
            </footer>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
