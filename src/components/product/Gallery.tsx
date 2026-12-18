'use client';

import Image from 'next/image';
import { useState } from 'react';
import { formatNumber } from '@/lib/format';
import type { Locale } from '@/lib/i18n';

/** The product's pictures: the chosen one large (click to zoom), thumbnails, and «1 / n». */
export function Gallery({ images, alt, locale, zoomLabel }: { images: string[]; alt: string; locale: Locale; zoomLabel: string }) {
    const [index, setIndex] = useState(0);
    const [zoom, setZoom] = useState(false);
    const current = images[index] || images[0];
    return (
        <div className="flex flex-col gap-3">
            <button
                type="button"
                onClick={() => setZoom(true)}
                aria-label={zoomLabel}
                data-fly-source
                className="relative aspect-square w-full cursor-zoom-in overflow-hidden rounded-md border border-[var(--c-border)] bg-[var(--c-surface)]"
            >
                <Image src={current} alt={alt} fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-contain p-8" />
                {images.length > 1 && (
                    <span className="absolute bottom-3 end-3 rounded-full bg-[var(--c-bg)]/90 px-3 py-1 text-xs">
                        {formatNumber(index + 1, locale)} / {formatNumber(images.length, locale)}
                    </span>
                )}
            </button>
            {images.length > 1 && (
                <div className="flex gap-2">
                    {images.map((src, i) => (
                        <button
                            key={src}
                            type="button"
                            onClick={() => setIndex(i)}
                            aria-current={i === index}
                            className={`relative h-20 w-20 overflow-hidden rounded-md border bg-[var(--c-surface)] ${i === index ? 'border-[var(--c-accent)]' : 'border-[var(--c-border)]'}`}
                        >
                            <Image src={src} alt="" fill sizes="80px" className="object-contain p-1" />
                        </button>
                    ))}
                </div>
            )}
            {zoom && (
                <div role="dialog" aria-modal className="fixed inset-0 z-50 flex cursor-zoom-out items-center justify-center bg-[var(--c-ink)]/80 p-4" onClick={() => setZoom(false)}>
                    <div className="relative h-full w-full max-w-4xl">
                        <Image src={current} alt={alt} fill sizes="100vw" className="object-contain" />
                    </div>
                </div>
            )}
        </div>
    );
}
