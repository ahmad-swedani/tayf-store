import { NextResponse, type NextRequest } from 'next/server';
import { storeGet, StoreApiError } from '@/lib/storeApi';
import type { StoreProduct } from '@/lib/types';

const ID = /^[a-f0-9]{24}$/i;
const MAX = 50;

/**
 * The wishlist's perfumes: this browser keeps only their ids, and the page
 * asks for them here — fetched from the store server-side, one by one. A
 * perfume the store no longer shows (404) is left out; the order of `ids` is kept.
 */
export async function GET(request: NextRequest) {
    const ids = [...new Set((request.nextUrl.searchParams.get('ids') || '').split(','))].filter((id) => ID.test(id)).slice(0, MAX);
    try {
        const found = await Promise.all(
            ids.map(async (id) => {
                try {
                    const { product } = await storeGet<{ product: StoreProduct }>(`/products/${id}`, {}, { tags: ['catalogue'] });
                    return product;
                } catch (e) {
                    if (e instanceof StoreApiError && e.status === 404) return null;
                    throw e;
                }
            }),
        );
        return NextResponse.json({ items: found.filter(Boolean) });
    } catch (e) {
        const status = e instanceof StoreApiError ? e.status : 502;
        return NextResponse.json({ error: (e as Error).message }, { status });
    }
}
