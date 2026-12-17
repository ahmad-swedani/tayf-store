/**
 * The headers on this server's own reads from the store API (its cached
 * pages): the shared key alone, so POS-be meters them on the storefront
 * server's own budget (POS-be utils/storefrontClientIp.isStorefrontServerRead)
 * rather than as one shopper's. No shopper IP: a cached page serves everyone.
 */
export const serverReadHeaders = (key: string | undefined): Record<string, string> => (key ? { 'X-Storefront-Key': key } : {});
