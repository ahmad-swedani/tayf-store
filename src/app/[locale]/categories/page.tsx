import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { fill, t } from '@/dictionaries';
import { formatNumber } from '@/lib/format';
import { isLocale, pick, type Locale } from '@/lib/i18n';
import { FAMILY, GENDER, OCCASION, SEASON, label } from '@/lib/productFacts';
import { getCatalogueFacets } from '@/lib/store';
import { categoryLines } from '@/content/categories';

export async function generateMetadata({ params }: PageProps<'/[locale]/categories'>): Promise<Metadata> {
    const { locale } = await params;
    return isLocale(locale) ? { title: t(locale).nav.categories } : {};
}

/** Every way into the catalogue: the shop's aisles, then families, seasons, occasions and who it is for. */
export default async function CategoriesPage({ params }: PageProps<'/[locale]/categories'>) {
    const { locale: raw } = await params;
    if (!isLocale(raw)) notFound();
    const locale: Locale = raw;
    const d = t(locale);
    const f = await getCatalogueFacets();
    const ar = locale === 'ar';
    const groups = [
        { title: ar ? 'أقسام المتجر' : 'Shop aisles', items: (f?.categories || []).map((c) => ({ slug: c.slug, name: pick(c.name, locale), count: c.count })) },
        { title: d.listing.families, items: (f?.families || []).map((x) => ({ slug: x.value, name: label(FAMILY, x.value, locale), count: x.count })) },
        { title: d.listing.seasons, items: (f?.seasons || []).map((x) => ({ slug: x.value, name: label(SEASON, x.value, locale), count: x.count })) },
        { title: d.listing.occasions, items: (f?.occasions || []).map((x) => ({ slug: x.value, name: label(OCCASION, x.value, locale), count: x.count })) },
        {
            title: d.listing.gender,
            items: (['women', 'men', 'unisex'] as const).filter((g) => (f?.genders[g] || 0) > 0).map((g) => ({ slug: g, name: label(GENDER, g, locale), count: f?.genders[g] || 0 })),
        },
    ].filter((g) => g.items.length);
    return (
        <main className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
            <h1 className="mb-12 font-display text-5xl font-bold">{d.nav.categories}</h1>
            <div className="flex flex-col gap-14">
                {groups.map((g) => (
                    <section key={g.title}>
                        <h2 className="mb-5 border-b border-[var(--c-border)] pb-3 font-display text-2xl font-bold">{g.title}</h2>
                        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {g.items.map((c) => (
                                <li key={c.slug}>
                                    <Link href={`/${locale}/categories/${c.slug}`} className="flex h-full flex-col gap-1 rounded-md border border-[var(--c-border)] bg-[var(--c-surface)] p-5 hover:border-[var(--c-accent)]">
                                        <span className="flex items-baseline justify-between gap-3">
                                            <span className="font-display text-xl">{c.name}</span>
                                            <span className="text-xs text-[var(--c-muted)]">{fill(d.listing.count, { count: formatNumber(c.count, locale) })}</span>
                                        </span>
                                        {Object.hasOwn(categoryLines, c.slug) && <span className="text-sm text-[var(--c-muted)]">{pick(categoryLines[c.slug], locale)}</span>}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </section>
                ))}
            </div>
        </main>
    );
}
