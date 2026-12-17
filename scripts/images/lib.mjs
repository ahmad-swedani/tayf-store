import { PLACEHOLDER, productImage } from '../../src/lib/images.ts';

/**
 * The pictures found for listings that have none (spec
 * 2026-12-17-tayf-storefront-design.md, section 8). They come from brand
 * sites, distributors and other shops — never from Oscar's site, whose
 * pictures are its own (spec section 3).
 */
const OSCAR = 'oscarfragrance.com';

export const allowedSource = (url) => {
    let u;
    try {
        u = new URL(url);
    } catch {
        return false;
    }
    if (u.protocol !== 'https:') return false;
    const host = u.hostname.toLowerCase();
    return host !== OSCAR && !host.endsWith(`.${OSCAR}`);
};

/** True when the product's card would show the placeholder. */
export const needsImage = (item, localImages = {}) => productImage(item, 'card', localImages) === PLACEHOLDER;

export const withImage = (images, slug) =>
    Object.fromEntries(
        Object.entries({ ...images, [slug]: `/products/${slug}.webp` }).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)),
    );
