export interface Booking {
  id: string;
  userId: string;
  resourceId: string;
  startDate: Date;
  endDate: Date;
}

export function isValidBooking(booking: Partial<Booking>): boolean {
  if (!booking.userId || !booking.resourceId) return false;
  if (!booking.startDate || !booking.endDate) return false;
  return booking.startDate < booking.endDate;
}

export function getDurationDays(start: Date, end: Date): number {
  const ms = end.getTime() - start.getTime();
  return Math.ceil(ms / (1000 * 60 * 60 * 24));
}
