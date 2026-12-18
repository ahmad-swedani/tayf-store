import type { StoreProduct } from './types.ts';

/**
 * The side cart's arithmetic (Oscar's drawer): the free-delivery bar, the
 * perfumes it offers to reach it, and when a finger's pull closes it.
 */
export const freeProgress = (total: number | null, freeOver: number | null): { remaining: number; percent: number } | null => {
    if (total == null || freeOver == null || freeOver <= 0) return null;
    const remaining = Math.max(0, Math.round((freeOver - total) * 100) / 100);
    return { remaining, percent: Math.min(100, Math.max(0, ((freeOver - remaining) / freeOver) * 100)) };
};

export const pickSuggestions = (items: StoreProduct[], bagIds: string[], n = 2): StoreProduct[] =>
    items.filter((i) => i.inStock && !bagIds.includes(i._id)).slice(0, n);

/** How far a horizontal pull has moved the drawer toward its closed side (it never opens further). */
export const dragDistance = (dx: number, side: 'left' | 'right'): number => Math.max(0, side === 'left' ? -dx : dx);

/** A pull past 35% of the drawer, or a flick faster than half a pixel a millisecond, closes it. */
export const shouldDismiss = (distance: number, width: number, ms: number): boolean =>
    distance > width * 0.35 || (distance > 20 && distance / Math.max(ms, 1) > 0.5);
