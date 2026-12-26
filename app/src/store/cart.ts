import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { SIZES, getProduct } from '../data/products'

export type CartLine = { productId: string; size: number; qty: number }

const MAX_QTY = 10
const MAX_LINES = 100

/** Saved carts can be edited or corrupted, so keep only lines that make sense. */
function cleanLines(saved: unknown): CartLine[] {
  if (!Array.isArray(saved)) return []
  const lines = new Map<string, CartLine>()
  for (const l of saved.slice(0, MAX_LINES)) {
    if (typeof l !== 'object' || l === null) continue
    const { productId, size, qty } = l as Record<string, unknown>
    const product = typeof productId === 'string' ? getProduct(productId) : null
    if (typeof productId !== 'string' || !product) continue
    if (typeof size !== 'number' || !(product.sizes ?? SIZES).includes(size)) continue
    if (typeof qty !== 'number' || !Number.isInteger(qty) || qty < 1) continue
    lines.set(`${productId}:${size}`, { productId, size, qty: Math.min(qty, MAX_QTY) })
  }
  return [...lines.values()]
}

type CartState = {
  lines: CartLine[]
  open: boolean
  add: (productId: string, size: number) => void
  setQty: (productId: string, size: number, qty: number) => void
  setOpen: (open: boolean) => void
}

// Cart lives in the browser for now; swap `add`/`setQty` for Shopify Storefront
// or Stripe calls when payments are wired up. Prices here are display only: the
// payment server must look up its own prices and never trust totals from the browser.
export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      open: false,
      add: (productId, size) =>
        set((s) => {
          const hit = s.lines.find((l) => l.productId === productId && l.size === size)
          const lines = hit
            ? s.lines.map((l) => (l === hit ? { ...l, qty: Math.min(l.qty + 1, MAX_QTY) } : l))
            : [...s.lines, { productId, size, qty: 1 }]
          return { lines, open: true }
        }),
      setQty: (productId, size, qty) =>
        set((s) => ({
          lines: s.lines
            .map((l) => (l.productId === productId && l.size === size ? { ...l, qty: Math.min(qty, MAX_QTY) } : l))
            .filter((l) => l.qty > 0),
        })),
      setOpen: (open) => set({ open }),
    }),
    {
      name: 'comet-cart',
      partialize: (s) => ({ lines: s.lines }),
      merge: (saved, current) => ({
        ...current,
        lines: cleanLines((saved as { lines?: unknown } | null | undefined)?.lines),
      }),
    },
  ),
)
