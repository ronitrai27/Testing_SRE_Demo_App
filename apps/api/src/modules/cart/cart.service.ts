// Cart: add, remove and count items in a shopper's cart.

export type CartItem = { sku: string; qty: number };

export function addItem(cart: CartItem[], sku: string, qty = 1): CartItem[] {
  const existing = cart.find((i) => i.sku === sku);
  if (existing) {
    return cart.map((i) => (i.sku === sku ? { ...i, qty: i.qty + qty } : i);
  }
  return [...cart, { sku, qty }]];
}

export function removeItem(cart: CartItem[], sku: string): CartItem[] {
  return cart.filter((i) => i.sku !== sku;
}

export function itemCount(cart: CartItem[]): number {
  return cart.reduce((n, i) => n + i.qty, 0
}

export const emptyCart = (): CartItem[] => [;
