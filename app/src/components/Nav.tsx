import { useCart } from '../store/cart'

export function Logo({ className = '' }: { className?: string }) {
  return (
    <a href="#top" className={`logo ${className}`} aria-label="Comet home">
      COMET
    </a>
  )
}

const Chevron = () => (
  <svg width="10" height="6" viewBox="0 0 10 6" aria-hidden="true">
    <path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.3" fill="none" />
  </svg>
)

export function Nav() {
  const count = useCart((s) => s.lines.reduce((n, l) => n + l.qty, 0))
  const setOpen = useCart((s) => s.setOpen)
  return (
    <header className="header">
      <p className="announce">
        Get ₹400 off across all shoes with code: <strong>FLAT400</strong>
      </p>
      <div className="nav">
        <Logo />
        <nav className="nav__links" aria-label="Primary">
          <a href="#showroom">
            Men <Chevron />
          </a>
          <a href="#showroom">
            Women <Chevron />
          </a>
          <a href="#showroom">The Vault</a>
          <a href="#about">About Us</a>
        </nav>
        <div className="nav__icons">
          <button className="nav__icon nav__icon--hide-sm" aria-label="Search" title="Search (coming soon)">
            <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true">
              <circle cx="11" cy="11" r="8.5" stroke="currentColor" strokeWidth="2" />
              <path d="M17.5 17.5L24 24" stroke="currentColor" strokeWidth="2" />
            </svg>
          </button>
          <button className="nav__icon nav__icon--hide-sm" aria-label="Account" title="Account (coming soon)">
            <svg width="24" height="26" viewBox="0 0 24 26" fill="none" aria-hidden="true">
              <circle cx="12" cy="7.5" r="6" stroke="currentColor" strokeWidth="1.8" />
              <path d="M1.5 25c0-6 4.7-9.5 10.5-9.5S22.5 19 22.5 25z" stroke="currentColor" strokeWidth="1.8" />
            </svg>
          </button>
          <button className="nav__icon nav__cart" onClick={() => setOpen(true)} aria-label={`Open cart, ${count} items`}>
            <svg width="34" height="24" viewBox="0 0 34 24" fill="none" aria-hidden="true">
              <path d="M1 3h32v20H1z M1 8h32 M24 17h6" stroke="currentColor" strokeWidth="1.8" />
            </svg>
            <span className="nav__badge">{count}</span>
          </button>
        </div>
      </div>
    </header>
  )
}
