'use client';

import { useState } from 'react';
import { BagIcon, CheckIcon } from '@/components/icons';
import { useCart } from '@/components/cart/CartProvider';
import type { CartLine } from '@/lib/cart';
import { flyToBag } from '@/lib/flyToBag';

/** The round bag button at the foot of a card: one bottle into the bag, flying there from the picture, with a moment's tick. */
export function CardAddButton({ line, label, added }: { line: Omit<CartLine, 'quantity'>; label: string; added: string }) {
    const { add } = useCart();
    const [done, setDone] = useState(false);
    return (
        <button
            type="button"
            aria-label={done ? added : label}
            title={done ? added : label}
            onClick={(e) => {
                add({ ...line, quantity: 1 }, 1);
                // The picture in view: the one a phone swiped to, else the cover.
                const card = e.currentTarget.closest('article');
                flyToBag(card?.querySelector('.pedestal [data-current] img') || card?.querySelector('.pedestal img'));
                setDone(true);
                setTimeout(() => setDone(false), 1600);
            }}
            className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--c-accent)_20%,transparent)] bg-[var(--c-accent)] text-[var(--c-accent-ink)] shadow-sm transition-[transform,box-shadow,filter] duration-200 ease-out hover:-translate-y-px hover:shadow-[0_6px_16px_-4px_color-mix(in_srgb,var(--c-accent)_45%,transparent)] hover:brightness-95 active:translate-y-0 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--c-accent)]"
        >
            <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-px w-2/3 bg-gradient-to-r from-transparent via-white/40 to-transparent" />
            {done ? <CheckIcon className="h-4 w-4" /> : <BagIcon className="h-4 w-4" />}
        </button>
    );
}
