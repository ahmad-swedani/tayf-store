import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { fill, t } from '@/dictionaries';
import { formatNumber, formatPrice } from '@/lib/format';
import { isLocale, pick, type Locale } from '@/lib/i18n';
import { productImage, productImages } from '@/lib/images';
import { cartLineOf } from '@/lib/card';
import { CONCENTRATION, FAMILY, GENDER, OCCASION, SEASON, label } from '@/lib/productFacts';
import { nameOf, notifyText, productFaq, similarText, specRows } from '@/lib/productPage';
import { getStore } from '@/lib/store';
import { plainText, safeHtml } from '@/lib/richText';
import { jsonLdScript } from '@/lib/jsonLd';
import { slugify } from '@/lib/inspired';
import { StoreApiError, storeGet } from '@/lib/storeApi';
import type { StoreProduct } from '@/lib/types';
import { waLink } from '@/lib/whatsapp';
import localImages from '@/content/images.json';
import { Gallery } from '@/components/product/Gallery';
import { BuyBox } from '@/components/product/BuyBox';
import { ProductCard } from '@/components/product/ProductCard';
import { Spectrum } from '@/components/frame/Spectrum';
import { WhatsappIcon } from '@/components/icons';

const load = async (slug: string): Promise<StoreProduct | null> => {
    try {
        const { product } = await storeGet<{ product: StoreProduct }>(`/products/${encodeURIComponent(slug)}`, {}, { tags: ['catalogue'] });
        return product;
    } catch (e) {
        if (e instanceof StoreApiError && e.status === 404) return null;
        throw e;
    }
};

export async function generateMetadata({ params }: PageProps<'/[locale]/products/[slug]'>): Promise<Metadata> {
    const { locale, slug } = await params;
    if (!isLocale(locale)) return {};
    const item = await load(slug);
    if (!item) return {};
    const brand = pick(item.product.company?.name, locale);
    return {
        title: `${nameOf(item, locale)}${brand ? ` — ${brand}` : ''}`,
        description: plainText(pick(item.description, locale)).slice(0, 160) || t(locale).meta.description,
        alternates: { languages: { ar: `/ar/products/${slug}`, en: `/en/products/${slug}` } },
        openGraph: { images: [productImage(item, 'full', localImages as Record<string, string>)] },
    };
}

