'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect } from 'react';

/**
 * When a page fails — usually the store not answering — say so plainly in
 * the page's language, and offer to try again or go home.
 */
export default function PageError({ error, unstable_retry }: { error: Error & { digest?: string }; unstable_retry: () => void }) {
    const ar = useParams<{ locale?: string }>().locale !== 'en';
    useEffect(() => console.error(error), [error]);
    return (
        <main className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center gap-4 px-6 text-center">
            <h1 className="font-display text-3xl">{ar ? 'تعذّر تحميل الصفحة' : 'This page could not load'}</h1>
            <p className="text-[var(--c-muted)]">{ar ? 'قد يكون الاتصال ضعيفاً أو المتجر مشغولاً. حاول مرة أخرى بعد لحظات.' : 'The connection may be weak or the shop busy. Try again in a moment.'}</p>
            <div className="flex gap-3">
                <button type="button" onClick={() => unstable_retry()} className="rounded-full bg-[var(--c-ink)] px-6 py-2 text-[var(--c-bg)]">
                    {ar ? 'حاول مرة أخرى' : 'Try again'}
                </button>
                <Link href={ar ? '/ar' : '/en'} className="rounded-full border border-[var(--c-ink)] px-6 py-2">
                    {ar ? 'العودة للرئيسية' : 'Back to home'}
                </Link>
            </div>
        </main>
    );
}
