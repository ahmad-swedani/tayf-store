import { FAMILY, GENDER, OCCASION, SEASON } from './productFacts.ts';
import type { Category } from './types';

/**
 * What a /categories/<slug> page lists: one of the shop's own categories
 * (first, so a shop's «عود» aisle wins over the family), else a family,
 * season, occasion or gender — each as the product list's fixed query.
 */
export type Scope = { kind: 'category' | 'family' | 'season' | 'occasion' | 'gender'; value: string; query: Record<string, string> };

export const resolveCategory = (slug: string, storeCategories: Pick<Category, 'slug'>[]): Scope | null => {
    if (!slug) return null;
    if (storeCategories.some((c) => c.slug === slug)) return { kind: 'category', value: slug, query: { category: slug } };
    if (Object.hasOwn(FAMILY, slug)) return { kind: 'family', value: slug, query: { family: slug } };
    if (Object.hasOwn(SEASON, slug)) return { kind: 'season', value: slug, query: { season: slug } };
    if (Object.hasOwn(OCCASION, slug)) return { kind: 'occasion', value: slug, query: { occasion: slug } };
    if (Object.hasOwn(GENDER, slug)) return { kind: 'gender', value: slug, query: { gender: slug } };
    return null;
};
