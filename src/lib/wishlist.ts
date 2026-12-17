/**
 * The wishlist is a list of listing ids in this browser. These helpers read
 * it in one request to the store and keep it honest: a perfume the store no
 * longer shows is forgotten, so the header's count matches the page.
 */
const ID = /^[a-f0-9]{24}$/i;
export const MAX_WISHES = 60;

export const parseIds = (raw: string | null | undefined): string[] =>
    [...new Set((raw || '').split(',').map((s) => s.trim()))].filter((s) => ID.test(s)).slice(0, MAX_WISHES);

export const inOrder = <T extends { _id: string }>(items: T[], ids: string[]): T[] => {
    const byId = new Map(items.map((i) => [i._id, i]));
    return ids.map((id) => byId.get(id)).filter((i): i is T => !!i);
};

/** The wishlist minus what was asked for and not found; hearts added meanwhile stay. */
export const withoutMissing = (wishlist: string[], asked: string[], found: string[]): string[] => {
    const gone = new Set(asked.filter((id) => !found.includes(id)));
    return wishlist.filter((id) => !gone.has(id));
};
