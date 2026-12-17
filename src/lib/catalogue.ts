import 'server-only';
import { cache } from 'react';
import { inBatches } from './batches';
import { storeGet } from './storeApi';
import type { ProductList, StoreProduct } from './types';

/**
 * The whole catalogue, page by page (60 at a time), for the pages that must
 * see every product at once — the «مستوحى من» table. Cached under
 * `catalogue` like every product read, so it is rebuilt only when the shop's
 * catalogue changes.
 */
const PAGE = 60;
const MAX_PAGES = 50;

export const allProducts = cache(async (): Promise<StoreProduct[]> => {
    const first = await storeGet<ProductList>('/products', { limit: PAGE, page: 1 }, { tags: ['catalogue'] });
    const pages = Math.min(MAX_PAGES, Math.ceil(first.total / PAGE));
    // Four pages at a time: the store meters this server's reads.
    const rest = await inBatches(
        Array.from({ length: Math.max(0, pages - 1) }, (_, i) => i + 2),
        4,
        (page) => storeGet<ProductList>('/products', { limit: PAGE, page }, { tags: ['catalogue'] }),
    );
    return [first, ...rest].flatMap((p) => p.items);
});
