import type { StoreProduct } from './types';

/**
 * A product's picture, in this order: the store's own image (R2, in the size
 * asked for, the cover being the lowest sortOrder), the older Cloudinary
 * photos, the oldest single photo, a picture found for it and kept in this
 * repo (src/content/images.json, stage 5), and last the placeholder.
 */
export const PLACEHOLDER = '/placeholder-product.svg';
type Size = 'thumb' | 'card' | 'full';
const ORDER: Record<Size, Size[]> = { thumb: ['thumb', 'card', 'full'], card: ['card', 'full', 'thumb'], full: ['full', 'card', 'thumb'] };

export const productImages = (item: Pick<StoreProduct, 'product'>, size: Size): string[] => {
    const images = [...(item.product.images || [])].sort((a, b) => a.sortOrder - b.sortOrder);
    return images
        .map((img) => ORDER[size].map((s) => img.variants?.[s]?.url).find(Boolean))
        .filter((u): u is string => !!u);
};

export const productImage = (item: Pick<StoreProduct, 'product'>, size: Size, localImages: Record<string, string> = {}): string => {
    const own = productImages(item, size)[0];
    if (own) return own;
    const p = item.product;
    if (p.photos?.[0]?.url) return p.photos[0].url;
    if (p.photo) return p.photo;
    if (p.slug && localImages[p.slug]) return localImages[p.slug];
    return PLACEHOLDER;
};
