'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CloseIcon, SearchIcon } from '@/components/icons';

/** The search, opened by its button or ⌘K / Ctrl+K; sends to the product list. */
export function SearchOverlay({ locale, labels }: { locale: string; labels: { open: string; placeholder: string; submit: string; close: string } }) {
    const [open, setOpen] = useState(false);
    const [q, setQ] = useState('');
    const input = useRef<HTMLInputElement>(null);
    const router = useRouter();

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                setOpen(true);
            }
            if (e.key === 'Escape') setOpen(false);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, []);

    useEffect(() => {
        if (open) input.current?.focus();
    }, [open]);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const term = q.trim();
        setOpen(false);
        router.push(`/${locale}/products${term ? `?search=${encodeURIComponent(term)}` : ''}`);
    };

    return (
        <>
            <button type="button" onClick={() => setOpen(true)} aria-label={labels.open} className="flex items-center gap-2 p-2 hover:text-[var(--c-accent)]">
                <SearchIcon />
                <kbd className="hidden rounded border border-[var(--c-border)] px-1.5 text-[10px] text-[var(--c-muted)] lg:inline" dir="ltr">
                    ⌘K
                </kbd>
            </button>
            {open && (
                <div role="dialog" aria-modal className="fixed inset-0 z-50 bg-[var(--c-ink)]/40 backdrop-blur-sm" onClick={() => setOpen(false)}>
                    <form onSubmit={submit} onClick={(e) => e.stopPropagation()} className="mx-auto mt-24 flex max-w-2xl items-center gap-3 rounded-md bg-[var(--c-surface)] p-3 shadow-xl">
                        <SearchIcon className="h-5 w-5 shrink-0 text-[var(--c-muted)]" />
                        <input
                            ref={input}
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            placeholder={labels.placeholder}
                            className="min-w-0 flex-1 bg-transparent py-2 text-lg outline-none"
                        />
                        <button type="submit" className="rounded-full bg-[var(--c-ink)] px-5 py-2 text-sm text-[var(--c-bg)]">
                            {labels.submit}
                        </button>
                        <button type="button" onClick={() => setOpen(false)} aria-label={labels.close} className="p-2">
                            <CloseIcon />
                        </button>
                    </form>
                </div>
            )}
        </>
    );
}
