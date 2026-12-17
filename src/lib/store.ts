import 'server-only';
import { cache } from 'react';
import { storeGet } from './storeApi';
import type { Facets, ProductList, StoreHome, StoreInfo } from './types';

/**
 * The reads every page shares, deduplicated per request (`cache`) and cached
 * between requests under the tags the revalidate webhook clears.
 */
export const getStore = cache(async (): Promise<StoreInfo> => {
    const { store } = await storeGet<{ store: StoreInfo }>('/', {}, { tags: ['store'] });
    return store;
});

/** The whole catalogue's facets (brands, accords, families… with counts). */
export const getCatalogueFacets = cache(async (): Promise<Facets | null> => {
    const list = await storeGet<ProductList>('/products', { facets: 1, limit: 1 }, { tags: ['catalogue'] });
    return list.facets ?? null;
});

export const getHome = cache(async (): Promise<StoreHome> => {
    const { home } = await storeGet<{ home: StoreHome }>('/home', {}, { tags: ['home', 'catalogue'] });
    return home ?? { sections: [] };
});
