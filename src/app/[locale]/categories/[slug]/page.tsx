import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { t } from '@/dictionaries';
import { isLocale, pick, type Locale } from '@/lib/i18n';
import { FAMILY, GENDER, OCCASION, SEASON, label } from '@/lib/productFacts';
import { categoryMeta, resolveCategory, type Scope } from '@/lib/scopes';
import { getCatalogueFacets, getStore } from '@/lib/store';
import { Listing } from '@/components/listing/Listing';
import { categoryLines } from '@/content/categories';

const titleOf = (scope: Scope, store: Awaited<ReturnType<typeof getStore>>, locale: Locale) => {
    if (scope.kind === 'category') return pick(store.categories.find((c) => c.slug === scope.value)?.name, locale);
    const table = { family: FAMILY, season: SEASON, occasion: OCCASION, gender: GENDER }[scope.kind];
    return label(table, scope.value, locale);
};

export async function generateMetadata({ params }: PageProps<'/[locale]/categories/[slug]'>): Promise<Metadata> {
    const { locale, slug } = await params;
    if (!isLocale(locale)) return {};
    const store = await getStore();
    const scope = resolveCategory(slug, store.categories);
    if (!scope) return {};
    const meta = categoryMeta(scope, await getCatalogueFacets());
    return {
        title: titleOf(scope, store, locale),
        ...(meta.index ? {} : { robots: { index: false, follow: true } }),
        ...(meta.canonical ? { alternates: { canonical: `/${locale}${meta.canonical}` } } : {}),
    };
}

/** One way into the catalogue (an aisle, a family, a season, an occasion, a gender). */
export default async function CategoryPage({ params, searchParams }: PageProps<'/[locale]/categories/[slug]'>) {
    const { locale: raw, slug } = await params;
    if (!isLocale(raw)) notFound();
    const locale: Locale = raw;
    const store = await getStore();
    const scope = resolveCategory(slug, store.categories);
    if (!scope) notFound();
    const d = t(locale);
    const title = titleOf(scope, store, locale);
    return (
        <Listing
            locale={locale}
            raw={await searchParams}
            fixed={scope.query}
            title={title}
            intro={Object.hasOwn(categoryLines, slug) ? pick(categoryLines[slug], locale) : undefined}
            crumbs={[
                { href: `/${locale}/categories`, label: d.nav.categories },
                { href: `/${locale}/categories/${slug}`, label: title },
            ]}
        />
    );
}
