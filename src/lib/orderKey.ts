/**
 * The idempotency key of the order being placed, kept (in sessionStorage)
 * with the bag it was made for: a retry — even after a reload — of the same
 * bag reuses it, so POS-be answers with the order it already saved instead
 * of making a second one. Another bag gets a new key.
 */
export interface OrderKey {
    items: string;
    key: string;
}

export const orderKeyFor = (saved: OrderKey | null, items: string, mint: () => string): OrderKey =>
    saved && saved.items === items && saved.key ? saved : { items, key: mint() };
