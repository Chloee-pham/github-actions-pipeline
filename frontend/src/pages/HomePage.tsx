import { Room } from '../types'
import { ROOMS } from '../data'
import Hero from '../components/Hero'
import RoomCard from '../components/RoomCard'
import { Page } from '../App'

interface Props {
  onBook: (room: Room) => void
  setPage: (p: Page) => void
}

export default function HomePage({ onBook, setPage }: Props) {
  const featured = ROOMS.filter(r => r.available).slice(0, 3)

  return (
    <div>
      <Hero setPage={setPage} />

      {/* Category quick-links */}
      <section style={{ padding: '2.5rem 1.5rem', maxWidth: 1100, margin: '0 auto' }}>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '1.25rem' }}>Browse by category</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1rem' }}>
          {[
            { icon: '🏨', label: 'Hotels', desc: '4 properties' },
            { icon: '✈️', label: 'Flights', desc: '1 route' },
            { icon: '🎯', label: 'Experiences', desc: '1 activity' },
          ].map(c => (
            <button
              key={c.label}
              onClick={() => setPage('listings')}
              style={{
                background: '#fff', border: '1.5px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '1.25rem 1rem',
                textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 4,
              }}
            >
              <span style={{ fontSize: '2rem' }}>{c.icon}</span>
              <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>{c.label}</span>
              <span style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{c.desc}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Featured listings */}
      <section style={{ padding: '0 1.5rem 3rem', maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Featured listings</h2>
          <button onClick={() => setPage('listings')} style={{ background: 'var(--brand-light)', color: 'var(--brand)', fontSize: '0.85rem' }}>
            View all →
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.25rem' }}>
          {featured.map(room => (
            <RoomCard key={room.id} room={room} onBook={onBook} />
          ))}
        </div>
      </section>
    </div>
  )
}
