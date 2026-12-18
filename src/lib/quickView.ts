import type { CartLine } from './cart.ts';
import { cartLineOf, meterLevel } from './card.ts';
import { formatNumber, formatPrice } from './format.ts';
import { pick, type Locale } from './i18n.ts';
import { productImage } from './images.ts';
import { slugify } from './inspired.ts';
import { CONCENTRATION, GENDER, STRENGTH, label } from './productFacts.ts';
import { plainText, safeHtml } from './richText.ts';
import type { StoreProduct } from './types.ts';

/**
 * The quick view (Oscar's «عرض سريع»): what a card's eye button opens, built
 * from the card's own data so the window opens with no request.
 */
export interface QuickView {
    name: string;
    brand: string;
    href: string;
    image: string;
    inspired: { name: string; house: string; href: string } | null;
    chips: string[];
    meters: { label: string; value: string; level: number }[];
    summary: string;
    price: string;
    was: string | null;
    inStock: boolean;
    line: Omit<CartLine, 'quantity'>;
}

/**
 * The description's first paragraph of prose. The shop's descriptions open
 * with a bold name line and close with bold labels («الأنسب لـ:»), so the
 * first paragraph that does not open bold is the one that reads as a summary.
 */
export const summaryOf = (html: string | null | undefined): string => {
    const clean = safeHtml(html);
    if (!clean) return '';
    const paragraphs = clean.match(/<p>[\s\S]*?<\/p>/g) || [];
    const prose = paragraphs.find((p) => !/^<p>\s*<(strong|b)>/.test(p));
    return plainText(prose || clean);
};

export const quickViewOf = (
    item: StoreProduct,
    locale: Locale,
    localImages: Record<string, string>,
    labels: { ml: string; sillage: string; longevity: string },
): QuickView => {
    const p = item.product;
    const inspired = p.inspiredBy?.name?.trim();
    const meters = [
        { label: labels.sillage, key: p.sillage },
        { label: labels.longevity, key: p.longevity },
    ]
        .filter((m) => meterLevel(m.key) > 0)
        .map((m) => ({ label: m.label, value: label(STRENGTH, m.key, locale), level: meterLevel(m.key) }));
    const onSale = typeof item.originalPrice === 'number' && item.currentPrice < item.originalPrice;
    return {
        name: pick(item.displayName?.ar ? item.displayName : p.name, locale),
        brand: p.company ? pick(p.company.name, locale) : '',
        href: `/${locale}/products/${p.slug || item._id}`,
        image: productImage(item, 'full', localImages),
        inspired: inspired ? { name: inspired, house: p.inspiredBy?.house?.trim() || '', href: `/${locale}/shop#${slugify(inspired)}` } : null,
        chips: [
            label(CONCENTRATION, p.concentration, locale),
            p.amplitude ? `${formatNumber(p.amplitude, locale)} ${labels.ml}` : '',
            label(GENDER, p.gender, locale),
        ].filter(Boolean),
        meters,
        summary: summaryOf(pick(item.description, locale)),
        price: formatPrice(item.currentPrice, locale),
        was: onSale ? formatPrice(item.originalPrice as number, locale) : null,
        inStock: item.inStock,
        line: cartLineOf(item, localImages),
    };
};
