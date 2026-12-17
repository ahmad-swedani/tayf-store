import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Amiri, Cormorant_Garamond, IBM_Plex_Sans_Arabic, Inter } from 'next/font/google';
import { LOCALES, dirOf, isLocale } from '@/lib/i18n';
import { t } from '@/dictionaries';
import '../globals.css';

const display = Amiri({ variable: '--font-display-ar', subsets: ['arabic', 'latin'], weight: ['400', '700'] });
const displayEn = Cormorant_Garamond({ variable: '--font-display-en', subsets: ['latin'], weight: ['400', '500', '600', '700'] });
const body = IBM_Plex_Sans_Arabic({ variable: '--font-body-ar', subsets: ['arabic', 'latin'], weight: ['300', '400', '500', '600', '700'] });
const bodyEn = Inter({ variable: '--font-body-en', subsets: ['latin'] });

export function generateStaticParams() {
    return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<'/[locale]'>): Promise<Metadata> {
    const { locale } = await params;
    if (!isLocale(locale)) return {};
    const d = t(locale);
    return { title: { default: d.meta.title, template: `%s | ${locale === 'ar' ? 'طيف' : 'Tayf'}` }, description: d.meta.description };
}

export default async function LocaleLayout({ children, params }: LayoutProps<'/[locale]'>) {
    const { locale } = await params;
    if (!isLocale(locale)) notFound();
    return (
        <html lang={locale} dir={dirOf(locale)} className={`${display.variable} ${displayEn.variable} ${body.variable} ${bodyEn.variable}`}>
            <body className={locale === 'ar' ? 'font-ar' : 'font-en'}>{children}</body>
        </html>
    );
}
