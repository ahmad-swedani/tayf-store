// Downloads the found pictures: `node scripts/images/fetch.mjs <candidates.json>`.
//
// candidates: [{ slug, url, source }] (several for one slug are tried in
// order until one passes) or [{ slug, notFound: true }]. Each picture must
// come from an allowed source, be an image sharp can read, and be at least
// 300px on its short side; it is saved as public/products/<slug>.webp (at
// most 1200px, quality 82) and added to src/content/images.json. A product
// with no picture that passes goes to scripts/data/images-not-found.json with
// the reason, and no file is written for it.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { allowedSlug, allowedSource, listAsMissing, refusedResponse, withImage } from './lib.mjs';

const root = new URL('../../', import.meta.url);
const at = (p) => new URL(p, root);
const readJson = (p, fallback) => (existsSync(at(p)) ? JSON.parse(readFileSync(at(p), 'utf8')) : fallback);
const MIN_SIDE = 300;

const candidates = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const worklist = new Map(readJson('scripts/data/missing-images.json', []).map((w) => [w.slug, w]));
let images = readJson('src/content/images.json', {});
const sources = readJson('scripts/data/image-sources.json', {});
mkdirSync(at('public/products/'), { recursive: true });

const tryOne = async ({ slug, url }) => {
    if (!allowedSource(url)) return 'source not allowed';
    let res;
    try {
        res = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) image-check' }, signal: AbortSignal.timeout(20000) });
    } catch (e) {
        return `download failed: ${e.message}`;
    }
    const refused = refusedResponse(res);
    if (refused) return refused;
    const buf = Buffer.from(await res.arrayBuffer());
    let meta;
    try {
        meta = await sharp(buf).metadata();
    } catch {
        return 'unreadable image';
    }
    if (Math.min(meta.width || 0, meta.height || 0) < MIN_SIDE) return `too small (${meta.width}×${meta.height})`;
    await sharp(buf).rotate().resize({ width: 1200, height: 1200, fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toFile(at(`public/products/${slug}.webp`).pathname);
    return null;
};

const bySlug = new Map();
const whyNot = new Map(); // what the search said when it found nothing
for (const c of candidates) {
    if (!allowedSlug(c.slug, new Set(worklist.keys()))) {
        console.warn(`ignored: «${c.slug}» is not on the worklist`);
        continue;
    }
    if (!bySlug.has(c.slug)) bySlug.set(c.slug, []);
    if (c.url) bySlug.get(c.slug).push(c);
    else if (c.why) whyNot.set(c.slug, c.why);
}
const notFound = [];
let saved = 0;
for (const [slug, tries] of bySlug) {
    const reasons = [];
    let ok = false;
    for (const c of tries) {
        const why = await tryOne(c);
        if (!why) {
            images = withImage(images, slug);
            sources[slug] = { url: c.url, source: c.source || new URL(c.url).hostname };
            ok = true;
            saved++;
            break;
        }
        reasons.push(why);
    }
    if (!ok && listAsMissing(slug, images)) notFound.push({ ...(worklist.get(slug) || { slug }), reason: reasons.join('؛ ') || whyNot.get(slug) || 'لم تُوجد صورة موثوقة' });
}
// A worklist product no candidate mentioned is not found either.
for (const [slug, w] of worklist) if (!bySlug.has(slug) && !images[slug]) notFound.push({ ...w, reason: 'لم تُبحث' });

writeFileSync(at('src/content/images.json'), JSON.stringify(images, null, 4) + '\n');
writeFileSync(at('scripts/data/image-sources.json'), JSON.stringify(sources, null, 1) + '\n');
writeFileSync(at('scripts/data/images-not-found.json'), JSON.stringify(notFound, null, 1) + '\n');
console.log(`saved ${saved}, not found ${notFound.length}`);
