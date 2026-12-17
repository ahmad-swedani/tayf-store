import { spectrum } from '@/lib/theme';

/**
 * The site's signature: a band of real accord colours, each as wide as its
 * strength — «طيف» is a spectrum. Decorative, so hidden from screen readers.
 */
export function Spectrum({ accords, className = 'h-1' }: { accords: { color?: string; strength?: number; count?: number }[] | undefined; className?: string }) {
    const bands = spectrum(accords);
    if (!bands.length) return null;
    return (
        <div className={`flex w-full overflow-hidden ${className}`} aria-hidden>
            {bands.map((b, i) => (
                <span key={i} style={{ background: b.color, flexGrow: b.share }} />
            ))}
        </div>
    );
}
