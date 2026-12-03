export function calculateTotal(price: number, quantity: number): number {
  return price * quantity;
}

export function formatCurrency(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);
}
