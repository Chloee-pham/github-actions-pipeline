import { useEffect } from 'react'
import { Booking } from '../types'

interface Props {
  booking: Booking
  onDismiss: () => void
}

export default function SuccessToast({ booking, onDismiss }: Props) {
  useEffect(() => {
    const t = setTimeout(onDismiss, 5000)
    return () => clearTimeout(t)
  }, [onDismiss])

  return (
    <div style={{
      position: 'fixed', bottom: '1.5rem', right: '1.5rem', zIndex: 300,
      background: '#fff', borderRadius: 12, boxShadow: 'var(--shadow-lg)',
      padding: '1rem 1.25rem', maxWidth: 320,
      borderLeft: '4px solid var(--success)',
      animation: 'slideIn .25s ease',
    }}>
      <style>{`@keyframes slideIn { from { transform: translateX(120%); opacity:0 } to { transform: none; opacity:1 } }`}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <p style={{ fontWeight: 700, color: 'var(--success)' }}>✅ Booking Confirmed!</p>
          <p style={{ fontSize: '0.82rem', color: 'var(--muted)', marginTop: 3 }}>
            Ref: <strong>{booking.id}</strong> · ${booking.totalPrice.toLocaleString()} total
          </p>
          <p style={{ fontSize: '0.78rem', color: 'var(--muted)', marginTop: 1 }}>
            Confirmation sent to {booking.email}
          </p>
        </div>
        <button onClick={onDismiss} style={{ background: 'none', color: 'var(--muted)', padding: '0 4px', fontSize: '1rem', marginLeft: 8 }}>✕</button>
      </div>
    </div>
  )
}
