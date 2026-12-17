'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { Locale } from '@/lib/i18n';
import type { StoreProduct } from '@/lib/types';
import { withoutMissing } from '@/lib/wishlist';
import { useCart } from '@/components/cart/CartProvider';
import { ProductCard } from '@/components/product/ProductCard';

/**
 * The hearts this browser keeps, as cards. The perfumes are asked for once
 * (and again only when a heart is added elsewhere); taking a heart off a
 * card takes it off this page at once.
 */
export function WishlistView({ locale }: { locale: Locale }) {
    const { wishlist, ready, updateWishes } = useCart();
    const ar = locale === 'ar';
    const [items, setItems] = useState<StoreProduct[]>([]);
    const [loaded, setLoaded] = useState<string[] | null>(null);
    const [failed, setFailed] = useState(false);
    const missing = wishlist.filter((id) => !loaded?.includes(id));

    useEffect(() => {
        if (!ready || (loaded && missing.length === 0)) return;
        if (!wishlist.length) {
            setLoaded([]);
            return;
        }
        let live = true;
        const ids = [...wishlist];
        fetch(`/api/products/by-ids?ids=${ids.join(',')}`)
            .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
            .then((body: { items: StoreProduct[] }) => {
                if (!live) return;
                setItems(body.items);
                setLoaded(ids);
                setFailed(false);
                // A perfume the store no longer shows is forgotten, so the header's count matches this page.
                const found = body.items.map((i) => i._id);
                if (found.length < ids.length) updateWishes((prev) => withoutMissing(prev, ids, found));
            })
            .catch(() => live && setFailed(true));
        return () => {
            live = false;
        };
    }, [ready, missing.join(',')]);

    const shown = items.filter((item) => wishlist.includes(item._id));

    if (failed) return <p role="alert" className="py-16 text-center text-red-700">{ar ? 'تعذّر تحميل المفضلة. حدّث الصفحة.' : 'Your wishlist could not load. Refresh the page.'}</p>;
    if (!ready || loaded === null) return <p className="py-16 text-center text-[var(--c-muted)]">…</p>;
    if (!shown.length)
        return (
            <div className="flex flex-col items-center gap-4 py-20 text-center">
                <p className="font-display text-2xl">{ar ? 'لا شيء في المفضلة بعد' : 'Nothing in your wishlist yet'}</p>
                <p className="text-[var(--c-muted)]">{ar ? 'اضغط القلب على أي عطر لتحفظه هنا.' : 'Tap the heart on any perfume to keep it here.'}</p>
                <Link href={`/${locale}/products`} className="rounded-full bg-[var(--c-ink)] px-7 py-3 text-[var(--c-bg)]">
                    {ar ? 'تصفح العطور' : 'Browse perfumes'}
                </Link>
            </div>
        );
    return (
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {shown.map((item) => (
                <li key={item._id}>
                    <ProductCard item={item} locale={locale} />
                </li>
            ))}
        </ul>
    );
}
