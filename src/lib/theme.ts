/**
 * The shop's look, from GET /store/tayf (`theme.colors`), as the CSS variables
 * the site is styled with; anything missing or not a hex colour falls back to
 * the shop's own "bone" defaults.
 *
 * `spectrum` is the site's signature: «طيف» means spectrum, and a perfume's
 * band is drawn from its real accord colours, each as wide as its strength.
 */
const FALLBACK = {
    bg: '#faf7f2',
    surface: '#ffffff',
    ink: '#1a1714',
    muted: '#6b635a',
    border: '#e5dfd5',
    accent: '#8a6b2f',
    accentInk: '#ffffff',
} as const;

const VAR: Record<keyof typeof FALLBACK, string> = {
    bg: '--c-bg',
    surface: '--c-surface',
    ink: '--c-ink',
    muted: '--c-muted',
    border: '--c-border',
    accent: '--c-accent',
    accentInk: '--c-accent-ink',
};

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

export const themeVars = (theme: { colors?: Partial<Record<string, string>> } | null | undefined): Record<string, string> => {
    const out: Record<string, string> = {};
    for (const key of Object.keys(FALLBACK) as (keyof typeof FALLBACK)[]) {
        const value = theme?.colors?.[key];
        out[VAR[key]] = value && HEX.test(value) ? value : FALLBACK[key];
    }
    return out;
};

export const spectrum = (accords: { color?: string; strength?: number; count?: number }[] | null | undefined) => {
    const valid = (accords || [])
        .map((a) => ({ color: a.color || '', weight: Number(a.strength ?? a.count ?? 0) }))
        .filter((a) => HEX.test(a.color) && a.weight > 0);
    const total = valid.reduce((s, a) => s + a.weight, 0);
    return valid
        .sort((a, b) => b.weight - a.weight)
        .map((a) => ({ color: a.color, share: Math.round((a.weight / total) * 1000) / 1000 }));
};
