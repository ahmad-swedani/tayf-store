import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { t } from '@/dictionaries';
import { isLocale } from '@/lib/i18n';
import { OrderConfirmation } from '@/components/cart/OrderConfirmation';

export const metadata: Metadata = { robots: { index: false } };

export default async function OrderPage({ params }: PageProps<'/[locale]/order/[id]'>) {
    const { locale, id } = await params;
    if (!isLocale(locale) || !/^[0-9a-f]{24}$/i.test(id)) notFound();
    const d = t(locale);
    return (
        <main className="px-4">
            <OrderConfirmation id={id} locale={locale} d={{ order: d.order, cart: d.cart, common: d.common }} />
        </main>
    );
}
