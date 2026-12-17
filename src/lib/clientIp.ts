import { isIP } from 'node:net';

/**
 * The shopper's IP, from the headers the hosting proxy adds (the first hop
 * of X-Forwarded-For, else X-Real-IP), forwarded to POS-be with the shared
 * key so its rate limits count shoppers, not this server. '' when unknown.
 */
export const clientIpFrom = (headers: Record<string, string | null | undefined>): string => {
    const first = String(headers['x-forwarded-for'] || '').split(',')[0].trim();
    if (isIP(first)) return first;
    const real = String(headers['x-real-ip'] || '').trim();
    return isIP(real) ? real : '';
};
