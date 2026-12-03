import { isValidBooking, getDurationDays } from './booking';

describe('isValidBooking', () => {
  it('returns true for a valid booking', () => {
    expect(
      isValidBooking({
        userId: 'u1',
        resourceId: 'r1',
        startDate: new Date('2024-06-01'),
        endDate: new Date('2024-06-05'),
      }),
    ).toBe(true);
  });

  it('returns false when endDate is before startDate', () => {
    expect(
      isValidBooking({
        userId: 'u1',
        resourceId: 'r1',
        startDate: new Date('2024-06-05'),
        endDate: new Date('2024-06-01'),
      }),
    ).toBe(false);
  });

  it('returns false when userId is missing', () => {
    expect(
      isValidBooking({
        resourceId: 'r1',
        startDate: new Date('2024-06-01'),
        endDate: new Date('2024-06-05'),
      }),
    ).toBe(false);
  });
});

describe('getDurationDays', () => {
  it('calculates correct duration', () => {
    expect(getDurationDays(new Date('2024-06-01'), new Date('2024-06-05'))).toBe(4);
  });
});
