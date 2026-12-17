import Link from 'next/link';
import { t } from '@/dictionaries';
import { pick, type Locale } from '@/lib/i18n';
import { fillFacts } from '@/lib/pages';
import { getStore } from '@/lib/store';
import type { Localized } from '@/lib/types';
import type { StaticPage } from '@/content/pages';

/** One of the shop's standing pages, with the store's facts filled in. */
export async function StaticPageView({ page, locale, children }: { page: StaticPage; locale: Locale; children?: React.ReactNode }) {
    const store = await getStore();
    const fill = (text: Localized) => fillFacts(pick(text, locale), store, locale);
    const d = t(locale);
    return (
        <main className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
            <nav aria-label={locale === 'ar' ? 'مسار التصفح' : 'Breadcrumb'} className="mb-6 text-sm text-[var(--c-muted)]">
                <Link href={`/${locale}`}>{d.nav.home}</Link>
            </nav>
            <article className="max-w-2xl">
                <h1 className="font-display text-5xl font-bold">{pick(page.title, locale)}</h1>
                <p className="mt-4 text-lg leading-8 text-[var(--c-muted)]">{fill(page.intro)}</p>
                {page.sections.map((s, i) => {
                    const paragraphs = s.paragraphs.map(fill).filter(Boolean);
                    if (!paragraphs.length) return null;
                    return (
                        <section key={i} className="mt-10">
                            <h2 className="font-display text-2xl font-bold">{pick(s.heading, locale)}</h2>
                            {paragraphs.map((text, j) => (
                                <p key={j} className="mt-3 whitespace-pre-line leading-8">
                                    {text}
                                </p>
                            ))}
                        </section>
                    );
                })}
                {children}
            </article>
        </main>
    );
}
