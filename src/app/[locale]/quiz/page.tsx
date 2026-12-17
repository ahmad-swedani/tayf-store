import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { t } from '@/dictionaries';
import { isLocale, type Locale } from '@/lib/i18n';
import { listingQuery } from '@/lib/listing';
import { decodeAnswers, isComplete, quizLevels } from '@/lib/quiz';
import { storeGet } from '@/lib/storeApi';
import type { ProductList, StoreProduct } from '@/lib/types';
import { ProductCard } from '@/components/product/ProductCard';
import { Quiz } from '@/components/quiz/Quiz';

export async function generateMetadata({ params, searchParams }: PageProps<'/[locale]/quiz'>): Promise<Metadata> {
    const { locale } = await params;
    if (!isLocale(locale)) return {};
    const a = (await searchParams).a;
    // A result URL is one of thousands of answer sets: not for search engines.
    const result = isComplete(decodeAnswers(typeof a === 'string' ? a : null));
    return { title: t(locale).nav.quiz, ...(result ? { robots: { index: false, follow: true } } : {}) };
}

/** Three in-stock perfumes for these params; none when the store can't answer. */
const threeFor = async (params: Record<string, string>): Promise<StoreProduct[]> => {
    const { api } = listingQuery(params);
    delete api.facets;
    try {
        const list = await storeGet<ProductList>('/products', { ...api, limit: 3 }, { tags: ['catalogue'] });
        return list.items;
    } catch {
        return [];
    }
};

/**
 * The quiz, or — when `?a=` holds every answer — its result: three perfumes
 * for everything answered, topped up from the looser levels when fewer
 * than three match.
 */
export default async function QuizPage({ params, searchParams }: PageProps<'/[locale]/quiz'>) {
    const { locale: raw } = await params;
    if (!isLocale(raw)) notFound();
    const locale: Locale = raw;
    const ar = locale === 'ar';
    const a = (await searchParams).a;
    const answers = decodeAnswers(typeof a === 'string' ? a : null);

    if (!isComplete(answers))
        return (
            <main className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
                <h1 className="mb-10 text-center font-display text-lg text-[var(--c-muted)]">{ar ? 'اختبار العطر: ستة أسئلة وتجد عطرك' : 'The scent quiz: six questions to your perfume'}</h1>
                <Quiz locale={locale} start={answers} />
            </main>
        );

    const levels = quizLevels(answers);
    let results: StoreProduct[] = [];
    // «شاهد كل النتائج» opens the most specific level that found anything.
    let seeAll: Record<string, string> = levels[0];
    for (const [i, level] of levels.entries()) {
        if (results.length >= 3) break;
        const found = await threeFor(level);
        if (!results.length && found.length && i > 0) seeAll = level;
        const seen = new Set(results.map((r) => r._id));
        results = [...results, ...found.filter((r) => !seen.has(r._id))].slice(0, 3);
    }
    const all = new URLSearchParams(seeAll).toString();

    return (
        <main className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
            <h1 className="font-display text-5xl font-bold">{ar ? 'عطورك' : 'Your perfumes'}</h1>
            <p className="mt-3 max-w-2xl leading-7 text-[var(--c-muted)]">
                {results.length
                    ? ar
                        ? 'اخترناها من إجاباتك، ومن المتوفر الآن.'
                        : 'Chosen from your answers, from what is in stock now.'
                    : ar
                      ? 'لم نجد عطراً متوفراً يطابق كل إجاباتك. جرّب ميزانية أوسع أو روائح أكثر.'
                      : 'Nothing in stock matches all your answers. Try a wider budget or more scents.'}
            </p>
            {results.length > 0 && (
                <ul className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-3">
                    {results.map((item, i) => (
                        <li key={item._id}>
                            <ProductCard item={item} locale={locale} priority={i < 2} />
                        </li>
                    ))}
                </ul>
            )}
            <div className="mt-10 flex flex-wrap gap-3">
                <Link href={`/${locale}/products?${all}`} className="rounded-full bg-[var(--c-ink)] px-7 py-3 text-[var(--c-bg)]">
                    {ar ? 'شاهد كل النتائج' : 'See all results'}
                </Link>
                <Link href={`/${locale}/quiz`} className="rounded-full border border-[var(--c-border)] px-7 py-3 hover:border-[var(--c-ink)]">
                    {ar ? 'أعد الاختبار' : 'Retake the quiz'}
                </Link>
            </div>
        </main>
    );
}
