import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { t } from '@/dictionaries';
import { isLocale } from '@/lib/i18n';
import { getStore } from '@/lib/store';
import { CartView } from '@/components/cart/CartView';

export async function generateMetadata({ params }: PageProps<'/[locale]/cart'>): Promise<Metadata> {
    const { locale } = await params;
    return isLocale(locale) ? { title: t(locale).cart.title, robots: { index: false } } : {};
}

export default async function CartPage({ params }: PageProps<'/[locale]/cart'>) {
    const { locale } = await params;
    if (!isLocale(locale)) notFound();
    const store = await getStore();
    const d = t(locale);
    return (
        <main className="mx-auto max-w-7xl px-4 py-10 lg:px-8">
            <CartView locale={locale} d={{ cart: d.cart, order: d.order, common: d.common }} freeOver={store.delivery?.freeOver ?? null} cliq={store.payment?.transferEnabled === true} />
        </main>
    );
}
