import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { fill, t } from '@/dictionaries';
import { formatNumber, formatPrice } from '@/lib/format';
import { isLocale, pick, type Locale } from '@/lib/i18n';
import { comparisonRows } from '@/lib/inspired';
import { allProducts } from '@/lib/catalogue';
import { getCatalogueFacets } from '@/lib/store';
import { ProductCard } from '@/components/product/ProductCard';
import { occasions } from '@/content/occasions';

export async function generateMetadata({ params }: PageProps<'/[locale]/shop'>): Promise<Metadata> {
    const { locale } = await params;
    if (!isLocale(locale)) return {};
    return { title: locale === 'ar' ? 'البدائل والمناسبات' : 'Alternatives & occasions' };
}

/** Shop by occasion, and every Tayf alternative beside the original it follows. */
export default async function ShopPage({ params }: PageProps<'/[locale]/shop'>) {
    const { locale: raw } = await params;
    if (!isLocale(raw)) notFound();
    const locale: Locale = raw;
    const d = t(locale);
    const ar = locale === 'ar';
    const [products, facets] = await Promise.all([allProducts(), getCatalogueFacets()]);
    const rows = comparisonRows(products);
    const counts = new Map((facets?.occasions || []).map((o) => [o.value, o.count]));
    const featured = rows.flatMap((r) => r.alternatives).filter((p) => p.inStock).slice(0, 8);

    return (
        <main className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
            <h1 className="font-display text-5xl font-bold">{ar ? 'البدائل والمناسبات' : 'Alternatives & occasions'}</h1>
            <p className="mt-3 max-w-2xl leading-7 text-[var(--c-muted)]">
                {ar ? 'تسوق حسب المناسبة، وقارن بدائل طيف بالعطور العالمية التي استوحيت منها.' : 'Shop by occasion, and compare Tayf alternatives with the designer perfumes they follow.'}
            </p>

            <section className="mt-12">
                <h2 className="mb-5 font-display text-2xl font-bold">{ar ? 'تسوق حسب المناسبة' : 'Shop by occasion'}</h2>
                <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                    {occasions.map((o) => (
                        <li key={o.value}>
                            <Link href={`/${locale}/shop/${o.value}`} className="flex h-full flex-col gap-2 rounded-md border border-[var(--c-border)] bg-[var(--c-surface)] p-5 hover:border-[var(--c-accent)]">
                                <span className="font-display text-lg">{pick(o.title, locale)}</span>
                                <span className="text-sm text-[var(--c-muted)]">{pick(o.line, locale)}</span>
                                <span className="mt-auto text-xs text-[var(--c-muted)]">{fill(d.listing.count, { count: formatNumber(counts.get(o.value) || 0, locale) })}</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </section>

            <section className="mt-16">
                <h2 className="mb-5 font-display text-2xl font-bold">{ar ? 'الأصلي وبديله عند طيف' : 'The original and its Tayf alternative'}</h2>
                {rows.length === 0 ? (
                    <p className="text-[var(--c-muted)]">{ar ? 'نضيف البدائل قريباً.' : 'Alternatives are coming soon.'}</p>
                ) : (
                    <div className="overflow-x-auto rounded-md border border-[var(--c-border)]">
                        <table className="w-full min-w-[720px] text-start text-sm">
                            <thead className="bg-[var(--c-surface)] text-[var(--c-muted)]">
                                <tr>
                                    <th className="p-3 text-start font-normal">{ar ? 'العطر الأصلي' : 'Original'}</th>
                                    <th className="p-3 text-start font-normal">{ar ? 'الدار' : 'House'}</th>
                                    <th className="p-3 text-start font-normal">{ar ? 'بديل طيف' : 'Tayf alternative'}</th>
                                    <th className="p-3 text-start font-normal">{d.listing.brand}</th>
                                    <th className="p-3 text-start font-normal">{d.listing.price}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {rows.flatMap((r) =>
                                    r.alternatives.map((p, i) => (
                                        <tr key={p._id} id={i === 0 ? r.anchor : undefined} className="scroll-mt-28 border-t border-[var(--c-border)] target:bg-[color-mix(in_srgb,var(--c-accent)_14%,transparent)]">
                                            <td className="p-3 font-display">{i === 0 ? r.original : ''}</td>
                                            <td className="p-3 text-[var(--c-muted)]">{i === 0 ? r.house : ''}</td>
                                            <td className="p-3">
                                                <Link href={`/${locale}/products/${p.product.slug || p._id}`} className="hover:text-[var(--c-accent)]">
                                                    {pick(p.displayName?.ar ? p.displayName : p.product.name, locale)}
                                                </Link>
                                            </td>
                                            <td className="p-3 text-[var(--c-muted)]">{pick(p.product.company?.name, locale)}</td>
                                            <td className="p-3">
                                                {p.inStock ? formatPrice(p.currentPrice, locale) : d.product.soldOut}
                                                {p.product.amplitude ? <span className="text-xs text-[var(--c-muted)]"> ({formatNumber(p.product.amplitude, locale)} {d.product.ml})</span> : null}
                                            </td>
                                        </tr>
                                    )),
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {featured.length > 0 && (
                <section className="mt-16">
                    <h2 className="mb-6 font-display text-2xl font-bold">{ar ? 'بدائل متوفرة الآن' : 'Alternatives in stock now'}</h2>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
                        {featured.map((p) => (
                            <ProductCard key={p._id} item={p} locale={locale} />
                        ))}
                    </div>
                </section>
            )}
        </main>
    );
}
