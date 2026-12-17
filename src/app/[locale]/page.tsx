import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { t } from '@/dictionaries';
import { formatNumber } from '@/lib/format';
import { homeSections, pickFeatured } from '@/lib/home';
import { isLocale, pick, type Locale } from '@/lib/i18n';
import { FAMILY, OCCASION, SEASON, label } from '@/lib/productFacts';
import { getCatalogueFacets, getHome } from '@/lib/store';
import { storeGet } from '@/lib/storeApi';
import type { ProductList } from '@/lib/types';
import { ProductCard } from '@/components/product/ProductCard';
import { Spectrum } from '@/components/frame/Spectrum';
import { familyTiles, demoTestimonials, hero, intents, noteSearch } from '@/content/home';
import { homeFaq, whyUs } from '@/content/site';

/** A home section's head: its place in the page, its title, and a link. */
function SectionHead({ index, title, href, linkLabel }: { index: string; title: string; href?: string; linkLabel?: string }) {
    return (
        <div className="mb-8 flex items-end justify-between gap-4 border-b border-[var(--c-border)] pb-4">
            <div>
                <p className="mb-1 font-display text-sm text-[var(--c-accent)]">{index}</p>
                <h2 className="font-display text-3xl font-bold">{title}</h2>
            </div>
            {href && (
                <Link href={href} className="shrink-0 text-sm text-[var(--c-muted)] hover:text-[var(--c-accent)]">
                    {linkLabel}
                </Link>
            )}
        </div>
    );
}

