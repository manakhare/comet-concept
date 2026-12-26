const QUICK_LINKS = [
  'Home',
  'Store Locator',
  'Return and Exchange Portal',
  'Contact Us',
  'Care',
  'FAQ',
  'Find Your Model',
  'Brand Assets',
  'T&C',
  'Privacy Policy',
  'Shipping Policy',
]
const ABOUT_LINKS = ['About Us', 'Comet Design Lab', 'The Garage', 'Find Your Model']

/** The comet streak from the brand banner. */
function Streak() {
  return (
    <svg className="streak" viewBox="0 0 150 52" aria-hidden="true">
      <path d="M0 46 L102 26 L108 4 L116 24 L148 26 L118 32 L116 52 L106 34 Z" fill="currentColor" />
    </svg>
  )
}

export function NeverShyBanner() {
  return (
    <section className="nevershy" aria-label="Comet motto">
      <Streak />
      <h2>Never Shy, Never Sorry.</h2>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer__grid">
        <div>
          <h3>Get in touch</h3>
          <p>
            <strong>WhatsApp:</strong> <a href="https://wa.me/919606081463">+91 9606081463</a>
          </p>
          <p>
            <strong>Support:</strong> <a href="mailto:hello@wearcomet.com">hello@wearcomet.com</a>
          </p>
          <p>
            <strong>Gifting and Corporate Orders:</strong>{' '}
            <a href="mailto:bulkorders@wearcomet.com">bulkorders@wearcomet.com</a>
          </p>
          <p>
            <strong>Marketing &amp; Partnership:</strong>{' '}
            <a href="mailto:partnerships@wearcomet.com">partnerships@wearcomet.com</a>
          </p>
          <hr />
          <h3>Reach us</h3>
          <p>
            3rd Floor, No.616, 15th Main Rd, 4th Block,
            <br />
            Koramangala, Bengaluru, Karnataka, India, 560034
          </p>
        </div>
        <div>
          <h3>Social</h3>
          <p className="footer__social">
            <a href="https://www.instagram.com/" aria-label="Instagram">
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
              </svg>
            </a>
            <a href="https://www.linkedin.com/" aria-label="LinkedIn">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
                <path d="M4 9h4v12H4zM6 3a2 2 0 110 4 2 2 0 010-4zM10 9h3.8v1.7h.1c.5-1 1.8-2 3.8-2 4 0 4.3 2.6 4.3 6V21h-4v-5.5c0-1.4 0-3.1-1.9-3.1s-2.2 1.5-2.2 3V21h-4z" />
              </svg>
            </a>
          </p>
          <hr />
          <h3>About us</h3>
          <ul>
            {ABOUT_LINKS.map((l) => (
              <li key={l}>
                <a href="#about">{l}</a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3>Quick links</h3>
          <ul>
            {QUICK_LINKS.map((l) => (
              <li key={l}>
                <a href={l === 'Home' ? '#top' : '#'}>{l}</a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="footer__legal">Unofficial concept project, not affiliated with or endorsed by Comet. No orders are taken here. Comet names, logos and designs belong to their owner; shop at{' '}
        <a href="https://www.wearcomet.com">wearcomet.com</a>. 3D models generated with Higgsfield.</p>
    </footer>
  )
}
