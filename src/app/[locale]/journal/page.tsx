import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { t } from '@/dictionaries';
import { formatNumber } from '@/lib/format';
import { isLocale, pick } from '@/lib/i18n';
import { articles } from '@/content/journal';
import { playlists } from '@/content/playlists';

export async function generateMetadata({ params }: PageProps<'/[locale]/journal'>): Promise<Metadata> {
    const { locale } = await params;
    return isLocale(locale) ? { title: t(locale).nav.journal } : {};
}

/** The journal: Tayf's guides, the newest-feeling first, and the playlists beside them. */
export default async function JournalPage({ params }: PageProps<'/[locale]/journal'>) {
    const { locale } = await params;
    if (!isLocale(locale)) notFound();
    const ar = locale === 'ar';
    const [lead, ...rest] = articles;
    const minutes = (n: number) => (ar ? `${formatNumber(n, locale)} دقائق قراءة` : `${n} min read`);
    return (
        <main className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
            <h1 className="font-display text-5xl font-bold">{t(locale).nav.journal}</h1>
            <p className="mt-3 max-w-2xl leading-7 text-[var(--c-muted)]">
                {ar ? 'أدلة قصيرة تجيب عن أسئلتكم في المحل: كيف تختار، وكيف تلبس، وكيف يدوم عطرك.' : 'Short guides to the questions you ask in the shop: how to choose, how to wear, how to make it last.'}
            </p>

            <Link href={`/${locale}/journal/${lead.slug}`} className="mt-10 block rounded-md border border-[var(--c-border)] bg-[var(--c-surface)] p-8 hover:border-[var(--c-accent)]">
                <span className="text-sm text-[var(--c-muted)]">{minutes(lead.minutes)}</span>
                <h2 className="mt-2 font-display text-3xl font-bold">{pick(lead.title, locale)}</h2>
                <p className="mt-3 max-w-2xl leading-7 text-[var(--c-muted)]">{pick(lead.excerpt, locale)}</p>
            </Link>

            <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {rest.map((a) => (
                    <li key={a.slug}>
                        <Link href={`/${locale}/journal/${a.slug}`} className="flex h-full flex-col gap-2 rounded-md border border-[var(--c-border)] p-6 hover:border-[var(--c-accent)]">
                            <span className="text-sm text-[var(--c-muted)]">{minutes(a.minutes)}</span>
                            <h2 className="font-display text-xl font-bold">{pick(a.title, locale)}</h2>
                            <p className="leading-7 text-[var(--c-muted)]">{pick(a.excerpt, locale)}</p>
                        </Link>
                    </li>
                ))}
            </ul>

            <section className="mt-16">
                <h2 className="mb-5 font-display text-2xl font-bold">{ar ? 'قوائم العطور' : 'Perfume playlists'}</h2>
                <ul className="flex flex-wrap gap-3">
                    {playlists.map((p) => (
                        <li key={p.slug}>
                            <Link href={`/${locale}/playlists/${p.slug}`} className="inline-flex items-center gap-2 rounded-full border border-[var(--c-border)] px-5 py-2 hover:border-[var(--c-accent)]">
                                <span className="h-3 w-3 rounded-full" style={{ background: `linear-gradient(135deg, ${p.colors[0]}, ${p.colors[1]})` }} />
                                {pick(p.title, locale)}
                            </Link>
                        </li>
                    ))}
                </ul>
            </section>
        </main>
    );
}
