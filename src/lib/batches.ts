/**
 * `fn` over `items`, at most `size` at a time, results in order — so a page
 * that needs the whole catalogue asks the store a few pages at a time, not
 * fifty at once.
 */
export const inBatches = async <T, R>(items: T[], size: number, fn: (item: T) => Promise<R>): Promise<R[]> => {
    const out: R[] = [];
    for (let i = 0; i < items.length; i += size) out.push(...(await Promise.all(items.slice(i, i + size).map(fn))));
    return out;
};
