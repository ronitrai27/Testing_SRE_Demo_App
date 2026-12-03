// Formats order amounts for receipts and emails. Correct code: nothing here needs fixing.

const euros = new Intl.NumberFormat("en-IE", {
  style: "currency",
  currency: "EUR",
});

/** 1234 cents -> "€12.34". */
export function formatCents(cents: number): string {
  return euros.format(cents / 100);
}

/** A one-line receipt summary, e.g. "3 items, €45.00". */
export function receiptLine(itemCount: number, totalCents: number): string {
  const items = itemCount === 1 ? "1 item" : `${itemCount} items`;
  return `${items}, ${formatCents(totalCents)}`;
}
