import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { t } from '@/dictionaries';
import { isLocale } from '@/lib/i18n';
import { WishlistView } from '@/components/wishlist/WishlistView';

export async function generateMetadata({ params }: PageProps<'/[locale]/wishlist'>): Promise<Metadata> {
    const { locale } = await params;
    return isLocale(locale) ? { title: t(locale).nav.wishlist, robots: { index: false } } : {};
}

/** The wishlist: kept in this browser, so the page itself is the same for everyone. */
export default async function WishlistPage({ params }: PageProps<'/[locale]/wishlist'>) {
    const { locale } = await params;
    if (!isLocale(locale)) notFound();
    return (
        <main className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
            <h1 className="mb-8 font-display text-5xl font-bold">{t(locale).nav.wishlist}</h1>
            <WishlistView locale={locale} />
        </main>
    );
}
