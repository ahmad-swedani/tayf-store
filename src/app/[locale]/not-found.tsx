import Link from 'next/link';
import { t } from '@/dictionaries';

// Rendered inside the locale layout; the Arabic strings are the fallback
// because not-found boundaries receive no params.
export default function NotFound() {
    const d = t('ar');
    return (
        <main className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center gap-4 px-6 text-center">
            <p className="font-display text-6xl text-[var(--c-accent)]">٤٠٤</p>
            <h1 className="font-display text-3xl">{d.common.notFound}</h1>
            <p className="text-[var(--c-muted)]">{d.common.notFoundText}</p>
            <Link href="/ar" className="rounded-full border border-[var(--c-ink)] px-6 py-2">
                {d.common.backHome}
            </Link>
        </main>
    );
}
