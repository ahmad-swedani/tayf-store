import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isLocale, pick } from '@/lib/i18n';
import { StaticPageView } from '@/components/pages/StaticPage';
import { staticPages } from '@/content/pages';

const page = staticPages['shipping-returns'];

export async function generateMetadata({ params }: PageProps<'/[locale]/shipping-returns'>): Promise<Metadata> {
    const { locale } = await params;
    return isLocale(locale) ? { title: pick(page.title, locale) } : {};
}

export default async function ShippingReturnsPage({ params }: PageProps<'/[locale]/shipping-returns'>) {
    const { locale } = await params;
    if (!isLocale(locale)) notFound();
    return <StaticPageView page={page} locale={locale} />;
}
