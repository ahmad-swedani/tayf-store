import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { t } from '@/dictionaries';
import { isLocale } from '@/lib/i18n';
import { Listing } from '@/components/listing/Listing';

export async function generateMetadata({ params }: PageProps<'/[locale]/products'>): Promise<Metadata> {
    const { locale } = await params;
    if (!isLocale(locale)) return {};
    return { title: t(locale).listing.allTitle };
}

export default async function ProductsPage({ params, searchParams }: PageProps<'/[locale]/products'>) {
    const { locale } = await params;
    if (!isLocale(locale)) notFound();
    const d = t(locale);
    return <Listing locale={locale} raw={await searchParams} title={d.listing.allTitle} crumbs={[{ href: `/${locale}/products`, label: d.nav.products }]} />;
}
