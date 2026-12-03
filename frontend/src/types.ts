export type Category = 'hotel' | 'flight' | 'experience'

export interface Room {
  id: string
  name: string
  category: Category
  location: string
  price: number          // per night / per ticket
  rating: number         // 1-5
  reviews: number
  image: string          // emoji used as placeholder
  amenities: string[]
  available: boolean
}

export interface BookingForm {
  roomId: string
  guestName: string
  email: string
  checkIn: string
  checkOut: string
  guests: number
}

export interface Booking extends BookingForm {
  id: string
  createdAt: string
  totalPrice: number
  status: 'confirmed' | 'pending' | 'cancelled'
}
