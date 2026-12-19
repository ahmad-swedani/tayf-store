'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { slideAt } from '@/lib/card';

/**
 * A card's picture. With more than one, a phone (or any touch screen) swipes
 * through them sideways: the browser's own scroll with snap points, so it
 * moves under the finger and settles like any swipe on the phone, and a
 * vertical drag still scrolls the page. Small dots show which picture is in
 * view. With a mouse on a wide screen it stays the cover alone, as before
 * (globals.css, `.card-track`). A tap still opens the product.
 */
export function CardPictures({ pictures, name, href, sizes, priority = false }: { pictures: string[]; name: string; href: string; sizes: string; priority?: boolean }) {
    const track = useRef<HTMLDivElement>(null);
    const frame = useRef(0);
    const [shown, setShown] = useState(0);
    const many = pictures.length > 1;

    useEffect(() => () => cancelAnimationFrame(frame.current), []);

    // Read once a frame however fast the scroll events come.
    const onScroll = () => {
        cancelAnimationFrame(frame.current);
        frame.current = requestAnimationFrame(() => {
            const el = track.current;
            if (el) setShown(slideAt(el.scrollLeft, el.clientWidth, pictures.length));
        });
    };

    return (
        <Link href={href} aria-label={name} className="relative block h-full w-full focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--c-accent)]">
            {/* The track carries the pedestal itself, so the bottles' white still multiplies away inside the scroller. */}
            <div ref={track} onScroll={many ? onScroll : undefined} className={many ? 'card-track pedestal flex h-full w-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain' : 'h-full w-full'}>
                {pictures.map((src, i) => (
                    <div key={src} data-current={i === shown ? '' : undefined} className="relative h-full w-full shrink-0 snap-center snap-always">
                        <Image
                            src={src}
                            alt={i === 0 ? name : ''}
                            fill
                            sizes={sizes}
                            priority={priority && i === 0}
                            draggable={false}
                            className="object-contain p-2 mix-blend-multiply transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                        />
                    </div>
                ))}
            </div>
            {many && (
                <span aria-hidden className="card-dots pointer-events-none absolute inset-x-0 bottom-2.5 z-[3] flex justify-center gap-1">
                    {pictures.map((src, i) => (
                        <span key={src} className={`h-1.5 rounded-full transition-[width,background-color] duration-300 ease-out ${i === shown ? 'w-4 bg-[color-mix(in_srgb,var(--c-ink)_70%,transparent)]' : 'w-1.5 bg-[color-mix(in_srgb,var(--c-ink)_22%,transparent)]'}`} />
                    ))}
                </span>
            )}
        </Link>
    );
}
