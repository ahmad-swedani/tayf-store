import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { isLocale, pick } from '@/lib/i18n';
import { playlists } from '@/content/playlists';

export async function generateMetadata({ params }: PageProps<'/[locale]/playlists'>): Promise<Metadata> {
    const { locale } = await params;
    return isLocale(locale) ? { title: locale === 'ar' ? 'قوائم العطور' : 'Perfume playlists' } : {};
}

/** The playlists: a mood each, opening on the perfumes that fit it. */
export default async function PlaylistsPage({ params }: PageProps<'/[locale]/playlists'>) {
    const { locale } = await params;
    if (!isLocale(locale)) notFound();
    const ar = locale === 'ar';
    return (
        <main className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
            <h1 className="font-display text-5xl font-bold">{ar ? 'قوائم العطور' : 'Perfume playlists'}</h1>
            <p className="mt-3 max-w-2xl leading-7 text-[var(--c-muted)]">
                {ar ? 'اختر المزاج، ونحن نجمع لك العطور التي تناسبه.' : 'Pick a mood and we gather the perfumes that fit it.'}
            </p>
            <ul className="mt-10 grid gap-5 sm:grid-cols-2">
                {playlists.map((p) => (
                    <li key={p.slug}>
                        <Link
                            href={`/${locale}/playlists/${p.slug}`}
                            className="group flex h-full min-h-56 flex-col justify-end gap-3 overflow-hidden rounded-md p-7 text-white"
                            style={{ background: `linear-gradient(135deg, ${p.colors[0]}, ${p.colors[1]})` }}
                        >
                            <span className="font-display text-3xl font-bold drop-shadow-sm">{pick(p.title, locale)}</span>
                            <span className="max-w-md leading-7 text-white/90">{pick(p.story, locale)}</span>
                            <span className="text-sm underline underline-offset-4 group-hover:no-underline">{ar ? 'افتح القائمة' : 'Open the playlist'}</span>
                        </Link>
                    </li>
                ))}
            </ul>
        </main>
    );
}
