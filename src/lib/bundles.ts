import { formatNumber, formatPrice } from './format.ts';
import type { Locale } from './i18n.ts';
import type { CartLine } from './cart.ts';
import { productImage } from './images.ts';
import type { Bundle, BundleTier } from './types';

/**
 * The offers page's words and its «أضف الباقة»: a bundle is a pool of
 * perfumes with tiers (POS-be utils/bundlePricing.js prices the bag), so
 * adding one puts one of each in-stock perfume in the bag, up to the largest
 * tier — the server then applies the saving on its own.
 */
export const tierText = (tier: BundleTier, locale: Locale): string => {
    const ar = locale === 'ar';
    const base = ar
        ? `أي ${formatNumber(tier.count, locale)} بـ ${formatPrice(tier.price, locale)}`
        : `Any ${tier.count} for ${formatPrice(tier.price, locale)}`;
    return tier.freeDelivery ? `${base} ${ar ? '+ توصيل مجاني' : '+ free delivery'}` : base;
};

export const bundleToLines = (bundle: Bundle, localImages: Record<string, string> = {}) => {
    const largest = Math.max(0, ...bundle.tiers.map((t) => t.count));
    const orderable = bundle.products.filter((p) => p.inStock);
    const lines: CartLine[] = orderable.slice(0, largest).map((p) => ({
        productId: p._id,
        slug: p.product.slug || p._id,
        name: p.displayName?.ar ? p.displayName : p.product.name,
        price: p.currentPrice,
        image: productImage(p, 'thumb', localImages),
        quantity: 1,
        maxOrderable: p.maxOrderable,
    }));
    // Addable only when enough are in stock for the bundle's smallest tier.
    const smallest = Math.min(...bundle.tiers.map((t) => t.count).filter((c) => c > 0), Infinity);
    return { lines, skipped: bundle.products.length - orderable.length, canAdd: lines.length >= 2 && lines.length >= smallest };
};

/** «n of its perfumes are sold out», agreeing with n in both languages. */
export const soldOutLine = (n: number, locale: Locale): string => {
    if (locale === 'ar') return n === 1 ? 'عطر واحد من الباقة غير متوفر حالياً.' : `${formatNumber(n, locale)} من عطور الباقة غير متوفرة حالياً.`;
    return n === 1 ? '1 of its perfumes is sold out for now.' : `${n} of its perfumes are sold out for now.`;
};
