import { NextResponse, type NextRequest } from 'next/server';
import { DEFAULT_LOCALE, needsLocale } from '@/lib/i18n';

/**
 * Every page lives under /ar or /en. A path without a locale — `/`, an old
 * `/products/x` link, a mistyped `/fr/x` — is sent to the Arabic page of the
 * same path (which is then a 404 if it does not exist).
 */
export function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;
    if (!needsLocale(pathname)) return;
    const url = request.nextUrl.clone();
    url.pathname = `/${DEFAULT_LOCALE}${pathname === '/' ? '' : pathname}`;
    return NextResponse.redirect(url);
}

export const config = {
    matcher: ['/((?!_next|api|.*\\..*).*)'],
};
