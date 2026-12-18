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
    /** Rewrites the wishlist from the one it holds now (the wishlist page forgetting hidden perfumes). */
    updateWishes: (change: (prev: string[]) => string[]) => void;
    /** The side cart (Oscar's drawer), opened from the header's bag and the phone's bottom bar. */
    drawerOpen: boolean;
    openDrawer: () => void;
    closeDrawer: () => void;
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
    const wishes = useRef<string[]>([]);
    const [ready, setReady] = useState(false);
    const [drawerOpen, setDrawerOpen] = useState(false);

    useEffect(() => {
        current.current = readCart(localStorage.getItem(CART_KEY));
        setLines(current.current);
        wishes.current = readIds(localStorage.getItem(WISH_KEY));
        setWishlist(wishes.current);
        setReady(true);
        // Another tab changed the bag: follow it.
        const onStorage = (e: StorageEvent) => {
            if (e.key === CART_KEY) {
                current.current = readCart(e.newValue);
                setLines(current.current);
            }
            if (e.key === WISH_KEY) {
                wishes.current = readIds(e.newValue);
                setWishlist(wishes.current);
            }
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

    // The same for the wishlist: each change builds on the last one written.
    const updateWishes = useCallback((change: (prev: string[]) => string[]) => {
        const next = change(wishes.current);
        wishes.current = next;
        setWishlist(next);
        localStorage.setItem(WISH_KEY, JSON.stringify(next));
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
            toggleWish: (id) => updateWishes((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])),
            updateWishes,
            drawerOpen,
            openDrawer: () => setDrawerOpen(true),
            closeDrawer: () => setDrawerOpen(false),
        }),
        [lines, wishlist, ready, update, updateWishes, drawerOpen],
    );

    return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export const useCart = (): CartApi => {
    const api = useContext(Ctx);
    if (!api) throw new Error('useCart outside CartProvider');
    return api;
};
