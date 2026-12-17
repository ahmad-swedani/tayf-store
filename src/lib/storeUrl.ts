/**
 * The URL of a call to the store API this site reads: POS-be's public
 * `/api/v1/store/:slug` (docs/API_DOCS.md), the slug from `STORE_SLUG`.
 * Lists are comma-joined (the API's `family=woody,oud`); `undefined`, `false`,
 * `''` and empty lists are left out, so an unset filter is never sent.
 */
export type QueryValue = string | number | boolean | string[] | undefined | null;

export const storeUrl = (path: string, query: Record<string, QueryValue> = {}): string => {
    const base = (process.env.STORE_API_URL || '').replace(/\/+$/, '');
    const slug = process.env.STORE_SLUG || 'tayf';
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
        if (value === undefined || value === null || value === false || value === '') continue;
        if (Array.isArray(value)) {
            if (value.length) params.set(key, value.join(','));
            continue;
        }
        params.set(key, String(value));
    }
    const qs = params.toString();
    return `${base}/api/v1/store/${encodeURIComponent(slug)}${path}${qs ? `?${qs}` : ''}`;
};
