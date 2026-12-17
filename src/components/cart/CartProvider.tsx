'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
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
    const [wishlist, setWishlist] = useState<string[]>([]);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        setLines(readCart(localStorage.getItem(CART_KEY)));
        setWishlist(readIds(localStorage.getItem(WISH_KEY)));
        setReady(true);
        // Another tab changed the bag: follow it.
        const onStorage = (e: StorageEvent) => {
            if (e.key === CART_KEY) setLines(readCart(e.newValue));
            if (e.key === WISH_KEY) setWishlist(readIds(e.newValue));
        };
        window.addEventListener('storage', onStorage);
        return () => window.removeEventListener('storage', onStorage);
    }, []);

    const persist = useCallback((next: CartLine[]) => {
        setLines(next);
        localStorage.setItem(CART_KEY, JSON.stringify(next));
    }, []);

    const api = useMemo<CartApi>(
        () => ({
            lines,
            count: count(lines),
            ready,
            add: (line, qty = 1) => persist(addLine(lines, line, qty)),
            setQuantity: (id, qty) => persist(setQty(lines, id, qty)),
            remove: (id) => persist(removeLine(lines, id)),
            clear: () => persist([]),
            wishlist,
            isWished: (id) => wishlist.includes(id),
            toggleWish: (id) => {
                const next = wishlist.includes(id) ? wishlist.filter((x) => x !== id) : [...wishlist, id];
                setWishlist(next);
                localStorage.setItem(WISH_KEY, JSON.stringify(next));
            },
        }),
        [lines, wishlist, ready, persist],
    );

    return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export const useCart = (): CartApi => {
    const api = useContext(Ctx);
    if (!api) throw new Error('useCart outside CartProvider');
    return api;
};
