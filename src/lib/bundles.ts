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
    return { lines, skipped: bundle.products.length - orderable.length, canAdd: lines.length >= 2 };
};
