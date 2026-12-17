import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { t } from '@/dictionaries';
import { isLocale, pick } from '@/lib/i18n';
import { jsonLdScript } from '@/lib/jsonLd';
import { fillFacts } from '@/lib/pages';
import { getStore } from '@/lib/store';
import { faq } from '@/content/pages';

export async function generateMetadata({ params }: PageProps<'/[locale]/faq'>): Promise<Metadata> {
    const { locale } = await params;
    return isLocale(locale) ? { title: t(locale).footer.faq } : {};
}

/** The questions asked most, by section; an answer whose facts are all unset is left out. */
export default async function FaqPage({ params }: PageProps<'/[locale]/faq'>) {
    const { locale } = await params;
    if (!isLocale(locale)) notFound();
    const store = await getStore();
    const ar = locale === 'ar';
    const sections = faq
        .map((s) => ({
            title: pick(s.title, locale),
            items: s.items.map((i) => ({ q: pick(i.q, locale), a: fillFacts(pick(i.a, locale), store, locale) })).filter((i) => i.a),
        }))
        .filter((s) => s.items.length);
    const ld = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: sections.flatMap((s) => s.items.map((i) => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: i.a } }))),
    };
    return (
        <main className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(ld) }} />
            <h1 className="font-display text-5xl font-bold">{t(locale).footer.faq}</h1>
            <div className="mt-10 grid max-w-3xl gap-12">
                {sections.map((s) => (
                    <section key={s.title}>
                        <h2 className="mb-4 font-display text-2xl font-bold">{s.title}</h2>
                        <div className="divide-y divide-[var(--c-border)] border-y border-[var(--c-border)]">
                            {s.items.map((i) => (
                                <details key={i.q} className="group py-4">
                                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg">
                                        {i.q}
                                        <span aria-hidden className="text-2xl text-[var(--c-muted)] transition-transform group-open:rotate-45">
                                            +
                                        </span>
                                    </summary>
                                    <p className="mt-3 leading-8 text-[var(--c-muted)]">{i.a}</p>
                                </details>
                            ))}
                        </div>
                    </section>
                ))}
            </div>
            <p className="mt-12 text-[var(--c-muted)]">
                {ar ? 'لم تجد جوابك؟ ' : 'Didn’t find your answer? '}
                <Link href={`/${locale}/contact`} className="text-[var(--c-ink)] underline underline-offset-4">
                    {ar ? 'تواصل معنا' : 'Contact us'}
                </Link>
            </p>
        </main>
    );
}
