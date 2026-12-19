'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useRef, useState } from 'react';
import { fill } from '@/dictionaries';
import { BagIcon, CheckIcon, CloseIcon } from '@/components/icons';
import { cartLineOf } from '@/lib/card';
import { cleanError, pricedLines, unavailableId } from '@/lib/cartView';
import { dragDistance, freeProgress, pickSuggestions, shouldDismiss } from '@/lib/drawer';
import { formatPrice } from '@/lib/format';
import { pick, type Locale } from '@/lib/i18n';
import type { StoreProduct } from '@/lib/types';
import localImages from '@/content/images.json';
import { useCart } from './CartProvider';
import { useCartQuote } from './useCartQuote';

const images = localImages as Record<string, string>;

export interface CartDrawerLabels {
    eyebrow: string;
    title: string;
    describe: string;
    close: string;
    empty: string;
    emptyText: string;
    continue: string;
    browse: string;
    allPerfumes: string;
    brands: string;
    categories: string;
    less: string;
    more: string;
    remove: string;
    unavailable: string;
    removeUnavailable: string;
    addForFree: string;
    add: string;
    added: string;
    freeDelivery: string;
    remaining: string;
    freeReached: string;
    subtotal: string;
    bundleDiscount: string;
    delivery: string;
    free: string;
    total: string;
    checkout: string;
    viewCart: string;
    error: string;
}

const EASE = 'cubic-bezier(0.32, 0.72, 0, 1)';
const DURATION = 500;

/**
 * The side cart, as Oscar's: it slides in from the page's end over a dimmed
 * page (0.5s, the same curve), with the bag's lines and their steppers, the
 * perfumes that would reach free delivery, the free-delivery bar and the
 * server's totals, then «متابعة إلى الطلب» and «عرض السلة». Esc, the cross, a
 * tap on the dim or a swipe toward the edge closes it. Adding a perfume does
 * not open it: the card's own tick is the answer to an add.
 */
export function CartDrawer({ locale, labels, freeOver }: { locale: Locale; labels: CartDrawerLabels; freeOver: number | null }) {
    const { drawerOpen, closeDrawer } = useCart();
    const pathname = usePathname();
    const seen = useRef(pathname);
    useEffect(() => {
        // Another page (a link, the back button) closes it.
        if (seen.current !== pathname) {
            seen.current = pathname;
            closeDrawer();
        }
    }, [pathname, closeDrawer]);
    return drawerOpen ? <Drawer locale={locale} labels={labels} freeOver={freeOver} onClosed={closeDrawer} /> : null;
}

