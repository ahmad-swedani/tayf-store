import type { MetadataRoute } from 'next';

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3005').replace(/\/$/, '');

/** Everything open to crawlers except the API proxies and order confirmations. */
export default function robots(): MetadataRoute.Robots {
    return {
        rules: { userAgent: '*', allow: '/', disallow: ['/api/', '/ar/order/', '/en/order/'] },
        sitemap: `${SITE}/sitemap.xml`,
    };
}
