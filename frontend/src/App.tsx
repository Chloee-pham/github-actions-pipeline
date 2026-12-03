import { useState } from 'react'
import { Room, Booking } from './types'
import Navbar from './components/Navbar'
import BookingModal from './components/BookingModal'
import SuccessToast from './components/SuccessToast'
import HomePage from './pages/HomePage'
import ListingsPage from './pages/ListingsPage'
import MyBookingsPage from './pages/MyBookingsPage'

export type Page = 'home' | 'listings' | 'mybookings'

export default function App() {
  const [page, setPage] = useState<Page>('home')
  const [bookings, setBookings] = useState<Booking[]>([])
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null)
  const [toast, setToast] = useState<Booking | null>(null)

  function handleBook(room: Room) {
    setSelectedRoom(room)
  }

  function handleConfirm(booking: Booking) {
    setBookings(prev => [booking, ...prev])
    setSelectedRoom(null)
    setToast(booking)
  }

  function handleCancel(id: string) {
    setBookings(prev => prev.map(b => b.id === id ? { ...b, status: 'cancelled' } : b))
  }

  return (
    <>
      <Navbar page={page} setPage={setPage} bookingCount={bookings.filter(b => b.status === 'confirmed').length} />

      {page === 'home' && <HomePage onBook={handleBook} setPage={setPage} />}
      {page === 'listings' && <ListingsPage onBook={handleBook} />}
      {page === 'mybookings' && <MyBookingsPage bookings={bookings} onCancel={handleCancel} />}

      {selectedRoom && (
        <BookingModal
          room={selectedRoom}
          onConfirm={handleConfirm}
          onClose={() => setSelectedRoom(null)}
        />
      )}

      {toast && <SuccessToast booking={toast} onDismiss={() => setToast(null)} />}
    </>
  )
}
