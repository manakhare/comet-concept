// One shared window-level pointer, read inside render loops without React re-renders.
// x/y are normalised to [-1, 1] (y up), u/v to [0, 1].
export const pointer = { x: 0, y: 0, u: 0.5, v: 0.5 }

if (typeof window !== 'undefined') {
  window.addEventListener(
    'pointermove',
    (e) => {
      pointer.u = e.clientX / window.innerWidth
      pointer.v = 1 - e.clientY / window.innerHeight
      pointer.x = pointer.u * 2 - 1
      pointer.y = pointer.v * 2 - 1
    },
    { passive: true },
  )
}

export const prefersReducedMotion =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
