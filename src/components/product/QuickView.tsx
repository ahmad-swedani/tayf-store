'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import Link from 'next/link';
import { BagIcon, CheckIcon, CloseIcon, EyeIcon } from '@/components/icons';
import { useCart } from '@/components/cart/CartProvider';
import type { QuickView as View } from '@/lib/quickView';
import { flyToBag } from '@/lib/flyToBag';

export interface QuickViewLabels {
    open: string;
    close: string;
    inspiredBy: string;
    compare: string;
    addToCart: string;
    added: string;
    details: string;
    soldOut: string;
}

/**
 * The eye on a card, as Oscar's «عرض سريع»: a centred window over the dimmed
 * page with the picture, the house, what it is inspired by, the facts, the
 * opening of the description and the price, to add to the bag or open the
 * perfume's page. Esc, the cross or a click outside closes it, and the eye
 * takes the focus back. The same window on a phone, scrolling inside.
 */
export function QuickViewButton({ view, labels }: { view: View; labels: QuickViewLabels }) {
    const [open, setOpen] = useState(false);
    const trigger = useRef<HTMLButtonElement>(null);
    const close = () => {
        setOpen(false);
        // While the modal is up the page behind it is inert and refuses focus; give it back once the window is gone.
        requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
    };
    return (
        <>
            <button
                ref={trigger}
                type="button"
                aria-label={labels.open}
                aria-haspopup="dialog"
                title={labels.open}
                onClick={() => setOpen(true)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--c-border)] bg-[var(--c-surface)]/95 text-[var(--c-ink)] shadow-xs transition-[transform,color,border-color] duration-200 hover:border-[color-mix(in_srgb,var(--c-accent)_60%,transparent)] hover:text-[var(--c-accent)] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--c-accent)]"
            >
                <EyeIcon className="h-4 w-4" />
            </button>
            {open && createPortal(<QuickViewDialog view={view} labels={labels} onClose={close} />, document.body)}
        </>
    );
}

function Meter({ label, value, level }: View['meters'][number]) {
    return (
        <div className="flex items-center justify-between gap-4">
            <div>
                <p className="text-sm font-medium">{label}</p>
                <p className="text-xs text-[var(--c-muted)]">{value}</p>
            </div>
            <span
                role="meter"
                aria-label={`${label}: ${value}`}
                aria-valuemin={0}
                aria-valuemax={4}
                aria-valuenow={level}
                className="inline-flex items-center gap-1 rounded-full border border-[color-mix(in_srgb,var(--c-border)_60%,transparent)] bg-[color-mix(in_srgb,var(--c-border)_35%,transparent)] p-1"
            >
                {[1, 2, 3, 4].map((i) => (
                    <span
                        key={i}
                        className={`h-2 w-6 rounded-full ${i <= level ? 'bg-gradient-to-r from-[var(--c-accent)] to-[color-mix(in_srgb,var(--c-accent)_55%,white)]' : 'bg-[var(--c-border)]'}`}
                    />
                ))}
            </span>
        </div>
    );
}

