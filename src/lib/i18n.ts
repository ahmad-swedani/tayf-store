import type { Localized } from './types';

/**
 * Arabic first (`/ar`, right to left), English second (`/en`); the same slug
 * in both. A page without a locale is sent to Arabic by `src/proxy.ts`.
 */
export const LOCALES = ['ar', 'en'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'ar';

export const isLocale = (x: unknown): x is Locale => x === 'ar' || x === 'en';

export const dirOf = (locale: Locale) => (locale === 'ar' ? 'rtl' : 'ltr');

/** The English text when asked for and present, else the Arabic. */
export const pick = (value: Partial<Localized> | null | undefined, locale: Locale): string => {
    if (!value) return '';
    if (locale === 'en' && value.en && value.en.trim()) return value.en;
    return value.ar || value.en || '';
};

export const localePath = (locale: Locale, path: string): string =>
    path === '/' || path === '' ? `/${locale}` : `/${locale}${path.startsWith('/') ? path : `/${path}`}`;

/** The same page in the other locale: the first segment swapped. */
export const switchLocalePath = (pathname: string, to: Locale): string => {
    const parts = pathname.split('/');
    if (isLocale(parts[1])) parts[1] = to;
    else parts.splice(1, 0, to);
    return parts.join('/') || `/${to}`;
};

/**
 * True for a page path that has no locale yet. Not for the API, Next's own
 * files, or anything with a file extension (images, icons, robots.txt).
 */
export const needsLocale = (pathname: string): boolean => {
    if (pathname.startsWith('/_next') || pathname.startsWith('/api')) return false;
    if (/\.[a-z0-9]+$/i.test(pathname)) return false;
    return !isLocale(pathname.split('/')[1]);
};
