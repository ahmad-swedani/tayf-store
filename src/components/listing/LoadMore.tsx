'use client';

import { useState } from 'react';
import { fill } from '@/dictionaries';
import type { Locale } from '@/lib/i18n';
import type { StoreProduct } from '@/lib/types';
import { ProductCard } from '@/components/product/ProductCard';

/**
 * «تحميل المزيد»: the next 36 of the same list, from this site's
 * /api/products (which asks the store API from the server).
 */
export function LoadMore({
    query,
    shown,
    total,
    locale,
    labels,
}: {
    query: string;
    shown: number;
    total: number;
    locale: Locale;
    labels: { loadMore: string; showing: string; error: string };
}) {
    const [items, setItems] = useState<StoreProduct[]>([]);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const count = shown + items.length;

    const more = async () => {
        setLoading(true);
        setError('');
        try {
            const params = new URLSearchParams(query);
            params.set('page', String(page + 1));
            const res = await fetch(`/api/products?${params}`);
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || labels.error);
            setItems((prev) => [...prev, ...data.items]);
            setPage((p) => p + 1);
        } catch (e) {
            setError((e as Error).message || labels.error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            {items.length > 0 && (
                <div className="mt-3 grid grid-cols-2 gap-3 sm:mt-4 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
                    {items.map((item) => (
                        <ProductCard key={item._id} item={item} locale={locale} />
                    ))}
                </div>
            )}
            <div className="mt-12 flex flex-col items-center gap-3">
                <p className="text-sm text-[var(--c-muted)]">{fill(labels.showing, { shown: count, total })}</p>
                {count < total && (
                    <button type="button" onClick={more} disabled={loading} className="rounded-full border border-[var(--c-ink)] px-8 py-3 text-sm disabled:opacity-50">
                        {labels.loadMore}
                    </button>
                )}
                {error && <p className="text-sm text-red-700">{error}</p>}
            </div>
        </>
    );
}