export default async function Home({ params }: PageProps<'/[locale]'>) {
    const { locale: raw } = await params;
    if (!isLocale(raw)) notFound();
    const locale: Locale = raw;
    const d = t(locale);
    const l = (path: string) => `/${locale}${path}`;

    const [home, facets, inStock] = await Promise.all([
        getHome(),
        getCatalogueFacets(),
        storeGet<ProductList>('/products', { inStock: 'true', limit: 12 }, { tags: ['catalogue'] }),
    ]);
    const composed = homeSections(home);
    const featured = pickFeatured(composed.featured, inStock.items);
    const slide = composed.hero?.slides[0];
    const familyCount = new Map((facets?.families || []).map((f) => [f.value, f.count]));
    const brands = [...(facets?.companies || [])].filter((c) => c.slug).sort((a, b) => b.count - a.count);
    const testimonials = composed.testimonials || (process.env.DEMO_CONTENT === '1' ? demoTestimonials : undefined);
    const genders = [
        { value: 'women', title: d.product.women, line: locale === 'ar' ? 'مختارات لها' : 'Her collection' },
        { value: 'men', title: d.product.men, line: locale === 'ar' ? 'مختارات له' : 'His collection' },
        { value: 'unisex', title: d.product.unisex, line: locale === 'ar' ? 'لكل من يحب العطر' : 'For anyone who loves scent' },
    ];

    return (
        <main>
            {/* The hero: the shop's own slide when it published one; the
                spectrum band is the whole catalogue's accords, by count. */}
            <section className="relative overflow-hidden border-b border-[var(--c-border)]">
                {slide?.image && <Image src={slide.image} alt="" fill priority sizes="100vw" className="object-cover opacity-25" />}
                <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-20 lg:grid-cols-[1.4fr_1fr] lg:px-8 lg:py-28">
                    <div className="arrive flex flex-col gap-6">
                        <p className="text-sm text-[var(--c-accent)]">{pick(hero.eyebrow, locale)}</p>
                        <h1 className="font-display text-4xl font-extrabold leading-[1.15] md:text-6xl">{pick(slide?.headline || hero.title, locale)}</h1>
                        <p className="max-w-xl text-lg leading-8 text-[var(--c-muted)]">{pick(slide?.sub || hero.sub, locale)}</p>
                        <div className="flex flex-wrap gap-3">
                            <Link href={slide?.href || l('/products')} className="rounded-full bg-[var(--c-ink)] px-7 py-3 text-[var(--c-bg)]">
                                {pick(slide?.cta || hero.shop, locale)}
                            </Link>
                            <Link href={l('/quiz')} className="rounded-full border border-[var(--c-ink)] px-7 py-3">
                                {pick(hero.quiz, locale)}
                            </Link>
                        </div>
                        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-[var(--c-muted)]">
                            {hero.chips.map((c) => (
                                <li key={c.ar}>{pick(c, locale)}</li>
                            ))}
                        </ul>
                    </div>
                    <div className="flex flex-col justify-end gap-3">
                        <Spectrum accords={(facets?.accords || []).slice(0, 14)} className="h-40 rounded-md lg:h-64" />
                        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--c-muted)]">
                            {(facets?.accords || []).slice(0, 8).map((a) => (
                                <li key={a.slug} className="flex items-center gap-1.5">
                                    <span className="h-2 w-2 rounded-full" style={{ background: a.color }} />
                                    {pick(a.name, locale)}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </section>

            {/* Search by note or house. */}
            <section className="reveal mx-auto max-w-3xl px-4 py-16 text-center">
                <h2 className="mb-6 font-display text-2xl font-bold">{pick(noteSearch.title, locale)}</h2>
                <form action={l('/products')} className="flex gap-2">
                    <input name="search" placeholder={d.search.placeholder} className="min-w-0 flex-1 rounded-full border border-[var(--c-border)] bg-[var(--c-surface)] px-5 py-3 outline-none focus:border-[var(--c-accent)]" />
                    <button className="rounded-full bg-[var(--c-accent)] px-6 text-[var(--c-accent-ink)]">{d.search.submit}</button>
                </form>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                    {noteSearch.chips.map((c) => (
                        <Link key={c.ar} href={l(`/products?search=${encodeURIComponent(pick(c, locale))}`)} className="rounded-full border border-[var(--c-border)] px-4 py-1.5 text-sm hover:border-[var(--c-accent)]">
                            {pick(c, locale)}
                        </Link>
                    ))}
                </div>
            </section>

            <div className="mx-auto flex max-w-7xl flex-col gap-24 px-4 lg:px-8">
                <section className="reveal">
                    <SectionHead index="I" title={locale === 'ar' ? 'المختارات' : 'The selection'} href={l('/products')} linkLabel={d.common.viewAll} />
                    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-6">
                        {featured.map((item, i) => (
                            <ProductCard key={item._id} item={item} locale={locale} priority={i < 2} />
                        ))}
                    </div>
                </section>

                <section className="reveal">
                    <SectionHead index="II" title={locale === 'ar' ? 'العائلات العطرية' : 'Scent families'} href={l('/categories')} linkLabel={d.common.viewAll} />
                    <div className="grid gap-px overflow-hidden rounded-md border border-[var(--c-border)] bg-[var(--c-border)] sm:grid-cols-2 lg:grid-cols-3">
                        {familyTiles.map((f) => (
                            <Link key={f.value} href={l(`/products?family=${f.value}`)} className="group flex flex-col gap-2 bg-[var(--c-surface)] p-7 hover:bg-[var(--c-bg)]">
                                <span className="flex items-baseline justify-between">
                                    <span className="font-display text-2xl font-bold group-hover:text-[var(--c-accent)]">{label(FAMILY, f.value, locale)}</span>
                                    <span className="text-sm text-[var(--c-muted)]">{formatNumber(familyCount.get(f.value) || 0, locale)}</span>
                                </span>
                                <span className="text-sm text-[var(--c-muted)]">{pick(f.line, locale)}</span>
                            </Link>
                        ))}
                    </div>
                </section>

                <section className="reveal">
                    <SectionHead index="III" title={locale === 'ar' ? 'الدور' : 'The houses'} href={l('/brands')} linkLabel={d.common.viewAll} />
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
                        {brands.slice(0, 6).map((b) => (
                            <Link key={b._id} href={l(`/brands/${b.slug}`)} className="flex flex-col items-center gap-3 rounded-md border border-[var(--c-border)] bg-[var(--c-surface)] p-5 text-center hover:border-[var(--c-accent)]">
                                {b.Image ? <Image src={b.Image} alt="" width={64} height={64} className="h-16 w-16 rounded-full object-cover" /> : <span className="h-16 w-16 rounded-full bg-[var(--c-bg)]" />}
                                <span className="font-display">{pick(b.name, locale)}</span>
                                <span className="text-xs text-[var(--c-muted)]">{formatNumber(b.count, locale)}</span>
                            </Link>
                        ))}
                    </div>
                    <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-2 text-sm text-[var(--c-muted)]">
                        {brands.slice(6).map((b) => (
                            <li key={b._id}>
                                <Link href={l(`/brands/${b.slug}`)} className="hover:text-[var(--c-accent)]">
                                    {pick(b.name, locale)}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>

                <section className="reveal">
                    <SectionHead index="IV" title={locale === 'ar' ? 'التصنيفات' : 'Categories'} href={l('/categories')} linkLabel={d.common.viewAll} />
                    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                        {(facets?.categories || []).map((c) => (
                            <Link key={c._id} href={l(`/products?category=${c.slug}`)} className="flex justify-between rounded-md border border-[var(--c-border)] px-4 py-3 hover:border-[var(--c-accent)]">
                                <span>{pick(c.name, locale)}</span>
                                <span className="text-[var(--c-muted)]">{formatNumber(c.count, locale)}</span>
                            </Link>
                        ))}
                        {(facets?.seasons || []).map((s) => (
                            <Link key={s.value} href={l(`/products?season=${s.value}`)} className="flex justify-between rounded-md border border-[var(--c-border)] px-4 py-3 hover:border-[var(--c-accent)]">
                                <span>{label(SEASON, s.value, locale)}</span>
                                <span className="text-[var(--c-muted)]">{formatNumber(s.count, locale)}</span>
                            </Link>
                        ))}
                        {(facets?.occasions || []).map((o) => (
                            <Link key={o.value} href={l(`/products?occasion=${o.value}`)} className="flex justify-between rounded-md border border-[var(--c-border)] px-4 py-3 hover:border-[var(--c-accent)]">
                                <span>{label(OCCASION, o.value, locale)}</span>
                                <span className="text-[var(--c-muted)]">{formatNumber(o.count, locale)}</span>
                            </Link>
                        ))}
                    </div>
                </section>

                <section className="reveal">
                    <SectionHead index="V" title={locale === 'ar' ? 'لمن العطر' : 'Who it is for'} />
                    <div className="grid gap-4 md:grid-cols-3">
                        {genders.map((g) => (
                            <Link key={g.value} href={l(`/products?gender=${g.value}`)} className="group flex aspect-[4/5] flex-col justify-end rounded-md bg-[var(--c-ink)] p-8 text-[var(--c-bg)]">
                                <span className="font-display text-4xl font-bold group-hover:text-[var(--c-accent)]">{g.title}</span>
                                <span className="mt-2 text-sm opacity-80">{g.line}</span>
                            </Link>
                        ))}
                    </div>
                    <div className="mt-6 flex flex-wrap gap-2">
                        {intents.map((i) => (
                            <Link key={i.query} href={l(`/products?${i.query}`)} className="rounded-full border border-[var(--c-border)] px-4 py-1.5 text-sm hover:border-[var(--c-accent)]">
                                {pick(i.label, locale)}
                            </Link>
                        ))}
                    </div>
                </section>

                <section className="reveal">
                    <h2 className="mb-8 font-display text-3xl font-bold">{locale === 'ar' ? 'لماذا طيف' : 'Why Tayf'}</h2>
                    <div className="grid gap-x-10 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
                        {whyUs.map((w) => (
                            <div key={w.title.ar}>
                                <h3 className="mb-2 font-display text-lg font-bold">{pick(w.title, locale)}</h3>
                                <p className="text-sm leading-7 text-[var(--c-muted)]">{pick(w.text, locale)}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {testimonials && (
                    <section className="reveal">
                        <h2 className="mb-8 font-display text-3xl font-bold">{locale === 'ar' ? 'آراء زبائننا' : 'What our customers say'}</h2>
                        <div className="grid gap-4 md:grid-cols-3">
                            {testimonials.map((x, i) => (
                                <figure key={i} className="flex flex-col gap-4 rounded-md border border-[var(--c-border)] bg-[var(--c-surface)] p-6">
                                    {x.rating ? <p className="text-[var(--c-accent)]" aria-label={`${x.rating}/5`}>{'★'.repeat(x.rating)}</p> : null}
                                    <blockquote className="leading-7">{pick(x.text, locale)}</blockquote>
                                    {x.name && <figcaption className="text-sm text-[var(--c-muted)]">{x.name}</figcaption>}
                                </figure>
                            ))}
                        </div>
                    </section>
                )}

                <section className="reveal mx-auto w-full max-w-3xl">
                    <h2 className="mb-6 font-display text-3xl font-bold">{d.footer.faq}</h2>
                    <div className="divide-y divide-[var(--c-border)] border-y border-[var(--c-border)]">
                        {homeFaq.map((f) => (
                            <details key={f.q.ar} className="group py-4">
                                <summary className="cursor-pointer list-none font-display text-lg marker:hidden">{pick(f.q, locale)}</summary>
                                <p className="mt-3 leading-7 text-[var(--c-muted)]">{pick(f.a, locale)}</p>
                            </details>
                        ))}
                    </div>
                </section>
            </div>
        </main>
    );
}
