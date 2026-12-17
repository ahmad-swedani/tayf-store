import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { t } from '@/dictionaries';
import { formatPrice } from '@/lib/format';
import { isLocale, pick, type Locale } from '@/lib/i18n';
import { getCatalogueFacets } from '@/lib/store';
import { storeGet } from '@/lib/storeApi';
import type { ProductList } from '@/lib/types';
import { Listing } from '@/components/listing/Listing';

const brandOf = async (slug: string) => (await getCatalogueFacets())?.companies.find((c) => c.slug === slug) || null;

export async function generateMetadata({ params }: PageProps<'/[locale]/brands/[slug]'>): Promise<Metadata> {
    const { locale, slug } = await params;
    if (!isLocale(locale)) return {};
    const brand = await brandOf(slug);
    return brand ? { title: pick(brand.name, locale) } : {};
}

/** One house: its logo, how many of its perfumes and their price range, then its list. */
export default async function BrandPage({ params, searchParams }: PageProps<'/[locale]/brands/[slug]'>) {
    const { locale: raw, slug } = await params;
    if (!isLocale(raw)) notFound();
    const locale: Locale = raw;
    const brand = await brandOf(slug);
    if (!brand) notFound();
    const d = t(locale);
    const scope = await storeGet<ProductList>('/products', { company: slug, facets: 1, limit: 1 }, { tags: ['catalogue'] });
    const price = scope.facets?.price;
    const name = pick(brand.name, locale);
    return (
        <Listing
            locale={locale}
            raw={await searchParams}
            fixed={{ company: slug }}
            title={name}
            crumbs={[
                { href: `/${locale}/brands`, label: d.nav.brands },
                { href: `/${locale}/brands/${slug}`, label: name },
            ]}
            intro={
                <div className="flex items-center gap-4">
                    {brand.Image && <Image src={brand.Image} alt="" width={56} height={56} className="h-14 w-14 rounded-full object-cover" />}
                    {price && (
                        <span>
                            {d.listing.price}: {formatPrice(price.min, locale)} – {formatPrice(price.max, locale)}
                        </span>
                    )}
                </div>
            }
        />
    );
}
