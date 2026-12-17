'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { placeOrderAction } from '@/app/actions';
import type { OrderForm } from '@/lib/orderForm';
import { orderKeyFor, type OrderKey } from '@/lib/orderKey';
import { newOrderKey, rememberCustomer } from './customer';

const KEY_STORE = 'tayf-order-key';
const readKey = (): OrderKey | null => {
    try {
        return JSON.parse(sessionStorage.getItem(KEY_STORE) || 'null');
    } catch {
        return null;
    }
};

/**
 * Sends the order (saved in the POS first), then opens WhatsApp with the
 * server's message and shows the confirmation. The idempotency key is kept
 * with the bag in this tab until an order succeeds, so a retry — after a
 * network drop, a refusal or a reload — makes one order, not two. After a
 * success the button stays busy until the confirmation page is shown.
 */
export const usePlaceOrder = (locale: string, onPlaced?: () => void) => {
    const router = useRouter();
    const [sending, setSending] = useState(false);
    const [error, setError] = useState<{ field?: string; message: string } | null>(null);

    const place = async (form: OrderForm, items: { productId: string; quantity: number }[]) => {
        if (sending) return;
        setSending(true);
        setError(null);
        const key = orderKeyFor(readKey(), JSON.stringify(items), newOrderKey);
        sessionStorage.setItem(KEY_STORE, JSON.stringify(key));
        let result: Awaited<ReturnType<typeof placeOrderAction>>;
        try {
            result = await placeOrderAction(form, items, key.key);
        } catch {
            setSending(false);
            setError({ message: 'تعذّر الاتصال، تأكد من الإنترنت وحاول مرة أخرى' });
            return;
        }
        if ('error' in result) {
            setSending(false);
            setError({ field: result.field, message: result.error });
            return;
        }
        rememberCustomer(form);
        sessionStorage.setItem(`tayf-order-${result.order._id}`, JSON.stringify(result));
        sessionStorage.removeItem(KEY_STORE);
        onPlaced?.();
        if (result.whatsapp.link) window.open(result.whatsapp.link, '_blank', 'noopener');
        router.push(`/${locale}/order/${result.order._id}`);
    };
    return { place, sending, error, setError };
};
