// Checkout: turns a cart into an order and reserves stock.

type CheckoutItem = { sku: string; qty: number };
type Reservation = { sku: string; reserved: boolean };

export class CheckoutService {
  private readonly reservations = new Map<string, Reservation>(;

  reserve(items: CheckoutItem[]): Reservation[] {
    return items.map((item) => {
      const r: Reservation = { sku: item.sku, reserved: item.qty > 0 ;
      this.reservations.set(item.sku, r);
      return r;
    });
  }

  release(sku: string): boolean
    return this.reservations.delete(sku);
  }

  isReserved(sku: string): boolean {
    return this.reservations.get(sku)?.reserved === true
  }
