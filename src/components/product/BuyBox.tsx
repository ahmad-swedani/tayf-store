'use client';

import { useState } from 'react';
import { WhatsappIcon } from '@/components/icons';
import { useCart } from '@/components/cart/CartProvider';
import type { CartLine } from '@/lib/cart';
import { flyToBag } from '@/lib/flyToBag';
import type { Dict } from '@/dictionaries';
import { pick, type Locale } from '@/lib/i18n';
import { QuickOrderSheet } from '@/components/cart/QuickOrderSheet';

/**
 * Quantity, «أضف للسلة» and «اطلب عبر واتساب»: the quick-order sheet, which
 * saves the order in the POS and then opens WhatsApp.
 */
export function BuyBox({
    line,
    max,
    locale,
    orderLabels,
    cliq,
    labels,
}: {
    line: Omit<CartLine, 'quantity'>;
    max: number;
    locale: Locale;
    orderLabels: Dict['order'];
    cliq: boolean;
    labels: { quantity: string; add: string; added: string; whatsapp: string; hint: string };
}) {
    const { add } = useCart();
    const [qty, setQty] = useState(1);
    const [added, setAdded] = useState(false);
    const [sheet, setSheet] = useState(false);
    const top = Math.max(1, Math.min(max, 50));

    return (
        <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
                <span className="text-sm text-[var(--c-muted)]">{labels.quantity}</span>
                <div className="flex items-center rounded-full border border-[var(--c-border)]">
                    <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-4 py-2" aria-label="-">
                        −
                    </button>
                    <span className="min-w-8 text-center tabular-nums" aria-live="polite">
                        {qty}
                    </span>
                    <button type="button" onClick={() => setQty((q) => Math.min(top, q + 1))} className="px-4 py-2" aria-label="+">
                        +
                    </button>
                </div>
            </div>
            <button
                type="button"
                onClick={(e) => {
                    add({ ...line, quantity: qty }, qty);
                    flyToBag(document.querySelector('[data-fly-source]'), e.currentTarget);
                    setAdded(true);
                    setTimeout(() => setAdded(false), 2000);
                }}
                className="rounded-full bg-[var(--c-ink)] py-4 text-[var(--c-bg)]"
            >
                {added ? labels.added : labels.add}
            </button>
            <button type="button" onClick={() => setSheet(true)} className="flex items-center justify-center gap-2 rounded-full border border-[var(--c-ink)] py-4">
                <WhatsappIcon />
                {labels.whatsapp}
            </button>
            <p className="text-center text-xs text-[var(--c-muted)]">{labels.hint}</p>
            {sheet && (
                <QuickOrderSheet
                    items={[{ productId: line.productId, quantity: qty }]}
                    title={`${pick(line.name, locale)} × ${qty}`}
                    locale={locale}
                    d={orderLabels}
                    cliq={cliq}
                    onClose={() => setSheet(false)}
                />
            )}
        </div>
    );
}
