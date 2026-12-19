import Link from 'next/link';
import { fill, t } from '@/dictionaries';
import { formatNumber, formatPrice } from '@/lib/format';
import { pick, type Locale } from '@/lib/i18n';
import { listingQuery } from '@/lib/listing';
import { CONCENTRATION, FAMILY, GENDER, OCCASION, SEASON, label } from '@/lib/productFacts';
import { storeGet } from '@/lib/storeApi';
import type { ProductList } from '@/lib/types';
import { ProductCard } from '@/components/product/ProductCard';
import { Filters, SortSelect, type FilterGroup } from '@/components/listing/Filters';
import { LoadMore } from '@/components/listing/LoadMore';

/**
 * A product list with its filters, sort, «تحميل المزيد» and directory — the
 * body of /products, and of every page that lists a scope of it (a brand, a
 * category, an occasion). `fixed` is that scope: always applied, never one of
 * the filters offered.
 */
export async function Listing({
    locale,
    raw,
    fixed = {},
    title,
    intro,
    crumbs,
}: {
    locale: Locale;
    raw: Record<string, string | string[] | undefined>;
    fixed?: Record<string, string>;
    title: string;
    intro?: React.ReactNode;
    crumbs: { href: string; label: string }[];
}) {
    const { api, active } = listingQuery(raw, fixed);
    const list = await storeGet<ProductList>('/products', api, { tags: ['catalogue'] });
    const d = t(locale);
    const f = list.facets;

    // A brand or accord is found by its name in either language.
    const also = (name: { ar?: string; en?: string } | undefined): string[] => [name?.ar, name?.en].filter((n): n is string => !!n);
    const facts = (key: string, title: string, rows: { value: string; count: number }[] | undefined, table: Record<string, { ar: string; en: string }>) => ({
        key,
        title,
        options: (rows || []).map((r) => ({ value: r.value, label: label(table, r.value, locale), count: formatNumber(r.count, locale) })),
    });
    const groups: FilterGroup[] = f
        ? [
              {
                  key: 'gender',
                  title: d.listing.gender,
                  options: (['men', 'women', 'unisex'] as const).filter((g) => f.genders[g] > 0).map((g) => ({ value: g, label: label(GENDER, g, locale), count: formatNumber(f.genders[g], locale) })),
              },
              facts('family', d.listing.families, f.families, FAMILY),
              {
                  key: 'company',
                  title: d.listing.brand,
                  options: f.companies.filter((c) => c.slug).map((c) => ({ value: c.slug as string, label: pick(c.name, locale), keywords: also(c.name), count: formatNumber(c.count, locale) })),
              },
              { key: 'accord', title: d.listing.accords, options: f.accords.map((a) => ({ value: a.slug, label: pick(a.name, locale), keywords: also(a.name), count: formatNumber(a.count, locale), color: a.color })) },
              facts('season', d.listing.seasons, f.seasons, SEASON),
              facts('occasion', d.listing.occasions, f.occasions, OCCASION),
              facts('concentration', d.listing.concentrations, f.concentrations, CONCENTRATION),
          ]
        : [];
    // What the page is about is not offered as a filter.
    const offered = groups.filter((g) => !(g.key in fixed));

    // The same query, minus the page, for «تحميل المزيد».
    const query = new URLSearchParams(Object.entries(raw).flatMap(([k, v]) => (k === 'page' || v === undefined ? [] : [[k, Array.isArray(v) ? v.join(',') : v]])));
    for (const [k, v] of Object.entries(fixed)) query.set(k, v);
    const search = typeof raw.search === 'string' ? raw.search : '';

    return (
        <main className="mx-auto max-w-7xl px-4 py-10 lg:px-8">
            <nav aria-label="breadcrumb" className="mb-6 text-xs text-[var(--c-muted)]">
                <Link href={`/${locale}`}>{d.common.home}</Link>
                {crumbs.map((c, i) =>
                    i === crumbs.length - 1 ? (
                        <span key={c.href}> / {c.label}</span>
                    ) : (
                        <span key={c.href}>
                            {' '}
                            / <Link href={c.href}>{c.label}</Link>
                        </span>
                    ),
                )}
            </nav>
            <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="font-display text-4xl font-bold">{search ? `«${search}»` : title}</h1>
                    <p className="mt-2 text-sm text-[var(--c-muted)]">{fill(d.listing.count, { count: formatNumber(list.total, locale) })}</p>
                    {intro && <div className="mt-4 max-w-3xl text-sm leading-7 text-[var(--c-muted)]">{intro}</div>}
                </div>
                <div className="flex items-center gap-3">
                    <Filters
                        mode="sheet"
                        groups={offered}
                        flags={[
                            { key: 'inStock', label: d.listing.inStockOnly },
                            { key: 'onSale', label: d.listing.onSaleOnly },
                        ]}
                        labels={{ filters: d.listing.filters, clear: d.listing.clear, apply: d.listing.apply, close: d.nav.close, search: d.listing.filterSearch, noMatch: d.listing.filterNoMatch, matches: d.listing.filterMatches, clearSearch: d.listing.filterClearSearch }}
                    />
                    <SortSelect
                        label={d.listing.sort}
                        options={[
                            { value: 'default', label: d.listing.sortDefault },
                            { value: 'newest', label: d.listing.sortNewest },
                            { value: 'price-asc', label: d.listing.sortPriceAsc },
                            { value: 'price-desc', label: d.listing.sortPriceDesc },
                        ]}
                    />
                </div>
            </header>

            <div className="lg:grid lg:grid-cols-[240px_1fr] lg:gap-10">
                {/* The desktop rail; the phone's sheet is opened by the button above. */}
                <div className="hidden lg:block">
                    <Filters
                        mode="rail"
                        groups={offered}
                        flags={[
                            { key: 'inStock', label: d.listing.inStockOnly },
                            { key: 'onSale', label: d.listing.onSaleOnly },
                        ]}
                        labels={{ filters: d.listing.filters, clear: d.listing.clear, apply: d.listing.apply, close: d.nav.close, search: d.listing.filterSearch, noMatch: d.listing.filterNoMatch, matches: d.listing.filterMatches, clearSearch: d.listing.filterClearSearch }}
                    />
                </div>
                <section>
                    {list.items.length === 0 ? (
                        <p className="py-20 text-center text-[var(--c-muted)]">
                            {Object.keys(active).length ? (
                                d.listing.empty
                            ) : (
                                <Link href={`/${locale}/products`} className="underline underline-offset-4">
                                    {d.listing.emptyScope}
                                </Link>
                            )}
                        </p>
                    ) : (
                        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
                            {list.items.map((item, i) => (
                                <ProductCard key={item._id} item={item} locale={locale} priority={i < 4} />
                            ))}
                        </div>
                    )}
                    <LoadMore
                        key={query.toString()}
                        query={query.toString()}
                        shown={list.items.length}
                        total={list.total}
                        locale={locale}
                        labels={{ loadMore: d.listing.loadMore, showing: d.listing.showing, error: d.common.error }}
                    />
                </section>
            </div>

            {list.items.length > 0 && (
                <section className="mt-20 border-t border-[var(--c-border)] pt-10">
                    <h2 className="mb-4 font-display text-xl">{d.listing.directory}</h2>
                    <ul className="grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
                        {list.items.map((item) => (
                            <li key={item._id} className="flex justify-between gap-3 border-b border-dotted border-[var(--c-border)] pb-1">
                                <Link href={`/${locale}/products/${item.product.slug || item._id}`} className="hover:text-[var(--c-accent)]">
                                    {pick(item.displayName?.ar ? item.displayName : item.product.name, locale)}
                                </Link>
                                <span className="shrink-0 text-[var(--c-muted)]">
                                    {item.inStock ? formatPrice(item.currentPrice, locale) : d.product.soldOut}
                                </span>
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </main>
    );
}
