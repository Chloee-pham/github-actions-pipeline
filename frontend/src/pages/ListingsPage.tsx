import { useState } from 'react'
import { Room, Category } from '../types'
import { ROOMS } from '../data'
import RoomCard from '../components/RoomCard'

interface Props {
  onBook: (room: Room) => void
}

type SortKey = 'price-asc' | 'price-desc' | 'rating'

export default function ListingsPage({ onBook }: Props) {
  const [category, setCategory] = useState<Category | 'all'>('all')
  const [sort, setSort] = useState<SortKey>('rating')
  const [search, setSearch] = useState('')

  const filtered = ROOMS
    .filter(r => category === 'all' || r.category === category)
    .filter(r => r.name.toLowerCase().includes(search.toLowerCase()) || r.location.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sort === 'price-asc') return a.price - b.price
      if (sort === 'price-desc') return b.price - a.price
      return b.rating - a.rating
    })

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '2rem 1.5rem' }}>
      <h1 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '0.25rem' }}>All Listings</h1>
      <p style={{ color: 'var(--muted)', marginBottom: '1.5rem' }}>{filtered.length} result{filtered.length !== 1 ? 's' : ''}</p>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        <input
          placeholder="🔍  Search by name or location..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ flex: '1 1 220px', maxWidth: 320 }}
        />
        <select value={category} onChange={e => setCategory(e.target.value as Category | 'all')} style={{ flex: '0 0 150px' }}>
          <option value="all">All categories</option>
          <option value="hotel">🏨 Hotels</option>
          <option value="flight">✈️ Flights</option>
          <option value="experience">🎯 Experiences</option>
        </select>
        <select value={sort} onChange={e => setSort(e.target.value as SortKey)} style={{ flex: '0 0 170px' }}>
          <option value="rating">Sort: Top rated</option>
          <option value="price-asc">Sort: Price ↑</option>
          <option value="price-desc">Sort: Price ↓</option>
        </select>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--muted)' }}>
          <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🔍</div>
          <p>No listings match your search.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.25rem' }}>
          {filtered.map(room => (
            <RoomCard key={room.id} room={room} onBook={onBook} />
          ))}
        </div>
      )}
    </div>
  )
}
