import type { Locale } from './i18n';

/**
 * The fragrance facts' values and their names, the same lists as POS-be
 * utils/productFacts.js (a value outside them never reaches the site).
 */
type L = { ar: string; en: string };

export const CONCENTRATION: Record<string, L> = {
    edp: { ar: 'أو دو بارفان', en: 'Eau de Parfum' },
    edt: { ar: 'أو دو تواليت', en: 'Eau de Toilette' },
    parfum: { ar: 'بارفان', en: 'Parfum' },
    extrait: { ar: 'إكستريه دو بارفان', en: 'Extrait de Parfum' },
    edc: { ar: 'أو دو كولونيا', en: 'Eau de Cologne' },
    oil: { ar: 'زيت عطري', en: 'Perfume Oil' },
    'body-mist': { ar: 'بخاخ للجسم', en: 'Body Mist' },
};
export const STRENGTH: Record<string, L> = {
    soft: { ar: 'خفيف', en: 'Soft' },
    moderate: { ar: 'متوسط', en: 'Moderate' },
    strong: { ar: 'قوي', en: 'Strong' },
    'very-strong': { ar: 'قوي جداً', en: 'Very strong' },
};
export const FAMILY: Record<string, L> = {
    oriental: { ar: 'شرقي', en: 'Oriental' },
    woody: { ar: 'خشبي', en: 'Woody' },
    floral: { ar: 'زهري', en: 'Floral' },
    fresh: { ar: 'منعش', en: 'Fresh' },
    gourmand: { ar: 'حلو', en: 'Gourmand' },
    fougere: { ar: 'فوجير', en: 'Fougère' },
    citrus: { ar: 'حمضي', en: 'Citrus' },
    aquatic: { ar: 'مائي', en: 'Aquatic' },
    spicy: { ar: 'حار', en: 'Spicy' },
    leather: { ar: 'جلدي', en: 'Leather' },
    musky: { ar: 'مسكي', en: 'Musky' },
    amber: { ar: 'عنبري', en: 'Amber' },
    oud: { ar: 'عود', en: 'Oud' },
    fruity: { ar: 'فواكه', en: 'Fruity' },
};
export const SEASON: Record<string, L> = {
    winter: { ar: 'شتوي', en: 'Winter' },
    summer: { ar: 'صيفي', en: 'Summer' },
    spring: { ar: 'ربيعي', en: 'Spring' },
    autumn: { ar: 'خريفي', en: 'Autumn' },
};
export const OCCASION: Record<string, L> = {
    evening: { ar: 'سهرات', en: 'Evening' },
    office: { ar: 'دوام ومكتب', en: 'Office' },
    wedding: { ar: 'أعراس', en: 'Wedding' },
    daily: { ar: 'يومي', en: 'Daily' },
    gifts: { ar: 'هدايا', en: 'Gifts' },
};
export const GENDER: Record<string, L> = {
    men: { ar: 'رجالي', en: 'Men' },
    women: { ar: 'نسائي', en: 'Women' },
    unisex: { ar: 'للجنسين', en: 'Unisex' },
};

export const label = (table: Record<string, L>, value: string | null | undefined, locale: Locale): string =>
    (value && table[value]?.[locale]) || '';
