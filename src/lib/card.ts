import type { CartLine } from './cart.ts';
import { productImage } from './images.ts';
import type { StoreProduct } from './types.ts';

const LEVEL: Record<string, number> = { soft: 1, moderate: 2, strong: 3, 'very-strong': 4 };

/** How many of a card's four strength bars a longevity or sillage fills. */
export const meterLevel = (strength: string | null | undefined): number => (strength && LEVEL[strength]) || 0;

/** The bag line for a catalogue item: what the card and the product page both add. */
export const cartLineOf = (item: StoreProduct, localImages: Record<string, string>): Omit<CartLine, 'quantity'> => ({
    productId: item._id,
    slug: item.product.slug || item._id,
    name: item.displayName?.ar ? item.displayName : item.product.name,
    price: item.currentPrice,
    image: productImage(item, 'thumb', localImages),
    maxOrderable: item.maxOrderable,
    ...(item.product.company?.name?.ar ? { brand: item.product.company.name } : {}),
});

/**
 * Which of a card's `count` pictures is in view, from the track's scroll
 * position and its width. In a right-to-left page the browser counts the
 * scroll below zero, so the distance is what counts.
 */
export const slideAt = (scrollLeft: number, width: number, count: number): number => {
    if (width <= 0 || count <= 0) return 0;
    return Math.min(count - 1, Math.max(0, Math.round(Math.abs(scrollLeft) / width)));
};
