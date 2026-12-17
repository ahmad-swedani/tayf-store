'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { switchLocalePath, type Locale } from '@/lib/i18n';

/** The same page in the other language. */
export function LocaleSwitch({ locale, label }: { locale: Locale; label: string }) {
    const pathname = usePathname() || `/${locale}`;
    const other: Locale = locale === 'ar' ? 'en' : 'ar';
    return (
        <Link href={switchLocalePath(pathname, other)} hrefLang={other} lang={other} className="text-sm hover:text-[var(--c-accent)]">
            {label}
        </Link>
    );
}
