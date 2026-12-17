import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { t } from '@/dictionaries';
import { formatNumber } from '@/lib/format';
import { isLocale, pick } from '@/lib/i18n';
import { listingQuery } from '@/lib/listing';
import { storeGet } from '@/lib/storeApi';
import type { ProductList } from '@/lib/types';
import { ProductCard } from '@/components/product/ProductCard';
import { articles, type Block } from '@/content/journal';

export async function generateMetadata({ params }: PageProps<'/[locale]/journal/[slug]'>): Promise<Metadata> {
    const { locale, slug } = await params;
    const a = articles.find((x) => x.slug === slug);
    return isLocale(locale) && a ? { title: pick(a.title, locale), description: pick(a.excerpt, locale) } : {};
}

/** Four perfumes for the article, today's prices from the store; none when the store is unreachable. */
async function productsFor(query: string | undefined) {
    if (!query) return [];
    const { api } = listingQuery(Object.fromEntries(new URLSearchParams(query)));
    delete api.facets;
    try {
        const list = await storeGet<ProductList>('/products', { ...api, limit: 4 }, { tags: ['catalogue'] });
        return list.items;
    } catch {
        return [];
    }
}

/** An article: reading time, its blocks, the perfumes it talks about, and what to read next. */
export default async function ArticlePage({ params }: PageProps<'/[locale]/journal/[slug]'>) {
    const { locale, slug } = await params;
    const article = articles.find((x) => x.slug === slug);
    if (!isLocale(locale) || !article) notFound();
    const ar = locale === 'ar';
    const d = t(locale);
    const products = await productsFor(article.products);
    const related = articles.filter((a) => a.slug !== article.slug).slice(0, 3);
    const block = (b: Block, i: number) =>
        b.kind === 'heading' ? (
            <h2 key={i} className="mt-10 font-display text-2xl font-bold">
                {pick(b.text, locale)}
            </h2>
        ) : b.kind === 'list' ? (
            <ul key={i} className="mt-4 list-disc space-y-2 ps-6 leading-8">
                {b.items.map((item, j) => (
                    <li key={j}>{pick(item, locale)}</li>
                ))}
            </ul>
        ) : (
            <p key={i} className="mt-4 leading-8">
                {pick(b.text, locale)}
            </p>
        );

    return (
        <main className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
            <nav aria-label={ar ? 'مسار التصفح' : 'Breadcrumb'} className="mb-6 flex gap-2 text-sm text-[var(--c-muted)]">
                <Link href={`/${locale}`}>{d.nav.home}</Link>
                <span aria-hidden>/</span>
                <Link href={`/${locale}/journal`}>{d.nav.journal}</Link>
            </nav>
            <article className="max-w-2xl">
                <p className="text-sm text-[var(--c-muted)]">{ar ? `${formatNumber(article.minutes, locale)} دقائق قراءة` : `${article.minutes} min read`}</p>
                <h1 className="mt-2 font-display text-4xl font-bold leading-tight lg:text-5xl">{pick(article.title, locale)}</h1>
                <p className="mt-4 text-lg leading-8 text-[var(--c-muted)]">{pick(article.excerpt, locale)}</p>
                {article.body.map(block)}
            </article>

            {products.length > 0 && (
                <section className="mt-16">
                    <div className="mb-5 flex items-end justify-between gap-4">
                        <h2 className="font-display text-2xl font-bold">{ar ? 'عطور من هذا الدليل' : 'Perfumes from this guide'}</h2>
                        <Link href={`/${locale}/products?${article.products}`} className="text-sm underline underline-offset-4">
                            {ar ? 'تسوق الكل' : 'Shop them all'}
                        </Link>
                    </div>
                    <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                        {products.map((item) => (
                            <li key={item._id}>
                                <ProductCard item={item} locale={locale} />
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            <section className="mt-16 border-t border-[var(--c-border)] pt-10">
                <h2 className="mb-5 font-display text-2xl font-bold">{ar ? 'اقرأ أيضاً' : 'Read next'}</h2>
                <ul className="grid gap-5 sm:grid-cols-3">
                    {related.map((a) => (
                        <li key={a.slug}>
                            <Link href={`/${locale}/journal/${a.slug}`} className="flex h-full flex-col gap-2 rounded-md border border-[var(--c-border)] p-5 hover:border-[var(--c-accent)]">
                                <span className="font-display text-lg font-bold">{pick(a.title, locale)}</span>
                                <span className="text-sm leading-6 text-[var(--c-muted)]">{pick(a.excerpt, locale)}</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </section>
        </main>
    );
}
