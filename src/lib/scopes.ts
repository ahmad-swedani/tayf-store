import { FAMILY, GENDER, OCCASION, SEASON } from './productFacts.ts';
import type { Category, Facets } from './types';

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

/**
 * How search engines should treat a /categories/<slug> page: a way in with no
 * perfumes yet is not indexed (a thin page), and an occasion's canonical page
 * is its richer hub under /shop. With no facets to go by, no verdict.
 */
export const categoryMeta = (
    scope: Pick<Scope, 'kind' | 'value'>,
    facets: Pick<Facets, 'categories' | 'families' | 'seasons' | 'occasions' | 'genders'> | null,
): { index: boolean; canonical: string | null } => {
    const canonical = scope.kind === 'occasion' ? `/shop/${scope.value}` : null;
    if (!facets) return { index: true, canonical };
    const rows = (list: { count: number; value?: string; slug?: string }[] | undefined, key: 'value' | 'slug') =>
        (list || []).find((r) => r[key] === scope.value)?.count || 0;
    const count =
        scope.kind === 'category'
            ? rows(facets.categories, 'slug')
            : scope.kind === 'family'
              ? rows(facets.families, 'value')
              : scope.kind === 'season'
                ? rows(facets.seasons, 'value')
                : scope.kind === 'occasion'
                  ? rows(facets.occasions, 'value')
                  : facets.genders?.[scope.value as keyof Facets['genders']] || 0;
    return { index: count > 0, canonical };
};