export default async function ProductPage({ params }: PageProps<'/[locale]/products/[slug]'>) {
    const { locale: raw, slug } = await params;
    if (!isLocale(raw)) notFound();
    const locale: Locale = raw;
    const item = await load(slug);
    if (!item) notFound();
    const d = t(locale);
    const p = item.product;
    const l = (path: string) => `/${locale}${path}`;

    const [store, related, pairs] = await Promise.all([
        getStore(),
        storeGet<{ items: StoreProduct[] }>(`/products/${item._id}/related`, {}, { tags: ['catalogue'] }).catch(() => ({ items: [] as StoreProduct[] })),
        p.accords?.[0]
            ? storeGet<{ items: StoreProduct[] }>('/products', { accord: p.accords[0].slug, limit: 9, inStock: 'true' }, { tags: ['catalogue'] }).catch(() => ({ items: [] as StoreProduct[] }))
            : Promise.resolve({ items: [] as StoreProduct[] }),
    ]);

    const name = nameOf(item, locale);
    const brand = pick(p.company?.name, locale);
    const images = productImages(item, 'full');
    const gallery = images.length ? images : [productImage(item, 'full', localImages as Record<string, string>)];
    const onSale = typeof item.originalPrice === 'number' && item.currentPrice < item.originalPrice;
    const whatsapp = store.whatsapp || store.theme?.contact?.whatsapp || '';
    const line = [
        locale === 'en' ? pick(p.name, 'ar') : pick(p.name, 'en'),
        brand,
        label(GENDER, p.gender, locale),
        [p.amplitude ? `${formatNumber(p.amplitude, locale)} ${d.product.ml}` : '', label(CONCENTRATION, p.concentration, locale)].filter(Boolean).join(' '),
        d.product.authentic,
    ].filter(Boolean);
    const pyramid = (['top', 'heart', 'base'] as const)
        .map((pos) => ({ pos, notes: (p.notes || []).filter((n) => n.position === pos) }))
        .filter((g) => g.notes.length);
    const times = { top: d.product.topTime, heart: d.product.heartTime, base: d.product.baseTime };
    const chips = [
        ...(p.families || []).map((v) => ({ href: `/products?family=${v}`, text: label(FAMILY, v, locale) })),
        ...(p.seasons || []).map((v) => ({ href: `/products?season=${v}`, text: label(SEASON, v, locale) })),
        ...(p.occasions || []).map((v) => ({ href: `/products?occasion=${v}`, text: label(OCCASION, v, locale) })),
    ];
    const faq = productFaq(item, locale);
    const description = safeHtml(pick(item.description, locale));
    const descMode = store.theme?.product?.description || 'full';
    const pairItems = pairs.items.filter((x) => x._id !== item._id).slice(0, 8);
    const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name,
        brand: brand ? { '@type': 'Brand', name: brand } : undefined,
        image: gallery,
        description: plainText(description) || undefined,
        offers: {
            '@type': 'Offer',
            priceCurrency: 'JOD',
            price: item.currentPrice,
            availability: item.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        },
    };

    return (
        <main className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }} />
            <nav aria-label="breadcrumb" className="mb-6 text-xs text-[var(--c-muted)]">
                <Link href={l('')}>{d.common.home}</Link> / <Link href={l('/products')}>{d.nav.products}</Link>
                {p.company?.slug && (
                    <>
                        {' '}
                        / <Link href={l(`/brands/${p.company.slug}`)}>{brand}</Link>
                    </>
                )}{' '}
                / <span>{name}</span>
            </nav>

            <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
                <div className="arrive">
                    <Gallery images={gallery} alt={name} locale={locale} zoomLabel={d.product.zoom} />
                </div>

                <div className="arrive-late flex flex-col gap-6">
                    <div className="flex flex-col gap-3">
                        {brand && p.company?.slug && (
                            <Link href={l(`/brands/${p.company.slug}`)} className="text-sm text-[var(--c-accent)]">
                                {brand}
                            </Link>
                        )}
                        <h1 className="font-display text-4xl font-bold leading-tight">{name}</h1>
                        <p className="text-sm text-[var(--c-muted)]">{line.join(' · ')}</p>
                        {process.env.DEMO_CONTENT === '1' && (
                            <p className="text-sm text-[var(--c-accent)]">★★★★★ <span className="text-[var(--c-muted)]">{fill(d.product.rating, { rating: locale === 'ar' ? '٤٫٦' : '4.6', count: formatNumber(128, locale) })}</span></p>
                        )}
                        {p.inspiredBy?.name && (
                            <p className="mt-1 flex flex-col gap-2 rounded-2xl border border-[color-mix(in_srgb,var(--c-accent)_25%,transparent)] bg-[color-mix(in_srgb,var(--c-accent)_5%,transparent)] p-4 text-sm">
                                <span className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                                    <span className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--c-accent)] ltr:uppercase ltr:tracking-[0.12em]">
                                        <span aria-hidden className="h-1.5 w-1.5 rotate-45 bg-[var(--c-accent)]" />
                                        {d.product.inspiredBy}
                                    </span>
                                    <strong className="font-display text-base underline decoration-[color-mix(in_srgb,var(--c-accent)_60%,transparent)] underline-offset-4">{p.inspiredBy.name}</strong>
                                    {p.inspiredBy.house && <span className="text-[var(--c-muted)]">{p.inspiredBy.house}</span>}
                                </span>
                                <Link href={l(`/shop#${slugify(p.inspiredBy.name)}`)} className="self-start text-xs font-medium text-[var(--c-accent)] hover:underline hover:underline-offset-4">
                                    {d.product.compare}
                                </Link>
                            </p>
                        )}
                    </div>

                    <Spectrum accords={p.accords} className="h-2 rounded-full" />

                    <div className="flex items-baseline gap-3">
                        <span className="font-display text-3xl font-bold">{formatPrice(item.currentPrice, locale)}</span>
                        {onSale && <s className="text-[var(--c-muted)]">{formatPrice(item.originalPrice as number, locale)}</s>}
                        <span className={`ms-auto text-sm ${item.inStock ? 'text-emerald-700' : 'text-red-700'}`}>{item.inStock ? d.product.inStock : d.product.soldOut}</span>
                    </div>

                    {item.inStock ? (
                        <BuyBox
                            line={cartLineOf(item, localImages as Record<string, string>)}
                            max={item.maxOrderable ?? 50}
                            locale={locale}
                            orderLabels={d.order}
                            cliq={store.payment?.transferEnabled === true}
                            labels={{ quantity: d.product.quantity, add: d.product.addToCart, added: d.product.added, whatsapp: d.product.orderWhatsapp, hint: d.product.orderWhatsappHint }}
                        />
                    ) : (
                        <div className="flex flex-col gap-3 rounded-md border border-[var(--c-border)] bg-[var(--c-surface)] p-5">
                            <p className="font-display text-lg">{d.product.soldOutTitle}</p>
                            <p className="text-sm leading-7 text-[var(--c-muted)]">{d.product.soldOutText}</p>
                            {whatsapp && (
                                <div className="flex flex-col gap-2 sm:flex-row">
                                    <a href={waLink(whatsapp, notifyText(item, locale)) || '#'} target="_blank" rel="noopener" className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[var(--c-ink)] py-3 text-[var(--c-bg)]">
                                        <WhatsappIcon className="h-4 w-4" />
                                        {d.product.notifyMe}
                                    </a>
                                    <a href={waLink(whatsapp, similarText(item, locale)) || '#'} target="_blank" rel="noopener" className="flex flex-1 items-center justify-center gap-2 rounded-full border border-[var(--c-ink)] py-3">
                                        {d.product.similar}
                                    </a>
                                </div>
                            )}
                        </div>
                    )}

                    {specRows(item, locale).length > 0 && (
                        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-md border border-[var(--c-border)] bg-[var(--c-border)] text-sm">
                            {specRows(item, locale).map((r) => (
                                <div key={r.label} className="flex flex-col gap-1 bg-[var(--c-surface)] p-3 [&:last-child:nth-child(odd)]:col-span-2">
                                    <dt className="text-xs text-[var(--c-muted)]">{r.label}</dt>
                                    <dd>{r.value}</dd>
                                </div>
                            ))}
                        </dl>
                    )}
                </div>
            </div>

            {(p.accords?.length || pyramid.length) ? (
                <section className="reveal mt-20 grid gap-12 lg:grid-cols-2">
                    {p.accords && p.accords.length > 0 && (
                        <div>
                            <h2 className="mb-5 font-display text-2xl font-bold">{d.product.accords}</h2>
                            <ul className="flex flex-col gap-2">
                                {p.accords.map((a) => (
                                    <li key={a._id} className="flex items-center gap-3 text-sm">
                                        <span className="w-20 shrink-0">{pick(a.name, locale)}</span>
                                        <span className="h-6 rounded-sm" style={{ width: `${a.strength}%`, background: a.color }} />
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                    {pyramid.length > 0 && (
                        <div>
                            <h2 className="mb-5 font-display text-2xl font-bold">{d.product.notes}</h2>
                            <div className="flex flex-col gap-5">
                                {pyramid.map((g) => (
                                    <div key={g.pos}>
                                        <p className="mb-2 flex justify-between text-sm">
                                            <span className="font-bold">{d.product[g.pos]}</span>
                                            <span className="text-[var(--c-muted)]">{times[g.pos]}</span>
                                        </p>
                                        <ul className="flex flex-wrap gap-3">
                                            {g.notes.map((n) => (
                                                <li key={n._id} className="flex flex-col items-center gap-1 text-xs">
                                                    {n.image ? (
                                                        <Image src={n.image} alt="" width={56} height={56} className="h-14 w-14 rounded-full border border-[var(--c-border)] object-cover" />
                                                    ) : (
                                                        <span className="h-14 w-14 rounded-full border border-[var(--c-border)] bg-[var(--c-surface)]" />
                                                    )}
                                                    {pick(n.name, locale)}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </section>
            ) : null}

            <section className="reveal mt-20 grid gap-12 lg:grid-cols-[1.5fr_1fr]">
                <div className="flex flex-col gap-8">
                    {description && descMode !== 'hidden' && (
                        <div>
                            <h2 className="mb-3 font-display text-2xl font-bold">{d.product.description}</h2>
                            {/* Only formatting tags survive safeHtml (src/lib/richText.ts). */}
                            <div
                                className={`rich leading-8 text-[var(--c-muted)] ${descMode === 'clamp' ? 'line-clamp-6' : ''}`}
                                dangerouslySetInnerHTML={{ __html: description }}
                            />
                        </div>
                    )}
                    {chips.length > 0 && (
                        <ul className="flex flex-wrap gap-2">
                            {chips.map((c) => (
                                <li key={c.href}>
                                    <Link href={l(c.href)} className="rounded-full border border-[var(--c-border)] px-3 py-1 text-sm hover:border-[var(--c-accent)]">
                                        {c.text}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}
                    <div>
                        <h2 className="mb-3 font-display text-2xl font-bold">{d.product.faq}</h2>
                        <div className="divide-y divide-[var(--c-border)] border-y border-[var(--c-border)]">
                            {faq.map((f) => (
                                <details key={f.q} className="py-3">
                                    <summary className="cursor-pointer list-none">{f.q}</summary>
                                    <p className="mt-2 leading-7 text-[var(--c-muted)]">{f.a}</p>
                                </details>
                            ))}
                        </div>
                    </div>
                </div>
                <aside className="flex flex-col gap-6">
                    <div className="rounded-md border border-[var(--c-border)] bg-[var(--c-surface)] p-5 text-sm leading-7">
                        <h2 className="mb-2 font-display text-lg">{d.product.delivery}</h2>
                        <ul className="text-[var(--c-muted)]">
                            <li>
                                {d.cart.delivery}: {store.delivery.fee > 0 ? formatPrice(store.delivery.fee, locale) : d.cart.free}
                                {store.delivery.freeOver != null && ` · ${fill(d.announce.freeDelivery, { amount: formatPrice(store.delivery.freeOver, locale) })}`}
                            </li>
                            <li>{d.footer.cash}</li>
                            <li>{d.product.authentic}</li>
                        </ul>
                    </div>
                    {brand && (
                        <div className="rounded-md border border-[var(--c-border)] p-5 text-sm">
                            <h2 className="mb-2 font-display text-lg">{fill(d.product.aboutBrand, { brand })}</h2>
                            {p.company?.slug && (
                                <Link href={l(`/brands/${p.company.slug}`)} className="text-[var(--c-accent)]">
                                    {d.common.viewAll}
                                </Link>
                            )}
                        </div>
                    )}
                </aside>
            </section>

            {related.items.length > 0 && (
                <section className="reveal mt-24">
                    <h2 className="mb-8 border-b border-[var(--c-border)] pb-4 font-display text-3xl font-bold">{d.product.related}</h2>
                    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 xl:grid-cols-6">
                        {related.items.slice(0, 8).map((x) => (
                            <ProductCard key={x._id} item={x} locale={locale} />
                        ))}
                    </div>
                </section>
            )}
            {pairItems.length > 0 && (
                <section className="reveal mt-24">
                    <h2 className="mb-8 border-b border-[var(--c-border)] pb-4 font-display text-3xl font-bold">{d.product.pairs}</h2>
                    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 xl:grid-cols-6">
                        {pairItems.slice(0, 4).map((x) => (
                            <ProductCard key={x._id} item={x} locale={locale} />
                        ))}
                    </div>
                </section>
            )}
        </main>
    );
}
