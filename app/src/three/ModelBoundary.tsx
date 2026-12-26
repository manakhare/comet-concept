import { Component, type ReactNode } from 'react'

/**
 * Keeps one broken or missing GLB from taking down the whole canvas (or page).
 * The failed shoe renders `fallback` (nothing by default) and the rest of the scene carries on.
 */
export class ModelBoundary extends Component<{ children: ReactNode; fallback?: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: unknown) {
    console.warn('[comet] model failed to load:', error)
  }

  render() {
    return this.state.failed ? (this.props.fallback ?? null) : this.props.children
  }
}
