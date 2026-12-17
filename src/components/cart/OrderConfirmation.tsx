'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { Dict } from '@/dictionaries';
import { formatPrice } from '@/lib/format';
import type { Locale } from '@/lib/i18n';
import type { PlacedOrder } from '@/lib/types';
import { WhatsappIcon } from '@/components/icons';

/**
 * After the order: its number, what the shopper pays, and WhatsApp again —
 * from the answer kept in this tab (the order itself is already in the POS).
 */
export function OrderConfirmation({ id, locale, d }: { id: string; locale: Locale; d: Pick<Dict, 'order' | 'cart' | 'common'> }) {
    const [placed, setPlaced] = useState<PlacedOrder | null | undefined>(undefined);
    useEffect(() => {
        try {
            setPlaced(JSON.parse(sessionStorage.getItem(`tayf-order-${id}`) || 'null'));
        } catch {
            setPlaced(null);
        }
    }, [id]);

    return (
        <div className="mx-auto flex max-w-xl flex-col items-center gap-5 py-20 text-center">
            <p className="text-5xl text-[var(--c-accent)]">✓</p>
            <h1 className="font-display text-4xl font-bold">{d.order.thanks}</h1>
            <p className="text-sm text-[var(--c-muted)]">
                {d.order.number}: <span dir="ltr" className="font-mono">{id}</span>
            </p>
            {placed && (
                <dl className="w-full rounded-md border border-[var(--c-border)] bg-[var(--c-surface)] p-5 text-sm">
                    <div className="flex justify-between">
                        <dt>{d.order.goods}</dt>
                        <dd>{formatPrice(placed.order.total, locale)}</dd>
                    </div>
                    <div className="flex justify-between">
                        <dt>{d.cart.delivery}</dt>
                        <dd>{placed.order.deliveryFee > 0 ? formatPrice(placed.order.deliveryFee, locale) : d.cart.free}</dd>
                    </div>
                    <div className="mt-2 flex justify-between border-t border-[var(--c-border)] pt-2 font-bold">
                        <dt>{d.cart.total}</dt>
                        <dd>{formatPrice(placed.order.grandTotal, locale)}</dd>
                    </div>
                </dl>
            )}
            <p className="leading-7 text-[var(--c-muted)]">{d.order.thanksText}</p>
            {placed?.whatsapp.link && (
                <a href={placed.whatsapp.link} target="_blank" rel="noopener" className="flex items-center gap-2 rounded-full bg-[var(--c-ink)] px-7 py-3 text-[var(--c-bg)]">
                    <WhatsappIcon />
                    {d.order.openWhatsapp}
                </a>
            )}
            <Link href={`/${locale}/products`} className="text-sm text-[var(--c-accent)] underline underline-offset-4">
                {d.cart.continue}
            </Link>
        </div>
    );
}
