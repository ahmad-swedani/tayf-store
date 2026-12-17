'use server';

import { orderBody, validateOrderForm, type OrderForm } from '@/lib/orderForm';
import { StoreApiError, storePost } from '@/lib/storeApi';
import { getStore } from '@/lib/store';
import type { CartQuote, PlacedOrder } from '@/lib/types';

/**
 * The bag's prices and the order, asked of the store API from this server:
 * the browser never calls the API, and every amount shown or charged is the
 * server's (POST /cart/quote, POST /orders — the same pricing).
 */
type Items = { productId: string; quantity: number }[];

const clean = (items: Items): Items =>
    (Array.isArray(items) ? items : [])
        .filter((i) => i && typeof i.productId === 'string' && Number.isInteger(i.quantity) && i.quantity > 0)
        .slice(0, 100)
        .map((i) => ({ productId: i.productId, quantity: Math.min(i.quantity, 50) }));

const message = (e: unknown) => (e instanceof StoreApiError || e instanceof Error ? e.message : 'حدث خطأ، حاول مرة أخرى');

export async function quoteAction(items: Items): Promise<CartQuote | { error: string }> {
    const list = clean(items);
    if (!list.length) return { error: 'السلة فارغة' };
    try {
        return await storePost<CartQuote>('/cart/quote', { items: list });
    } catch (e) {
        return { error: message(e) };
    }
}

export async function placeOrderAction(form: OrderForm, items: Items, idempotencyKey: string): Promise<PlacedOrder | { error: string; field?: string }> {
    const problem = validateOrderForm(form);
    if (problem) return { error: problem.message, field: problem.field };
    const list = clean(items);
    if (!list.length) return { error: 'السلة فارغة' };
    try {
        const store = await getStore();
        const cliq = store.payment?.methods?.find((m) => m.kind === 'cliq');
        if (form.payment === 'cliq' && !store.payment?.transferEnabled) return { error: 'الدفع عبر CliQ غير متاح حالياً' };
        const key = /^[A-Za-z0-9_-]{16,128}$/.test(idempotencyKey) ? idempotencyKey : undefined;
        return await storePost<PlacedOrder>('/orders', orderBody(form, list, cliq?.label || cliq?.alias || 'CliQ'), key ? { 'Idempotency-Key': key } : {});
    } catch (e) {
        return { error: message(e) };
    }
}
