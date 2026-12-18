'use client';

import Link from 'next/link';
import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { switchLocalePath, type Locale } from '@/lib/i18n';
import { BagIcon, CloseIcon, GridIcon, HomeIcon, MenuIcon, SparkIcon } from '@/components/icons';
import { useCart } from '@/components/cart/CartProvider';

/** A plain click opens the side cart; a modified click (new tab, new window) still opens the bag page. */
const openingDrawer = (e: React.MouseEvent, open: () => void) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    open();
};

/** The phone's bottom bar: home, shop, quiz, bag, and the full menu. */
export function MobileBar({
    locale,
    labels,
    menu,
}: {
    locale: Locale;
    labels: { home: string; shop: string; quiz: string; bag: string; menu: string; close: string; language: string };
    menu: { href: string; label: string }[];
}) {
    const switchHref = switchLocalePath(usePathname() || `/${locale}`, locale === 'ar' ? 'en' : 'ar');
    const { count, ready, openDrawer } = useCart();
    const [open, setOpen] = useState(false);
    const item = 'flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px]';
    return (
        <>
            <nav className="fixed inset-x-0 bottom-0 z-40 flex border-t border-[var(--c-border)] bg-[var(--c-surface)] pb-[env(safe-area-inset-bottom)] lg:hidden">
                <Link href={`/${locale}`} className={item}>
                    <HomeIcon />
                    {labels.home}
                </Link>
                <Link href={`/${locale}/products`} className={item}>
                    <GridIcon />
                    {labels.shop}
                </Link>
                <Link href={`/${locale}/quiz`} className={item}>
                    <SparkIcon />
                    {labels.quiz}
                </Link>
                <Link href={`/${locale}/cart`} aria-haspopup="dialog" data-bag-target onClick={(e) => openingDrawer(e, openDrawer)} className={`${item} relative`}>
                    <BagIcon />
                    {labels.bag}
                    {ready && count > 0 && (
                        <span className="absolute top-1 start-1/2 ms-2 rounded-full bg-[var(--c-accent)] px-1.5 text-[10px] text-[var(--c-accent-ink)]">{count}</span>
                    )}
                </Link>
                <button type="button" onClick={() => setOpen(true)} className={item}>
                    <MenuIcon />
                    {labels.menu}
                </button>
            </nav>
            {open && (
                <div role="dialog" aria-modal className="fixed inset-0 z-50 flex flex-col bg-[var(--c-bg)] p-6 lg:hidden">
                    <button type="button" onClick={() => setOpen(false)} aria-label={labels.close} className="self-end p-2">
                        <CloseIcon />
                    </button>
                    <ul className="mt-4 flex flex-col gap-1">
                        {menu.map((m) => (
                            <li key={m.href}>
                                <Link href={`/${locale}${m.href}`} onClick={() => setOpen(false)} className="block border-b border-[var(--c-border)] py-4 font-display text-xl">
                                    {m.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                    <Link href={switchHref} className="mt-6 text-[var(--c-accent)]" onClick={() => setOpen(false)}>
                        {labels.language}
                    </Link>
                </div>
            )}
        </>
    );
}
