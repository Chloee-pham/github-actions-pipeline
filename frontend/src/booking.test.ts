import { calculateTotal, formatCurrency } from './booking';

describe('calculateTotal', () => {
  it('multiplies price by quantity', () => {
    expect(calculateTotal(50, 3)).toBe(150);
  });

  it('returns 0 for zero quantity', () => {
    expect(calculateTotal(50, 0)).toBe(0);
  });
});

describe('formatCurrency', () => {
  it('formats USD correctly', () => {
    expect(formatCurrency(150)).toBe('$150.00');
  });
});
