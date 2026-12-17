import type { CartQuote } from './types';

/**
 * What the bag shows per line: the server's unit price and line total from
 * the quote when it has them (a price changed since the perfume was added is
 * the server's now), the catalogue price kept in the bag only until it does.
 */
export const pricedLines = <L extends { productId: string; price: number; quantity: number }>(lines: L[], quote: Pick<CartQuote, 'lines'> | null) => {
    const byId = new Map((quote?.lines || []).map((l) => [l.productId, l]));
    return lines.map((line) => {
        const q = byId.get(line.productId);
        return q
            ? { ...line, unitPrice: q.unitPrice, lineTotal: q.lineTotal, fromServer: true }
            : { ...line, unitPrice: line.price, lineTotal: Math.round(line.price * line.quantity * 100) / 100, fromServer: false };
    });
};

const ID = /\b[0-9a-f]{24}\b/i;

/** The bag line the server refused («المنتج غير متوفر: <id>»), when it is one of ours. */
export const unavailableId = (message: string, productIds: string[]): string | null => {
    const id = message.match(ID)?.[0];
    return id && productIds.includes(id) ? id : null;
};

/** The server's message without the ids it names. */
export const cleanError = (message: string): string =>
    message
        .replace(/:?\s*\b[0-9a-f]{24}\b/gi, '')
        .replace(/\s+،/g, '،')
        .trim();
