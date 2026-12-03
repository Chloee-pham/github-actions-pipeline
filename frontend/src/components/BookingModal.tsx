import { useState } from 'react'
import { Room, BookingForm, Booking } from '../types'

interface Props {
  room: Room
  onConfirm: (booking: Booking) => void
  onClose: () => void
}

function getDays(a: string, b: string): number {
  if (!a || !b) return 0
  const diff = new Date(b).getTime() - new Date(a).getTime()
  return Math.max(0, Math.ceil(diff / 86400000))
}

export default function BookingModal({ room, onConfirm, onClose }: Props) {
  const today = new Date().toISOString().split('T')[0]
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0]

  const [form, setForm] = useState<BookingForm>({
    roomId: room.id,
    guestName: '',
    email: '',
    checkIn: today,
    checkOut: tomorrow,
    guests: 1,
  })
  const [errors, setErrors] = useState<Partial<Record<keyof BookingForm, string>>>({})
  const [submitting, setSubmitting] = useState(false)

  const days = getDays(form.checkIn, form.checkOut)
  const total = room.price * Math.max(days, 1) * form.guests

  function validate(): boolean {
    const e: typeof errors = {}
    if (!form.guestName.trim()) e.guestName = 'Name is required'
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Valid email required'
    if (!form.checkIn) e.checkIn = 'Required'
    if (!form.checkOut) e.checkOut = 'Required'
    if (days <= 0) e.checkOut = 'Check-out must be after check-in'
    if (form.guests < 1) e.guests = 'At least 1 guest'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  function handleSubmit() {
    if (!validate()) return
    setSubmitting(true)
    setTimeout(() => {
      const booking: Booking = {
        ...form,
        id: `BK-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
        createdAt: new Date().toISOString(),
        totalPrice: total,
        status: 'confirmed',
      }
      onConfirm(booking)
      setSubmitting(false)
    }, 900)
  }

  const field = (key: keyof BookingForm) => (val: string | number) => {
    setForm(f => ({ ...f, [key]: val }))
    setErrors(e => ({ ...e, [key]: undefined }))
  }

  return (
    <div
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.5)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div style={{ background: '#fff', borderRadius: 16, width: '100%', maxWidth: 480, maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 25px 50px -12px rgba(0,0,0,.35)' }}>
        {/* Header */}
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Book {room.name}</h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--muted)', marginTop: 2 }}>📍 {room.location}</p>
          </div>
          <button onClick={onClose} style={{ background: '#f3f4f6', color: 'var(--muted)', padding: '0.3rem 0.6rem', fontSize: '1rem' }}>✕</button>
        </div>

        {/* Form */}
        <div style={{ padding: '1.25rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label>Full Name</label>
            <input placeholder="Nguyen Van A" value={form.guestName} onChange={e => field('guestName')(e.target.value)} />
            {errors.guestName && <p style={{ color: 'var(--danger)', fontSize: '0.78rem', marginTop: 3 }}>{errors.guestName}</p>}
          </div>

          <div>
            <label>Email</label>
            <input type="email" placeholder="you@example.com" value={form.email} onChange={e => field('email')(e.target.value)} />
            {errors.email && <p style={{ color: 'var(--danger)', fontSize: '0.78rem', marginTop: 3 }}>{errors.email}</p>}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div>
              <label>Check-in</label>
              <input type="date" value={form.checkIn} min={today} onChange={e => field('checkIn')(e.target.value)} />
              {errors.checkIn && <p style={{ color: 'var(--danger)', fontSize: '0.78rem', marginTop: 3 }}>{errors.checkIn}</p>}
            </div>
            <div>
              <label>Check-out</label>
              <input type="date" value={form.checkOut} min={form.checkIn || today} onChange={e => field('checkOut')(e.target.value)} />
              {errors.checkOut && <p style={{ color: 'var(--danger)', fontSize: '0.78rem', marginTop: 3 }}>{errors.checkOut}</p>}
            </div>
          </div>

          <div style={{ maxWidth: 160 }}>
            <label>Guests</label>
            <input type="number" min={1} max={10} value={form.guests} onChange={e => field('guests')(Number(e.target.value))} />
            {errors.guests && <p style={{ color: 'var(--danger)', fontSize: '0.78rem', marginTop: 3 }}>{errors.guests}</p>}
          </div>
        </div>

        {/* Summary + CTA */}
        <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid var(--border)', background: '#f9fafb', borderRadius: '0 0 16px 16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--muted)', marginBottom: 4 }}>
            <span>${room.price} × {days || 1} night{(days || 1) > 1 ? 's' : ''} × {form.guests} guest{form.guests > 1 ? 's' : ''}</span>
            <span style={{ fontWeight: 700, color: 'var(--text)', fontSize: '1rem' }}>${total.toLocaleString()}</span>
          </div>
          <button
            onClick={handleSubmit}
            disabled={submitting}
            style={{ width: '100%', background: submitting ? '#93c5fd' : 'var(--brand)', color: '#fff', padding: '0.75rem', fontSize: '1rem', marginTop: '0.5rem' }}
          >
            {submitting ? '⏳ Confirming...' : '✅ Confirm Booking'}
          </button>
        </div>
      </div>
    </div>
  )
}
