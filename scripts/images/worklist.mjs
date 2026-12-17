// The listings whose card would show the placeholder, from the local store
// API: `node scripts/images/worklist.mjs` → scripts/data/missing-images.json.
import { readFileSync, writeFileSync } from 'node:fs';
import { needsImage } from './lib.mjs';

const API = process.env.STORE_API_URL || 'http://localhost:3001';
const SLUG = process.env.STORE_SLUG || 'tayf';
const local = JSON.parse(readFileSync(new URL('../../src/content/images.json', import.meta.url), 'utf8'));

const missing = [];
for (let page = 1; page <= 50; page++) {
    const res = await fetch(`${API}/api/v1/store/${SLUG}/products?limit=60&page=${page}`);
    if (!res.ok) throw new Error(`store API ${res.status} on page ${page}`);
    const { data } = await res.json();
    for (const item of data.items)
        if (needsImage(item, local))
            missing.push({
                slug: item.product.slug || item._id,
                nameAr: (item.product.name?.ar || '').trim(),
                nameEn: (item.product.name?.en || '').trim(),
                brand: (item.product.company?.name?.en || item.product.company?.name?.ar || '').trim(),
            });
    if (!data.hasMore) break;
}
writeFileSync(new URL('../data/missing-images.json', import.meta.url), JSON.stringify(missing, null, 1) + '\n');
console.log(`${missing.length} listings without a picture → scripts/data/missing-images.json`);
