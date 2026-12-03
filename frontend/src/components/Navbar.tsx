import React from 'react'
import { Page } from '../App'

interface Props {
  page: Page
  setPage: (p: Page) => void
  bookingCount: number
}

export default function Navbar({ page, setPage, bookingCount }: Props) {
  return (
    <nav style={{
      background: '#fff',
      borderBottom: '1px solid var(--border)',
      padding: '0 1.5rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      height: 60,
      position: 'sticky',
      top: 0,
      zIndex: 100,
      boxShadow: 'var(--shadow)',
    }}>
      <button
        onClick={() => setPage('home')}
        style={{ background: 'none', padding: 0, fontSize: '1.25rem', fontWeight: 700, color: 'var(--brand)' }}
      >
        ✈️ BookEasy
      </button>

      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
        <NavBtn active={page === 'home'} onClick={() => setPage('home')}>Home</NavBtn>
        <NavBtn active={page === 'listings'} onClick={() => setPage('listings')}>Browse</NavBtn>
        <NavBtn active={page === 'mybookings'} onClick={() => setPage('mybookings')}>
          My Bookings
          {bookingCount > 0 && (
            <span style={{
              background: 'var(--brand)',
              color: '#fff',
              borderRadius: '999px',
              fontSize: '0.7rem',
              padding: '1px 7px',
              marginLeft: 6,
              fontWeight: 700,
            }}>
              {bookingCount}
            </span>
          )}
        </NavBtn>
      </div>
    </nav>
  )
}

function NavBtn({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: active ? 'var(--brand-light)' : 'none',
        color: active ? 'var(--brand)' : 'var(--text)',
        fontWeight: active ? 700 : 500,
        padding: '0.4rem 1rem',
      }}
    >
      {children}
    </button>
  )
}
