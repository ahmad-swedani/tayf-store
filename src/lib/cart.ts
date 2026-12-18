import type { Localized } from './types';

/**
 * The bag, kept in the shopper's browser (localStorage `tayf-cart`). Prices
 * here are only what the catalogue showed; every total comes from the server
 * (POST /cart/quote, POST /orders).
 */
export interface CartLine {
    productId: string;
    slug: string;
    name: Localized;
    price: number;
    image: string;
    quantity: number;
    maxOrderable?: number;
    /** The house, shown above the name in the side cart (lines added before it existed have none). */
    brand?: Localized;
}

export const MAX_LINE = 50;

const cap = (line: CartLine, qty: number) =>
    Math.max(0, Math.min(qty, MAX_LINE, typeof line.maxOrderable === 'number' ? line.maxOrderable : MAX_LINE));

export const addLine = (lines: CartLine[], line: CartLine, qty = 1): CartLine[] => {
    const existing = lines.find((l) => l.productId === line.productId);
    if (!existing) return [...lines, { ...line, quantity: cap(line, qty) }].filter((l) => l.quantity > 0);
    return lines.map((l) => (l.productId === line.productId ? { ...l, ...line, quantity: cap(line, l.quantity + qty) } : l));
};

export const setQty = (lines: CartLine[], productId: string, qty: number): CartLine[] =>
    lines.map((l) => (l.productId === productId ? { ...l, quantity: cap(l, qty) } : l)).filter((l) => l.quantity > 0);

export const removeLine = (lines: CartLine[], productId: string): CartLine[] => lines.filter((l) => l.productId !== productId);

export const count = (lines: CartLine[]): number => lines.reduce((s, l) => s + l.quantity, 0);

export const toOrderItems = (lines: CartLine[]) => lines.map((l) => ({ productId: l.productId, quantity: l.quantity }));

const isLine = (x: unknown): x is CartLine => {
    const l = x as CartLine;
    return (
        !!l &&
        typeof l.productId === 'string' &&
        typeof l.slug === 'string' &&
        typeof l.price === 'number' &&
        Number.isInteger(l.quantity) &&
        l.quantity > 0 &&
        !!l.name &&
        typeof l.name.ar === 'string'
    );
};

export const readCart = (json: string | null): CartLine[] => {
    try {
        const data = JSON.parse(json || '[]');
        return Array.isArray(data) ? data.filter(isLine) : [];
    } catch {
        return [];
    }
};
