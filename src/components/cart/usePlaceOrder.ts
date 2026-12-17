'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { placeOrderAction } from '@/app/actions';
import type { OrderForm } from '@/lib/orderForm';
import { newOrderKey, rememberCustomer } from './customer';

/**
 * Sends the order (saved in the POS first), then opens WhatsApp with the
 * server's message and shows the confirmation. The same key is reused until
 * the order is placed, so a retry or a double tap makes one order.
 */
export const usePlaceOrder = (locale: string, onPlaced?: () => void) => {
    const router = useRouter();
    const key = useRef(newOrderKey());
    const [sending, setSending] = useState(false);
    const [error, setError] = useState<{ field?: string; message: string } | null>(null);

    const place = async (form: OrderForm, items: { productId: string; quantity: number }[]) => {
        setSending(true);
        setError(null);
        const result = await placeOrderAction(form, items, key.current);
        setSending(false);
        if ('error' in result) {
            setError({ field: result.field, message: result.error });
            return;
        }
        rememberCustomer(form);
        sessionStorage.setItem(`tayf-order-${result.order._id}`, JSON.stringify(result));
        key.current = newOrderKey();
        onPlaced?.();
        if (result.whatsapp.link) window.open(result.whatsapp.link, '_blank', 'noopener');
        router.push(`/${locale}/order/${result.order._id}`);
    };
    return { place, sending, error, setError };
};
