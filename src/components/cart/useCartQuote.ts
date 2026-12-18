'use client';

import { useEffect, useRef, useState } from 'react';
import { quoteAction } from '@/app/actions';
import { toOrderItems } from '@/lib/cart';
import type { CartQuote } from '@/lib/types';
import { useCart } from './CartProvider';

/**
 * The server's total for the bag (bundles and delivery, POST /cart/quote),
 * asked again a moment after the quantities settle. A late answer to an
 * older bag is dropped, never shown as the current total. The cart page and
 * the side cart read the same one.
 */
export function useCartQuote(errorLabel: string, enabled = true) {
    const { lines, ready } = useCart();
    const [quote, setQuote] = useState<CartQuote | null>(null);
    const [quoteError, setQuoteError] = useState('');
    const [quoting, setQuoting] = useState(false);
    const itemsKey = JSON.stringify(toOrderItems(lines));
    const latest = useRef(itemsKey);
    latest.current = itemsKey;

    useEffect(() => {
        if (!ready || !enabled) return;
        const items = JSON.parse(itemsKey);
        if (!items.length) {
            setQuote(null);
            setQuoteError('');
            return;
        }
        setQuoting(true);
        const timer = setTimeout(async () => {
            const askedFor = itemsKey;
            let result: Awaited<ReturnType<typeof quoteAction>>;
            try {
                result = await quoteAction(items);
            } catch {
                result = { error: errorLabel };
            }
            if (askedFor !== latest.current) return;
            setQuoting(false);
            if ('error' in result) {
                setQuote(null);
                setQuoteError(result.error);
            } else {
                setQuote(result);
                setQuoteError('');
            }
        }, 350);
        return () => clearTimeout(timer);
    }, [itemsKey, ready, enabled, errorLabel]);

    return { quote, quoteError, quoting };
}
