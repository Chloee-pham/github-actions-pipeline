import { Page } from '../App'

interface Props {
  setPage: (p: Page) => void
}

export default function Hero({ setPage }: Props) {
  return (
    <section style={{
      background: 'linear-gradient(135deg, #1e40af 0%, #2563eb 50%, #0ea5e9 100%)',
      color: '#fff',
      padding: '5rem 1.5rem',
      textAlign: 'center',
    }}>
      <p style={{ fontSize: '1rem', fontWeight: 600, opacity: .85, letterSpacing: 2, textTransform: 'uppercase', marginBottom: '1rem' }}>
        Online Booking Platform
      </p>
      <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)', fontWeight: 800, lineHeight: 1.15, marginBottom: '1.25rem' }}>
        Your next adventure<br />starts here
      </h1>
      <p style={{ fontSize: '1.1rem', opacity: .9, maxWidth: 520, margin: '0 auto 2.5rem' }}>
        Hotels, flights, and experiences across Vietnam — all in one place.
        Book instantly, cancel flexibly.
      </p>
      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
        <button
          onClick={() => setPage('listings')}
          style={{ background: '#fff', color: 'var(--brand)', fontWeight: 700, padding: '0.75rem 2rem', fontSize: '1rem' }}
        >
          Browse Listings
        </button>
        <button
          onClick={() => setPage('listings')}
          style={{ background: 'rgba(255,255,255,.15)', color: '#fff', border: '1.5px solid rgba(255,255,255,.5)', padding: '0.75rem 2rem', fontSize: '1rem' }}
        >
          View Deals ✨
        </button>
      </div>

      {/* Stats bar */}
      <div style={{ display: 'flex', gap: '2.5rem', justifyContent: 'center', marginTop: '3.5rem', flexWrap: 'wrap' }}>
        {[
          { v: '10,000+', l: 'Listings' },
          { v: '4.8★', l: 'Avg Rating' },
          { v: '50K+', l: 'Happy Guests' },
          { v: '24/7', l: 'Support' },
        ].map(s => (
          <div key={s.l}>
            <div style={{ fontSize: '1.6rem', fontWeight: 800 }}>{s.v}</div>
            <div style={{ fontSize: '0.8rem', opacity: .75, marginTop: 2 }}>{s.l}</div>
          </div>
        ))}
      </div>
    </section>
  )
}