function QuickViewDialog({ view, labels, onClose }: { view: View; labels: QuickViewLabels; onClose: () => void }) {
    const ref = useRef<HTMLDialogElement>(null);
    const pressedOutside = useRef(false);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const picture = useRef<HTMLDivElement>(null);
    const titleId = useId();
    const { add } = useCart();
    const [added, setAdded] = useState(false);

    useEffect(() => {
        const dialog = ref.current;
        if (!dialog) return;
        dialog.showModal();
        const root = document.documentElement;
        const before = root.style.overflow;
        root.style.overflow = 'hidden';
        return () => {
            root.style.overflow = before;
            if (timer.current) clearTimeout(timer.current);
            if (dialog.open) dialog.close();
        };
    }, []);

    const addToBag = (button: HTMLElement) => {
        add({ ...view.line, quantity: 1 }, 1);
        setAdded(true);
        // The bottle leaves the window's picture; the window goes while it is in the air, so it lands in a bag in plain view.
        flyToBag(picture.current, button);
        timer.current = setTimeout(onClose, 380);
    };

    return (
        <dialog
            ref={ref}
            aria-labelledby={titleId}
            className="quick-view fixed inset-0 m-0 h-full max-h-none w-full max-w-none items-center justify-center bg-transparent p-4 text-[var(--c-ink)] open:flex"
            onCancel={(e) => {
                e.preventDefault();
                onClose();
            }}
            onMouseDown={(e) => {
                pressedOutside.current = e.target === e.currentTarget;
            }}
            onClick={(e) => {
                if (e.target === e.currentTarget && pressedOutside.current) onClose();
            }}
        >
            <div className="quick-view-panel relative w-full max-w-2xl rounded-2xl border border-[color-mix(in_srgb,var(--c-border)_60%,transparent)] bg-[var(--c-surface)] shadow-2xl">
                <div className="flex items-center justify-between gap-4 border-b border-[color-mix(in_srgb,var(--c-border)_60%,transparent)] px-6 py-5">
                    <h2 id={titleId} className="truncate text-xl font-bold tracking-tight">
                        {view.name}
                    </h2>
                    <button
                        type="button"
                        aria-label={labels.close}
                        onClick={onClose}
                        className="-me-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-[var(--c-muted)] transition-colors duration-200 hover:bg-[color-mix(in_srgb,var(--c-border)_40%,transparent)] hover:text-[var(--c-ink)] focus-visible:outline-2 focus-visible:outline-[var(--c-accent)]"
                    >
                        <CloseIcon />
                    </button>
                </div>

                <div className="scroll-pane max-h-[calc(100dvh-10rem)] overflow-y-auto overscroll-contain px-6 py-5">
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:items-start">
                        <div ref={picture} className="pedestal relative aspect-square w-full overflow-hidden rounded-2xl border border-[color-mix(in_srgb,var(--c-border)_60%,transparent)]">
                            <Image src={view.image} alt={view.name} fill sizes="(min-width: 640px) 320px, 90vw" className="object-contain p-4 mix-blend-multiply" />
                        </div>

                        <div className="flex flex-col gap-4">
                            <div>
                                {view.brand && <p className="text-xs font-semibold text-[var(--c-accent)] ltr:uppercase ltr:tracking-[0.18em]">{view.brand}</p>}
                                <h3 className="mt-1 font-display text-2xl leading-snug">{view.name}</h3>
                            </div>

                            {view.inspired && (
                                <div className="relative overflow-hidden rounded-2xl border border-[color-mix(in_srgb,var(--c-accent)_25%,transparent)] bg-gradient-to-br from-[color-mix(in_srgb,var(--c-accent)_7%,transparent)] to-transparent p-4 shadow-xs">
                                    <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[color-mix(in_srgb,var(--c-accent)_45%,transparent)] to-transparent" />
                                    <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                                        <span className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--c-accent)] ltr:uppercase ltr:tracking-[0.12em]">
                                            <span aria-hidden className="h-1.5 w-1.5 rotate-45 bg-[var(--c-accent)]" />
                                            {labels.inspiredBy}
                                        </span>
                                        <strong className="font-display text-base underline decoration-[color-mix(in_srgb,var(--c-accent)_60%,transparent)] underline-offset-4 sm:text-lg">{view.inspired.name}</strong>
                                    </p>
                                    {view.inspired.house && <p className="mt-1 text-xs text-[var(--c-muted)] sm:text-sm">{view.inspired.house}</p>}
                                    <Link href={view.inspired.href} onClick={onClose} className="mt-3 inline-flex text-xs font-semibold text-[var(--c-accent)] underline-offset-4 hover:underline">
                                        {labels.compare}
                                    </Link>
                                </div>
                            )}

                            {view.chips.length > 0 && (
                                <ul className="flex flex-wrap items-center gap-2">
                                    {view.chips.map((chip) => (
                                        <li key={chip} className="rounded-full bg-[color-mix(in_srgb,var(--c-border)_45%,transparent)] px-3 py-1 text-xs">
                                            {chip}
                                        </li>
                                    ))}
                                </ul>
                            )}

                            {view.meters.length > 0 && (
                                <div className="space-y-3.5 rounded-xl border border-[color-mix(in_srgb,var(--c-border)_60%,transparent)] p-3.5">
                                    {view.meters.map((m) => (
                                        <Meter key={m.label} {...m} />
                                    ))}
                                </div>
                            )}

                            {view.summary && <p className="line-clamp-3 text-sm leading-relaxed text-[var(--c-muted)]">{view.summary}</p>}

                            <div className="flex items-center justify-between gap-3 border-t border-[color-mix(in_srgb,var(--c-border)_60%,transparent)] pt-4">
                                <p className="flex flex-wrap items-baseline gap-x-2">
                                    <span className="text-2xl font-semibold tabular-nums tracking-tight">{view.price}</span>
                                    {view.was && <s className="text-sm text-[var(--c-muted)]">{view.was}</s>}
                                </p>
                                {view.inStock ? (
                                    <button
                                        type="button"
                                        onClick={(e) => addToBag(e.currentTarget)}
                                        disabled={added}
                                        className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl border border-[color-mix(in_srgb,var(--c-accent)_20%,transparent)] bg-[var(--c-accent)] px-6 text-sm font-semibold text-[var(--c-accent-ink)] shadow-sm transition-[transform,box-shadow,filter] duration-200 ease-out hover:-translate-y-px hover:shadow-[0_6px_16px_-4px_color-mix(in_srgb,var(--c-accent)_45%,transparent)] hover:brightness-95 active:translate-y-0 active:scale-[0.97] disabled:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--c-accent)]"
                                    >
                                        {added ? <CheckIcon className="h-4 w-4" /> : <BagIcon className="h-4 w-4" />}
                                        <span aria-live="polite">{added ? labels.added : labels.addToCart}</span>
                                    </button>
                                ) : (
                                    <span className="rounded-full bg-[var(--c-ink)] px-3 py-1 text-xs text-[var(--c-bg)]">{labels.soldOut}</span>
                                )}
                            </div>

                            <Link href={view.href} onClick={onClose} className="self-center text-sm font-semibold text-[var(--c-accent)] underline underline-offset-4">
                                {labels.details}
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </dialog>
    );
}
