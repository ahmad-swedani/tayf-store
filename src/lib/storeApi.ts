import 'server-only';
import { storeUrl, type QueryValue } from './storeUrl';

/**
 * Calls to the store API, from the server only: pages (Server Components),
 * Server Actions and the /api/products proxy. The browser never sees
 * STORE_API_URL. Reads are cached under tags the revalidate webhook clears —
 * `store` (GET /), `catalogue` (products, sitemap, bundles), `home`.
 */
export class StoreApiError extends Error {
    status: number;
    constructor(status: number, message: string) {
        super(message);
        this.status = status;
    }
}

const read = async <T>(res: Response): Promise<T> => {
    let body: { data?: T; message?: string } | null = null;
    try {
        body = await res.json();
    } catch {
        /* not JSON */
    }
    if (!res.ok) throw new StoreApiError(res.status, body?.message || 'تعذّر الاتصال بالمتجر');
    return (body?.data ?? ({} as T)) as T;
};

export const storeGet = async <T>(
    path: string,
    query: Record<string, QueryValue> = {},
    { tags = [], revalidate = 300 }: { tags?: string[]; revalidate?: number } = {},
): Promise<T> => read<T>(await fetch(storeUrl(path, query), { next: { tags, revalidate } }));

export const storePost = async <T>(path: string, body: unknown, headers: Record<string, string> = {}): Promise<T> =>
    read<T>(
        await fetch(storeUrl(path), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...headers },
            body: JSON.stringify(body),
            cache: 'no-store',
        }),
    );
