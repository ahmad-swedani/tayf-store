'use client';

import Link from 'next/link';
import { BagIcon, HeartIcon } from '@/components/icons';
import { useCart } from '@/components/cart/CartProvider';

/** Wishlist and bag, with their counts from this browser. */
export function HeaderActions({ locale, labels }: { locale: string; labels: { wishlist: string; bag: string } }) {
    const { count, wishlist, ready } = useCart();
    const badge = (n: number) =>
        ready && n > 0 ? (
            <span className="absolute -top-1 -end-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--c-accent)] px-1 text-[10px] text-[var(--c-accent-ink)]">
                {n}
            </span>
        ) : null;
    return (
        <>
            <Link href={`/${locale}/wishlist`} aria-label={labels.wishlist} className="relative p-2 hover:text-[var(--c-accent)]">
                <HeartIcon />
                {badge(wishlist.length)}
            </Link>
            <Link href={`/${locale}/cart`} aria-label={labels.bag} className="relative p-2 hover:text-[var(--c-accent)]">
                <BagIcon />
                {badge(count)}
            </Link>
        </>
    );
}
