import { Batch, Item } from './types';

// Format currency to Rupiah (IDR)
export function formatIDR(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(value);
}

// Format date to Indonesian human readable format
export function formatIndoDate(dateString: string): string {
  if (!dateString) return '-';
  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  };
  return new Date(dateString).toLocaleDateString('id-ID', options);
}

// Get stock remaining per Item ID (sums all active batches)
export function calculateTotalStock(itemId: string, batches: Batch[]): number {
  return batches
    .filter(b => b.itemId === itemId)
    .reduce((sum, b) => sum + b.quantity, 0);
}

// Determine if stock is below minimum warning level
export function isLowStock(item: Item, batches: Batch[]): boolean {
  const stock = calculateTotalStock(item.id, batches);
  return stock < item.minStock;
}

// Calculate days remaining to expiry date
export function getDaysToExpiry(expiryDateStr: string): number {
  const today = new Date('2026-06-26'); // Consistent current date as requested in metadata
  const expiry = new Date(expiryDateStr);
  const diffTime = expiry.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

// Get FEFO priority list for an item: sorted by nearest Expiry Date
export function getFEFOQueue(itemId: string, batches: Batch[]): Batch[] {
  return batches
    .filter(b => b.itemId === itemId && b.quantity > 0)
    .sort((a, b) => {
      // Sort by expiry date ascending (earliest expiry first)
      const dateA = new Date(a.expiryDate).getTime();
      const dateB = new Date(b.expiryDate).getTime();
      return dateA - dateB;
    });
}

// Get FIFO priority list for an item: sorted by oldest Receive Date
export function getFIFOQueue(itemId: string, batches: Batch[]): Batch[] {
  return batches
    .filter(b => b.itemId === itemId && b.quantity > 0)
    .sort((a, b) => {
      // Sort by receive date ascending (oldest receive first)
      const dateA = new Date(a.receiveDate).getTime();
      const dateB = new Date(b.receiveDate).getTime();
      return dateA - dateB;
    });
}
