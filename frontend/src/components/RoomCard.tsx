import { Room } from '../types'

interface Props {
  room: Room
  onBook: (room: Room) => void
}

const categoryLabel: Record<string, string> = {
  hotel: '🏨 Hotel',
  flight: '✈️ Flight',
  experience: '🎯 Experience',
}
const categoryColor: Record<string, string> = {
  hotel: '#eff6ff',
  flight: '#f0fdf4',
  experience: '#fff7ed',
}
const categoryTextColor: Record<string, string> = {
  hotel: '#1d4ed8',
  flight: '#15803d',
  experience: '#c2410c',
}

export default function RoomCard({ room, onBook }: Props) {
  const nights = room.category === 'hotel' ? '/night' : room.category === 'flight' ? '/ticket' : '/person'

  return (
    <div style={{
      background: '#fff',
      borderRadius: 'var(--radius)',
      boxShadow: 'var(--shadow)',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
      transition: 'box-shadow .2s, transform .2s',
      opacity: room.available ? 1 : 0.6,
    }}
      onMouseEnter={e => {
        if (room.available) {
          (e.currentTarget as HTMLDivElement).style.boxShadow = 'var(--shadow-lg)'
          ;(e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)'
        }
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLDivElement).style.boxShadow = 'var(--shadow)'
        ;(e.currentTarget as HTMLDivElement).style.transform = 'none'
      }}
    >
      {/* Image placeholder */}
      <div style={{
        height: 160,
        background: 'linear-gradient(135deg, #dbeafe, #e0f2fe)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '4.5rem',
        position: 'relative',
      }}>
        {room.image}
        {!room.available && (
          <div style={{
            position: 'absolute', inset: 0, background: 'rgba(0,0,0,.35)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontWeight: 700, fontSize: '1rem', letterSpacing: 1,
          }}>
            SOLD OUT
          </div>
        )}
      </div>

      <div style={{ padding: '1rem', flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {/* Category badge */}
        <span style={{
          display: 'inline-block',
          background: categoryColor[room.category],
          color: categoryTextColor[room.category],
          borderRadius: 6, fontSize: '0.72rem', fontWeight: 700,
          padding: '2px 8px', alignSelf: 'flex-start',
        }}>
          {categoryLabel[room.category]}
        </span>

        <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{room.name}</h3>
        <p style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>📍 {room.location}</p>

        {/* Rating */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.82rem' }}>
          <span style={{ color: '#f59e0b', fontWeight: 700 }}>★ {room.rating.toFixed(1)}</span>
          <span style={{ color: 'var(--muted)' }}>({room.reviews} reviews)</span>
        </div>

        {/* Amenities */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 2 }}>
          {room.amenities.map(a => (
            <span key={a} style={{
              background: '#f3f4f6', borderRadius: 6,
              fontSize: '0.72rem', padding: '2px 7px', color: 'var(--muted)',
            }}>{a}</span>
          ))}
        </div>

        {/* Price + CTA */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto', paddingTop: '0.75rem' }}>
          <div>
            <span style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--brand)' }}>${room.price}</span>
            <span style={{ fontSize: '0.78rem', color: 'var(--muted)', marginLeft: 2 }}>{nights}</span>
          </div>
          <button
            onClick={() => room.available && onBook(room)}
            disabled={!room.available}
            style={{
              background: room.available ? 'var(--brand)' : '#d1d5db',
              color: '#fff',
              cursor: room.available ? 'pointer' : 'not-allowed',
              padding: '0.5rem 1.1rem',
              fontSize: '0.85rem',
            }}
          >
            {room.available ? 'Book Now' : 'Unavailable'}
          </button>
        </div>
      </div>
    </div>
  )
}