function Drawer({ locale, labels, freeOver, onClosed }: { locale: Locale; labels: CartDrawerLabels; freeOver: number | null; onClosed: () => void }) {
    const { lines, count, setQuantity, remove, add } = useCart();
    const { quote, quoteError, quoting } = useCartQuote(labels.error);
    const dialog = useRef<HTMLDialogElement>(null);
    const panel = useRef<HTMLDivElement>(null);
    const dim = useRef<HTMLDivElement>(null);
    const [phase, setPhase] = useState<'enter' | 'open' | 'leave'>('enter');
    const titleId = useId();
    const describeId = useId();
    const side: 'left' | 'right' = locale === 'ar' ? 'left' : 'right';
    const hidden = side === 'left' ? 'translateX(-100%)' : 'translateX(100%)';

    useEffect(() => {
        const el = dialog.current;
        if (!el) return;
        const before = document.activeElement as HTMLElement | null;
        el.showModal();
        const root = document.documentElement;
        const overflow = root.style.overflow;
        root.style.overflow = 'hidden';
        // Two frames: the panel is drawn off-screen first, then slides.
        let raf = requestAnimationFrame(() => {
            raf = requestAnimationFrame(() => setPhase('open'));
        });
        return () => {
            cancelAnimationFrame(raf);
            root.style.overflow = overflow;
            if (el.open) el.close();
            requestAnimationFrame(() => before?.focus?.({ preventScroll: true }));
        };
    }, []);

    const leave = () => {
        if (phase === 'leave') return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return onClosed();
        setPhase('leave');
        setTimeout(onClosed, DURATION);
    };

    // A finger pulling the drawer toward its edge carries it; let go past a third, or with a flick, and it goes.
    const drag = useRef<{ x: number; y: number; t: number; moving: boolean | null } | null>(null);
    const onPointerDown = (e: React.PointerEvent) => {
        if (e.pointerType === 'mouse' || phase !== 'open') return;
        drag.current = { x: e.clientX, y: e.clientY, t: performance.now(), moving: null };
    };
    const onPointerMove = (e: React.PointerEvent) => {
        const g = drag.current;
        if (!g || !panel.current || !dim.current) return;
        const dx = e.clientX - g.x;
        const dy = e.clientY - g.y;
        if (g.moving === null) {
            if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
            g.moving = Math.abs(dx) > Math.abs(dy);
        }
        if (!g.moving) return;
        const distance = dragDistance(dx, side);
        panel.current.style.transition = 'none';
        dim.current.style.transition = 'none';
        panel.current.style.transform = `translateX(${side === 'left' ? -distance : distance}px)`;
        dim.current.style.opacity = String(1 - Math.min(1, distance / panel.current.offsetWidth));
    };
    const onPointerUp = (e: React.PointerEvent) => {
        const g = drag.current;
        drag.current = null;
        if (!g?.moving || !panel.current || !dim.current) return;
        const distance = dragDistance(e.clientX - g.x, side);
        panel.current.style.transition = '';
        dim.current.style.transition = '';
        panel.current.style.transform = '';
        dim.current.style.opacity = '';
        if (shouldDismiss(distance, panel.current.offsetWidth, performance.now() - g.t)) leave();
    };

    const shown = pricedLines(lines, quote);
    const refused = quoteError ? unavailableId(quoteError, lines.map((l) => l.productId)) : null;
    const progress = quote ? freeProgress(quote.total, freeOver) : null;
    const remaining = progress && quote && quote.deliveryFee > 0 ? progress.remaining : 0;
    const suggestions = useSuggestions(remaining, lines.map((l) => l.productId));
    const motion = { transition: `transform ${DURATION}ms ${EASE}` };
    const l = (path: string) => `/${locale}${path}`;

    return (
        <dialog
            ref={dialog}
            aria-labelledby={titleId}
            aria-describedby={describeId}
            className="cart-drawer fixed inset-0 m-0 h-full max-h-none w-full max-w-none bg-transparent p-0 text-[var(--c-ink)]"
            onCancel={(e) => {
                e.preventDefault();
                leave();
            }}
        >
            <div
                ref={dim}
                aria-hidden
                onClick={leave}
                className="absolute inset-0 bg-[color-mix(in_srgb,var(--c-ink)_60%,transparent)] md:bg-[color-mix(in_srgb,var(--c-ink)_50%,transparent)] md:backdrop-blur-sm"
                style={{ opacity: phase === 'open' ? 1 : 0, transition: `opacity ${DURATION}ms ${EASE}` }}
            />
            <div
                ref={panel}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
                className="absolute inset-y-0 end-0 flex w-full max-w-md touch-pan-y flex-col border-s border-[color-mix(in_srgb,var(--c-border)_60%,transparent)] bg-[var(--c-bg)] shadow-2xl"
                style={{ ...motion, transform: phase === 'open' ? 'translateX(0)' : hidden }}
            >
                <div className="flex items-center justify-between px-6 py-5">
                    <div>
                        <p className="text-[0.625rem] font-semibold text-[var(--c-accent)] ltr:uppercase ltr:tracking-[0.2em]">{labels.eyebrow}</p>
                        <h2 id={titleId} className="mt-0.5 inline-flex items-center gap-2.5 text-base font-semibold tracking-tight">
                            <BagIcon className="h-5 w-5 text-[var(--c-accent)]" />
                            <span>{labels.title}</span>
                            {count > 0 && (
                                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--c-accent)_15%,transparent)] px-1.5 text-[0.625rem] font-semibold tabular-nums text-[var(--c-accent)]">
                                    {count}
                                </span>
                            )}
                        </h2>
                    </div>
                    <button
                        type="button"
                        aria-label={labels.close}
                        onClick={leave}
                        className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-transparent transition-colors duration-200 hover:border-[color-mix(in_srgb,var(--c-border)_50%,transparent)] hover:bg-[color-mix(in_srgb,var(--c-border)_35%,transparent)] focus-visible:outline-2 focus-visible:outline-[var(--c-accent)]"
                    >
                        <CloseIcon />
                    </button>
                </div>
                <div aria-hidden className="mx-6 h-px bg-gradient-to-r from-transparent via-[color-mix(in_srgb,var(--c-accent)_45%,transparent)] to-transparent" />
                <p id={describeId} className="sr-only">
                    {labels.describe}
                </p>

                <div className="scroll-pane flex-1 overflow-y-auto overscroll-contain px-6 py-5">
                    {lines.length === 0 ? (
                        <div className="flex h-full flex-col items-center justify-center text-center">
                            <span className="pedestal mb-5 inline-flex h-20 w-20 items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--c-accent)_25%,transparent)] shadow-sm">
                                <BagIcon className="h-7 w-7 text-[var(--c-accent)]" />
                            </span>
                            <h3 className="mb-2 font-display text-2xl">{labels.empty}</h3>
                            <p className="mb-7 max-w-xs text-sm leading-relaxed text-[var(--c-muted)]">{labels.emptyText}</p>
                            <Link
                                href={l('/products')}
                                onClick={leave}
                                className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-[color-mix(in_srgb,var(--c-accent)_20%,transparent)] bg-[var(--c-accent)] px-6 text-sm font-semibold text-[var(--c-accent-ink)] shadow-sm transition-[transform,box-shadow,filter] duration-200 hover:-translate-y-px hover:brightness-95 active:scale-[0.98]"
                            >
                                {labels.continue}
                            </Link>
                            <div className="mt-8 w-full border-t border-[color-mix(in_srgb,var(--c-border)_60%,transparent)] pt-6">
                                <p className="mb-3 text-[0.625rem] font-semibold text-[var(--c-muted)] ltr:uppercase ltr:tracking-[0.18em]">{labels.browse}</p>
                                <div className="flex flex-wrap justify-center gap-2">
                                    {[
                                        ['/products', labels.allPerfumes],
                                        ['/brands', labels.brands],
                                        ['/categories', labels.categories],
                                    ].map(([href, text]) => (
                                        <Link
                                            key={href}
                                            href={l(href)}
                                            onClick={leave}
                                            className="rounded-full border border-[color-mix(in_srgb,var(--c-border)_60%,transparent)] px-3.5 py-1.5 text-xs font-medium text-[var(--c-ink)]/80 transition-colors hover:border-[color-mix(in_srgb,var(--c-accent)_50%,transparent)] hover:text-[var(--c-accent)]"
                                        >
                                            {text}
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <>
                            <ul className="space-y-3">
                                {shown.map((line) => {
                                    const isRefused = refused === line.productId;
                                    const max = Math.min(50, line.maxOrderable ?? 50);
                                    return (
                                        <li
                                            key={line.productId}
                                            className={`flex gap-4 rounded-xl border p-3.5 shadow-sm transition-colors ${isRefused ? 'border-red-300 bg-red-50' : 'border-[color-mix(in_srgb,var(--c-border)_70%,transparent)] bg-[var(--c-surface)] hover:border-[color-mix(in_srgb,var(--c-accent)_45%,transparent)]'}`}
                                        >
                                            <Link href={l(`/products/${line.slug}`)} onClick={leave} className="pedestal relative h-20 w-20 shrink-0 overflow-hidden rounded-lg">
                                                <Image src={line.image} alt="" fill sizes="80px" className="object-contain p-1 mix-blend-multiply" />
                                            </Link>
                                            <div className="flex min-w-0 flex-1 flex-col justify-between">
                                                <div className="min-w-0">
                                                    {line.brand && <p className="truncate text-[0.625rem] font-semibold text-[var(--c-muted)] ltr:uppercase ltr:tracking-[0.14em]">{pick(line.brand, locale)}</p>}
                                                    <h4 className="mt-0.5 truncate text-sm font-semibold">
                                                        <Link href={l(`/products/${line.slug}`)} onClick={leave} className="hover:text-[var(--c-accent)]">
                                                            {pick(line.name, locale)}
                                                        </Link>
                                                    </h4>
                                                    <p className="mt-1 text-sm font-semibold tabular-nums">{formatPrice(line.unitPrice, locale)}</p>
                                                    {isRefused && <p className="mt-1 text-xs text-red-700">{labels.unavailable}</p>}
                                                </div>
                                                <div className="mt-2 flex items-center justify-between">
                                                    <div className="inline-flex items-center rounded-lg border border-[color-mix(in_srgb,var(--c-border)_70%,transparent)] bg-[var(--c-bg)]/60">
                                                        <button
                                                            type="button"
                                                            aria-label={labels.less}
                                                            disabled={line.quantity <= 1}
                                                            onClick={() => setQuantity(line.productId, line.quantity - 1)}
                                                            className="inline-flex h-11 w-11 items-center justify-center text-[var(--c-muted)] transition-transform hover:text-[var(--c-accent)] active:scale-95 disabled:opacity-40"
                                                        >
                                                            <span aria-hidden className="text-lg leading-none">−</span>
                                                        </button>
                                                        <span className="inline-flex min-w-7 items-center justify-center text-xs font-semibold tabular-nums">{line.quantity}</span>
                                                        <button
                                                            type="button"
                                                            aria-label={labels.more}
                                                            disabled={line.quantity >= max}
                                                            onClick={() => setQuantity(line.productId, line.quantity + 1)}
                                                            className="inline-flex h-11 w-11 items-center justify-center text-[var(--c-muted)] transition-transform hover:text-[var(--c-accent)] active:scale-95 disabled:opacity-40"
                                                        >
                                                            <span aria-hidden className="text-lg leading-none">+</span>
                                                        </button>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        aria-label={labels.remove}
                                                        onClick={() => remove(line.productId)}
                                                        className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-[var(--c-muted)] transition-colors hover:text-red-600"
                                                    >
                                                        <TrashIcon />
                                                    </button>
                                                </div>
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>

                            {suggestions.length > 0 && (
                                <div className="mt-5 border-t border-[color-mix(in_srgb,var(--c-border)_60%,transparent)] pt-4">
                                    <p className="mb-2.5 text-xs font-semibold text-[var(--c-muted)]">{labels.addForFree}</p>
                                    <div className="space-y-2">
                                        {suggestions.map((item) => (
                                            <Suggestion key={item._id} item={item} locale={locale} labels={labels} onAdd={(line) => add({ ...line, quantity: 1 }, 1)} />
                                        ))}
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>

                {lines.length > 0 && (
                    <div className="border-t border-[color-mix(in_srgb,var(--c-border)_60%,transparent)] bg-[var(--c-bg)] px-6 py-5 md:bg-[var(--c-bg)]/95 md:backdrop-blur-md">
                        {progress && (
                            <div className="mb-5">
                                <div className="mb-2 flex items-baseline justify-between gap-2 text-xs">
                                    <span className="font-medium text-[var(--c-muted)]">{labels.freeDelivery}</span>
                                    <span className="font-semibold tabular-nums">{remaining > 0 ? fill(labels.remaining, { amount: formatPrice(remaining, locale) }) : labels.freeReached}</span>
                                </div>
                                <div
                                    role="progressbar"
                                    aria-label={labels.freeDelivery}
                                    aria-valuemin={0}
                                    aria-valuemax={100}
                                    aria-valuenow={Math.round(remaining > 0 ? progress.percent : 100)}
                                    className="h-2 w-full overflow-hidden rounded-full border border-[color-mix(in_srgb,var(--c-border)_50%,transparent)] bg-[color-mix(in_srgb,var(--c-border)_45%,transparent)]"
                                >
                                    <div
                                        className="h-full rounded-full bg-gradient-to-r from-[color-mix(in_srgb,var(--c-accent)_55%,white)] to-[var(--c-accent)] transition-[width] duration-500 ease-out rtl:bg-gradient-to-l"
                                        style={{ width: `${remaining > 0 ? progress.percent : 100}%` }}
                                    />
                                </div>
                            </div>
                        )}
                        {quoteError ? (
                            <p role="alert" className="mb-4 text-sm text-red-700">
                                {refused ? labels.removeUnavailable : cleanError(quoteError)}
                            </p>
                        ) : (
                            <dl className={`text-sm ${quoting ? 'opacity-60' : ''}`} aria-busy={quoting}>
                                <div className="mb-1.5 flex items-center justify-between text-[var(--c-muted)]">
                                    <dt>{labels.subtotal}</dt>
                                    <dd className="tabular-nums text-[var(--c-ink)]">{quote ? formatPrice(quote.subtotal, locale) : '…'}</dd>
                                </div>
                                {quote && quote.bundleDiscount > 0 && (
                                    <div className="mb-1.5 flex items-center justify-between text-[var(--c-accent)]">
                                        <dt>{labels.bundleDiscount}</dt>
                                        <dd className="tabular-nums">− {formatPrice(quote.bundleDiscount, locale)}</dd>
                                    </div>
                                )}
                                <div className="mb-4 flex items-center justify-between text-[var(--c-muted)]">
                                    <dt>{labels.delivery}</dt>
                                    <dd className="tabular-nums text-[var(--c-ink)]">{quote ? (quote.deliveryFee > 0 ? formatPrice(quote.deliveryFee, locale) : labels.free) : '…'}</dd>
                                </div>
                                <div aria-hidden className="mb-4 h-px bg-gradient-to-r from-transparent via-[color-mix(in_srgb,var(--c-accent)_45%,transparent)] to-transparent" />
                                <div className="mb-5 flex items-center justify-between">
                                    <dt className="font-semibold tracking-tight">{labels.total}</dt>
                                    <dd className="font-display text-xl tabular-nums">{quote ? formatPrice(quote.grandTotal, locale) : '…'}</dd>
                                </div>
                            </dl>
                        )}
                        <div className="space-y-2.5">
                            <Link
                                href={l('/cart#order')}
                                onClick={leave}
                                className="inline-flex h-13 w-full items-center justify-center rounded-xl border border-[color-mix(in_srgb,var(--c-accent)_20%,transparent)] bg-[var(--c-accent)] px-7 text-base font-semibold text-[var(--c-accent-ink)] shadow-[0_2px_8px_-2px_color-mix(in_srgb,var(--c-accent)_35%,transparent)] transition-[transform,box-shadow,filter] duration-200 hover:-translate-y-px hover:shadow-[0_6px_16px_-4px_color-mix(in_srgb,var(--c-accent)_45%,transparent)] hover:brightness-95 active:scale-[0.98]"
                            >
                                {labels.checkout}
                            </Link>
                            <Link
                                href={l('/cart')}
                                onClick={leave}
                                className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-transparent px-6 text-sm font-semibold transition-colors hover:border-[color-mix(in_srgb,var(--c-border)_50%,transparent)] hover:bg-[color-mix(in_srgb,var(--c-border)_35%,transparent)]"
                            >
                                {labels.viewCart}
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </dialog>
    );
}

/** One perfume offered toward free delivery, with our own tick when it goes in. */
function Suggestion({ item, locale, labels, onAdd }: { item: StoreProduct; locale: Locale; labels: CartDrawerLabels; onAdd: (line: ReturnType<typeof cartLineOf>) => void }) {
    const line = cartLineOf(item, images);
    const [done, setDone] = useState(false);
    return (
        <div className="flex items-center gap-3 rounded-xl border border-[color-mix(in_srgb,var(--c-border)_60%,transparent)] bg-[var(--c-surface)]/75 p-2.5">
            <span className="pedestal relative h-11 w-11 shrink-0 overflow-hidden rounded-lg">
                <Image src={line.image} alt="" fill sizes="44px" className="object-contain p-0.5 mix-blend-multiply" />
            </span>
            <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold">{pick(line.name, locale)}</p>
                <p className="text-xs tabular-nums text-[var(--c-muted)]">{formatPrice(line.price, locale)}</p>
            </div>
            <button
                type="button"
                onClick={() => {
                    setDone(true);
                    setTimeout(() => onAdd(line), 450);
                }}
                disabled={done}
                className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-[color-mix(in_srgb,var(--c-accent)_55%,transparent)] px-2.5 text-xs font-semibold text-[var(--c-accent)] transition-colors duration-200 hover:border-[var(--c-accent)] hover:bg-[var(--c-accent)] hover:text-[var(--c-accent-ink)] disabled:bg-[var(--c-accent)] disabled:text-[var(--c-accent-ink)]"
            >
                {done ? <CheckIcon className="h-3.5 w-3.5" /> : <span aria-hidden>+</span>}
                <span>{done ? labels.added : labels.add}</span>
            </button>
        </div>
    );
}

/** The cheapest perfumes in stock that would reach free delivery on their own, two at a time, asked once per amount. */
function useSuggestions(remaining: number, bagIds: string[]): StoreProduct[] {
    const [found, setFound] = useState<{ for: number; items: StoreProduct[] }>({ for: 0, items: [] });
    useEffect(() => {
        if (remaining <= 0) return;
        const ask = new AbortController();
        const timer = setTimeout(() => {
            const params = new URLSearchParams({ inStock: 'true', sort: 'price-asc', minPrice: String(remaining), limit: '8' });
            fetch(`/api/products?${params}`, { signal: ask.signal })
                .then((r) => (r.ok ? r.json() : { items: [] }))
                .then((data: { items?: StoreProduct[] }) => setFound({ for: remaining, items: data.items || [] }))
                .catch(() => {});
        }, 300);
        return () => {
            clearTimeout(timer);
            ask.abort();
        };
    }, [remaining]);
    return remaining > 0 && found.for === remaining ? pickSuggestions(found.items, bagIds) : [];
}

function TrashIcon() {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden className="h-4.5 w-4.5">
            <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
        </svg>
    );
}
