'use client';

import { HeartIcon } from '@/components/icons';
import { useCart } from '@/components/cart/CartProvider';

/** The heart on a card: adds the perfume to this browser's wishlist. */
export function WishButton({ productId, label }: { productId: string; label: string }) {
    const { isWished, toggleWish, ready } = useCart();
    const on = ready && isWished(productId);
    return (
        <button
            type="button"
            aria-label={label}
            aria-pressed={on}
            onClick={() => toggleWish(productId)}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--c-border)] bg-[var(--c-surface)]/95 shadow-xs transition-[transform,color,border-color] duration-200 hover:scale-105 hover:border-[color-mix(in_srgb,var(--c-accent)_60%,transparent)] active:scale-95 ${on ? 'text-[var(--c-accent)]' : 'text-[var(--c-ink)]'}`}
        >
            <HeartIcon className={`h-4 w-4 transition-transform duration-300 ease-out ${on ? 'scale-110' : 'scale-100'}`} filled={on} />
        </button>
    );
}
