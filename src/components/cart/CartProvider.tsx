'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { addLine, count, readCart, removeLine, setQty, type CartLine } from '@/lib/cart';

/**
 * The bag and the wishlist, kept in this browser (localStorage), shared by
 * every client component through context.
 */
const CART_KEY = 'tayf-cart';
const WISH_KEY = 'tayf-wishlist';

interface CartApi {
    lines: CartLine[];
    count: number;
    ready: boolean;
    add: (line: CartLine, qty?: number) => void;
    setQuantity: (productId: string, qty: number) => void;
    remove: (productId: string) => void;
    clear: () => void;
    wishlist: string[];
    isWished: (productId: string) => boolean;
    toggleWish: (productId: string) => void;
}

const Ctx = createContext<CartApi | null>(null);

const readIds = (json: string | null): string[] => {
    try {
        const data = JSON.parse(json || '[]');
        return Array.isArray(data) ? data.filter((x) => typeof x === 'string') : [];
    } catch {
        return [];
    }
};

export function CartProvider({ children }: { children: React.ReactNode }) {
    const [lines, setLines] = useState<CartLine[]>([]);
    // The bag as last written, so several changes in one go (a bundle's
    // perfumes added together) each build on the one before — not on the
    // bag as it was at the last render.
    const current = useRef<CartLine[]>([]);
    const [wishlist, setWishlist] = useState<string[]>([]);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        current.current = readCart(localStorage.getItem(CART_KEY));
        setLines(current.current);
        setWishlist(readIds(localStorage.getItem(WISH_KEY)));
        setReady(true);
        // Another tab changed the bag: follow it.
        const onStorage = (e: StorageEvent) => {
            if (e.key === CART_KEY) {
                current.current = readCart(e.newValue);
                setLines(current.current);
            }
            if (e.key === WISH_KEY) setWishlist(readIds(e.newValue));
        };
        window.addEventListener('storage', onStorage);
        return () => window.removeEventListener('storage', onStorage);
    }, []);

    const update = useCallback((change: (prev: CartLine[]) => CartLine[]) => {
        const next = change(current.current);
        current.current = next;
        setLines(next);
        localStorage.setItem(CART_KEY, JSON.stringify(next));
    }, []);

    const api = useMemo<CartApi>(
        () => ({
            lines,
            count: count(lines),
            ready,
            add: (line, qty = 1) => update((prev) => addLine(prev, line, qty)),
            setQuantity: (id, qty) => update((prev) => setQty(prev, id, qty)),
            remove: (id) => update((prev) => removeLine(prev, id)),
            clear: () => update(() => []),
            wishlist,
            isWished: (id) => wishlist.includes(id),
            toggleWish: (id) => {
                const next = wishlist.includes(id) ? wishlist.filter((x) => x !== id) : [...wishlist, id];
                setWishlist(next);
                localStorage.setItem(WISH_KEY, JSON.stringify(next));
            },
        }),
        [lines, wishlist, ready, update],
    );

    return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export const useCart = (): CartApi => {
    const api = useContext(Ctx);
    if (!api) throw new Error('useCart outside CartProvider');
    return api;
};
