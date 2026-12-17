import { NextResponse, type NextRequest } from 'next/server';
import { storeGet, StoreApiError } from '@/lib/storeApi';
import type { ProductList } from '@/lib/types';
import { inOrder, MAX_WISHES, parseIds } from '@/lib/wishlist';

/**
 * The wishlist's perfumes: this browser keeps only their ids, and the page
 * asks for them here — ONE request to the store's list (`?ids=`), so a
 * wishlist never spends more than one read of the budget this server shares
 * with every page it renders. A perfume the store no longer shows is simply
 * not in the answer; the order of `ids` is kept.
 */
export async function GET(request: NextRequest) {
    const ids = parseIds(request.nextUrl.searchParams.get('ids'));
    if (!ids.length) return NextResponse.json({ items: [] });
    try {
        const list = await storeGet<ProductList>('/products', { ids: ids.join(','), limit: MAX_WISHES }, { tags: ['catalogue'] });
        return NextResponse.json({ items: inOrder(list.items, ids) });
    } catch (e) {
        const status = e instanceof StoreApiError ? e.status : 502;
        return NextResponse.json({ error: (e as Error).message }, { status });
    }
}
