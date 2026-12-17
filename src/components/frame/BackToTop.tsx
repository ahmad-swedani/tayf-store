'use client';

import { useEffect, useState } from 'react';
import { ArrowUpIcon } from '@/components/icons';

/** A quiet round button that glides back to the top once the page has been scrolled a screen. */
export function BackToTop({ label }: { label: string }) {
    const [shown, setShown] = useState(false);
    useEffect(() => {
        const onScroll = () => setShown(window.scrollY > window.innerHeight);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);
    return (
        <button
            type="button"
            aria-label={label}
            title={label}
            data-shown={shown}
            tabIndex={shown ? 0 : -1}
            onClick={() => window.scrollTo({ top: 0 })}
            className="back-to-top fixed bottom-20 start-4 z-30 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--c-border)] bg-[var(--c-surface)]/95 text-[var(--c-ink)] shadow-md backdrop-blur hover:border-[var(--c-accent)] hover:text-[var(--c-accent)] lg:bottom-6"
        >
            <ArrowUpIcon className="h-4 w-4" />
        </button>
    );
}
