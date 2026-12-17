import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isLocale, pick } from '@/lib/i18n';
import { StaticPageView } from '@/components/pages/StaticPage';
import { staticPages } from '@/content/pages';

const page = staticPages['about'];

export async function generateMetadata({ params }: PageProps<'/[locale]/about'>): Promise<Metadata> {
    const { locale } = await params;
    return isLocale(locale) ? { title: pick(page.title, locale) } : {};
}

export default async function AboutPage({ params }: PageProps<'/[locale]/about'>) {
    const { locale } = await params;
    if (!isLocale(locale)) notFound();
    return <StaticPageView page={page} locale={locale} />;
}
