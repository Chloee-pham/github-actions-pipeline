import { Booking } from '../types'
import { ROOMS } from '../data'

interface Props {
  bookings: Booking[]
  onCancel: (id: string) => void
}

const statusStyle: Record<string, React.CSSProperties> = {
  confirmed: { background: '#dcfce7', color: '#15803d' },
  pending:   { background: '#fef9c3', color: '#a16207' },
  cancelled: { background: '#fee2e2', color: '#dc2626' },
}

export default function MyBookingsPage({ bookings, onCancel }: Props) {
  if (bookings.length === 0) {
    return (
      <div style={{ maxWidth: 600, margin: '5rem auto', textAlign: 'center', padding: '0 1.5rem' }}>
        <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🗓️</div>
        <h2 style={{ fontWeight: 700, marginBottom: '0.5rem' }}>No bookings yet</h2>
        <p style={{ color: 'var(--muted)' }}>Once you book a listing it will appear here.</p>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '2rem 1.5rem' }}>
      <h1 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '1.5rem' }}>My Bookings</h1>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {bookings.map(b => {
          const room = ROOMS.find(r => r.id === b.roomId)
          const nights = Math.max(1, Math.ceil(
            (new Date(b.checkOut).getTime() - new Date(b.checkIn).getTime()) / 86400000
          ))
          return (
            <div key={b.id} style={{
              background: '#fff', borderRadius: 'var(--radius)',
              boxShadow: 'var(--shadow)', padding: '1.25rem',
              display: 'flex', gap: '1.25rem', alignItems: 'flex-start',
              flexWrap: 'wrap',
            }}>
              {/* Emoji thumb */}
              <div style={{
                width: 60, height: 60, borderRadius: 10,
                background: 'linear-gradient(135deg, #dbeafe, #e0f2fe)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '2rem', flexShrink: 0,
              }}>
                {room?.image ?? '📋'}
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 4, marginBottom: 4 }}>
                  <h3 style={{ fontWeight: 700, fontSize: '1rem' }}>{room?.name ?? b.roomId}</h3>
                  <span style={{
                    ...statusStyle[b.status],
                    borderRadius: 6, fontSize: '0.72rem', fontWeight: 700,
                    padding: '2px 8px', textTransform: 'uppercase',
                  }}>
                    {b.status}
                  </span>
                </div>

                <p style={{ fontSize: '0.82rem', color: 'var(--muted)', marginBottom: 4 }}>
                  📍 {room?.location} &nbsp;·&nbsp; Ref: <strong>{b.id}</strong>
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '0.4rem', fontSize: '0.82rem', marginBottom: 8 }}>
                  <div><span style={{ color: 'var(--muted)' }}>Guest:</span> {b.guestName}</div>
                  <div><span style={{ color: 'var(--muted)' }}>Check-in:</span> {b.checkIn}</div>
                  <div><span style={{ color: 'var(--muted)' }}>Check-out:</span> {b.checkOut}</div>
                  <div><span style={{ color: 'var(--muted)' }}>Nights:</span> {nights}</div>
                  <div><span style={{ color: 'var(--muted)' }}>Guests:</span> {b.guests}</div>
                  <div><span style={{ color: 'var(--muted)' }}>Total:</span> <strong style={{ color: 'var(--brand)' }}>${b.totalPrice.toLocaleString()}</strong></div>
                </div>

                {b.status !== 'cancelled' && (
                  <button
                    onClick={() => onCancel(b.id)}
                    style={{ background: '#fee2e2', color: 'var(--danger)', fontSize: '0.8rem', padding: '0.35rem 0.9rem' }}
                  >
                    Cancel booking
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
