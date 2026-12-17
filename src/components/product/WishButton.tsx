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
            className={`absolute end-2 top-2 rounded-full bg-[var(--c-bg)]/90 p-2 ${on ? 'text-[var(--c-accent)]' : 'text-[var(--c-ink)]'}`}
        >
            <HeartIcon className="h-4 w-4" filled={on} />
        </button>
    );
}
