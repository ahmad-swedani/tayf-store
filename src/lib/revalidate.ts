import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * POS-be tells this site when the shop changes (utils/storefrontRevalidate.js):
 * POST /api/revalidate with `X-Shghaf-Signature: sha256=<HMAC of the raw
 * body>` and `{ slug, scopes, sentAt }`. Only a correctly signed body sent in
 * the last five minutes is believed; its known scopes are the cache tags to
 * clear.
 */
const SCOPES = new Set(['store', 'catalogue', 'home']);
const MAX_AGE = 5 * 60_000;
const MAX_AHEAD = 60_000;

export const verifyRevalidate = (raw: string, header: string | null, secret: string | undefined, now: number): { ok: boolean; scopes: string[] } => {
    const refuse = { ok: false, scopes: [] };
    if (!secret || !header || !header.startsWith('sha256=')) return refuse;
    const expected = createHmac('sha256', secret).update(raw).digest();
    const given = Buffer.from(header.slice(7), 'hex');
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) return refuse;
    let body: { sentAt?: string; scopes?: unknown };
    try {
        body = JSON.parse(raw);
    } catch {
        return refuse;
    }
    const sent = Date.parse(String(body.sentAt || ''));
    if (!Number.isFinite(sent) || now - sent > MAX_AGE || sent - now > MAX_AHEAD) return refuse;
    const scopes = Array.isArray(body.scopes) ? body.scopes.filter((s): s is string => typeof s === 'string' && SCOPES.has(s)) : [];
    return { ok: true, scopes };
};
