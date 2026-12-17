import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isLocale, pick } from '@/lib/i18n';
import { Listing } from '@/components/listing/Listing';
import { occasions } from '@/content/occasions';

export async function generateMetadata({ params }: PageProps<'/[locale]/shop/[occasion]'>): Promise<Metadata> {
    const { locale, occasion } = await params;
    const o = occasions.find((x) => x.value === occasion);
    return isLocale(locale) && o ? { title: pick(o.title, locale) } : {};
}

/** An occasion hub: its guide, then the perfumes for it. */
export default async function OccasionPage({ params, searchParams }: PageProps<'/[locale]/shop/[occasion]'>) {
    const { locale, occasion } = await params;
    const o = occasions.find((x) => x.value === occasion);
    if (!isLocale(locale) || !o) notFound();
    const title = pick(o.title, locale);
    return (
        <Listing
            locale={locale}
            raw={await searchParams}
            fixed={{ occasion: o.value }}
            title={title}
            intro={pick(o.guide, locale)}
            crumbs={[
                { href: `/${locale}/shop`, label: locale === 'ar' ? 'البدائل والمناسبات' : 'Alternatives & occasions' },
                { href: `/${locale}/shop/${o.value}`, label: title },
            ]}
        />
    );
}
