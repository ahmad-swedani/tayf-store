import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Almarai, Tajawal } from 'next/font/google';
import { LOCALES, dirOf, isLocale } from '@/lib/i18n';
import { t } from '@/dictionaries';
import { getCatalogueFacets, getStore } from '@/lib/store';
import { themeVars } from '@/lib/theme';
import { CartProvider } from '@/components/cart/CartProvider';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { AnnouncementBar } from '@/components/frame/AnnouncementBar';
import { Header } from '@/components/frame/Header';
import { Footer } from '@/components/frame/Footer';
import { MobileBar } from '@/components/frame/MobileBar';
import { BackToTop } from '@/components/frame/BackToTop';
import { navItems } from '@/components/frame/nav';
import '../globals.css';

// The shop's own fonts (storeTheme.fonts: Almarai for display, Tajawal for
// body); both carry Latin, so /en uses them too.
const display = Almarai({ variable: '--ff-display', subsets: ['arabic'], weight: ['300', '400', '700', '800'] });
const body = Tajawal({ variable: '--ff-body', subsets: ['arabic', 'latin'], weight: ['300', '400', '500', '700'] });

export function generateStaticParams() {
    return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<'/[locale]'>): Promise<Metadata> {
    const { locale } = await params;
    if (!isLocale(locale)) return {};
    const d = t(locale);
    return {
        // Makes every canonical and alternate link absolute.
        metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3005'),
        title: { default: d.meta.title, template: `%s | ${locale === 'ar' ? 'طيف' : 'Tayf'}` },
        description: d.meta.description,
    };
}

export default async function LocaleLayout({ children, params }: LayoutProps<'/[locale]'>) {
    const { locale } = await params;
    if (!isLocale(locale)) notFound();
    const [store, facets] = await Promise.all([getStore(), getCatalogueFacets()]);
    const d = t(locale);
    return (
        <html lang={locale} dir={dirOf(locale)} data-scroll-behavior="smooth" className={`${display.variable} ${body.variable}`}>
            <body style={themeVars(store.theme) as React.CSSProperties} className="antialiased">
                <CartProvider>
                    <AnnouncementBar store={store} locale={locale} />
                    <Header store={store} locale={locale} />
                    {children}
                    <Footer store={store} facets={facets} locale={locale} />
                    <BackToTop label={d.common.backToTop} />
                    <MobileBar
                        locale={locale}
                        labels={{ home: d.nav.home, shop: d.nav.shop, quiz: d.nav.quizShort, bag: d.nav.bag, menu: d.nav.menu, close: d.nav.close, language: d.nav.language }}
                        menu={navItems(d)}
                    />
                    <CartDrawer
                        locale={locale}
                        freeOver={store.delivery?.freeOver ?? null}
                        labels={{
                            eyebrow: d.cart.eyebrow,
                            title: d.cart.title,
                            describe: d.cart.describe,
                            close: d.nav.close,
                            empty: d.cart.empty,
                            emptyText: d.cart.emptyText,
                            continue: d.cart.continue,
                            browse: d.cart.browse,
                            allPerfumes: d.cart.allPerfumes,
                            brands: d.nav.brands,
                            categories: d.nav.categories,
                            less: d.cart.less,
                            more: d.cart.more,
                            remove: d.cart.remove,
                            unavailable: d.cart.unavailable,
                            removeUnavailable: d.cart.removeUnavailable,
                            addForFree: d.cart.addForFree,
                            add: d.cart.add,
                            added: d.product.added,
                            freeDelivery: d.cart.freeDelivery,
                            remaining: d.cart.remaining,
                            freeReached: d.cart.freeReached,
                            subtotal: d.cart.subtotal,
                            bundleDiscount: d.cart.bundleDiscount,
                            delivery: d.cart.delivery,
                            free: d.cart.free,
                            total: d.cart.total,
                            checkout: d.cart.checkout,
                            viewCart: d.cart.viewCart,
                            error: d.common.error,
                        }}
                    />
                </CartProvider>
            </body>
        </html>
    );
}
