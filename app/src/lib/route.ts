import { useSyncExternalStore } from 'react'

// Tiny hash router: #/shoe/<id> opens the product view, so links are shareable
// and the browser Back button closes it.
const read = () => {
  const m = window.location.hash.match(/^#\/shoe\/([\w-]+)/)
  return m ? m[1] : null
}
const subscribe = (cb: () => void) => {
  window.addEventListener('hashchange', cb)
  return () => window.removeEventListener('hashchange', cb)
}

let openedInApp = false

export const useOpenShoe = () => useSyncExternalStore(subscribe, read, () => null)

export const openShoe = (id: string) => {
  openedInApp = true
  window.location.hash = `/shoe/${id}`
}

/** Swap the open shoe without adding a history entry (colourway switcher). */
export const switchShoe = (id: string) => {
  history.replaceState(history.state, '', `#/shoe/${id}`)
  window.dispatchEvent(new HashChangeEvent('hashchange'))
}

export const closeShoe = () => {
  if (openedInApp) {
    openedInApp = false
    window.history.back()
  } else {
    history.replaceState(null, '', window.location.pathname + window.location.search)
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  }
}
