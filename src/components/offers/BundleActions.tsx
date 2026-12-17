'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Dict } from '@/dictionaries';
import type { CartLine } from '@/lib/cart';
import type { Locale } from '@/lib/i18n';
import { WhatsappIcon } from '@/components/icons';
import { useCart } from '@/components/cart/CartProvider';
import { QuickOrderSheet } from '@/components/cart/QuickOrderSheet';

/** «أضف الباقة للسلة» and «اطلب الباقة عبر واتساب» for one bundle's orderable perfumes. */
export function BundleActions({
    lines,
    canAdd,
    title,
    locale,
    labels,
    orderLabels,
    cliq,
}: {
    lines: CartLine[];
    canAdd: boolean;
    title: string;
    locale: Locale;
    labels: { add: string; order: string; unavailable: string };
    orderLabels: Dict['order'];
    cliq: boolean;
}) {
    const { add } = useCart();
    const router = useRouter();
    const [sheet, setSheet] = useState(false);
    if (!canAdd) return <p className="text-sm text-[var(--c-muted)]">{labels.unavailable}</p>;
    return (
        <div className="flex flex-col gap-2 sm:flex-row">
            <button
                type="button"
                onClick={() => {
                    for (const line of lines) add(line, 1);
                    router.push(`/${locale}/cart`);
                }}
                className="flex-1 rounded-full bg-[var(--c-ink)] py-3 text-[var(--c-bg)]"
            >
                {labels.add}
            </button>
            <button type="button" onClick={() => setSheet(true)} className="flex flex-1 items-center justify-center gap-2 rounded-full border border-[var(--c-ink)] py-3">
                <WhatsappIcon className="h-4 w-4" />
                {labels.order}
            </button>
            {sheet && (
                <QuickOrderSheet
                    items={lines.map((l) => ({ productId: l.productId, quantity: 1 }))}
                    title={title}
                    locale={locale}
                    d={orderLabels}
                    cliq={cliq}
                    onClose={() => setSheet(false)}
                />
            )}
        </div>
    );
}
