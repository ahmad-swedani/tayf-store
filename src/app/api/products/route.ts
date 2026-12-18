import { NextResponse, type NextRequest } from 'next/server';
import { listingQuery, PAGE_SIZE } from '@/lib/listing';
import { storeGet, StoreApiError } from '@/lib/storeApi';
import type { ProductList } from '@/lib/types';

/**
 * «تحميل المزيد»: the next page of the same list, fetched by the browser from
 * this site and passed on to the store API from the server — the browser
 * never calls the API itself. Only the list's own params go through.
 */
export async function GET(request: NextRequest) {
    const raw = Object.fromEntries(request.nextUrl.searchParams.entries());
    const { api } = listingQuery(raw);
    delete api.facets;
    // A short list (the side cart's free-delivery suggestions) asks for fewer than a page.
    const limit = Number(raw.limit);
    if (Number.isInteger(limit) && limit >= 1 && limit < PAGE_SIZE) api.limit = limit;
    try {
        const list = await storeGet<ProductList>('/products', api, { tags: ['catalogue'] });
        return NextResponse.json({ items: list.items, hasMore: list.hasMore, total: list.total });
    } catch (e) {
        const status = e instanceof StoreApiError ? e.status : 502;
        return NextResponse.json({ error: (e as Error).message }, { status });
    }
}
