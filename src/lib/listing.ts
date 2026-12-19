/**
 * The product list's URL is its state: `/products?family=woody,oud&sort=newest`.
 * The page's params are the store API's own names, read here into the API
 * call (always with facets, 36 a page) and into the filters shown as active.
 */
export const PAGE_SIZE = 36;

const MULTI = ['company', 'accord', 'note', 'family', 'season', 'occasion', 'concentration'] as const;
const FLAGS = ['inStock', 'onSale'] as const;
const SORTS = ['default', 'newest', 'price-asc', 'price-desc'];
const GENDERS = ['men', 'women', 'unisex'];

type Raw = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v.join(',') : v || '');
const list = (v: string | string[] | undefined) =>
    one(v)
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean);

export interface ActiveFilters {
    [key: string]: string[] | string | boolean | undefined;
}

/**
 * `fixed`: what the page itself is about (a brand page's company, a category
 * page's family) — it wins over the URL and is not one of the shopper's own
 * filters.
 */
export const listingQuery = (raw: Raw, fixed: Record<string, string> = {}) => {
    const api: Record<string, string | number> = { facets: 1, limit: PAGE_SIZE };
    const active: ActiveFilters = {};
    for (const key of MULTI) {
        const values = list(raw[key]);
        if (values.length) {
            api[key] = values.join(',');
            active[key] = values;
        }
    }
    for (const key of FLAGS) {
        if (one(raw[key]) === 'true') {
            api[key] = 'true';
            active[key] = true;
        }
    }
    const gender = one(raw.gender);
    if (GENDERS.includes(gender)) api.gender = active.gender = gender;
    const sort = one(raw.sort);
    if (SORTS.includes(sort) && sort !== 'default') api.sort = active.sort = sort;
    const search = one(raw.search).trim().slice(0, 100);
    if (search) api.search = active.search = search;
    for (const key of ['minPrice', 'maxPrice'] as const) {
        const n = Number(one(raw[key]));
        if (one(raw[key]) !== '' && Number.isFinite(n) && n >= 0) api[key] = active[key] = String(n);
    }
    const category = one(raw.category).trim();
    if (/^[a-z0-9-]{1,80}$/i.test(category)) api.category = active.category = category;
    const page = Number(one(raw.page));
    if (Number.isInteger(page) && page > 1) api.page = page;
    for (const [key, value] of Object.entries(fixed)) {
        api[key] = value;
        delete active[key];
    }
    return { api, active };
};

/** The list's URL with `value` added to or removed from `key`, back on page 1. */
export const toggleFilter = (params: URLSearchParams, key: string, value: string): URLSearchParams => {
    const next = new URLSearchParams(params);
    next.delete('page');
    const isMulti = (MULTI as readonly string[]).includes(key);
    if (!isMulti) {
        if (next.get(key) === value) next.delete(key);
        else next.set(key, value);
        return next;
    }
    const values = list(next.get(key) || '');
    const updated = values.includes(value) ? values.filter((v) => v !== value) : [...values, value];
    if (updated.length) next.set(key, updated.join(','));
    else next.delete(key);
    return next;
};

/** A filter list this long gets a search box above it. */
export const SEARCH_FROM = 10;

/**
 * Text as the filter search compares it: lower case, the Arabic letter forms
 * a shopper may type either way made one (أ إ آ ٱ → ا, ة → ه, ى → ي, ؤ → و,
 * ئ → ي), short vowels and tatweel dropped, and dashes, dots and runs of
 * spaces made one space.
 */
export const foldText = (text: string): string =>
    text
        .normalize('NFKC')
        .toLowerCase()
        .replace(/[ً-ٰٟـ]/g, '')
        .replace(/[أإآٱ]/g, 'ا')
        .replace(/ة/g, 'ه')
        .replace(/ى/g, 'ي')
        .replace(/ؤ/g, 'و')
        .replace(/ئ/g, 'ي')
        .replace(/[\s\-_.'’]+/g, ' ')
        .trim();

/**
 * The options a filter search leaves: those whose name (or another name it
 * is known by, as the other language's) holds the query anywhere; every
 * option for a blank query; and a ticked one always, so it can be unticked.
 */
export const matchOptions = <T extends { value: string; label: string; keywords?: string[] }>(
    options: T[],
    query: string,
    chosen: (value: string) => boolean,
): T[] => {
    const q = foldText(query);
    if (!q) return options;
    return options.filter((o) => chosen(o.value) || [o.label, ...(o.keywords || [])].some((name) => foldText(name).includes(q)));
};
