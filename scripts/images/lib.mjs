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

/**
 * Why a download is refused, or null: where it ENDED must be an allowed
 * source too (fetch follows redirects), and it must be an image.
 */
export const refusedResponse = (res) => {
    if (!allowedSource(res.url)) return 'source not allowed (after redirect)';
    if (!res.ok) return `HTTP ${res.status}`;
    const type = res.headers.get('content-type') || '';
    if (!type.startsWith('image/')) return `not an image (${type})`;
    return null;
};

/** A slug we asked about, safe as a file name: a candidate for anything else is ignored. */
export const allowedSlug = (slug, worklistSlugs) => /^[a-z0-9][a-z0-9-]{0,120}$/.test(slug) && worklistSlugs.has(slug);

/** A failed retry must not list a product that already has its picture. */
export const listAsMissing = (slug, images) => !Object.hasOwn(images, slug);
