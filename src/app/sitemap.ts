import type { MetadataRoute } from 'next';
import { getCatalogueFacets } from '@/lib/store';
import { storeGet } from '@/lib/storeApi';
import { articles } from '@/content/journal';
import { playlists } from '@/content/playlists';
import { occasions } from '@/content/occasions';

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3005').replace(/\/$/, '');

interface StoreSitemap {
    products: { _id: string; slug?: string; updatedAt?: string }[];
    companies: { _id: string; slug?: string }[];
    categories: { slug: string }[];
}

/** One entry per page and language, each pointing at the other language. */
const both = (path: string, lastModified?: string): MetadataRoute.Sitemap =>
    (['ar', 'en'] as const).map((locale) => ({
        url: `${SITE}/${locale}${path}`,
        lastModified,
        alternates: { languages: { ar: `${SITE}/ar${path}`, en: `${SITE}/en${path}` } },
    }));

/**
 * Every page a shopper can land on: the store's products, brands and
 * categories (from its /sitemap), and the site's own pages. When the store
 * can't answer, the site's own pages are still listed.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const pages = [
        '',
        '/products',
        '/offers',
        '/brands',
        '/categories',
        '/shop',
        '/quiz',
        '/journal',
        '/playlists',
        '/faq',
        '/about',
        '/contact',
        '/shipping-returns',
        '/privacy',
        '/terms',
        ...occasions.map((o) => `/shop/${o.value}`),
        ...articles.map((a) => `/journal/${a.slug}`),
        ...playlists.map((p) => `/playlists/${p.slug}`),
    ].flatMap((path) => both(path));
    let store: StoreSitemap = { products: [], companies: [], categories: [] };
    let lines: string[] = [];
    try {
        const [map, facets] = await Promise.all([storeGet<StoreSitemap>('/sitemap', {}, { tags: ['catalogue'] }), getCatalogueFacets()]);
        store = map;
        // The family, season and gender pages under /categories, only those with perfumes in them.
        const counted = (rows?: { value: string; count: number }[]) => (rows || []).filter((r) => r.count > 0).map((r) => r.value);
        const genders = Object.entries(facets?.genders || {}).filter(([, n]) => n > 0).map(([g]) => g);
        lines = [...counted(facets?.families), ...counted(facets?.seasons), ...genders].filter((v) => !store.categories.some((c) => c.slug === v));
    } catch {
        // listed without the catalogue until the store answers again
    }
    return [
        ...pages,
        ...[...store.categories.map((c) => c.slug), ...lines].flatMap((slug) => both(`/categories/${slug}`)),
        ...store.companies.filter((c) => c.slug).flatMap((c) => both(`/brands/${c.slug}`)),
        ...store.products.flatMap((p) => both(`/products/${p.slug || p._id}`, p.updatedAt)),
    ];
}
