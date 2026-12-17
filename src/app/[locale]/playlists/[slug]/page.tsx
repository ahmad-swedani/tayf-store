import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isLocale, pick } from '@/lib/i18n';
import { Listing } from '@/components/listing/Listing';
import { playlists } from '@/content/playlists';

export async function generateMetadata({ params }: PageProps<'/[locale]/playlists/[slug]'>): Promise<Metadata> {
    const { locale, slug } = await params;
    const p = playlists.find((x) => x.slug === slug);
    return isLocale(locale) && p ? { title: pick(p.title, locale), description: pick(p.story, locale) } : {};
}

/** A playlist: its story, then its perfumes, with the list's filters inside its scope. */
export default async function PlaylistPage({ params, searchParams }: PageProps<'/[locale]/playlists/[slug]'>) {
    const { locale, slug } = await params;
    const p = playlists.find((x) => x.slug === slug);
    if (!isLocale(locale) || !p) notFound();
    const title = pick(p.title, locale);
    return (
        <Listing
            locale={locale}
            raw={await searchParams}
            fixed={Object.fromEntries(new URLSearchParams(p.query))}
            title={title}
            intro={pick(p.story, locale)}
            crumbs={[
                { href: `/${locale}/playlists`, label: locale === 'ar' ? 'قوائم العطور' : 'Perfume playlists' },
                { href: `/${locale}/playlists/${p.slug}`, label: title },
            ]}
        />
    );
}
