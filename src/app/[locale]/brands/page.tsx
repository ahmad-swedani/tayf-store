import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { fill, t } from '@/dictionaries';
import { formatNumber } from '@/lib/format';
import { isLocale, pick } from '@/lib/i18n';
import { getCatalogueFacets } from '@/lib/store';

export async function generateMetadata({ params }: PageProps<'/[locale]/brands'>): Promise<Metadata> {
    const { locale } = await params;
    return isLocale(locale) ? { title: t(locale).nav.brands } : {};
}

/** Every house Tayf sells, most products first. */
export default async function BrandsPage({ params }: PageProps<'/[locale]/brands'>) {
    const { locale } = await params;
    if (!isLocale(locale)) notFound();
    const d = t(locale);
    const facets = await getCatalogueFacets();
    const brands = [...(facets?.companies || [])].filter((c) => c.slug).sort((a, b) => b.count - a.count);
    return (
        <main className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
            <p className="text-sm text-[var(--c-accent)]">{fill(d.listing.houses, { count: formatNumber(brands.length, locale) })}</p>
            <h1 className="mb-10 font-display text-5xl font-bold">{d.nav.brands}</h1>
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                {brands.map((b) => (
                    <li key={b._id}>
                        <Link href={`/${locale}/brands/${b.slug}`} className="flex h-full flex-col items-center gap-3 rounded-md border border-[var(--c-border)] bg-[var(--c-surface)] p-5 text-center hover:border-[var(--c-accent)]">
                            {b.Image ? (
                                <Image src={b.Image} alt="" width={72} height={72} className="h-[72px] w-[72px] rounded-full object-cover" />
                            ) : (
                                <span className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-[var(--c-bg)] font-display text-2xl text-[var(--c-accent)]">{pick(b.name, locale).slice(0, 1)}</span>
                            )}
                            <span className="font-display">{pick(b.name, locale)}</span>
                            <span className="text-xs text-[var(--c-muted)]">{fill(d.listing.count, { count: formatNumber(b.count, locale) })}</span>
                        </Link>
                    </li>
                ))}
            </ul>
        </main>
    );
}
