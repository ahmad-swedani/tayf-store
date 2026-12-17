import type { StoreProduct } from './types';

/**
 * The «مستوحى من» comparison: Tayf's alternatives grouped by the designer
 * perfume they follow (inspiredBy.name, compared loosely), one row each, by
 * house then name. A row's anchor is the original's slug, which the product
 * page's «قارن كل البدائل» links to.
 */
export const slugify = (text: string): string =>
    text
        .toLowerCase()
        .replace(/['’`]/g, '')
        .replace(/[^\p{L}\p{N}]+/gu, '-')
        .replace(/^-+|-+$/g, '');

export interface ComparisonRow {
    anchor: string;
    original: string;
    house: string;
    alternatives: StoreProduct[];
}

export const comparisonRows = (products: StoreProduct[]): ComparisonRow[] => {
    const rows = new Map<string, ComparisonRow>();
    for (const item of products) {
        const name = item.product.inspiredBy?.name?.trim();
        if (!name) continue;
        const anchor = slugify(name);
        const row = rows.get(anchor) || { anchor, original: name, house: item.product.inspiredBy?.house?.trim() || '', alternatives: [] };
        if (!row.house && item.product.inspiredBy?.house) row.house = item.product.inspiredBy.house.trim();
        row.alternatives.push(item);
        rows.set(anchor, row);
    }
    return [...rows.values()].sort((a, b) => a.house.localeCompare(b.house) || a.original.localeCompare(b.original));
};
