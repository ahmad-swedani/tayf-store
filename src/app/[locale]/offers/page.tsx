import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { fill, t } from '@/dictionaries';
import { formatNumber, formatPrice } from '@/lib/format';
import { isLocale, pick, type Locale } from '@/lib/i18n';
import { bundleToLines, tierText } from '@/lib/bundles';
import { productImage } from '@/lib/images';
import { getStore } from '@/lib/store';
import { storeGet } from '@/lib/storeApi';
import type { Bundle } from '@/lib/types';
import localImages from '@/content/images.json';
import { BundleActions } from '@/components/offers/BundleActions';

export async function generateMetadata({ params }: PageProps<'/[locale]/offers'>): Promise<Metadata> {
    const { locale } = await params;
    return isLocale(locale) ? { title: t(locale).nav.offers } : {};
}

/** The shop's bundles: each pool of perfumes, its tiers, and how to take it. */
export default async function OffersPage({ params }: PageProps<'/[locale]/offers'>) {
    const { locale: raw } = await params;
    if (!isLocale(raw)) notFound();
    const locale: Locale = raw;
    const d = t(locale);
    const ar = locale === 'ar';
    const [store, { bundles }] = await Promise.all([getStore(), storeGet<{ bundles: Bundle[] }>('/bundles', {}, { tags: ['catalogue'] })]);
    const images = localImages as Record<string, string>;

    return (
        <main className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
            <h1 className="font-display text-5xl font-bold">{ar ? 'العروض والباقات' : 'Offers & bundles'}</h1>
            <p className="mt-3 max-w-2xl leading-7 text-[var(--c-muted)]">
                {ar
                    ? 'اختر من عطور الباقة ما تحب، ويُطبّق السعر الأوفر تلقائياً في السلة.'
                    : 'Pick from a bundle’s perfumes; the better price applies in your bag by itself.'}
            </p>
            {bundles.length === 0 ? (
                <p className="py-24 text-center text-[var(--c-muted)]">{ar ? 'لا توجد عروض حالياً، تابعنا قريباً.' : 'No offers right now — check back soon.'}</p>
            ) : (
                <div className="mt-12 flex flex-col gap-16">
                    {bundles.map((b) => {
                        const { lines, skipped, canAdd } = bundleToLines(b, images);
                        const name = pick(b.name, locale);
                        return (
                            <section key={b._id} className="grid gap-8 rounded-md border border-[var(--c-border)] bg-[var(--c-surface)] p-6 lg:grid-cols-[1fr_1.4fr] lg:p-10">
                                <div className="flex flex-col gap-4">
                                    <h2 className="font-display text-3xl font-bold">{name}</h2>
                                    {pick(b.description, locale) && <p className="leading-7 text-[var(--c-muted)]">{pick(b.description, locale)}</p>}
                                    <ul className="flex flex-col gap-2">
                                        {b.tiers.map((tier) => (
                                            <li key={tier.count} className="rounded-md border border-[var(--c-accent)] px-4 py-3 font-display text-lg text-[var(--c-accent)]">
                                                {tierText(tier, locale)}
                                            </li>
                                        ))}
                                    </ul>
                                    {skipped > 0 && (
                                        <p className="text-xs text-[var(--c-muted)]">
                                            {fill(ar ? '{n} من عطور الباقة غير متوفر حالياً.' : '{n} of its perfumes are sold out for now.', { n: formatNumber(skipped, locale) })}
                                        </p>
                                    )}
                                    <BundleActions
                                        lines={lines}
                                        canAdd={canAdd}
                                        title={name}
                                        locale={locale}
                                        labels={{
                                            add: ar ? 'أضف الباقة للسلة' : 'Add bundle to bag',
                                            order: ar ? 'اطلب الباقة عبر واتساب' : 'Order bundle on WhatsApp',
                                            unavailable: ar ? 'هذه الباقة غير متوفرة حالياً.' : 'This bundle is unavailable for now.',
                                        }}
                                        orderLabels={d.order}
                                        cliq={store.payment?.transferEnabled === true}
                                    />
                                </div>
                                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                                    {b.products.map((p) => (
                                        <li key={p._id}>
                                            <Link href={`/${locale}/products/${p.product.slug || p._id}`} className="group flex flex-col gap-2">
                                                <span className="relative aspect-square overflow-hidden rounded-md bg-[var(--c-bg)]">
                                                    <Image src={productImage(p, 'card', images)} alt="" fill sizes="200px" className={`object-contain p-3 ${p.inStock ? '' : 'opacity-40'}`} />
                                                </span>
                                                <span className="text-sm group-hover:text-[var(--c-accent)]">{pick(p.displayName?.ar ? p.displayName : p.product.name, locale)}</span>
                                                <span className="text-xs text-[var(--c-muted)]">{p.inStock ? formatPrice(p.currentPrice, locale) : d.product.soldOut}</span>
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        );
                    })}
                </div>
            )}
        </main>
    );
}
