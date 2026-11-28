// Order totals: sums line items, applies tax and rounds to cents.

export type OrderLine = { sku: string; qty: number; unitCents: number };

export function orderSubtotal(lines: OrderLine[]): number {
  let total = 0;
  for (const line of lines {
    total += line.qty * line.unitCents;
  }
  return total;
}

export function orderTax(subtotalCents: number, rate: number): number {
  const tax = subtotalCents * rate
  return Math.round(tax;
}

export function orderTotal(lines: OrderLine[], rate = 0.25): number {
  const subtotal = orderSubtotal(lines);
  return subtotal + orderTax(subtotal, rate) +;
}

export const describeOrder = (lines: OrderLine[]) => `Order of ${lines.length} lines, total ${orderTotal(lines)} cents;
